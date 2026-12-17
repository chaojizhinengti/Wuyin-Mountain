'use strict'
// Direct sunlight travels over the entire sculpted valley. For every metre
// of the XZ grid store the altitude of the last blocked ray and the distance
// to its occluder. Both the surface shader and the volume consult the same
// projected umbra. The fourth channel integrates the cosine-weighted sky.
function FordSunPath(T,land,opt){
 const N=land.N,S=N*N
 const direction=[opt.sun.x/-opt.sun.z,opt.sun.y/-opt.sun.z]
 const pixels=new Uint8Array(S*4)
 const map=new T.DataTexture(pixels,N,N,T.RGBAFormat,T.UnsignedByteType)
 map.minFilter=map.magFilter=T.LinearFilter
 map.name='天光 · 山脊投影与天空可见度'
 const stats={path:'',ms:0,meanSky:0,blocked:0,road:0,rays:0}
 const offsets=[]
 // Sample dense near-field slopes and sparse distant ranges. The integral
 // of cos(theta) over each visible meridian is 1 / (1 + tan(horizon)^2).
 for(let j=0;j<12;j++)for(const d of [3,6,11,19,31,51,82,129]){
    const a=Math.PI*(j+.5)/6
    const x=Math.round(d*Math.cos(a)),z=Math.round(d*Math.sin(a))
    offsets.push(x,z,1/Math.hypot(x,z),0)
 }
 const arc=Float32Array.from(offsets)
 const start=performance.now()
 const kernel=`
 @group(0) @binding(0) var<storage,read> terrain:array<f32>;
 @group(0) @binding(1) var<storage,read> arcs:array<vec4f>;
 @group(0) @binding(2) var<storage,read_write> field:array<u32>;
 @compute @workgroup_size(8,8)
 fn insolate(@builtin(global_invocation_id) id:vec3u){
    let n=i32(arcs[0].z);
    let x=i32(id.x);let z=i32(id.y);
    if(x>=n || z>=n){return;}
    let i=u32(x+z*n);
    var edge=-16.;var dist=0;
    var step=1;
    loop{
       if(step>z){break;}
       let xx=f32(x)+arcs[0].x*f32(step);
       if(xx<0. || xx>=f32(n-1)){break;}
       let k=i32(xx)+(z-step)*n;
       let h=mix(terrain[k],terrain[k+1],fract(xx))-arcs[0].y*f32(step);
       if(h>edge){edge=h;dist=step;}
       step+=select(3,select(2,1,step<64),step<163);
    }
    var sky=0.;
    let base=terrain[i]+1.58;
    for(var a=1;a<97;a+=8){
       var slope=0.;
       for(var j=0;j<8;j++){
          let m=arcs[a+j];
          let u=x+i32(m.x);let v=z+i32(m.y);
          if(min(u,v)<0 || max(u,v)>=n){break;}
          slope=max(slope,(terrain[u+v*n]-base)*m.z);
       }
       sky+=1./(1.+slope*slope);
    }
    let height=u32(clamp(floor((edge+16.)*256.+.5),0.,65535.));
    let spread=u32(min(255,(dist+1)/2));
    let env=u32(min(255.,floor(sky*21.25+.5)));
    field[i]=(height>>8u) | ((height & 255u)<<8u) | (spread<<16u) | (env<<24u);
 }`
 async function bake(){
    if(globalThis.FordSafeStart||!navigator.gpu)throw Error('adapter')
    const adapter=await navigator.gpu.requestAdapter()
    if(!adapter||adapter.info?.isFallbackAdapter)throw Error('adapter')
    const d=await adapter.requestDevice()
    d.addEventListener('uncapturederror',e=>{stats.message=e.error.message.slice(0,160);e.preventDefault()})
    try{
       d.pushErrorScope('validation')
       const module=d.createShaderModule({code:kernel})
       const pipe=await d.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'insolate'}})
       const U=GPUBufferUsage
       const buf=(size,usage)=>d.createBuffer({size,usage})
       const input=data=>{
          const b=buf(data.byteLength,U.STORAGE|U.COPY_DST)
          d.queue.writeBuffer(b,0,data)
          return b
       }
       const out=buf(4*S,U.STORAGE|U.COPY_SRC),read=buf(4*S,U.MAP_READ|U.COPY_DST)
       const rays=input(Float32Array.from([...direction,N,0,...offsets]))
       const group=d.createBindGroup({layout:pipe.getBindGroupLayout(0),
         entries:[input(land.base),rays,out].map((buffer,binding)=>({binding,resource:{buffer}}))})
       const e=d.createCommandEncoder(),pass=e.beginComputePass()
       pass.setPipeline(pipe);pass.setBindGroup(0,group)
       pass.dispatchWorkgroups(Math.ceil(N/8),Math.ceil(N/8))
       pass.end();e.copyBufferToBuffer(out,0,read,0,4*S)
       d.queue.submit([e.finish()])
       const invalid=await d.popErrorScope()
       if(invalid)throw invalid
       await read.mapAsync(GPUMapMode.READ)
       const result=new Uint8Array(read.getMappedRange()).slice()
       read.unmap()
       if(!result[3]||!result[S*2+1]||stats.message)throw Error('incomplete')
       return result
    }finally{d.destroy()}
 }
 function cpu(height,N,dir,arc){
    const {min,max,round,floor}=Math
    const out=new Uint8Array(N*N*4),slope=dir[0],rise=dir[1]
    for(let z=0,i=0;z<N;z++)for(let x=0;x<N;x++,i++){
       let top=-16,dist=0,sky=0
       // Ascending row order matches the GPU reference, including at cliffs.
       for(let d=1;d<=z;d+=d<64?1:d<163?2:3){
          const xx=x+d*slope
          if(xx<0||xx>=N-1)break
          const ix=floor(xx),k=ix+(z-d)*N
          const value=height[k]+(height[k+1]-height[k])*(xx-ix)-d*rise
          if(value>top){top=value;dist=d}
       }
       for(let a=0;a<arc.length;a+=32){
          let tan=0
          for(let k=a;k<a+32;k+=4){
             const u=x+arc[k],v=z+arc[k+1]
             if(u<0||v<0||u>=N||v>=N)break
             tan=max(tan,(height[u+v*N]-height[i]-1.58)*arc[k+2])
          }
          sky+=1/(1+tan*tan)
       }
       const y=round(min(65535,(top+16)*256))
       out[i*4]=y>>>8;out[i*4+1]=y&255
       out[i*4+2]=min(255,round(.5*dist))
       out[i*4+3]=round(sky*21.25)
    }
    return out
 }
 async function fallback(){
    let url,task
    try{
       const text=cpu.toString()+'\nonmessage=({data})=>{const out=cpu(...data);postMessage(out,[out.buffer])}'
       url=URL.createObjectURL(new Blob([text],{type:'text/javascript'}))
       task=new Worker(url)
       const data=await new Promise((yes,no)=>{
          task.onmessage=({data})=>yes(data)
          task.onerror=e=>{e.preventDefault();no(e)}
          task.postMessage([land.base,N,direction,arc])
       })
       stats.path='Worker';return data
    }catch{
       stats.path='CPU';return cpu(land.base,N,direction,arc)
    }finally{task?.terminate();if(url)URL.revokeObjectURL(url)}
 }
 const ready=(async()=>{
    let v
    try{v=await bake();stats.path='WebGPU'}
    catch(e){if(e.message!=='adapter')stats.message=String(e.message).slice(0,180);v=await fallback()}
    pixels.set(v);map.needsUpdate=true
    let f=0,n=0,h=0
    for(let i=0;i<S;i++){
       const top=v[4*i]+v[4*i+1]/256-16
       const shadow=top-land.base[i]>.39
       stats.meanSky+=v[4*i+3]
       f+=shadow
       if(land.dist[i]<4.5){n++;h+=shadow}
    }
    stats.blocked=f/S;stats.road=h/Math.max(1,n)
    stats.meanSky/=S*255;stats.rays=S*12
    stats.ms=Math.round(performance.now()-start)
 })()
 const shader=`
 uniform sampler2D ridgeMap;
 vec2 ridgeVisibility(vec3 worldPt){
    vec4 h=textureLod(ridgeMap,(worldPt.xz+320.5)/641.,0.);
    float ridge=dot(h.rg,vec2(255.,.99609375))-16.;
    float radius=.219+2.917*h.b;
    float lit=smoothstep(-radius,radius,worldPt.y-ridge+.126);
    return vec2(mix(lit,1.,smoothstep(309.,320.,max(abs(worldPt.x),abs(worldPt.z)))),h.a);
 }
`
 function uniform(){return {value:map}}
 // Modify the first directional light only. Retain the original material's
 // vertex deformation, local PCF shadows and view-dependent BRDF.
 const materials=new WeakSet()
 function illuminate(m){
    if(!m||materials.has(m)||!m.isMeshStandardMaterial)return
    materials.add(m)
    const before=m.onBeforeCompile,signature=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>signature+'|ridge1'
    m.onBeforeCompile=function(s,r){
       before.call(this,s,r)
       if(!s.fragmentShader.includes('#include <lights_fragment_begin>'))return
       const sun=T.ShaderChunk.lights_fragment_begin.replace(
         'getDirectionalLightInfo( directionalLight, directLight );',
         `getDirectionalLightInfo( directionalLight, directLight );
        #if UNROLLED_LOOP_INDEX == 0
          vec3 pathPosition=cameraPosition+(vec4(geometryPosition,0.)*viewMatrix).xyz;
          vec2 pathLight=ridgeVisibility(pathPosition);
          directLight.color*=mix(vec3(.179,.237,.351),vec3(1.),pathLight.x);
        #endif`)
       s.uniforms.ridgeMap=uniform()
       s.fragmentShader=shader+s.fragmentShader.replace('#include <lights_fragment_begin>',sun)
    }
 }
 return {map,stats,ready,shader,uniform,illuminate,reference:()=>cpu(land.base,N,direction,arc)}
}
