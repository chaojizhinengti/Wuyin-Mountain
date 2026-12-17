'use strict'
// A second camera renders only the half-space above the lake. Refraction
// depths use the same elevation samples as locomotion and shore vegetation.
function FordWater(T,scene,L,opt){
 const {abs,min,max,hypot}=Math
 const mirror=new T.PerspectiveCamera(),projection=new T.Matrix4(),reflectPos=new T.Vector3(),forward=new T.Vector3(),target=new T.Vector3()
 const plane=new T.Plane(),up=new T.Vector3(0,1,0),clip=new T.Vector4(),q=new T.Vector4()
 const floatRT=opt.hdr?T.HalfFloatType:T.UnsignedByteType
 const env=new T.WebGLRenderTarget(576,324,{type:floatRT,depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const rings=Array.from({length:7},()=>new T.Vector4(0,0,-60,0))
 let cursor=0
 function step(x,z,amp=1){
    rings[cursor++%rings.length].set(x,z,0,amp)
    waves.splash(x,z,amp)
 }
 const u={skyTick:{value:opt.weather},eye:{value:projection},lake:{value:env.texture},flow:{value:opt.tex.breeze},lightDir:{value:opt.sun},tm:{value:0},rings:{value:rings},ready:{value:0}}
 const lens=FordTransmission(T,u,floatRT,opt)
 const shader=new T.ShaderMaterial({
   name:'墨湖 · 倒影',uniforms:u,transparent:true,depthWrite:true,blending:T.NoBlending,
   vertexShader:`
     uniform mat4 eye;
     attribute float depth;
     varying float vDepth;
     varying vec3 wpos;
     varying vec4 proj;
     void main(){
        vDepth=depth;wpos=position;
        proj=eye*vec4(position,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
      uniform sampler2D lake,flow,waves;
      uniform vec4 patchOrigin,skyTick;
      uniform float tm,ready;
      uniform vec3 lightDir;
      uniform vec4 rings[7];
      varying float vDepth;
      varying vec3 wpos;
      varying vec4 proj;
      ${lens.optics}
      float sat(float a){return clamp(a,0.,1.);}
      void main(){
        vec3 e=cameraPosition-wpos;
        float d=length(e);
        vec3 v=e/d;
        vec2 p=wpos.xz;
        vec2 move=vec2(.021,-.017)*tm;
        vec3 rip=texture2D(flow,p*.029-move*.406).rgb;
        vec3 n1=texture2D(flow,p*vec2(.116,.146)-move+.24*rip.rg).rgb;
        vec3 n2=texture2D(flow,p.yx*vec2(.176,.254)+move*1.4).rgb;
        vec2 ripple=(n1.rg+n2.gr-1.)*.114+(rip.rg-.5)*.084;
        float foam=0.;
        for(int i=0;i<7;i++){
            float age=rings[i].z;
            if(age>=0.&&age<1.85){
               vec2 dv=p-rings[i].xy;
               float r=length(dv);
               float phase=r-age*1.44;
               float tail=exp(-age*2.-abs(phase)*8.)*rings[i].w;
               ripple+=dv/max(r,.015)*sin(phase*25.)*.47*tail;
               foam+=tail*1.2;
            }
        }
        vec2 f=(p-patchOrigin.xy)*patchOrigin.z;
        vec2 edgeXY=min(f,1.-f);
        float sim=patchOrigin.w*smoothstep(.025,.106,min(edgeXY.x,edgeXY.y));
        if(sim>0.){
           vec4 pulse=texture2D(waves,f);
           vec2 slope=(pulse.rg-vec2(128./255.))*.702;
           ripple+=sim*slope*1.03;
           foam+=sim*pulse.b*(.676+.635*rip.b);
        }
        float storm=skyTick.x,moon=skyTick.y;
        if(storm>.002){
           vec2 cell=1.34*p;
           vec2 off=fract(cell)-.5;
           vec3 hash=texture2D(flow,(floor(cell)+.5)/64.).rgb;
           off+=.269*(hash.rg-.5);
           float rr=length(off),age=fract(hash.b*9.9+tm*1.863);
           float ring=(1.-smoothstep(.009,.036,abs(rr-age*.386)))*(1.-age)*storm;
           ripple+=off*(ring*.178*exp(-.068*d));
           foam+=ring*.186*exp(-.094*d);
           ripple*=1.+.51*storm;
        }
        ripple*=1.-.69*smoothstep(24.,137.,d);
        vec3 n=normalize(vec3(ripple.x,1.,ripple.y));
        float vd=sat(dot(v,n));
        float F=reflectance(vd);
        vec2 uv=proj.xy/max(.0001,proj.w)*.5+.5;
        uv+=vec2(ripple.x,-ripple.y)*vec2(.124,.224)*(.47+.56*sat(vDepth));
        float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
        vec3 mirror=mix(mix(vec3(.375,.559,.678),vec3(.039,.089,.179),moon),texture2D(lake,clamp(uv,.001,.999)).rgb,ready*smoothstep(0.,.041,edge));
        float column=max(vDepth+.044,0.)/max(vd,.15);
        vec3 scatter=mix(vec3(.023,.157,.14),vec3(.011,.061,.067),smoothstep(0.,8.,column));
        vec3 stones=vec3(.176,.163,.103)*(.56+1.08*n1.b);
        vec3 trans=exp(-vec3(.94,.59,.37)*column);
        vec3 water=mix(scatter,stones,trans);
        float sun=pow(sat(dot(normalize(v+lightDir),n)),812.);
        float glint=pow(sat(dot(reflect(-v,n),lightDir)),76.);
        float cap=1.-smoothstep(.018,.225,abs(vDepth+.13*rip.b+.08*sin(.28*p.x+tm*.81)));
        water=submerged(water,n,v,storm,moon,d,cap);
        water*=mix(vec3(1.),vec3(.215,.274,.387),moon);
        water=mix(water,water*vec3(.639,.786,.941),storm);
        vec3 rgb=mix(water,mirror,F)+mix(vec3(1.,.781,.46),vec3(.254,.584,.93),moon)*
               (5.63*sun+.45*glint)*(.54+.92*rip.b)*(1.-.94*storm-.39*moon);
        rgb+=vec3(.37,.46,.429)*(foam+cap*smoothstep(.39,.73,n2.b));
        rgb=mix(rgb,mix(vec3(.521,.65,.722),vec3(.031,.071,.128),moon),1.-exp(-.0013*d));
        gl_FragColor=vec4(rgb,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
 })
 const geo=new T.PlaneGeometry(238,164,238,164)
 geo.rotateX(-Math.PI/2);geo.translate(-44,0,14)
 // Bathymetry determines both the shoreline and attenuation below the surface.
 const a=geo.attributes.position,depth=[]
 for(let i=0;i<a.count;i++)depth.push(-L.height(a.getX(i),a.getZ(i)))
 geo.setAttribute('depth',new T.Float32BufferAttribute(depth,1))
 const waves=FordRipples(T,geo.getAttribute('depth').array)
 u.waves={value:waves.texture};u.patchOrigin={value:waves.patch}
 let visible=[]
 for(let j=0;j<geo.index.count;j+=3){
    const a=geo.index.getX(j),b=geo.index.getX(j+1),c=geo.index.getX(j+2)
    if(max(depth[a],depth[b],depth[c])>-.001)visible.push(a,b,c)
 }
 geo.setIndex(visible)
 const lake=new T.Mesh(geo,shader)
 lake.name='听潮湖';lake.renderOrder=-10000;lake.onBeforeRender=lens.before;scene.add(lake)
 const lastPos=new T.Vector3(1e5,1e5,1e5),lastF=new T.Vector3()
 const lastProj=new T.Matrix4()
 let budget=0,counter=0,active=false,preset=-1,prevFov=0,age=0,far=0
 const frustum=new T.Frustum(),pv=new T.Matrix4()
 // Exact bounds of the submitted shoreline triangles, grouped into
 // six-metre cells. A bounding box of the whole plane includes dry valleys.
 const cells=new Map(),point=new T.Vector3()
 for(let i=0;i<visible.length;i+=3){
    const id=Math.floor((a.getX(visible[i])+166)/6)+64*Math.floor((a.getZ(visible[i])+70)/6)
    let box=cells.get(id)
    if(!box)cells.set(id,box=new T.Box3())
    for(let k=0;k<3;k++)box.expandByPoint(point.fromBufferAttribute(a,visible[i+k]))
 }
 const sections=Array.from(cells.values(),box=>box.expandByScalar(.082))
 cells.clear()
 const probes={enabled:true,issued:0,finished:0,blocked:0,reused:0,checks:0,
    sections:sections.length,hidden:false,saves:0,bypassed:0}
 const wait=[],free=[],anchor=new T.Vector3(),prior=new T.Quaternion()
 let pending=null,frame=0,quiet=0,probeGfx=null,serial=0,test=false,reuse=false
 function nextProbe(renderer,cam,dt,force){
    frame++;reuse=test=false
    if(!probes.enabled||!renderer.capabilities.isWebGL2||force||dt<=0||cam.userData.observe){
       quiet=0;serial++;return
    }
    const gl=renderer.getContext()
    const steady=anchor.distanceToSquared(cam.position)<.0081&&Math.abs(prior.dot(cam.quaternion))>.999989
    if(!steady){
       anchor.copy(cam.position);prior.copy(cam.quaternion);quiet=0;serial++
    }
    // Asynchronous visibility against the real opaque depth. This never
    // stalls the CPU waiting for a query and never skips the water surface.
    while(wait.length&&frame-wait[0].n>=2){
       const it=wait[0]
       if(!gl.getQueryParameter(it.q,gl.QUERY_RESULT_AVAILABLE))break
       const seen=gl.getQueryParameter(it.q,gl.QUERY_RESULT)
       wait.shift();free.push(it);probes.finished++
       if(!seen)probes.blocked++
       if(serial===it.id)quiet=seen?0:Math.min(4,quiet+1)
    }
    reuse=quiet>=2
    probes.hidden=reuse
    if(reuse)probes.reused++
    test=steady&&wait.length<3&&(frame%(reuse?2:5)===0)
 }
 lake.onBeforeRender=function(renderer,scene,cam){
    if(!reuse)lens.before(renderer,scene,cam)
    else probes.bypassed++
    if(!test||pending)return
    const gl=renderer.getContext(),it=free.pop()||{q:gl.createQuery()}
    if(!it.q)return
    gl.beginQuery(gl.ANY_SAMPLES_PASSED,it.q)
    pending=it;probeGfx=gl;it.n=frame;it.id=serial
    probes.issued++
 }
 lake.onAfterRender=function(){
    if(pending){
       probeGfx.endQuery(probeGfx.ANY_SAMPLES_PASSED)
       wait.push(pending);pending=null
    }
 }
 function update(renderer,cam,t,dt,quality,force=false){
    u.tm.value=t
    for(const r of rings)if(r.z>=0&&r.z<2)r.z+=dt
    const x=cam.position.x,z=cam.position.z
    const dist=min(hypot(max(0,abs(x+22)-71),max(0,abs(z-51)-18)),hypot(max(0,abs(x+106)-37),max(0,abs(z-3)-41)))
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    lake.visible=force||(dist<205&&sections.some(s=>frustum.intersectsBox(s)))
    probes.checks++
    if(!lake.visible){active=false;serial++;quiet=0;reuse=test=false;return}
    nextProbe(renderer,cam,dt,force)
    if(preset!==quality){
       preset=quality;force=true
       const w=[360,512,832][quality]
       env.setSize(w,Math.round(w/1.77))
    }
    cam.getWorldDirection(forward)
    age+=dt
    const moving=lastPos.distanceToSquared(cam.position)>.168||lastF.dot(forward)<.9986||abs(prevFov-cam.fov)>.65
    if(!force&&active&&!moving){
       if(reuse){probes.saves++;return}
       const still=lastPos.distanceToSquared(cam.position)<.002&&lastF.dot(forward)>.999976&&abs(prevFov-cam.fov)<.02
       const rate=quality===2?.034:opt.stress?.069:.041
       if(age<(dist>61?.176:still&&quality<2?rate*1.37:rate))return
    }
    active=true;counter++;age=0
    prevFov=cam.fov;lastPos.copy(cam.position);lastF.copy(forward)
    mirror.copy(cam,false)
    reflectPos.copy(cam.position);reflectPos.y*=-1
    target.copy(forward);target.y*=-1;target.add(reflectPos)
    mirror.position.copy(reflectPos)
    mirror.up.set(0,1,0).applyQuaternion(cam.quaternion);mirror.up.y*=-1
    mirror.lookAt(target);mirror.updateMatrixWorld(true)
    const pm=mirror.projectionMatrix
    // Oblique near-plane projection in reflected camera coordinates.
    plane.set(up,-.018).applyMatrix4(mirror.matrixWorldInverse)
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    const e=pm.elements
    q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    clip.multiplyScalar(2/clip.dot(q));e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.00009;e[14]=clip.w
    mirror.projectionMatrixInverse.copy(pm).invert()
    projection.multiplyMatrices(pm,mirror.matrixWorldInverse)
    const old=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate
    try{
       lake.visible=false
       renderer.shadowMap.needsUpdate=false
       renderer.setRenderTarget(env)
       renderer.render(scene,mirror)
       u.ready.value=1
    }finally{
       lake.visible=true
       renderer.setRenderTarget(old)
       renderer.shadowMap.needsUpdate=shadow
    }
 }
 return {mesh:lake,probes,update,step,waves,transmission:lens.report,swimmers:lens.swimmers,get draws(){return counter},get texture(){return env.texture}}
}
