'use strict'
function FordLens(T,renderer,hdr,weather,key,opt){
 const passScene=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const base=new T.WebGLRenderTarget(2,2,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true})
 base.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType)
 const glow=new T.WebGLRenderTarget(2,2,{type:base.texture.type,depthBuffer:false}),blur=glow.clone()
 const mat=(u,body)=>new T.ShaderMaterial({
   name:'清晖 · 成像',depthTest:false,depthWrite:false,
   uniforms:u,
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:body
 })
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),null);plane.frustumCulled=false;passScene.add(plane)
 const vp=new T.Vector2(),texel=new T.Vector2(),uvLight=new T.Vector3(),exposure=new T.Vector4()
 const eye=new T.Vector3(),v=new T.Vector3(),scratch=new T.Vector3()
 // Dynamic orthographic depth separates moving casters from the cached landscape.
 const shadeCam=new T.OrthographicCamera(-9,9,9,-9,.2,54)
 shadeCam.layers.set(6)
 const shade=new T.WebGLRenderTarget(896,896,{depthBuffer:true,format:T.RedFormat})
 shade.depthTexture=new T.DepthTexture(896,896,T.UnsignedIntType)
 const occluder=new T.MeshDepthMaterial({depthWrite:true,colorWrite:false,side:T.DoubleSide})
 const sitterCenter=new T.Vector3(),softKey=new T.Vector3()
 const shadowTransform=new T.Matrix4(),worldFromNDC=new T.Matrix4(),sunPoint=new T.Vector3(),eyePos=new T.Vector3()
 function actors(scene,cam,sun,origin,quality,force){
    if(quality<=0)return
    const head=focus.y>.001&&focus.x>.1&&focus.x<4.72
    const extent=head?Math.max(.39,Math.min(2.17,focus.x*Math.tan(cam.fov*Math.PI/360)*Math.max(1.12,cam.aspect)*1.139)):
          Math.max(2.35,Math.min(9,cam.position.distanceTo(origin)*1.82))
    const far=head?7.48:54
    if(Math.abs(extent-shadeCam.right)>(head?.014:.076)||far!==shadeCam.far){
       shadeCam.far=far
       shadeCam.left=shadeCam.bottom=-extent;shadeCam.right=shadeCam.top=extent
       shadeCam.updateProjectionMatrix()
    }
    if(head){
       cam.getWorldDirection(sitterCenter)
       softKey.set(-.72,.49,.84).applyQuaternion(cam.quaternion).normalize()
       sunPoint.copy(cam.position).addScaledVector(sitterCenter,focus.x)
       shadeCam.position.copy(sunPoint).addScaledVector(softKey,3.71)
    }else{
       sunPoint.copy(origin);sunPoint.y+=.85
       shadeCam.position.copy(sunPoint).addScaledVector(sun,25)
    }
    shadeCam.lookAt(sunPoint);shadeCam.updateMatrixWorld()
    const old=scene.overrideMaterial,t=renderer.getRenderTarget(),needs=renderer.shadowMap.needsUpdate
    try{
       renderer.shadowMap.needsUpdate=false;scene.overrideMaterial=occluder
       renderer.setRenderTarget(shade);renderer.render(scene,shadeCam)
    }finally{renderer.setRenderTarget(t);scene.overrideMaterial=old;renderer.shadowMap.needsUpdate=needs}
    shadowTransform.multiplyMatrices(shadeCam.projectionMatrix,shadeCam.matrixWorldInverse).multiply(worldFromNDC)
 }
 const baseU={src:{value:base.texture},depthTex:{value:base.depthTexture},sun:{value:uvLight},px:{value:texel},focal:{value:exposure}}
 const start=`
 varying vec2 vUv;
 uniform sampler2D src,depthTex;
 uniform vec2 px;
 uniform vec3 sun;
 uniform vec4 focal;
 float rnd(vec2 p){return fract(52.982*.999*fract(dot(p,vec2(.06711056,.00583715))));}
 float lum(vec3 a){return dot(a,vec3(.2126,.7152,.0722));}
 float depth(vec2 p){return textureLod(depthTex,p,0.).r;}
 float metres(float z){return focal.x/(1.-z*(1.-focal.x/focal.y));}
 `
 // March short sun paths in the cached world shadow map. Compared to
 // radial screen-space light streaks, leaves outside the view still occlude
 // these shafts. Use the quarter-size HDR pass to bound the bandwidth.
 const skyU={ridgeMap:opt.solar.uniform(),skyTick:{value:weather.beat},airNoise:{value:opt.tex.vary||null},eyeWorld:{value:eyePos},ndcToWorld:{value:worldFromNDC}}
 const sunProjection=new T.Matrix4()
 const light=mat({...baseU,...skyU,occludeMap:{value:null},lightView:{value:sunProjection},quality:{value:0}},start+opt.solar.shader+`
 uniform sampler2D occludeMap,airNoise;
 uniform mat4 ndcToWorld,lightView;
 uniform vec4 skyTick;
 uniform vec3 eyeWorld;
 uniform float quality;
 float visibility(vec3 p){
    vec3 edge=abs(p-.5);
    float bound=max(max(edge.x,edge.y),edge.z);
    float sampleHeight=dot(texture2D(occludeMap,p.xy),vec4(5.93718e-8,1.519919e-5,.00389099121,.99609375));
    return (1.-smoothstep(.42,.493,bound))*smoothstep(-.00011,.00046,sampleHeight-p.z);
 }
 void main(){
   vec2 d=px*1.25;
   vec3 s=.25*(texture2D(src,vUv+d).rgb+texture2D(src,vUv-d).rgb+texture2D(src,vUv+vec2(d.x,-d.y)).rgb+texture2D(src,vUv+vec2(-d.x,d.y)).rgb);
   float visible=0.;
   float jitter=rnd(gl_FragCoord.xy);
   float rain=skyTick.x,moon=skyTick.y;
   if(sun.z>.003){
     vec2 toSun=sun.xy-vUv;
     float range=min(1.,.521/(.02+length(toSun)));
     for(int i=0;i<9;i++){
        float t=(float(i)+jitter)/9.;
        float z=depth(vUv+toSun*(t*range));
        visible+=smoothstep(.9992,.99992,z)*(1.-.62*t);
     }
     visible=visible*sun.z*.147*exp(-3.85*length(toSun));
   }
   if(quality>.5){
      vec4 farN=ndcToWorld*vec4(vUv*2.-1.,depth(vUv)*2.-1.,1.);
      vec3 path=farN.xyz/farN.w-eyeWorld;
      float distanceToEye=max(.001,length(path));
      path/=distanceToEye;
      float len=min(distanceToEye,42.);
      vec3 p0=(lightView*vec4(eyeWorld,1.)).xyz;
      vec3 ray=(lightView*vec4(path*len,0.)).xyz;
      float trans=0.;
      for(int j=0;j<12;j++){
         float k=(float(j)+jitter)/12.;
         vec3 p=p0+ray*k;
         vec3 pt=eyeWorld+path*(k*len);
         vec2 h=ridgeVisibility(pt);
         trans+=visibility(p)*(.61+.39*k)*h.x*mix(.54,1.,h.y);
      }
      vec2 drift=vec2(-.0017,.00093)*skyTick.z;
      vec3 center=eyeWorld+path*(len*.48);
      float cloud=texture2D(airNoise,center.xz*.0091+.00271*center.y+drift).r;
      float horizon=exp(-max(0.,center.y-12.)*.019);
      float phase=.047+.228*sun.z*sun.z;
      visible+=len*(trans/12.)*(phase/20.5)*horizon*(.48+1.1*cloud);
   }
   vec3 color=min(s,vec3(7.))*smoothstep(.42-.21*moon,2.25-1.13*moon,lum(s));
   gl_FragColor=vec4(color,visible*(1.-.861*rain-.67*moon));
 }`)
 const bstep=new T.Vector2()
 const spread=mat({tex:{value:null},stepXY:{value:bstep}},`
 varying vec2 vUv;
 uniform sampler2D tex;
 uniform vec2 stepXY;
 void main(){
    vec4 p=texture2D(tex,vUv)*.209;
    p+=(texture2D(tex,vUv+stepXY*1.38)+texture2D(tex,vUv-stepXY*1.38))*.304;
    p+=(texture2D(tex,vUv+stepXY*3.17)+texture2D(tex,vUv-stepXY*3.17))*.0915;
    gl_FragColor=p;
 }`)
 // A half-resolution, depth-rejecting disc gather. The circle of confusion
 // uses the dioptre difference, so both foreground and background defocus.
 const dof=new T.WebGLRenderTarget(1,1,{type:base.texture.type,depthBuffer:false})
 const focus=new T.Vector4(0,0,0,0)
 const pupil=mat({...baseU,focus:{value:focus}},start+`
 uniform vec4 focus;
 float radius(float z){
    float f=max(.26,focus.x);
    return clamp((1./f-1./max(.21,z))*focus.y,-.036,.036);
 }
 void main(){
    vec2 tc=vUv;
    float depth0=metres(depth(tc));
    float r=radius(depth0);
    float blur=abs(r);
    vec3 rgb=texture2D(src,tc).rgb;
    float weight=1.;
    if(blur>px.y*1.12){
       float noise=rnd(gl_FragCoord.xy)*6.283185;
       vec2 v=vec2(cos(noise),sin(noise));
       for(int i=0;i<18;i++){
          v=mat2(-.737368,.67549,-.67549,-.737368)*v;
          float tier=sqrt((.56+float(i))/18.);
          vec2 at=clamp(tc+vec2(px.x/px.y,1.)*v*blur*tier,px,1.-px);
          float z=metres(depth(at));
          float aperture=radius(z);
          float keep=smoothstep(.01,1.,abs(aperture)/max(.00001,blur*tier));
          float fore=1.-smoothstep(.064,.35,(depth0-z)/max(.3,depth0));
          float same=r>0.?fore:smoothstep(-.023,-.002,-aperture);
          vec3 sampleColor=texture2D(src,at).rgb;
          float influence=keep*same*(1.+.48*clamp(lum(sampleColor)-.53,0.,2.2));
          rgb+=min(vec3(17.),sampleColor)*influence;
          weight+=influence;
       }
    }
    gl_FragColor=vec4(rgb/weight,blur);
 }`)
 function focusAt(metres=0,strength=0,vignette=0,fade=0){
    focus.set(metres,strength,vignette,fade)
 }
 // Screen-space reflected light on wet, upward facing ground. The height
 // atlas excludes the lake and the characters. A roughness-dependent gather
 // follows the first depth crossing with a short binary refinement.
 const projection=new T.Matrix4()
 const glass=new T.WebGLRenderTarget(2,2,{type:base.texture.type,depthBuffer:false})
 const pool=mat({...baseU,...skyU,worldToNdc:{value:projection},hills:{value:weather.altitude},noise:{value:null}},start+`
 uniform sampler2D hills,airNoise,noise;
 uniform mat4 ndcToWorld,worldToNdc;
 uniform vec4 skyTick;
 uniform vec3 eyeWorld;
 vec3 viewAt(vec2 uv){
    vec4 pos=ndcToWorld*vec4(uv*2.-1.,depth(uv)*2.-1.,1.);
    return pos.xyz/pos.w;
 }
 vec3 rayStep(vec3 p,vec3 dir,float scale){
    vec4 clip=worldToNdc*vec4(p+dir*scale,1.);
    vec2 uv=clip.xy/max(clip.w,.001)*.5+.5;
    float z=metres(depth(uv));
    return vec3(uv,clip.w-z);
 }
 void main(){
    gl_FragColor=vec4(0.);
    vec3 p=viewAt(vUv);
    vec3 n=cross(dFdx(p),dFdy(p));
    n*=inversesqrt(max(1.e-11,dot(n,n)));
    vec3 e=p-eyeWorld;
    float dist=length(e);
    if(dist>48.||n.y<.691||p.y<.084)return;
    vec4 hill=texture2D(hills,(p.xz+320.5)/641.);
    float ground=dot(hill.rg,vec2(256.,1.))*(255./349.)-12.;
    if(abs(ground-p.y)>.32||hill.a>.03)return;
    vec3 coarse=texture2D(airNoise,p.xz*.0471).rgb;
    vec3 fine=texture2D(airNoise,p.xz*.279+.139*coarse.rg).rgb;
    float levelness=smoothstep(.818,.993,n.y);
    float gloss=smoothstep(.416,.625,.53*coarse.g+.34*fine.b+.163*hill.b+.05*levelness);
    float wetness=(.25+.73*gloss)*levelness*(1.-smoothstep(24.,48.,dist));
    if(wetness<.014)return;
    vec2 ripple=texture2D(noise,p.xz*.76+vec2(.12,-.26)*skyTick.z).rg-.5;
    n=normalize(n+vec3(fine.r-.5,0.,fine.g-.5)*(.21-.186*gloss)+vec3(ripple.x,0.,ripple.y)*.094);
    e/=dist;
    vec3 dir=reflect(e,n);
    if(dir.y<.011)return;
    float fresnel=.024+.976*pow(max(0.,1.+dot(e,n)),5.);
    float confidence=0.;
    vec3 sampleColor=mix(vec3(.138,.179,.214),vec3(.39,.46,.53),dir.y);
    float step=.084+.119*rnd(gl_FragCoord.xy),prev=0.;
    p.y+=.052;
    for(int i=0;i<15;i++){
       step+=.126+.029*float(i)+.145*step;
       vec3 u=rayStep(p,dir,step);
       float edge=.5-max(abs(u.x-.5),abs(u.y-.5));
       if(edge<.001)break;
       if(u.z>=0.){
          if(u.z<1.24+.33*step){
             float lo=prev,hi=step;
             for(int k=0;k<3;k++){
                float t=.5*(hi+lo);
                vec3 mid=rayStep(p,dir,t);
                if(mid.z>0.){hi=t;u=mid;}else lo=t;
             }
             confidence=smoothstep(.0,.102,edge)*(1.-smoothstep(.4,2.31,u.z));
             vec2 w=px*(2.+step*(.93-.83*gloss));
             vec3 hit=textureLod(src,u.xy,0.).rgb*.42;
             hit+=.29*(textureLod(src,u.xy+w,0.).rgb+textureLod(src,u.xy-w,0.).rgb);
             sampleColor=mix(sampleColor,hit,confidence);
          }
          break;
       }
       prev=step;
    }
    float amount=(.036+1.12*fresnel)*wetness*(.53+.47*confidence);
    gl_FragColor=vec4(min(sampleColor,vec3(4.)),min(.76,amount));
 }`)
 const contact=FordOcclusion(T,opt,base,mat,baseU,focus,start)
 const air=FordAir(T,opt,weather,base,mat,baseU,skyU,sunProjection,start)
 const sampleWeight={value:1},livePlate={value:0}
 const grade=mat({sampleWeight,livePlate,...air.uniforms,...contact.uniforms,...baseU,...skyU,glass:{value:glass.texture},lanterns:{value:weather.radiance},focus:{value:focus},iris:{value:dof.texture},bloom:{value:glow.texture},mood:{value:new T.Vector4()},actorDepth:{value:shade.depthTexture},actorFromNdc:{value:shadowTransform},worldFromNDC:{value:worldFromNDC},fogEye:{value:eyePos},daylight:{value:new T.Vector3()}},start+opt.solar.shader+`
 uniform sampler2D bloom,iris,airNoise,glass;
 uniform highp sampler3D lanterns;
 uniform vec4 skyTick;
 uniform vec4 mood,focus;
 uniform float sampleWeight,livePlate;
 uniform sampler2D actorDepth;
 uniform mat4 actorFromNdc,worldFromNDC;
 uniform vec3 fogEye,daylight;
 `+air.shader+contact.shader+`
 float compareShadow(vec2 uv,float z){
   vec4 heights=vec4(textureLod(actorDepth,uv,0.).r,textureLod(actorDepth,uv+vec2(.001116,0.),0.).r,textureLod(actorDepth,uv+vec2(0.,.001116),0.).r,textureLod(actorDepth,uv+.001116,0.).r);
   vec4 result=smoothstep(vec4(.00033),vec4(.00084),vec4(z)-heights);
   vec2 blend=fract(uv*896.);
   return mix(mix(result.x,result.y,blend.x),mix(result.z,result.w,blend.x),blend.y);
 }
 float figure(vec4 clip){
    vec4 proj=actorFromNdc*clip;
    vec3 p=.5+proj.xyz/proj.w*.5;
    float inside=max(abs(p.x-.5),abs(p.y-.5));
    if(inside>.5||p.z<.01||p.z>.994)return 0.;
    vec2 uv=p.xy-vec2(.000558);
    float amount=compareShadow(uv,p.z);
    if(focus.y>.001&&focus.x<4.72){
       float fogged=0.;
       vec2 stepV=vec2(.00083,.00211);
       for(int s=0;s<12;s++){
          fogged+=compareShadow(uv+stepV*(.644+float(s)*.359),p.z);
          stepV=mat2(-.73737,.67549,-.67549,-.73737)*stepV;
       }
       amount=.078*fogged+.064*amount;
    }else if(mood.z>.5){
       amount=amount*.5+.125*(compareShadow(uv+vec2(-.0016,.0008),p.z)+compareShadow(uv+vec2(.0016,-.0008),p.z)+compareShadow(uv+vec2(.0008,.0016),p.z)+compareShadow(uv-vec2(.0008,.0016),p.z));
    }
    return (1.-smoothstep(.39,.488,inside))*amount;
 }
 vec3 film(vec3 x){
   // Analytic highlight shoulder with a cool shadow lift.
   x=max(vec3(0.),x-vec3(.005));
   vec3 y=(x*(2.2*x+.192))/(x*(2.18*x+.692)+.151);
   return clamp(y,0.,1.);
 }
 void main(){
   vec2 mid=vUv-.5;
   vec2 at=vUv-mid*dot(mid,mid)*mood.x*.012;
   vec4 fog=texture2D(bloom,vUv);
   float rawDepth=depth(at);
   vec4 ndc=vec4(at*2.-1.,rawDepth*2.-1.,1.);
   vec4 ws=worldFromNDC*ndc;
   vec3 W=ws.xyz/ws.w;
   float z=metres(rawDepth);
   vec3 raw=texture2D(src,at).rgb;
   // A directional resolve. Long edges can borrow subpixel coverage, while
   // high-contrast details and the hand-painted embroidery keep their texture.
   vec2 da=px*.78;
   vec3 rt=texture2D(src,at+vec2(da.x,0.)).rgb,lt=texture2D(src,at-vec2(da.x,0.)).rgb;
   vec3 up=texture2D(src,at+vec2(0.,da.y)).rgb,dn=texture2D(src,at-vec2(0.,da.y)).rgb;
   vec3 avg=(rt+lt+up+dn)*.25;
   vec2 gradient=vec2(lum(rt-lt),lum(up-dn));
   float edge=length(gradient);
   vec2 dir=vec2(-gradient.y,gradient.x)*px/(edge+.001);
   vec3 mv=(texture2D(src,at+dir*.81).rgb+texture2D(src,at-dir*.81).rgb)*.5;
   float a=smoothstep(.035,.215,edge/max(.16,lum(raw)));
   vec3 rgb=mix(max(raw+(raw-avg)*.162,vec3(.0)),mix(mv,avg,.38),a*(.474-.047*livePlate));
   if(mood.w>.5&&z<55.&&contactStrength>0.)rgb=localShade(rgb,at,z);
   if(mood.w>.5&&z<26.){
      float front=smoothstep(1.12,3.9,z);
      vec3 tint=mix(vec3(.899,.928,.963),vec3(.481,.562,.655),front);
      if(focus.y>.001&&focus.x<4.72)tint=vec3(.758,.719,.693);
      rgb*=mix(vec3(1.),tint,figure(ndc));
   }
   if(focus.y>.0001){
       vec4 blurred=texture2D(iris,at);
       float depthRadius=abs((1./max(.26,focus.x)-1./max(.21,z))*focus.y);
       float blur=smoothstep(1.14,5.63,min(blurred.a,depthRadius)/px.y);
       rgb=mix(rgb,blurred.rgb,blur);
   }
   float rain=skyTick.x,moon=skyTick.y;
   if(focus.x<5.23&&focus.y>.001){
       float background=smoothstep(focus.x+.49,focus.x+4.38,z);
       float flame=smoothstep(.082,.57,rgb.r-.61*rgb.b);
       rgb*=mix(vec3(1.),mix(vec3(.159,.232,.424),vec3(.97,.791,.499),flame),moon*background);
       rgb*=1.-.246*background*rain;
   }
   vec3 wNormal=cross(dFdx(W),dFdy(W));
   wNormal*=inversesqrt(max(dot(wNormal,wNormal),1.e-16));
   if(z<focal.y*.931){
       vec3 ray=normalize(W-fogEye);
       float forward=clamp(dot(daylight,ray),0.,1.);
       float phase=pow(forward,9.);
       float height=exp(-max(0.,W.y-.48*fogEye.y-3.)*.05);
       float hill=1.-exp(-max(0.,z-26.)*.0042);
       float valley=(1.-exp(-max(0.,z-6.)*.0081))*height;
       vec2 drift=vec2(-.00172,.00071)*skyTick.z;
       float cloud=texture2D(airNoise,W.xz*.0091+.00271*W.y+drift).r;
       vec2 ridge=ridgeVisibility(W);
       float cloudShade=smoothstep(.43,.69,cloud);
       float skyOcclusion=1.-.234*cloudShade;
       float scatter=texture2D(airNoise,W.xz*.0187-drift*2.36).b;
       float extra=.0086*rain+.0011*moon;
       float mist=min(.931,(valley*.324+hill*.549)*(1.+.281*phase)+
            (1.-exp(-max(0.,z-2.)*extra))*.42);
       mist*=.843+.274*scatter+.064*cloud;
       vec3 color=mix(vec3(.245,.38,.496),vec3(1.131,.831,.517),phase);
       color=mix(color*vec3(.653,.802,.993),color,.197+.803*ridge.x);
       color=mix(color,mix(vec3(.152,.221,.266),vec3(.322,.387,.434),phase),rain);
       color=mix(color,mix(vec3(.016,.039,.079),vec3(.095,.173,.279),phase),moon);
       // The light field carries irradiance in A and normalized incident
       // radiance direction in RGB. The warmth stays on the lit side of a face.
       vec3 lightCoord=(W.xzy+vec3(209.92,209.92,4.))/vec3(419.84,419.84,77.08);
       vec3 lightFall=abs(lightCoord-.5);
       float inside=1.-smoothstep(.465,.502,max(lightFall.x,max(lightFall.y,lightFall.z)));
       vec4 lamps=texture(lanterns,lightCoord);
       float energy=6.13*lamps.w*lamps.w*inside*skyTick.w;
       float direct=max(0.,dot(wNormal,(lamps.xyz-.502)*2.));
       float ambient=mix(.132,.34,1.-lamps.w);
       vec3 warmth=vec3(1.,.398,.093)*energy*(.064+.19*rain+.782*moon)*(ambient+direct*.64);
       float portrait=1.-smoothstep(1.8,4.3,z);
       vec3 night=vec3(.713,.842,.977);
       vec3 lampHue=vec3(1.,.95,.83);
       float emit=smoothstep(.076,.59,rgb.r-.64*rgb.b);
       float low=1.-smoothstep(22.,113.,W.y);
       float open=clamp(ridge.y+.014,.0,1.);
       float shelter=(1.-open)*(.59+.41*low);
       float across=(1.-ridge.x)*(1.-.78*rain-.62*moon);
       vec3 enclosure=vec3(1.)-vec3(.337,.267,.189)*shelter-vec3(.224,.169,.104)*across;
       rgb*=mix(enclosure*mix(skyOcclusion,1.,rain),vec3(1.),portrait);
       rgb*=mix(vec3(1.),mix(night,lampHue,emit),moon);
       // Close-ups retain the key to fill ratio. A lamp behind the subject
       // must not lift every pore and occlusion into the same amber midtone.
       float softKey=(1.-smoothstep(2.94,5.24,focus.x))*step(.001,focus.y);
       float fill=mix(1.,.194+.212*direct,softKey*(1.-smoothstep(2.91,5.54,z)));
       vec3 response=min(vec3(1.63),.076+2.31*sqrt(max(rgb,vec3(0.))));
       response*=mix(vec3(1.),min(vec3(1.18),.183+rgb*4.87),softKey*portrait);
       rgb+=warmth*response*fill;
       if(rain>.002&&z<56.){
          vec4 wet=texture2D(glass,at);
          rgb=mix(rgb,wet.rgb,wet.a*rain);
       }
       vec3 plain=mix(rgb,color,min(.884,mist*.667));
       if(mood.w>.5&&fogDose>.001){
          vec3 airColor=illuminateAir(rgb,at,z,ray,forward,ridge);
          float farFade=smoothstep(143.,373.,z);
          airColor=mix(airColor,color,farFade*(.231+.147*rain));
          rgb=mix(plain,airColor,fogDose);
       }else rgb=plain;
   }

   rgb+=fog.rgb*(.099+moon*.084)+mix(vec3(1.07,.811,.516),vec3(.269,.514,1.23),moon)*fog.a*(.157+.27*smoothstep(0.,78.,z))*(1.-.67*smoothstep(9.,28.,fogEye.y));
   rgb+=mix(vec3(.043,.0263,.014),vec3(.012,.036,.088),moon)*sun.z*exp(-length(sun.xy-vUv)*5.35)*(1.-rain);
   rgb*=focal.z;
   float l=lum(rgb);
   rgb=mix(vec3(l),rgb,.99);
   rgb+=vec3(.0022,.0058,.0103)*(1.-smoothstep(.01,.28,l));
   rgb*=mix(vec3(.949,1.01,1.037),vec3(1.048,1.02,.94),smoothstep(.078,.82,l));
   rgb=film(rgb);
   float fade=1.-(.325+.24*focus.z)*smoothstep(.108,.60,dot(mid,mid));
   rgb*=fade;
   rgb=mix(rgb,vec3(.445,.029,.01),mood.y*smoothstep(.082,.48,dot(mid,mid)));
   rgb+=(rnd(gl_FragCoord.xy+vec2(1.414,1.732))-.5)*.00249;
   gl_FragColor=vec4(max(rgb,vec3(0.))*(1.-focus.w),sampleWeight);
   if(livePlate>.5){
      vec3 i=sqrt(max(gl_FragColor.rgb,vec3(0.)));
      gl_FragColor=vec4(dot(i,vec3(.25,.5,.25)),.5*(i.r-i.b),dot(i,vec3(-.25,.5,-.25)),z);
   }
   #include <colorspace_fragment>
 }`)
 // Integrate jittered sub-pixels in linear space. The scene, cloth, rain
 // and focus remain fixed. Only the projection moves by part of a pixel.
 const accumulated=new T.WebGLRenderTarget(1,1,{type:base.texture.type,depthBuffer:false})
 const resolve=FordResolve(T,opt,accumulated,mat,texel,exposure)
 const display=mat({plate:{value:accumulated.texture}},`
   varying vec2 vUv; uniform sampler2D plate;
   void main(){
      vec3 rgb=texture2D(plate,vUv).rgb;
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
   }`)
 grade.transparent=true;grade.blending=T.NoBlending
 grade.blendEquation=T.AddEquation;grade.blendSrc=T.SrcAlphaFactor;grade.blendDst=T.OneMinusSrcAlphaFactor
 let exposureIndex=0
 function samplePhoto(n){
    exposureIndex=n
    if(n<0)accumulated.setSize(1,1)
 }
 function blit(material,target){
   renderer.setRenderTarget(target);plane.material=material
   renderer.render(passScene,quadCamera)
 }
 function resize(w,h){
    if(w===base.width&&h===base.height)return
    const rw=Math.max(1,Math.round(w/4)),rh=Math.max(1,Math.round(h/4))
    base.setSize(w,h);glow.setSize(rw,rh);blur.setSize(rw,rh)
    texel.set(1/w,1/h)
 }
 function draw(scene,cam,sun,quality,kick=0,hurt=0,scale=.81,origin,force=false,dt=0,warm=false){
    renderer.getDrawingBufferSize(vp)
    resize(vp.x|0,vp.y|0)
    cam.updateMatrixWorld()
    const live=resolve.start(cam,base.width,base.height,dt,quality,kick,hurt,scale,exposureIndex>0,warm)
    try{project(scene,cam,sun,quality,kick,hurt,scale,origin,force,live)}finally{
       livePlate.value=0
       if(live)resolve.finish(cam,warm)
    }
 }
 function project(scene,cam,sun,quality,kick,hurt,scale,origin,force,live){
    const cos=cam.getWorldDirection(v).dot(sun)
    eye.copy(cam.position).addScaledVector(sun,100).project(cam)
    uvLight.set(.5+.5*eye.x,.5+.5*eye.y,Math.min(1,Math.max(0,(cos-.38)*2.23)))
    exposure.set(cam.near,cam.far,scale,0)
    grade.uniforms.mood.value.set(kick,hurt,quality>=2?1:0,quality)
    worldFromNDC.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
    eyePos.copy(cam.position);grade.uniforms.daylight.value.copy(sun)
    actors(scene,cam,sun,origin,quality,force)
    renderer.setRenderTarget(base)
    renderer.render(scene,cam)
    if(force||focus.y>.0001){
       const w=Math.min(1180,Math.ceil(base.width/2))
       dof.setSize(w,Math.max(64,Math.round(w*base.height/base.width)))
       blit(pupil,dof)
    }
    if(skyU.airNoise.value!==opt.tex.vary){
       skyU.airNoise.value=opt.tex.vary;pool.uniforms.noise.value=opt.tex.breeze
    }
    light.uniforms.occludeMap.value=key.shadow.map?.texture||null
    light.uniforms.quality.value=quality;sunProjection.copy(key.shadow.matrix)
    contact.draw(blit,cam,quality,exposureIndex,force)
    air.render(blit,quality,exposureIndex,light.uniforms.occludeMap.value,force)
    blit(light,glow)
    bstep.set(1.54/glow.width,0);spread.uniforms.tex.value=glow.texture;blit(spread,blur)
    bstep.set(0,1.54/glow.height);spread.uniforms.tex.value=blur.texture;blit(spread,glow)
    if(force||weather.beat.x>.001){
       const divisor=quality<1?3:2
       glass.setSize(Math.ceil(base.width/divisor),Math.ceil(base.height/divisor))
       projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
       blit(pool,glass)
    }
    if(exposureIndex>0){
       const clear=renderer.autoClear
       accumulated.setSize(base.width,base.height)
       try{
          renderer.autoClear=exposureIndex===1
          sampleWeight.value=1/exposureIndex
          grade.blending=exposureIndex===1?T.NoBlending:T.CustomBlending
          blit(grade,accumulated)
       }finally{
          renderer.autoClear=clear;grade.blending=T.NoBlending;sampleWeight.value=1
       }
       blit(display,null)
    }else if(live){
       livePlate.value=1;resolve.draw(blit,grade)
    }else blit(grade,null)
 }
 function prepare(){
    // Issue all screen programs before the first frame. The grade writes
    // display sRGB. Intermediate passes write linear off-screen targets.
    const old=renderer.getRenderTarget()
    try{
       for(const [m,target] of [[grade,null],[pupil,dof],[contact.gather,contact.target],[contact.soften,contact.blurred],[air.media,air.buffer],[light,glow],[spread,blur],[pool,glass],[grade,accumulated],[display,null],...resolve.prepare]){
          renderer.setRenderTarget(target)
          plane.material=m
          renderer.compile(passScene,quadCamera)
       }
    }finally{renderer.setRenderTarget(old)}
 }
 return {draw,base,resize,focusAt,focus,prepare,samplePhoto,air,contact,resolve}
}
