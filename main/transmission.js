'use strict'
// Snapshot the opaque colour *and depth* just before the water draw. Sampling
// the active framebuffer directly would form a texture feedback loop. All
// copies stay on the GPU. The reflected camera has its own oblique projection.
function FordTransmission(T,uniforms,type,opt){
 const floor=new T.WebGLRenderTarget(1,1,{type,depthBuffer:true,stencilBuffer:false,generateMipmaps:false})
 floor.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const map=new T.Matrix4(),unmap=new T.Matrix4(),plate=new T.Vector2()
 const available={value:0}
 Object.assign(uniforms,{
    refraction:{value:floor.texture},bedDepth:{value:floor.depthTexture},
    rayToUv:{value:map},rayToWorld:{value:unmap},
    toFilm:{value:plate},transmit:available
 })
 let copies=0,width=0,height=0
 function before(renderer,scene,camera){
    available.value=0
    if(!renderer.capabilities.isWebGL2||!camera.isPerspectiveCamera)return
    if(!opt.quality&&!camera.userData.observe||camera.position.y<.009)return
    const opaque=renderer.getRenderTarget()
    if(!opaque?.depthTexture||opaque.samples>0||opaque===floor||opaque.texture.type!==type)return
    const gl=renderer.getContext()
    // r160's WebGLState owns the current DRAW_FRAMEBUFFER. Resolve the
    // matching read handle without a synchronous gl.getParameter on the GPU.
    const original=renderer.properties.get(opaque).__webglFramebuffer
    if(!original)return
    const w=opaque.width,h=opaque.height
    const bound=camera.userData.observe||opt.quality===2?2560:1640
    const ratio=Math.min(1,bound/Math.max(w,h))
    width=Math.max(1,Math.round(ratio*w));height=Math.max(1,Math.round(ratio*h))
    floor.setSize(width,height)
    map.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    unmap.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    plate.set(1/w,1/h)
    try{
       renderer.setRenderTarget(floor)
       gl.bindFramebuffer(gl.READ_FRAMEBUFFER,original)
       gl.blitFramebuffer(0,0,w,h,0,0,width,height,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
       copies++;available.value=1
    }finally{
       renderer.setRenderTarget(opaque)
    }
 }

 // Thin articulated fins are not a height field. Re-project submerged skin
 // directly through a horizontal air/water interface. The incident and
 // transmitted elevation angles satisfy Snell's law at the shared footprint.
 // Store true submersion in a reserved alpha band of the opaque HDR buffer.
 function swimmers(school){
    const visited=new Set()
    for(const a of school.animals){
       if(a.kind!=='koi')continue
       a.m.traverse(o=>{
          const m=o.material
          if(!m||visited.has(m)||!m.isMeshStandardMaterial)return
          visited.add(m)
          const id=m.customProgramCacheKey(),coat=m.onBeforeCompile
          m.customProgramCacheKey=()=>id+'_submerged'
          m.onBeforeCompile=function(sh,renderer){
            coat.call(this,sh,renderer)
            sh.vertexShader='varying float trueWater;\n'+sh.vertexShader.replace('#include <project_vertex>',`
               #include <project_vertex>
               vec3 underwaterPosition=(modelMatrix*vec4(transformed,1.)).xyz;
               trueWater=-underwaterPosition.y;
               if(trueWater>0.&&cameraPosition.y>.0){
                  vec2 span=cameraPosition.xz-underwaterPosition.xz;
                  float r2=dot(span,span),deep=trueWater;
                  const float ratio=.75018755;
                  for(int k=0;k<4;k++){
                     float e=cameraPosition.y+deep;
                     float cosi=e*inversesqrt(r2+e*e);
                     float cost=sqrt(1.-ratio*ratio*(1.-cosi*cosi));
                     deep=trueWater*(ratio*cosi/cost);
                  }
                  underwaterPosition.y=-deep;
                  gl_Position=projectionMatrix*(viewMatrix*vec4(underwaterPosition,1.));
               }
            `)
            sh.fragmentShader='varying float trueWater;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
               #include <opaque_fragment>
               if(trueWater>.0&&cameraPosition.y>.0)gl_FragColor.a=clamp(.271+trueWater,.274,.671);
            `)
          }
       })
    }
 }
 const optics=`
    uniform mat4 rayToUv,rayToWorld;
    uniform vec2 toFilm;
    uniform sampler2D refraction,bedDepth;
    uniform float transmit;
    const float eta=.75018755;
    float reflectance(float incidence){
       float c=sqrt(max(0.,1.-eta*eta*(1.-incidence*incidence)));
       float rs=(eta*incidence-c)/(eta*incidence+c);
       float rp=(incidence-eta*c)/(incidence+eta*c);
       return .5*(rs*rs+rp*rp);
    }
    vec3 unproject(vec2 st){
       float raw=textureLod(bedDepth,st,0.).r;
       vec4 hit=rayToWorld*vec4(st*2.-1.,raw*2.-1.,1.);
       return hit.xyz/max(.000001,hit.w);
    }
    vec2 filmPoint(vec3 p){
       vec4 clip=rayToUv*vec4(p,1.);
       return clip.xy/max(.0001,clip.w)*.5+.5;
    }
    // Screen-space rays that miss the frustum cannot sample an absent
    // texel. Compress just the outer part of the excursion towards the
    // available guard band. Matching slopes at the join avoid a second
    // silhouette as a leaf or pebble travels through the frame edge.
    vec2 bendToFrame(vec4 p,vec2 source){
       vec2 delta=p.xy/max(.0001,p.w)*.5+.5-source;
       vec2 edge=max(vec2(.000004),mix(source,1.-source,step(vec2(0.),delta)));
       vec2 span=abs(delta)/edge;
       float k=max(span.x,span.y);
       float excess=max(0.,k-.37);
       float factor=1.-excess*excess/((.37+excess)*(.32+excess));
       return source+delta*factor;
    }
    // A warped interference pattern in the bed plane. Project the Sun's
    // in-water direction back from each hit, including below the moving fish.
    float netLight(vec3 hit,float lightY){
       vec3 lightIn=refract(-lightDir,vec3(0.,1.,0.),eta);
       vec2 p=hit.xz-lightIn.xz*(hit.y/lightIn.y);
       vec2 drift=vec2(.011,-.014)*tm;
       vec3 a=textureLod(flow,p*.092+drift*.484,0.).rgb;
       vec3 b=textureLod(flow,p.yx*.163-drift+a.rg*.117,0.).rgb;
       vec2 net=abs(vec2(a.g+.64*b.r,a.r+.57*b.g)-vec2(.826,.785));
       float focus=exp2(-61.*min(net.x,net.y))+.55*exp2(-22.*(net.x+net.y));
       return (.045+.923*focus)*smoothstep(.0,.148,lightY);
    }
    vec3 submerged(vec3 old,vec3 normal,vec3 view,float wet,float night,float d,inout float contact){
       if(transmit<.5||d>66.||view.y<.083)return old;
       vec2 straight=gl_FragCoord.xy*toFilm;
       vec2 wetOffset=(viewMatrix*vec4(normal.x,0.,normal.z,0.)).xy*vec2(.014,.022);
       vec2 surfaceUv=clamp(straight+wetOffset,vec2(.001),vec2(.999));
       vec4 top=textureLod(refraction,surfaceUv,0.);
       bool swimmer=top.a>.266&&top.a<.682;
       vec3 direct=unproject(surfaceUv);
       float above=-direct.y;
       if(above<-.035)return old;
       vec3 ray=refract(-view,normal,eta);
       float vertical=max(.42,-ray.y);
       float h=clamp(above,.004,6.13);
       vec2 st=straight;vec3 hit=direct;
       float valid=1.;
       // Intersect the refracted ray with the visible underwater geometry.
       // March from the water plane rather than from the bottom, so a fish
       // can occlude the bed without also appearing at its unbent position.
       if(swimmer){
          h=max(.002,top.a-.271);
          hit=direct;hit.y=-h;st=surfaceUv;
       }else if(d<15.&&view.y>.18){
          vec4 origin=rayToUv*vec4(wpos,1.);
          vec4 stepRay=rayToUv*vec4(ray/vertical,0.);
          float lo=.0,hi=.0,lastDepth=0.;
          bool found=false,blocked=false;
          float dh=.011;
          for(int k=0;k<13;k++){
             hi+=dh;dh*=1.555;
             vec4 point=origin+stepRay*hi;
             vec2 uv=bendToFrame(point,straight);
             if(any(lessThan(uv,vec2(.001)))||any(greaterThan(uv,vec2(.999)))){
                valid=0.;break;
             }
             vec3 wall=unproject(uv);lastDepth=-wall.y;
             if(lastDepth<-.021){blocked=true;break;}
             if(hi>=lastDepth){found=true;break;}
             lo=hi;
             if(lo>5.4)break;
          }
          if(found){
             for(int k=0;k<4;k++){
                float mid=(hi+lo)*.5;
                vec4 point=origin+stepRay*mid;
                vec2 uv=bendToFrame(point,straight);
                vec3 test=unproject(uv);
                if(-test.y<=mid&&test.y<=.021)hi=mid;
                else lo=mid;
             }
             h=hi;
             vec4 xy=origin+stepRay*h;
             st=bendToFrame(xy,straight);
             hit=unproject(st);
             // At a disocclusion the binary search can converge on an
             // object's silhouette even though the ray passes *below* it.
             // Reject the inconsistent hit and reconstruct the occluded
             // floor from the measured bathymetry instead of stretching
             // the colour of the foremost texel.
             float residual=abs(hit.y+hi);
             float margin=max(.01,.034*h);
             if(residual>margin||hit.y>.021){
                float depth=max(.094,vDepth);
                vec4 bg=origin+stepRay*depth;
                vec2 uv=bendToFrame(bg,straight);
                vec3 below=unproject(clamp(uv,.001,.999));
                float border=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
                if(border>.001&&below.y<-min(.197,.547*depth)){
                   st=uv;hit=below;h=-hit.y;
                }else if(above>min(.214,.577*depth)){
                   hit=direct;st=straight;h=above;
                }else return old;
             }
          }else if(!blocked&&valid>.5){
             h=5.83;
             vec4 xy=origin+stepRay*h;
             st=bendToFrame(xy,straight);
             hit=unproject(st);
          }
       }else{
       // Distant rays already cover many centimetres in the depth field.
       for(int k=0;k<2;k++){
          vec2 test=filmPoint(wpos+ray*(h/vertical));
          float bounds=min(min(test.x,test.y),min(1.-test.x,1.-test.y));
          test=clamp(test,vec2(.0005),vec2(.9995));
          vec3 next=unproject(test);
          float confidence=smoothstep(.0,.034,bounds)*(1.-smoothstep(-.014,.033,next.y));
          confidence*=1.-smoothstep(.18+.43*h,1.51+1.21*h,abs(next.y+h));
          confidence*=1.-smoothstep(.042,.238,length(test-straight));
          st=mix(straight,test,confidence);
          hit=mix(direct,next,confidence);h=clamp(-hit.y,.0,6.13);
          valid=min(valid,confidence);
       }
       }
       // Refraction cannot reveal an occluded region at a screen boundary.
       // A fall back to the undistorted sample retains the shallow seabed.
       vec4 sampleWall=textureLod(refraction,st,0.);
       if(!swimmer&&sampleWall.a<.967){
          // Do not count a swimmer twice as both surface and background.
          sampleWall=top;h=max(.002,above);hit=direct;
       }
       float hNear=swimmer?1.:min(above,h);
       contact=max(contact,(1.-smoothstep(.012,.119,hNear))*.843);
       vec3 bottom=sampleWall.rgb;
       float lengthInWater=h/vertical;
       float net=netLight(hit,lightDir.y)*(1.-night)*(1.-.76*wet)*exp(-.46*lengthInWater);
       vec3 attenuation=exp(-vec3(.854,.413,.264)*lengthInWater);
       float photons=.72+.28*clamp(lightDir.y,0.,1.);
       vec3 sediment=mix(vec3(.021,.146,.125),vec3(.009,.056,.063),smoothstep(.0,6.8,lengthInWater));
       vec3 bed=bottom*(vec3(.919,.986,1.066)+net*vec3(1.06,1.,.73));
       vec3 waterBody=bed*attenuation+sediment*photons*(1.-attenuation);
       float confidence=(1.-smoothstep(32.,66.,d))*smoothstep(.087,swimmer?.198:.316,view.y);
       return mix(old,waterBody,confidence);
    }
 `
 return {before,optics,swimmers,report:()=>({copies,width,height,ready:available.value,eta:.75018755})}
}
