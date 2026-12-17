'use strict'
// Mount and boot registration in world space. The projections use the
// pressure plate from the Blender workshop and the exact supported foot
// of each animated figure. No decals hovering above slopes.
function FordImprints(T,renderer,land,opt,pack){
 const {sin,cos,min,max,abs,hypot,round,atan2}=Math
 const limit=144,records=Array.from({length:limit},()=>({birth:-100}))
 const scratch=new T.Vector3(),ahead=new T.Vector3(),savedClear=new T.Color()
 const stats={steps:[0,0,0],alive:0,changes:0,copies:0,visible:0,last:null,surface:0,landings:0}
 const history=[{},{}]
 let cursor=0,now=0,dirty=true,prev=-100,recent=-100
 const scope=new T.Vector4(0,0,1,0)
 const map=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
 map.texture.name='雨行 · 土层局部法线和压实度'
 const tile=new T.DataTexture(null,pack.width,pack.height,T.RGBAFormat)
 tile.name='压板 · 玄靴、莲履、蹄叉';tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearFilter
 const ready=(async()=>{
    const src=atob(pack.payload),bytes=new Uint8Array(src.length)
    for(let i=0;i<bytes.length;i++)bytes[i]=src.charCodeAt(i)
    const body=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
    const pixels=new Uint8Array(await new Response(body).arrayBuffer())
    if(pixels.length!==pack.width*pack.height*4)throw Error('履印高度图无法读取')
    tile.image.data=pixels;tile.needsUpdate=true
 })()
 const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,5)
 const shape=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 const poses=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
 const stamp=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
 shape.setAttribute('signet',poses);shape.setAttribute('grounding',stamp)
 const ink=new T.ShaderMaterial({
    name:'落脚 · 地表投影',depthWrite:false,depthTest:false,blending:T.NoBlending,side:T.DoubleSide,
    uniforms:{tile:{value:tile},scope:{value:scope}},
    vertexShader:`
       attribute vec4 signet,grounding;
       uniform vec4 scope;
       varying vec2 stampUV;
       varying vec4 weights;
       void main(){
          vec2 a=position.xy*grounding.xy;
          vec2 d=mat2(signet.w,-signet.z,signet.z,signet.w)*a;
          gl_Position=vec4((signet.xy+d-scope.xy)*2.*scope.z,0.,1.);
          float halfFoot=fract(grounding.z);
          stampUV=vec2((floor(grounding.z)+(halfFoot>.2?1.-uv.x:uv.x))/3.,uv.y);
          weights=vec4(signet.zw,halfFoot>.2?-1.:1.,grounding.w);
       }`,
    fragmentShader:`
       uniform sampler2D tile;
       varying vec2 stampUV;
       varying vec4 weights;
       void main(){
          vec4 s=texture2D(tile,stampUV);
          float p=(s.z-.2)*1.25;
          float f=smoothstep(.014,.147,max(abs(p),s.w));
          if(f<.001)discard;
          vec2 n=(s.xy-.50196)*vec2(weights.z,1.);
          vec2 grad=mat2(weights.y,-weights.x,weights.x,weights.y)*n;
          gl_FragColor=vec4(vec2(.5)+clamp(grad,vec2(-.5),vec2(.5)),s.z,weights.w*f);
       }`
 })
 const plane=new T.Mesh(shape,ink);plane.frustumCulled=false;world.add(plane)
 function contact(x,z,angle,id,left,load=1){
    const h=land.height(x,z)
    if(h<.024||land.onBridge(x,z)||land.pier(x,z))return
    // The wet lip of the lake and rain-softened paths take a deeper print.
    const wet=max(opt.weather.x,max(0,1-h*1.69))
    opt.stride?.land(x,z,angle,id,load,h,wet)
    const mark=records[cursor%limit]
    mark.x=x;mark.z=z;mark.angle=angle;mark.id=id;mark.left=left;mark.birth=now
    mark.weight=min(1,(id===2?.98:id===0?.89:.815)*load*(.782+.317*wet))
    mark.duration=17+wet*14+(id===2?6:0)
    recent=now;cursor++;stats.steps[id]++;stats.changes++;stats.last=mark
    dirty=true
 }
 function foot(a,person,active){
    const hist=history[person],legs=a.model.legs
    if(!legs)return
    const travel=hypot(a.x-hist.x,a.z-hist.z)
    const reset=!(travel<.864)||!active
    const planted=a.action==='land',landing=planted&&!hist.ground
    const running=a.action==='run'&&travel>.0001
    hist.x=a.x;hist.z=a.z;hist.ground=planted
    if(landing&&!reset)stats.landings++
    for(let j=0;j<legs.length;j++){
       const leg=legs[j],support=leg.inContact
       if(!reset&&(landing||running&&support&&!hist[j])){
          const foot=leg.foot
          scratch.set(0,person?-.085:-.087,person?.052:.063)
          foot.localToWorld(scratch)
          foot.getWorldDirection(ahead)
          const heading=atan2(ahead.x,ahead.z)
          contact(scratch.x,scratch.z,heading,person,leg.a>0,landing?1.39:.93+.153*a.speed)
       }
       hist[j]=support&&running&&!reset
    }
 }
 function hoof(pos,yaw,speed,side){
    contact(pos.x,pos.z,yaw,2,!!side,.895+speed*.017)
 }
 function reset(){
    for(const x of records)x.birth=-1e4
    opt.stride?.reset()
    history[0]={};history[1]={};stats.last=null;recent=-1000;dirty=true
 }
 let px=NaN,pz=NaN,init=true
 function update(x,z,t,q,dt,tale,camActive){
    const {state:s,p,q:other}=tale
    now=t
    if(abs(px-x)+abs(pz-z)>3.1)reset()
    px=x;pz=z
    if(dt>0&&!s.loading&&!s.paused){
       const active=!s.riding&&!s.mounted&&!s.movie
       foot(p,0,active&&!(p.air>.002));foot(other,1,active)
    }
    const size=[768,1536,2048][q]
    // Anchor the texels to the soil, including on every recenter. An
    // inspection lens receives extra density under the camera.
    const pixel=camActive?.00255:[.015625,.0104166666667,.0078125][q]
    const span=pixel*size,ax=round((camActive?camActive.x:x)/pixel)*pixel,az=round((camActive?camActive.z:z)/pixel)*pixel
    if(!init&&!dirty&&size===map.width&&abs(scope.z*span-1)<.001){
       if(scope.w<=0&&t-recent>40)return
       if(scope.w<=0&&abs(ax-scope.x)<span*.154&&abs(az-scope.y)<span*.154)return
       if(abs(ax-scope.x)<span*.154&&abs(az-scope.y)<span*.154&&t-prev<.148)return
    }
    if(init||size!==map.width)map.setSize(size,size)
    scope.set(ax,az,1/span,1)
    let n=0,alive=0
    for(let i=0;i<min(limit,cursor);i++){
       const m=records[(max(0,cursor-limit)+i)%limit],age=t-m.birth
       if(!(age<m.duration)||age<-.121)continue
       alive++
       if(abs(m.x-ax)>span*.516||abs(m.z-az)>span*.516)continue
       const [w,h]=pack.sizes[m.id]
       const life=min(1,max(0,(m.duration-age)/(m.duration*.62)))
       const alpha=m.weight*life*life*(3-2*life)
       poses.setXYZW(n,m.x,m.z,sin(m.angle),cos(m.angle))
       stamp.setXYZW(n,w,h,m.id+(m.left?.5:0),alpha)
       n++
    }
    stats.alive=alive;stats.visible=n;stats.surface=size
    dirty=false;prev=t
    if(!init&&!n&&alive===0){scope.w=0;return}
    const clear=renderer.autoClear,alpha=renderer.getClearAlpha(),dst=renderer.getRenderTarget(),need=renderer.shadowMap.needsUpdate
    renderer.getClearColor(savedClear)
    try{
       poses.needsUpdate=stamp.needsUpdate=true
       shape.instanceCount=max(1,n)
       if(!n){poses.setXYZW(0,ax,az,0,1);stamp.setXYZW(0,.2,.2,0,0)}
       renderer.shadowMap.needsUpdate=false;renderer.autoClear=true;renderer.setClearColor(neutral,0)
       renderer.setRenderTarget(map);renderer.render(world,cam);stats.copies++
    }finally{
       renderer.setRenderTarget(dst);renderer.autoClear=clear;renderer.shadowMap.needsUpdate=need
       renderer.setClearColor(savedClear,alpha)
    }
    init=false;scope.w=n?1:0
 }
 const neutral=new T.Color(.5,.5,.2)
 return {ready,update,hoof,reset,stats,records,map,scope,get time(){return now},uniforms:{earthPrint:{value:map.texture},soilFrame:{value:scope}}}
}
