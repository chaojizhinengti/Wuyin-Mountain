'use strict'
// The museum reuses the live renderer. Read a single supersampled square only
// while a visitor is turning an object. No new WebGL context or animation loop.
window.FordCurio=function(c,tale){
 const {T,land,gfx,keepsakes:kit}=c,{state:s}=tale
 const {abs,min,max,exp,PI}=Math,clamp=(n,a,b)=>min(b,max(a,n))
 const $=name=>document.getElementById(name),say=WY.put
 const canvas=$('curioArt'),art=canvas.getContext('2d'),size=768
 const memory=art.createImageData(size,size),rgba=new Uint8Array(memory.data.buffer)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.03,8),pivot=new T.Group()
 const a=new T.DirectionalLight(0xffe0ad,2.67),b=new T.DirectionalLight(0xc5edff,1.34),rim=new T.DirectionalLight(0xffce91,3.51)
 a.position.set(-1.88,2.5,2.2);b.position.set(3,.94,1.34);rim.position.set(.24,1.2,-1.52)
 scene.add(pivot,a,b,rim,new T.HemisphereLight(0xe1f4ff,0xc7a386,1.46))
 const refs=['照影桥西 · 临水亭','栖云关东 · 望山亭','西岭南麓 · 林中亭','东岭 · 观云亭','栖云关北 · 石阶旁','丹枫涧北 · 红叶亭','西山口 · 松下']
 const numerals='壹贰叁肆伍陆柒'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let index=-1,x=.2,y=.3,rx=0,ry=0,zoom=1,zTarget=1,fit=1,last=-1,dirty=true,rt=null,focus=null
 const pointers=new Map()
 function pick(n){
   if(!(s.collected&(1<<n)))return
   index=n;pivot.clear()
   const item=kit.create(n),box=new T.Box3().setFromObject(item)
   const center=box.getCenter(new T.Vector3()),range=box.getSize(new T.Vector3())
   item.position.sub(center);pivot.add(item)
   fit=max(.15,range.x,range.y,range.z)*2.67
   rx=[.07,.18,.08,.1,.06,.2,.28][n];ry=[-.28,-.25,.18,.23,-.24,.35,-.34][n]
   x=rx;y=ry+(reduced.matches?0:.55);zoom=zTarget=1;last=-1;dirty=true
   say('curioPlace',refs[n]);say('curioName',land.relics[n][2]);say('curioStory',land.relics[n][3])
   say('curioNo','卷 '+numerals[n]+'　 /　 山 中 拾 遗')
   WY.attr(canvas,'aria-label',land.relics[n][2]+' 三维细节，可拖动旋转')
   $('curioPrev').disabled=$('curioNext').disabled=!(s.collected&~(1<<n))
   $('curioRail').replaceChildren(...land.relics.map((r,i)=>{
      const btn=document.createElement('button'),have=s.collected&(1<<i)
      WY.put(btn,numerals[i]);WY.attr(btn,'aria-label',have?r[2]:'未寻得');btn.disabled=!have
      btn.setAttribute('aria-current',String(n===i));btn.onclick=()=>pick(i)
      return btn
   }))
 }
 function shift(k){
    for(let n=1;n<7;n++){const i=(index+k*n+7)%7;if(s.collected&(1<<i)){pick(i);return}}
 }
 function changeZoom(factor){zTarget=clamp(zTarget*factor,.84,2.27)}
 function draw(now){
   if(index<0||(!dirty&&abs(ry-y)+abs(rx-x)+abs(zoom-zTarget)<.00025))return
   const dt=last<0?1/40:clamp((now-last)/1000,0,.1)
   if(!dirty&&dt<.021)return
   last=now;dirty=false
   const ease=1-exp(-dt*(pointers.size?41:11))
   x+=(rx-x)*ease;y+=(ry-y)*ease;zoom+=(zTarget-zoom)*ease
   pivot.rotation.set(x,y,0,'XYZ')
   camera.position.z=fit/zoom
   const old=gfx.getRenderTarget(),color=gfx.getClearColor(new T.Color()),alpha=gfx.getClearAlpha()
   if(!rt)rt=new T.WebGLRenderTarget(size,size,{colorSpace:T.SRGBColorSpace,samples:min(4,gfx.capabilities.maxSamples),depthBuffer:true})
   try{
      gfx.setRenderTarget(rt)
      gfx.setClearColor(0,0);gfx.render(scene,camera)
      gfx.readRenderTargetPixels(rt,0,0,size,size,rgba)
      art.putImageData(memory,0,0)
   }finally{gfx.setClearColor(color,alpha);gfx.setRenderTarget(old)}
 }
 function open(n,btn){
    focus=btn
    $('atlas').hidden=true;$('curio').hidden=false
    say('panelTitle','拾遗录');$('overlay').scrollTop=0
    pick(n);canvas.focus({preventScroll:true})
 }
 function close(){
    pointers.clear();index=-1;pivot.clear()
    $('curio').hidden=true;$('atlas').hidden=false;say('panelTitle','山行图')
    if(rt){rt.dispose();rt=null}
    focus?.focus();focus=null
 }
 const distance=()=>{
   const [p,q]=pointers.values()
   return q?max(5,Math.hypot(q.x-p.x,q.y-p.y)):0
 }
 canvas.onpointerdown=e=>{
   if(e.button!==0||pointers.size>1)return
   e.preventDefault();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 canvas.onpointermove=e=>{
   const p=pointers.get(e.pointerId)
   if(!p)return
   const prev=distance(),dx=e.clientX-p.x,dy=e.clientY-p.y
   p.x=e.clientX;p.y=e.clientY
   if(prev)changeZoom(distance()/prev)
   else{
     const f=5.83/max(100,canvas.offsetWidth)
     rx=clamp(rx+dy*f,-PI,PI);ry+=dx*f
   }
 }
 canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{pointers.delete(e.pointerId)}
 canvas.ondblclick=()=>pick(index)
 canvas.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();changeZoom(exp(clamp(-.0015*e.deltaY,-.21,.21)))},{passive:false})
 $('curioReset').onclick=()=>pick(index)
 $('curioPlus').onclick=()=>changeZoom(1.19);$('curioMinus').onclick=()=>changeZoom(.84)
 $('curioPrev').onclick=()=>shift(-1);$('curioNext').onclick=()=>shift(1)
 function input(key){
    if(key==='KeyA'||key==='ArrowLeft')ry-=.437
    if(key==='KeyD'||key==='ArrowRight')ry+=.437
    if(key==='KeyW'||key==='ArrowUp')rx=clamp(rx-.328,-PI,PI)
    if(key==='KeyS'||key==='ArrowDown')rx=clamp(rx+.328,-PI,PI)
    if(key==='KeyR')pick(index)
    if(key==='KeyQ')shift(-1)
    if(key==='KeyE')shift(1)
 }
 return {open,close,input,draw}
}
