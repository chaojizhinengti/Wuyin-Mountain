'use strict'
// Local occlusion that the world shadow cache cannot resolve. The search
// is carried out in metric eye space. Projected pixel footprints govern
// bias, reach, and rejection across silhouettes.
function FordOcclusion(T,opt,base,mat,baseU,focus,start){
 const target=new T.WebGLRenderTarget(2,2,{type:base.texture.type,depthBuffer:false})
 target.texture.name='隙影 · 半球遮蔽、接触阴影、邻色'
 const screen=new T.Vector4(),sunEye=new T.Vector3(),budget=new T.Vector4()
 const amount={value:1}
 const gather=mat({...baseU,screenShape:{value:screen},localSun:{value:sunEye},horizon:{value:budget},skyTick:{value:opt.weather}},start+`
 uniform vec4 screenShape,skyTick,horizon;
 uniform vec3 localSun;
 vec3 positionAt(vec2 uv){
    float z=metres(depth(uv));
    return vec3((uv*2.-1.+screenShape.zw)*screenShape.xy,-1.)*z;
 }
 vec3 axisToward(vec3 p,vec2 uv,vec2 delta){
    vec3 a=p-positionAt(uv-delta),b=positionAt(uv+delta)-p;
    return abs(a.z)<abs(b.z)?a:b;
 }
 // Use the most obscuring horizon in each sector. A twig sampled at
 // several distances is still one occluder, even at grazing angles.
 vec2 shade(vec3 p,vec3 n,vec2 uv,vec2 direction,float jitter,float radius,float falloff){
    float maximum=0.,warm=0.;
    vec2 source=uv;
    for(int j=0;j<5;j++){
       if(float(j)>=horizon.x)break;
       float s=(float(j)+.493+.42*jitter)/horizon.x;
       float dr=1.12+radius*s*s;
       vec2 st=uv+round(direction*dr)*px;
       vec3 sampleP=positionAt(st)-p;
       float d2=max(1.e-8,dot(sampleP,sampleP));
       float cosine=max(0.,dot(n,sampleP)*inversesqrt(d2)-.082);
       float strength=cosine*(1.-smoothstep(.027,1.,d2*falloff));
       if(strength>maximum){maximum=strength;source=st;}
    }
    if(maximum>.058){
       vec3 c=textureLod(src,source,0.).rgb;
       warm=clamp((c.r-c.b)*2.7,-.75,.75)*maximum;
    }
    return vec2(maximum,warm);
 }
 float contact(vec3 p,vec3 n,float pxWidth,float seed,float range){
    float ndl=dot(n,localSun);
    if(ndl<.087||skyTick.x>.935||skyTick.y>.95)return 0.;
    vec3 origin=p+n*(.00156+pxWidth*1.16);
    float sk=0.;
    for(int i=0;i<10;i++){
       if(float(i)>=horizon.z)break;
       float f=(float(i)+.656+.361*seed)/horizon.z;
       vec3 point=origin+localSun*(range*f*(.163+.837*f));
       if(point.z>-.174)break;
       vec2 tc=.5-.5*(point.xy/(point.z*screenShape.xy)+screenShape.zw);
       if(max(abs(tc.x-.5),abs(tc.y-.5))>.493)break;
       float z=-point.z-metres(depth(tc));
       float hit=smoothstep(.001+pxWidth,.0023+2.26*pxWidth,z);
       float edge=range*(.068+.371*f)+pxWidth*2.;
       hit*=1.-smoothstep(edge,edge*1.62,z);
       sk=max(sk,hit*(1.-.831*f*f));
    }
    return sk*smoothstep(.087,.364,ndl)*(1.-.935*skyTick.x-.94*skyTick.y);
 }
 void main(){
    vec2 uv=(floor(vUv/px)+.5)*px;
    vec3 p=positionAt(uv);
    float z=-p.z;
    float code=log2(1.+z)*.09375;
    if(z>57.||z<.22){gl_FragColor=vec4(0.,0.,.5,code);return;}
    vec3 a=axisToward(p,uv,vec2(px.x,0.));
    vec3 b=axisToward(p,uv,vec2(0.,px.y));
    vec3 n=normalize(cross(a,b));
    float diameter=max(.000079,2.*screenShape.y*px.y*z);
    float lengthM=mix(.146,.793,smoothstep(1.,9.18,z));
    float f=1.-smoothstep(24.,57.,z);
    float radius=clamp(lengthM/diameter,4.2,43.);
    float falloff=1./(lengthM*lengthM);
    float noise=rnd(gl_FragCoord.xy+vec2(.7548,.5698)*horizon.w);
    float phi=(.27+.87*noise)*3.14159265/horizon.y;
    float angle=3.14159265/horizon.y;
    vec2 dir=vec2(cos(phi),sin(phi));
    mat2 spin=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
    vec2 integral=vec2(0.);
    for(int i=0;i<4;i++){
       if(float(i)>=horizon.y)break;
       integral+=shade(p,n,uv,dir,noise,radius,falloff);
       integral+=shade(p,n,uv,-dir,1.-noise,radius,falloff);
       dir=spin*dir;
    }
    integral*=.5/horizon.y;
    float shadow=contact(p,n,diameter,noise,lengthM*.714)*f;
    gl_FragColor=vec4(integral.x*f,shadow,clamp(.5+integral.y,0.,1.),code);
 }`)
 gather.name='近身遮光 · 视空间'
 const sliceSize=new T.Vector2()
 const soften=mat({slice:{value:target.texture},sliceSize:{value:sliceSize}},`
 varying vec2 vUv;
 uniform vec2 sliceSize;
 uniform sampler2D slice;
 vec3 gather(vec2 offset,float z,inout float sum,float weight){
    vec4 sampleH=textureLod(slice,vUv+offset*sliceSize,0.);
    float delta=(sampleH.w-z)*108.;
    float k=weight/(1.+delta*delta*2.71);
    sum+=k;
    return k*sampleH.xyz;
 }
 void main(){
    vec4 c=textureLod(slice,vUv,0.);
    float w=1.;
    vec3 v=c.xyz;
    v+=gather(vec2(0.,-1.),c.w,w,.758);
    v+=gather(vec2(0.,1.),c.w,w,.758);
    v+=gather(vec2(1.,0.),c.w,w,.758);
    v+=gather(vec2(-1.,0.),c.w,w,.758);
    v+=gather(vec2(-1.,-1.),c.w,w,.438);
    v+=gather(vec2(1.,-1.),c.w,w,.438);
    v+=gather(vec2(-1.,1.),c.w,w,.438);
    v+=gather(vec2(1.,1.),c.w,w,.438);
    gl_FragColor=vec4(v/w,c.w);
 }`)
 soften.name='隙影 · 轮廓保护'
 const blurred=target.clone()
 const uniforms={contactLayer:{value:blurred.texture},contactStrength:amount}
 const shader=`
 uniform sampler2D contactLayer;
 uniform float contactStrength;
 vec3 localShade(vec3 source,vec2 uv,float z){
    vec4 info=textureLod(contactLayer,uv,0.);
    float diff=abs(info.w-log2(1.+z)*.09375);
    float confidence=1.-smoothstep(.004,.039,diff);
    float gain=confidence*contactStrength;
    float eye=mix(.42,1.,smoothstep(.88,3.98,z));
    float cushion=1.-smoothstep(.027,.931,lum(source));
    float shade=min(.731,info.x*eye*(.72+.37*cushion));
    shade=1.-(1.-shade)*(1.-.267*eye*info.y);
    vec3 bounce=vec3(.126,.023,-.084)*(info.z-.5);
    vec3 response=1.-shade*vec3(.973,.995,1.034)+bounce;
    return source*mix(vec3(1.),response,gain);
 }
 `
 function draw(pass,cam,q,k,force){
    if(!force&&(!q||amount.value<=0))return
    const fine=q>1||k>0
    const div=fine?2:2.43
    const width=Math.max(12,Math.min(fine?1220:772,Math.round(base.width/div)))
    const height=Math.max(12,Math.round(width*base.height/base.width))
    target.setSize(width,height);blurred.setSize(width,height)
    sliceSize.set(1/width,1/height)
    const pr=cam.projectionMatrix.elements
    screen.set(1/pr[0],1/pr[5],pr[8],pr[9])
    sunEye.copy(opt.sun).transformDirection(cam.matrixWorldInverse)
    budget.set(fine?5:3,fine?3:2,fine?10:opt.stress?4:6,k>0?k-1:0)
    pass(gather,target);pass(soften,blurred)
 }
 return {uniforms,shader,amount,gather,target,blurred,soften,draw}
}
