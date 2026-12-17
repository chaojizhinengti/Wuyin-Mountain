'use strict'
// 30 m square travelling patch centered on the observer. The longitudinal
// pressure field of a passing hull and impulses from oars, fish and footsteps
// feed a damped finite difference solver at 30 Hz, never a blocking readback.
function FordRipples(T,depth){
 const N=192,STEP=30/N,FREQ=30,CELLS=N*N,BYTES=CELLS*4
 const source=/* wgsl */`
struct Motion {
    cell:vec4i,             // new origin and scroll, in cell coordinates
    hull:vec4f,             // centre, heading, speed
    splashes:array<vec4f,8> // metre position, amplitude, inverse squared radius
};
@group(0) @binding(0) var<uniform> u:Motion;
@group(0) @binding(1) var<storage,read> a:array<vec2f>;
@group(0) @binding(2) var<storage,read_write> b:array<vec2f>;
@group(0) @binding(3) var<storage,read> lake:array<f32>;
@group(0) @binding(4) var<storage,read_write> film:array<u32>;
const N:i32=192;
const dx=0.15625;
fn wave(cell:vec2i)->vec2f {
   if(any(cell<vec2i(0))||any(cell>=vec2i(N))){return vec2f(0.);}
   return a[cell.x+cell.y*N];
}
fn soundings(p:vec2f)->f32 {
    let r=clamp(p+vec2f(163,68),vec2f(0),vec2f(237.99,163.99));
    let f=fract(r);
    let idx=i32(r.y)*239+i32(r.x);
    return mix(mix(lake[idx],lake[idx+1],f.x),mix(lake[idx+239],lake[idx+240],f.x),f.y);
}
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) p:vec3u) {
    let i=vec2i(p.xy);
    let old=i+u.cell.zw;
    let current=wave(old);
    let at=(vec2f(i+u.cell.xy)+vec2f(.5))*dx;
    let d=soundings(at);
    let id=i.y*N+i.x;
    let dist=min(i,vec2i(N-1)-i);
    let perimeter=smoothstep(1.,17.,f32(min(dist.x,dist.y)));
    if(d<.002||perimeter==0.){
       b[id]=vec2f(0.);
       film[id]=pack4x8unorm(vec4f(.502,.502,0.,.502));
       return;
    }
    let ex=vec2i(1,0);
    let ez=vec2i(0,1);
    let l=wave(old-ex).x;
    let r=wave(old+ex).x;
    let t=wave(old-ez).x;
    let s=wave(old+ez).x;
    // c^2 = gh, g = 9.81 m/s^2. Limit the effective column so the Courant
    // number stays <= 0.60 at a fixed 1/30 s step with 15.625 cm spacing.
    let lap=l+r+t+s-4.*current.x;
    let csq=9.81*min(d,.782)/(30.*dx*30.*dx);
    let absorb=mix(.782,.972,smoothstep(.01,.38,d))*mix(.7,1.,perimeter);
    let v=(current.x-current.y)*absorb+csq*lap;
    var dh=0.;
    for(var j=0;j<8;j++){
        let pulse=u.splashes[j];
        if(pulse.z==0.){break;}
        let sep=at-pulse.xy;
        let k=dot(sep,sep)*pulse.w;
        dh+=pulse.z*(k-1.)*exp(-k);
    }
    if(abs(u.hull.w)>.055){
        let fwd=vec2f(sin(u.hull.z),cos(u.hull.z));
        let rel=at-u.hull.xy;
        let along=dot(fwd,rel)*sign(u.hull.w);
        let lateral=dot(vec2f(fwd.y,-fwd.x),rel);
        let edge=abs(lateral)-.718+.081*along*along;
        let k=edge*edge*14.8+(along-1.26)*(along-1.26)*1.38;
        let aft=(along+1.97)*(along+1.97)*4.67+lateral*lateral*1.66;
        dh+=clamp(abs(u.hull.w)*.193,0.,1.42)*(.0146*(1.-1.7*k)*exp(-k)-.0047*(1.-aft)*exp(-aft));
    }
    let h=(current.x+v+dh)*mix(.9,1.,perimeter)*smoothstep(0.,.072,d);
    b[id]=vec2f(clamp(h,-.15,.15),current.x);
    let slope=(vec2f(l-r,t-s)/(2.*dx));
    let froth=smoothstep(.008,.038,abs(v)+.19*abs(lap));
    film[id]=pack4x8unorm(vec4f(vec2f(128./255.)+slope*1.42,froth,128./255.+current.x*3.35));
}
`
 const pixels=new Uint8Array(BYTES)
 for(let p=0;p<BYTES;p+=4)pixels[p]=pixels[p+1]=pixels[p+3]=128
 const texture=new T.DataTexture(pixels,N,N,T.RGBAFormat,T.UnsignedByteType)
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.generateMipmaps=false;texture.needsUpdate=true;texture.name='听潮 · 水面扰动'
 const patch=new T.Vector4(0,0,1/30,0)
 const mem=new ArrayBuffer(160),motion=new Int32Array(mem),control=new Float32Array(mem)
 const pulse=new Float32Array(32)
 const report={backend:'analytic',dispatches:0,updates:0,skipped:0,steps:0,peak:0,time:0,started:false}
 let elapsed=0,life=0,count=0,issued=0,previousX=-4096,previousZ=0,active=false,up=false,busy=false
 let device=null,params,reader,film,pipeline,groups,seq=0,success=0
 function abandon(err){
    active=false;up=false;patch.w=0
    report.backend='analytic'
    if(err)report.reason=String(err.message||err).slice(0,200)
    if(device){const tmp=device;device=null;tmp.destroy()}
 }
 async function boot(){
    if(globalThis.FordSafeStart||!navigator.gpu)return
    try{
       const adapter=await navigator.gpu.requestAdapter()
       if(!adapter||adapter.info?.isFallbackAdapter)return
       const dev=device=await adapter.requestDevice()
       dev.lost.then(info=>{if(dev===device)abandon(info)})
       dev.addEventListener('uncapturederror',e=>{if(dev===device)abandon(e.error)})
       const module=dev.createShaderModule({label:'听潮湖 · 水面差分',code:source})
       pipeline=await dev.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'main'}})
       if(dev!==device)return
       const U=GPUBufferUsage,buffer=(label,size,usage)=>dev.createBuffer({label,size,usage})
       params=buffer('扰动源',mem.byteLength,U.UNIFORM|U.COPY_DST)
       const heights=[0,1].map(i=>buffer('水位 '+i,CELLS*8,U.STORAGE))
       const floor=buffer('水深',depth.byteLength,U.STORAGE|U.COPY_DST)
       film=buffer('波面',BYTES,U.STORAGE|U.COPY_SRC)
       reader=buffer('波面暂存',BYTES,U.COPY_DST|U.MAP_READ)
       dev.queue.writeBuffer(floor,0,depth)
       groups=heights.map((h,i)=>dev.createBindGroup({
          layout:pipeline.getBindGroupLayout(0),
          entries:[params,h,heights[i^1],floor,film].map((buffer,binding)=>({binding,resource:{buffer}}))
       }))
       report.backend='WebGPU';active=true
    }catch(e){abandon(e)}
 }
 const ready=boot()
 function splash(x,z,a){
    if(!active||count>=8||!(a>.001)||!isFinite(x+z+a))return
    const k=count*4
    pulse[k]=x;pulse[k+1]=z;pulse[k+2]=Math.min(.06,a*.047)
    pulse[k+3]=1/Math.pow(.182+.13*Math.min(a,1.45),2)
    count++
 }
 async function pull(x,z,id){
    const dev=device
    try{
       await reader.mapAsync(GPUMapMode.READ)
       if(dev!==device)return
       if(id>=success){
          success=id
          pixels.set(new Uint8Array(reader.getMappedRange()))
          texture.needsUpdate=true
          patch.set(x*STEP,z*STEP,1/30,1)
          report.updates++;up=true
          if((report.updates&7)===1){
             for(let i=0;i<pixels.length;i+=12)report.peak=Math.max(report.peak,Math.abs(pixels[i]-128),Math.abs(pixels[i+1]-128))
          }
       }
       reader.unmap()
    }catch(e){abandon(e)}
    finally{busy=false}
 }
 function update(x,z,dt,quality,hull){
    if(!active||dt<=0)return
    const ax=Math.round(x/STEP)-N/2,az=Math.round(z/STEP)-N/2
    if(patch.w&&(Math.abs(patch.x-ax*STEP)>12||Math.abs(patch.y-az*STEP)>12))patch.w=0
    if(quality===0||x<-177||z<-80||x>90||z>111){
       count=0;patch.w=0;previousX=-4096;life=0;return
    }
    for(let i=count-1;i>=0;i--){
       if(Math.abs(pulse[4*i]-x)>14||Math.abs(pulse[4*i+1]-z)>14){
          count--;pulse.copyWithin(4*i,4*count,4*count+4)
       }
    }
    const speed=hull?.speed||0
    if(count||Math.abs(speed)>.055)life=3.85
    if(life<=0){count=0;previousX=-4096;patch.w=0;elapsed=0;return}
    life-=dt
    elapsed=Math.min(elapsed+dt,.089)
    if(elapsed<1/FREQ)return
    if(busy){report.skipped++;return}
    try{
       const start=performance.now()
       let batch=Math.min(2,Math.floor(elapsed*FREQ))
       while(batch-->0){
          motion[0]=ax;motion[1]=az;motion[2]=ax-previousX;motion[3]=az-previousZ
          control[4]=hull?.x||0;control[5]=hull?.z||0;control[6]=hull?.yaw||0;control[7]=speed
          control.fill(0,8)
          if(count){control.set(pulse.subarray(0,4*count),8);report.steps+=count;count=0}
          device.queue.writeBuffer(params,0,mem)
          const enc=device.createCommandEncoder(),pass=enc.beginComputePass()
          pass.setPipeline(pipeline);pass.setBindGroup(0,groups[seq]);pass.dispatchWorkgroups(N/8,N/8);pass.end()
          if(batch===0)enc.copyBufferToBuffer(film,0,reader,0,BYTES)
          device.queue.submit([enc.finish()])
          previousX=ax;previousZ=az;seq^=1
          report.dispatches++;elapsed-=1/FREQ
       }
       report.started=true
       busy=true;pull(ax,az,++issued)
       report.time+=performance.now()-start
    }catch(e){abandon(e)}
 }
 return {texture,patch,ready,update,splash,report,dispose:()=>{abandon();texture.dispose()}}
}
