'use strict'
// Begin both curve tessellations under the title, while the main thread
// prepares the valley, water and sky. The same factory works in either realm.
function FordWorkshop(loom){
 const times=[],clock=()=>performance.now(),waiting=[]
 let url=null
 const parcel=FordParcel()
 function buildInBackground(){
    self.window=self
    self.document={createElement:()=>new OffscreenCanvas(1,1)}
    const zero=performance.now()
    FordThreeSource()
    FordActorsSource()
    self.onmessage=e=>{
       try{
          const actor=self.makeCourier(e.data,{detail:true,unposed:true,
             deferAtlas(fn,pixels,canvas,silver){
                const {width,height}=canvas
                self.postMessage({pixels,width,height,silver},[pixels.buffer])
             },
             fibres(fibre,width,height){self.postMessage({fibre,width,height},[fibre.buffer])}
          })
          const packet=FordParcel().save(actor)
          self.postMessage({items:packet.items,t:Math.round(performance.now()-zero)},packet.transfer)
       }catch(e){self.postMessage({error:e.stack?.slice(0,250)||e.message})}
    }
 }
 function image(width,height,dye=false,data=null){
    const map=new THREE.DataTexture(data,width,height)
    map.flipY=true;map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter
    map.magFilter=THREE.LinearFilter
    if(dye)map.colorSpace=THREE.SRGBColorSpace
    if(data)map.needsUpdate=true
    return map
 }
 function start(female){
    if(!url)return Promise.resolve(null)
    return new Promise(resolve=>{
       let worker,timer,done=false,gossamer=null
       const patterns=[]
       const finish=(body,why)=>{
          if(done)return
          done=true
          clearTimeout(timer);worker?.terminate()
          const label=female?'Yue':'Shen'
          times.push([label,Math.round(clock()),body?.t||0,why||''])
          if(why)console.warn(label+' · 使用本地构型',why)
          resolve(body?.items?{items:body.items,patterns,gossamer}:null)
       }
       try{
          worker=new Worker(url,{name:female?'月泠 · 绸缎与发簪':'沈砚 · 斗笠与披风'})
          worker.onmessage=({data})=>{
             if(done)return
             const {width,height,pixels,silver,fibre}=data
             if(fibre){gossamer=image(width,height,false,new Uint8Array(fibre.buffer));return}
             if(!pixels){finish(data,data?.error);return}
             const maps=[image(width,height,true),image(width,height),image(width,height)]
             patterns.push(maps)
             const source={width,height,getContext:()=>({getImageData:()=>({data:pixels})})}
             loom.run(window.FordBrocade,pixels.slice(),source,silver,rows=>{
                for(let k=0;k<3;k++){
                   const map=maps[k]
                   map.image.data=new Uint8Array(rows[k].buffer)
                   map.needsUpdate=true
                }
             })
          }
          worker.onerror=e=>{e.preventDefault();finish(null,e.message||'worker')}
          worker.onmessageerror=()=>finish(null,'transfer')
          // Start the deadline only when the renderer asks for this courier.
          // Do not rebuild a nearly completed packet on a slow scene load.
          waiting[+female]=()=>{if(!done)timer=setTimeout(()=>finish(null,'time'),9630)}
          worker.postMessage(female)
       }catch(e){finish(null,e.message)}
    })
 }
 try{
    if(window.Worker&&window.OffscreenCanvas&&navigator.hardwareConcurrency>=4&&
       (navigator.deviceMemory||6)>=4){
       const src=[FordThreeSource.toString(),FordActorsSource.toString(),FordParcel.toString(),'('+buildInBackground.toString()+')()'].join('\n;\n')
       url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
    }
 }catch{}
 const packets=[start(false),start(true)]
 Promise.all(packets).then(()=>{if(url)URL.revokeObjectURL(url);url=null})
 async function build(female,loom){
    const index=+female
    waiting[index]?.();waiting[index]=null
    const delivery=await packets[index]
    packets[index]=null
    if(delivery)try{
       const {items,patterns,gossamer}=delivery
       if(patterns.length!==(female?1:2)||!gossamer)throw Error('织纹不齐')
       return makeCourier(female,{detail:true,deferAtlas:loom.run,patterns,gossamer,restore:root=>parcel.load(items,root)})
    }catch(e){console.warn('角色构型 · 重试',e.message)}
    return makeCourier(female,{detail:true,deferAtlas:loom.run})
 }
 return {build,times}
}
