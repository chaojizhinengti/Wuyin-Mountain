'use strict'
// Temporal reconstruction for the live camera. Geometry sees a sub-pixel
// offset but game logic, the lake mirror and saved camera poses never do.
// Accumulation is in perceptual YCoCg. The fourth channel stores eye depth
// in metres. A history fetch can therefore reject an occluded surface
// without hanging on to a second full-precision depth buffer.
function FordResolve(T,opt,plate,mat,texel,exposure){
 const available=opt.hdr&&!matchMedia('(pointer:coarse)').matches
 const field=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type:plate.texture.type,depthBuffer:false}))
 const transform=new T.Matrix4(),current=new T.Matrix4(),prev=new T.Matrix4()
 const lastEye=new T.Vector3(),lastAim=new T.Quaternion()
 const validity=new T.Vector4()
 const phases=[[1,-3],[-5,5],[7,1],[-3,-7],[-1,3],[5,-5],[-7,-1],[3,7]]
 // A low discrepancy sequence of mirrors to cancel the centroid of the
 // current sample set after eight frames. Y and X never repeat in a cycle.
 const blend=mat({previous:{value:field[1].texture},current:{value:plate.texture},
       stepUv:{value:texel},eye:{value:exposure},history:{value:validity},reproject:{value:transform}},`
 varying vec2 vUv;
 uniform sampler2D previous,current;
 uniform vec2 stepUv;
 uniform vec4 history,eye;
 uniform mat4 reproject;
 vec3 limitColor(vec3 x,vec3 lo,vec3 hi){
    vec3 center=(lo+hi)*.5;
    vec3 d=x-center;
    vec3 ratio=abs(d)/(.5*(hi-lo)+vec3(.0019,.0011,.0011));
    return center+d/max(1.,max(ratio.x,max(ratio.y,ratio.z)));
 }
 void main(){
   vec4 center=texture2D(current,vUv);
   gl_FragColor=center;
   if(history.x<.01)return;
   float z=center.w;
   vec2 m=vUv-.5;
   vec2 uv=vUv-m*(dot(m,m)*history.z);
   float zN=(1.-eye.x/max(eye.x,z))/(1.-eye.x/eye.y);
   vec4 proj=reproject*vec4(uv*2.-1.,2.*zN-1.,1.);
   if(proj.w<=0.)return;
   vec2 last=proj.xy/proj.w*.5+.5;
   vec2 off=last-.5;
   last+=off*dot(off,off)*history.w;
   if(any(greaterThan(abs(last-.5),.5-stepUv*.5)))return;
   vec4 old=textureLod(previous,last,0.);
   vec2 velocity=(last-vUv)/stepUv;
   float travel=length(velocity);
   float motion=travel/(2.8+travel);
   float nearField=1.-smoothstep(4.9,14.,z);
   float moving=smoothstep(.035,1.941,travel);
   float predicted=proj.w*z;
   float gap=abs(predicted-old.w)/max(.28,predicted);
   float occluded=smoothstep(.011+.008*motion,.10+.19*(1.-nearField),gap);
   vec2 dx=vec2(stepUv.x,0.),dy=vec2(0.,stepUv.y);
   vec3 a=textureLod(current,vUv+dx,0.).rgb,b=textureLod(current,vUv-dx,0.).rgb;
   vec3 c=textureLod(current,vUv+dy,0.).rgb,d=textureLod(current,vUv-dy,0.).rgb;
   vec3 e=textureLod(current,vUv+dx+dy,0.).rgb,f=textureLod(current,vUv+dx-dy,0.).rgb;
   vec3 g=textureLod(current,vUv-dx+dy,0.).rgb,h=textureLod(current,vUv-dx-dy,0.).rgb;
   vec3 l=min(center.rgb,min(min(a,b),min(c,d))),u=max(center.rgb,max(max(a,b),max(c,d)));
   vec3 lo=mix(l,min(l,min(min(e,f),min(g,h))),.41);
   vec3 hi=mix(u,max(u,max(max(e,f),max(g,h))),.41);
   vec3 mean=(center.rgb+a+b+c+d+e+f+g+h)*(1./9.);
   vec3 sum2=(center.rgb*center.rgb+a*a+b*b+c*c+d*d+e*e+f*f+g*g+h*h)*(1./9.);
   vec3 dev=sqrt(max(vec3(0.),sum2-mean*mean));
   // In particular reject yesterday's glowing sword at a sharp change
   // of coverage, as opaque world motion is not the velocity of a spark.
   vec3 width=dev*(1.74-.423*motion-.141*nearField);
   vec3 bounded=limitColor(old.rgb,max(lo,mean-width),min(hi,mean+width));
   vec3 jump=abs(old.xyz-center.xyz);
   float change=smoothstep(.039,.224,jump.x+.41*max(jump.y,jump.z));
   float reactive=smoothstep(.037,.189,abs(old.x-mean.x)-dev.x*.63);
   float keep=.901-.108*motion-.186*nearField*motion;
   // On a stationary camera, alternating near and distant samples are
   // coverage information (needles, hair cards, bridge rails), not an
   // object advancing into the frame. Keep more of these samples.
   float uncertain=occluded*mix(.048+.124*nearField,.764+.218*nearField,moving);
   float fast=change*(.034+.421*motion+.069*nearField);
   keep*=1.-fast;
   keep*=1.-(.43+.361*moving+.17*nearField)*reactive;
   keep*=1.-uncertain;
   bounded=mix(bounded,old.xyz,(1.-reactive)*(1.-moving)*.56*(1.-.46*nearField));
   keep*=history.y;
   gl_FragColor=vec4(mix(center.rgb,bounded,min(keep,history.x)),center.a);
 }`)
 blend.name='凝定 · 回投与遮挡剔除'
 const present=mat({resolved:{value:field[0].texture},stepUv:{value:texel}},`
 varying vec2 vUv;
 uniform sampler2D resolved;
 uniform vec2 stepUv;
 void main(){
    vec3 ink=texture2D(resolved,vUv).rgb;
    vec2 dx=vec2(stepUv.x,0.),dy=vec2(0.,stepUv.y);
    vec4 crossL=vec4(texture2D(resolved,vUv+dx).r,texture2D(resolved,vUv-dx).r,
          texture2D(resolved,vUv+dy).r,texture2D(resolved,vUv-dy).r);
    float high=max(max(crossL.x,crossL.y),max(crossL.z,crossL.w));
    float low=min(min(crossL.x,crossL.y),min(crossL.z,crossL.w));
    float amp=1.-.47*smoothstep(.112,.446,high-low);
    float edge=ink.x-dot(crossL,vec4(.25));
    ink.x+=clamp(amp*edge*.197,-.026,.026);
    vec3 rgb=vec3(ink.x+ink.y-ink.z,ink.x+ink.z,ink.x-ink.y-ink.z);
    rgb=max(rgb,vec3(0.));
    gl_FragColor=vec4(rgb*rgb,1.);
    #include <colorspace_fragment>
 }`)
 present.name='凝定 · 亮度还原'
 const stats={active:false,steps:0,restarts:0,age:0}
 let i=0,age=0,phase=0,oldKick=0,oldHurt=0,oldFov=0,oldDose=0,oldQuality=-1
 let a=0,b=0,enabled=true
 function reset(){
    age=phase=0;stats.age=0;stats.active=false
 }
 function start(cam,w,h,dt,q,kick,hurt,scale,photo,force){
    if(!available||!enabled||photo||!q||dt<=0&&!force){
       if(plate.width!==1&&q===0&&!photo&&age>0){
          plate.setSize(1,1)
          for(const f of field)f.setSize(1,1)
       }
       reset()
       return false
    }
    if(force||dt>.062||lastEye.distanceToSquared(cam.position)>1.234||Math.abs(lastAim.dot(cam.quaternion))<.992||
       Math.abs(cam.fov-oldFov)>4||oldQuality!==q||field[0].width!==w||field[0].height!==h||
       Math.abs(oldDose-scale)>.123)reset()
    plate.setSize(w,h)
    for(const f of field)f.setSize(w,h)
    const pr=cam.projectionMatrix,n=pr.elements
    current.multiplyMatrices(pr,cam.matrixWorldInverse)
    transform.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse).premultiply(prev)
    validity.set(age/(age+1),Math.max(.07,1.-1.46*Math.abs(kick-oldKick)-1.89*Math.abs(hurt-oldHurt)),kick*.012,oldKick*.012)
    oldKick=kick;oldHurt=hurt;oldDose=scale;oldFov=cam.fov;oldQuality=q
    lastEye.copy(cam.position);lastAim.copy(cam.quaternion)
    a=n[8];b=n[9]
    if(age>0&&!force){
       const offset=phases[phase++%phases.length]
       n[8]+=offset[0]*.117/w;n[9]+=offset[1]*.117/h
       cam.projectionMatrixInverse.copy(pr).invert()
    }else stats.restarts++
    return true
 }
 function draw(blit,grade){
    const target=field[i]
    blit(grade,plate)
    blend.uniforms.previous.value=field[1-i].texture
    blit(blend,target)
    present.uniforms.resolved.value=target.texture
    blit(present,null)
    prev.copy(current);i=1-i
    stats.steps++;stats.age=age=Math.min(31,age+1)
    stats.active=true
 }
 function finish(cam,force){
    const pr=cam.projectionMatrix,n=pr.elements
    n[8]=a;n[9]=b;cam.projectionMatrixInverse.copy(pr).invert()
    if(force)reset()
 }
 return {available,start,draw,finish,stats,reset,prepare:available?[[blend,field[0]],[present,null]]:[],
    set enabled(value){enabled=!!value;if(!enabled)reset()},get enabled(){return available&&enabled}}
}
