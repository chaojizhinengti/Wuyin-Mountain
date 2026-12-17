'use strict'
// Offline-quality supersampling only while the simulation is paused.
// Start with a centre exposure. Subsequent taps are mirrored in pairs,
// so a crop never drifts when a portrait becomes still.
function FordStills(c){
 const {cam,gfx,frame,screen}=c
 const taps=[[0,0],[-.326,.146],[.326,-.146],[.144,.348],[-.144,-.348],
    [.394,.406],[-.394,-.406],[-.412,.396],[.412,-.396],[-.071,.225],[.071,-.225],
    [.272,.036],[-.272,-.036],[.209,-.218],[-.209,.218],[.021,.478],[-.021,-.478]]
 const cap=Math.min(gfx.capabilities.maxTextureSize,gfx.getContext().getParameter(gfx.getContext().MAX_RENDERBUFFER_SIZE))
 const compact=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4
 let count=0,pending=false,revision=0,stamp=0,owner=null
 let width=0,height=0
 function exposure(n,refresh=false){
    const [x,y]=taps[n]
    const pr=cam.projectionMatrix,m=pr.elements,u=m[8],v=m[9]
    m[8]+=x*2/screen.width;m[9]+=y*2/screen.height
    cam.projectionMatrixInverse.copy(pr).invert()
    try{
       if(refresh)c.paint(0,true)
       frame.samplePhoto(n+1)
       c.paint(0)
    }finally{
       frame.samplePhoto(0)
       m[8]=u;m[9]=v
       cam.projectionMatrixInverse.copy(pr).invert()
    }
 }
 function view(ms,dirty){
    if(pending)return
    if(dirty||!count||width!==screen.width||height!==screen.height){
       count=0;stamp=ms;width=screen.width;height=screen.height
       exposure(count++,true)
    }else if(ms-stamp>80&&count<(compact?5:9)){
       exposure(count++)
    }
 }
 function release(){
    count=0;revision++;pending=false
    if(owner){gfx.setSize(owner.w,owner.h,false);owner=null}
    frame.samplePhoto(-1)
 }
 function pixels(){
    const w=screen.width,h=screen.height,aspect=w/h
    const target=Math.min(cap,compact?2560:3840)
    const ratio=target/Math.max(w,h)
    return [Math.round(w*ratio),Math.round(h*ratio)]
 }
 async function take(notify){
    if(pending)return
    const rev=++revision
    const [w,h]=pixels(),samples=compact?5:c.opt.quality===2?17:9
    pending=true;owner={w:screen.width,h:screen.height}
    try{
       await new Promise(ok=>requestAnimationFrame(ok))
       if(rev!==revision)return
       gfx.setSize(w,h,false)
       for(let n=0;n<samples;n++){
          if(rev!==revision)return
          notify(n+1,samples)
          exposure(n,n===0)
          if(n<samples-1)await new Promise(ok=>requestAnimationFrame(ok))
       }
       const picture=new Promise((resolve,reject)=>{
          screen.toBlob(b=>b?resolve(b):reject(Error('无法写出照片')),'image/png')
       })
       gfx.setSize(owner.w,owner.h,false)
       owner=null
       exposure(0,true)
       count=1
       const blob=await picture
       if(rev===revision)return {w,h,blob,samples}
    }finally{
       if(rev===revision){
          if(owner){gfx.setSize(owner.w,owner.h,false);owner=null}
          pending=false;count=0
       }
    }
 }
 return {view,take,release,pixels,get busy(){return pending},get passes(){return count}}
}
