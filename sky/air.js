'use strict'
// Integration along the camera ray, in metres. The red channel stores the
// amount of out-scattering. Green and blue hold sun and lamp in-scattering.
// Use log linear depth for bilateral reconstruction at full resolution.
function FordAir(T,opt,weather,base,mat,baseU,skyU,lightView,start){
 const buffer=new T.WebGLRenderTarget(2,2,{type:base.texture.type,depthBuffer:false})
 buffer.texture.name='清岚 · 散射与透射'
 const quality={value:0},dose={value:1},phase={value:0}
 const field={value:null},baked={value:0}
 const u={...baseU,...skyU,fogCount:quality,fogFrame:phase,cloudField:field,bakedCloud:baked,
   groundAtlas:{value:weather.altitude},worldLamp:{value:weather.radiance},
   occludeMap:{value:null},lightView:{value:lightView}}
 const media=mat(u,start+opt.solar.shader+`
 uniform mat4 ndcToWorld,lightView;
 uniform highp sampler3D cloudField,worldLamp;
 uniform sampler2D groundAtlas,occludeMap;
 uniform vec3 eyeWorld;
 uniform vec4 skyTick;
 uniform float fogCount,fogFrame,bakedCloud;
 float localSun(vec3 p){
    vec3 edge=abs(p-.5);
    float radius=max(max(edge.x,edge.y),edge.z);
    if(radius>=.498)return 1.;
    vec4 packedDepth=textureLod(occludeMap,p.xy,0.);
    float z=dot(packedDepth,vec4(5.93718e-8,1.519919e-5,.00389099121,.99609375));
    float sun=smoothstep(-.00036,.00096,z-p.z);
    return mix(sun,1.,smoothstep(.346,.498,radius));
 }
 vec4 air(vec3 p){
    vec4 a=textureLod(cloudField,p,0.);
    if(bakedCloud<.5){
    vec4 k=vec4(textureLod(cloudField,.121*p,0.).r,
       textureLod(cloudField,.16*p+vec3(.4,.8,.1),0.).r,
       textureLod(cloudField,.334*p+vec3(.3,.1,.5),0.).r,
       textureLod(cloudField,.72*p+vec3(.1,.274,.7),0.).r);
    a=.5+(k-.5)*.512;
    }
    return a;
 }
 void main(){
    float raw=depth(vUv);
    float cameraZ=metres(raw);
    vec4 ws=ndcToWorld*vec4(vUv*2.-1.,raw*2.-1.,1.);
    vec3 path=ws.xyz/ws.w-eyeWorld;
    float rayLength=length(path);
    vec3 dir=path/max(.001,rayLength);
    float reach=min(rayLength,264.);
    float invCount=1./fogCount;
    float h=0.,direct=0.,lamp=0.,transmittance=1.;
    float wind=skyTick.z;
    float rain=skyTick.x,night=skyTick.y;
    float scatter=rnd(gl_FragCoord.xy+vec2(.754877,.56984)*fogFrame)*.41+.295;
    vec3 origin=(lightView*vec4(eyeWorld,1.)).xyz;
    vec3 litDirection=(lightView*vec4(dir,0.)).xyz;
    if(cameraZ>2.6){
       for(int i=0;i<32;i++){
          if(float(i)>=fogCount)break;
          float t=(float(i)+1.)*invCount;
          float d=t*(.321+.679*t)*reach;
          float ds=d-h;
          float r=h+ds*scatter;
          h=d;
          if(r<2.24)continue;
          vec3 pt=eyeWorld+r*dir;
          if(pt.y<-.17||pt.y>129.)continue;
          vec2 aperture=ridgeVisibility(pt);
          vec2 uv=(pt.xz+320.5)/641.;
          vec4 atlas=textureLod(groundAtlas,uv,0.);
          float ground=dot(atlas.rg,vec2(256.,1.))*(255./349.)-12.;
          float above=max(0.,pt.y-ground);
          float cover=smoothstep(.062,2.4,above);
          float open=mix(aperture.y,1.,smoothstep(3.62,49.,above));
          vec3 cloudUVW=pt*vec3(.00427,.0148,.00538)-wind*vec3(.00136,.000086,-.00067);
          vec4 n=air(cloudUVW);
          float windbreak=.683*n.r+.317*n.g;
          float bank=smoothstep(.431,.698,windbreak+.088*(n.a-.4));
          float horizontal=exp(-max(.0,pt.y-5.)*.0141);
          float depthFall=exp(-.29*above);
          float haze=.00133*(.48+.52*horizontal);
          // Moist banks follow the valley floor. A suspended layer pools
          // over the lake, and denser spray forms below the waterfall.
          float shallow=exp(-abs(pt.y-1.58-n.g*1.76)*.628);
          float fogBank=(.0017+.0131*bank)*shallow;
          float low=.00578*(.361+bank)*depthFall*(1.-.59*atlas.a);
          vec3 spray=(pt-vec3(-51.,4.1,24.76))*vec3(.096,.166,.127);
          float plume=.024*exp(-dot(spray,spray))*(.41+1.17*n.b);
          float saddle=exp(-abs(pt.y-25.-16.*(n.r-.55))*.19);
          float distant=.0056*saddle*bank*smoothstep(39.,114.,r);
          float rainFog=rain*(.0031+.00159*windbreak)*(.493+.507*horizontal);
          float sigma=haze+rainFog+(low+fogBank+plume+distant)*mix(.52,1.,cover);
          sigma*=smoothstep(2.2,14.4,r)*(1.+.19*night);
          float visible=aperture.x*localSun(origin+r*litDirection);
          float trans=exp(-sigma*ds);
          float absorbed=transmittance*(1.-trans);
          transmittance*=trans;
          direct+=absorbed*(.591+.409*open)*visible;
          if((rain+night)>.002&&r<71.){
             vec3 coord=(pt.xzy+vec3(209.92,209.92,4.))/vec3(419.84,419.84,77.08);
             float strength=textureLod(worldLamp,coord,0.).w;
             lamp+=absorbed*strength*strength*6.13;
          }
       }
    }
    gl_FragColor=vec4(1.-transmittance,direct,min(1.,lamp),log2(1.+cameraZ)*.09375);
 }`)
 media.name='清岚 · 入射积分'
 const uniforms={aerialImage:{value:buffer.texture},fogDose:dose}
 const shader=`
 uniform sampler2D aerialImage;
 uniform float fogDose;
 vec3 alongRay(vec2 at,float cameraZ,float moisture,out float confidence){
    vec2 size=vec2(textureSize(aerialImage,0));
    vec2 p=at*size-.5;
    vec2 f=fract(p);
    vec2 center=(floor(p)+.5)/size;
    vec2 px=1./size;
    vec4 a=textureLod(aerialImage,center,0.);
    vec4 b=textureLod(aerialImage,center+vec2(px.x,0.),0.);
    vec4 c=textureLod(aerialImage,center+vec2(0.,px.y),0.);
    vec4 d=textureLod(aerialImage,center+px,0.);
    float lz=log2(1.+cameraZ)*.09375;
    vec4 diff=vec4(a.w,b.w,c.w,d.w)-lz;
    vec4 w=vec4(1.-f.x,f.x,1.-f.x,f.x)*vec4(1.-f.y,1.-f.y,f.y,f.y);
    // Reject samples from the opposite side of a fast-moving silhouette.
    vec4 weight=(w+.002)/(1.+1614.*diff*diff);
    weight/=1.+907.*diff*diff;
    float amount=dot(weight,vec4(1.));
    confidence=smoothstep(.035,.32,amount);
    vec3 value=(a.xyz*weight.x+b.xyz*weight.y+c.xyz*weight.z+d.xyz*weight.w)/max(.000001,amount);
    float sigma=.00167+.0041*moisture;
    float base=1.-exp(-max(0.,cameraZ-6.)*sigma);
    return mix(vec3(base,.49*base,0.),value,confidence);
 }
 vec3 illuminateAir(vec3 base,vec2 at,float z,vec3 ray,float forward,vec2 ridge){
    float rain=skyTick.x,moon=skyTick.y;
    float confidence;
    vec3 sampleAir=alongRay(at,z,rain,confidence);
    float peak=pow(max(.118,1.3025-1.10*forward),-1.5)*.6975;
    float openness=.78+.22*ridge.y;
    float altitude=1.-smoothstep(18.,108.,fogEye.y);
    vec3 clearSky=mix(vec3(.209,.328,.451),vec3(.294,.396,.466),.44*altitude);
    vec3 ambient=mix(clearSky,vec3(.171,.231,.283),rain);
    ambient=mix(ambient,vec3(.021,.047,.092),moon);
    vec3 key=vec3(.356,.239,.111)*(.268+.261*peak);
    key=mix(key,vec3(.144,.169,.191)*(.42+.129*peak),rain);
    key=mix(key,vec3(.051,.092,.169)*(.17+.136*peak),moon);
    vec3 scatter=ambient*sampleAir.r*openness+key*sampleAir.g;
    vec3 lamps=vec3(1.,.363,.089)*sampleAir.b*skyTick.w*(.386*rain+1.17*moon);
    return base*(1.-sampleAir.r)+scatter+lamps;
 }
 `
 function render(pass,q,exposureIndex,shadowMap,force){
    if(q===0&&!force)return
    const fine=q>1||exposureIndex>0
    const div=fine?3:4
    const w=Math.max(48,Math.min(fine?954:552,Math.ceil(base.width/div)))
    buffer.setSize(w,Math.max(32,Math.round(w*base.height/base.width)))
    quality.value=fine?32:opt.stress?14:21
    phase.value=exposureIndex>0?exposureIndex-1:0
    field.value=opt.sky.cloudField
    baked.value=opt.sky.status==='WebGPU'?1:0
    u.occludeMap.value=shadowMap
    pass(media,buffer)
 }
 return {media,buffer,render,uniforms,shader,quality,dose}
}
