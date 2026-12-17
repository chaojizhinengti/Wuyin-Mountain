'use strict'
// Preserve the original texture's colour space and orientation. Decode the
// embedded image while the driver links scene programs. Never fetch a URL.
function FordPlates(config={}){
 const budget=config.portable||!!globalThis.FordSafeStart
 const limit=grade=>grade===0?896:grade===1&&budget?1280:Infinity
 const planned=limit(config.quality),sources=new Map(),identified=new WeakMap()
 let change=0
 // A shared Source may occur across several materials and sampling modes.
 // Recreate every corresponding GL allocation when its dimensions change.
 function remember(v,decoded){
    if(!decoded)return
    const key=v.source
    let entry=sources.get(key)
    if(!entry){
       const {src,flip,w,h}=decoded
       entry={src,flip,w,h,textures:new Set()}
       sources.set(key,entry)
       metrics.large++
       metrics.saved+=(w*h-v.image.width*v.image.height)*4
       if(w!==v.image.width)metrics.resized++
    }
    entry.textures.add(v)
 }
 function scale(w,h,cap){
    if(w<320||h<320||w*h<900000||Math.max(w,h)<=cap)return null
    const u=cap/Math.max(w,h)
    return [Math.round(w*u),Math.round(h*u)]
 }
 function header(src){
    const v=atob(src.slice(23,75))
    const u=(j,n)=>{let a=0;for(let k=0;k<n;k++)a+=v.charCodeAt(j+k)<<(8*k);return a}
    switch(v.slice(12,16)){
       case 'VP8X':return [u(24,3)+1,u(27,3)+1]
       case 'VP8 ':return [u(26,2)&16383,u(28,2)&16383]
       case 'VP8L':return [(u(21,2)&16383)+1,((u(22,3)>>>6)&16383)+1]
       default:return [0,0]
    }
 }
 async function decode(src,flip,w,h,cap){
    const opts={imageOrientation:flip?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'}
    const size=scale(w,h,cap)
    if(size)Object.assign(opts,{resizeWidth:size[0],resizeHeight:size[1],resizeQuality:'high'})
    const bitmap=await createImageBitmap(data(src),opts)
    if(typeof src==='string'&&w*h>=900000&&Math.max(w,h)>896)identified.set(bitmap,{src,flip,w,h})
    return bitmap
 }
 // User-driven upgrades decode from the original embedded WebP. Never
 // magnify a reduced bitmap or fetch a new URL. Only one upload per frame.
 async function adjust(grade,gl){
    const id=++change,cap=limit(grade)
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    metrics.settling=true
    for(const [source,{src,w,h,flip,textures}] of sources){
       if(id!==change)return
       const [tw,th]=scale(w,h,cap)||[w,h]
       const last=source.data
       if(last.width===tw&&last.height===th)continue
       let bitmap
       try{
           bitmap=await decode(src,flip,w,h,cap)
           await frame()
           if(id!==change||source.data!==last){bitmap.close();continue}
           if(bitmap.width!==tw||bitmap.height!==th){bitmap.close();metrics.failures++;continue}
           for(const tex of textures)tex.dispose()
           source.data=bitmap
           for(const tex of textures){tex.needsUpdate=true;gl.initTexture(tex)}
           metrics.saved+=(last.width*last.height-tw*th)*4
           metrics.resized+=+(tw!==w)-+(last.width!==w)
           metrics.uploads++
           last.close?.()
       }catch(e){metrics.failures++;console.warn('FordPlates: keeping available texture.',e)}
    }
    if(id===change){metrics.settling=false}
 }
 const pending=new WeakMap(),warm=new Map(),queue=[]
 let cursor=0
 const canDecode=typeof createImageBitmap==='function'&&(budget||navigator.hardwareConcurrency>=3)
 const metrics={queued:0,decoded:0,kept:0,bytes:0,failures:0,started:0,reused:0,large:0,resized:0,saved:0,settling:false,uploads:0}
 const ordinary=async image=>{try{await image.decode?.()}catch{}}
 function data(image){
    const src=typeof image==='string'?image:image.src
    if(src.length>80&&src.startsWith('data:image/webp;base64,')){
       const encoded=src.substring(src.indexOf(',')+1)
       let bytes
       if(typeof Uint8Array.fromBase64==='function'){
          bytes=Uint8Array.fromBase64(encoded)
       }else{
          const buffer=atob(encoded)
          bytes=new Uint8Array(buffer.length)
          for(let i=0;i<buffer.length;i++)bytes[i]=buffer.charCodeAt(i)
       }
       return new Blob([bytes],{type:'image/webp'})
    }
    return image
 }
 // File:// and the site share the same embedded payloads. Start bitmap
 // decodes as soon as scripts are available, before the sky, meshes and
 // material programs. Bound concurrency to keep UI input responsive.
 function prime(sources){
    if(!canDecode)return
    for(let s of sources){
       if(s.startsWith('UklGR'))s='data:image/webp;base64,'+s
       if(s.length<19000||warm.has(s))continue
       const [w,h]=header(s)
       if(w*h<114000)continue
       const task=new Promise(done=>queue.push({s,w,h,done}))
       warm.set(s,task)
    }
    async function consume(){
       while(cursor<queue.length){
          const {s,w,h,done}=queue[cursor++]
          metrics.started++
          try{
             done(await decode(s,true,w,h,planned))
          }catch{done(null)}
       }
    }
    const sessions=Math.min((navigator.deviceMemory||6)<4?1:budget?2:5,Math.max(1,navigator.hardwareConcurrency-3))
    for(let i=0;i<sessions;i++)consume()
 }
 function take(s){const t=warm.get(s);if(t){metrics.reused++;warm.delete(s)}return t}
 function finish(){
    for(const task of warm.values())task.then(image=>image?.close())
    warm.clear()
    for(const item of queue)item.s=null
 }
 function prepare(v){
    const first=v.image
    if(identified.has(first)){remember(v,identified.get(first));metrics.kept++;return}
    if(!canDecode||!(first instanceof HTMLImageElement)||first.width*first.height<114000||v.isCubeTexture||v.premultiplyAlpha){
       metrics.kept++
       return ordinary(first)
    }
    const ticket=pending.get(v.source)
    if(ticket)return ticket.then(()=>remember(v,identified.get(v.image)))
    const task=(async()=>{
       try{
          metrics.queued++
          const held=v.flipY?take(first.src):null
          const source=first.src
          const webp=source.startsWith('data:image/webp;base64,')
          const cap=webp?planned:Infinity
          const bitmap=(held&&await held)||await decode(webp?source:first,v.flipY,first.width,first.height,cap)
          const [dw,dh]=scale(first.width,first.height,cap)||[first.width,first.height]
          if(!bitmap.width||bitmap.width!==dw||bitmap.height!==dh||v.image!==first){
             bitmap.close();return await ordinary(first)
          }
          v.image=bitmap;v.needsUpdate=true
          if(webp)remember(v,identified.get(bitmap))
          metrics.decoded++;metrics.bytes+=bitmap.width*bitmap.height*4
       }catch{
          metrics.failures++
          await ordinary(first)
       }
    })()
    pending.set(v.source,task)
    return task
 }
 return {prepare,metrics,prime,take,finish,adjust}
}
