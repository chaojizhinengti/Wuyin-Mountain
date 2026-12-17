'use strict'
// Skin coordinates are in the undeformed head's millimetre frame. Pigment,
// oil and the pore pattern then follow the same shape keys as speech and gaze.
function FordPorcelain(T,opt,o,role){
 const m=o.material
 if(!m?.isMeshStandardMaterial&&!m?.isMeshPhongMaterial)return
 const key=m.customProgramCacheKey()
 const face=key.startsWith('satin-face-'),iris=key.startsWith('iris-v4-'),brow=key.startsWith('brows-v4-')
 const neck=/颈部/.test(m.name)
 const fringe=m.map?.name==='碎发透明纹理'
 const waterline=o.name==='眼睑 · 眨眼'&&!face&&!iris
 if(fringe){
    // A single sample framebuffer cannot resolve alpha-to-coverage.
    // Coverage from the thread texture is already prefiltered by its mip chain.
    m.alphaTest=.021
    m.alphaToCoverage=false
    m.opacity=.92
    m.transparent=true
    m.forceSinglePass=true
    m.depthWrite=false
    m.map.anisotropy=8
    return
 }
 if(!(face||iris||neck||waterline||brow))return
 const old=m.onBeforeCompile
 const code=face?'dermis':iris?'cornea':neck?'throat':waterline?'meniscus':'brow'
 m.customProgramCacheKey=()=>key+'_'+code+'_'+role
 m.onBeforeCompile=function(sh,renderer){
    old.call(this,sh,renderer)
    function insert(where,glsl){
       if(!sh.fragmentShader.includes(where))throw Error('缺少角色材质通道 '+code+' '+where)
       sh.fragmentShader=sh.fragmentShader.replace(where,glsl+'\n'+where)
    }
    function varying(type,id,src){
       const arg='varying '+type+' '+id+';\n'
       sh.vertexShader=arg+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+id+'='+src+';')
       sh.fragmentShader=arg+sh.fragmentShader
    }
    const surface='#include <opaque_fragment>'
    sh.uniforms.wetMoon={value:opt.weather}
    sh.fragmentShader='uniform vec4 wetMoon;\n'+sh.fragmentShader
    if(face||neck){
       sh.uniforms.follicles={value:opt.tex.dermis}
       sh.fragmentShader='uniform sampler2D follicles;\n'+sh.fragmentShader
    }
    if(face){
       varying('vec4','vTissue','tissue')
       sh.vertexShader='attribute vec4 tissue;\n'+sh.vertexShader
       sh.fragmentShader='uniform sampler2D diffusionProfile;\nuniform vec3 sunPath;\n'+sh.fragmentShader
       sh.uniforms.diffusionProfile={value:opt.tex.transport}
       sh.uniforms.sunPath={value:opt.sun}
       // Project in the rest pose. Bend the coordinates at the temples rather
       // than squeezing the cheek map into a line on the profile.
       insert('#include <normal_fragment_maps>',`
         vec2 atlas=vec2(paintPos.x*(1.+.000051*paintPos.x*paintPos.x),paintPos.y-.096*paintPos.z);
         vec2 millimetres=vec2(length(dFdx(atlas)),length(dFdy(atlas)));
         float tract=1.-smoothstep(.38,1.77,min(millimetres.x,millimetres.y));
         float lightFold=featureNoise(uvRest*.078);
         vec3 relief=texture2D(follicles,atlas/96.+vec2(.237,.181)).rgb;
         float pressure=clamp(.42*cheek+.65*cheeks3+.37*noseSkin+.24*ridge+.173*chinH,0.,1.);
         float epidermis=(.531+.442*pressure)*(.81+.19*access)*(1.-.757*lipTone);
         #ifdef SILVERFACE
         epidermis*=.769;
         #endif
         float capillary=clamp((relief.g-.503)*.974+.398*(.503-relief.b)+.165*(lightFold-.48),-.477,.68);
         vec3 pigment=vec3(.106,.211,.238)*capillary+.182*vec3(.508-relief.r)*tract;
         diffuseColor.rgb*=1.-pigment*epidermis;
         float poreOcclusion=clamp(vTissue.y,0.,.98);
         float capillaryBed=clamp(vTissue.w+.137*capillary,0.,1.);
         float microTurn=vTissue.x;
         // Keep melanin, haemoglobin and the oil film distinct. Warmer
         // absorption is strongest in the thin vascular areas.
         diffuseColor.rgb*=vec3(1.,.992,.981)+vec3(.091,-.052,-.067)*(capillaryBed-.29);
         diffuseColor.rgb*=1.-vec3(.291,.42,.457)*poreOcclusion;
         float bridgeFilm=min(1.,.68*shineN+.67*bridgeN+.361*cheeks3+.384*ridge+.336*chinH);
         float damp=access*clamp(.442*bridgeFilm+.64*wet*lipTone+.55*wetMoon.x+.176*wetLid,0.,1.);
         float broken=.363*(fragment-.5)+.641*(relief.b-.485);
         roughnessFactor=clamp(roughnessFactor+broken*.285*epidermis-.128*damp,.259,.694);
       `)
       // Normal amplitude is in millimetres. Derivatives disappear naturally
       // when walking away from the camera as the pore field is mip filtered.
       insert('#include <lights_physical_fragment>',`
         float poreStructure=(relief.r-.497)*.047*epidermis+(relief.b-.517)*.012;
         float lipStructure=(lipThreads-.433)*.072*lipTone;
         vec2 slope=vec2(dFdx(poreStructure+lipStructure),dFdy(poreStructure+lipStructure))/max(millimetres,vec2(.101));
         vec3 poreU=normalize(dFdx(-vViewPosition)+vec3(.00000001));
         vec3 poreV=normalize(dFdy(-vViewPosition)+vec3(.00000001));
         normal=normalize(normal-(poreU*slope.x+poreV*slope.y)*tract);
       `)
       insert(surface,`
         // The soft key and a smaller glossy reflection share a direction.
         // The jaw has greater attenuation than the thinner cheeks and nose.
         float flesh=access*(1.-.55*lipTone);
         float eyeFold=smoothstep(134.,157.,paintPos.y)*(1.-smoothstep(153.,184.,paintPos.y));
         float shadowJaw=1.-smoothstep(6.,43.,paintPos.y-.16*abs(paintPos.x));
         float hairline=smoothstep(167.,216.,paintPos.y);
         vec3 keyN=normalize(vec3(-.726,.499,.876));
         float side=clamp(dot(normal,keyN),-.69,1.);
         float scatter=smoothstep(-.61,.276,side)-smoothstep(-.129,.29,side);
         vec3 through=diffuseColor.rgb*vec3(.101,.036,.021)*scatter*(.32+.44*blush+.41*wing+.174*smilePlane);
         outgoingLight+=through*(.81+.19*access);
         outgoingLight*=1.+(.184*(side-.61)-.125*hairline-.083*eyeFold)*flesh;
         outgoingLight*=1.-shadowJaw*vec3(.303,.331,.361);
         float glossAngle=clamp(dot(dome,keyN),0.,1.);
         float arc=pow(glossAngle,41.)+.36*pow(max(0.,dot(dome,normalize(vec3(.51,.612,.861)))),97.);
         float shine=clamp(.927+.466*broken+.057*grain,.51,1.15);
         outgoingLight+=vec3(.103,.093,.089)*arc*access*shine*(.23+.527*bridgeFilm+1.43*damp);
         float glisten=wet*lipTone*access*(.62+.38*tract)*(.331+.553*lipThreads)*(.673+.418*broken);
         outgoingLight+=vec3(.123,.084,.083)*glisten*pow(clamp(dot(dome,normalize(vec3(-.271,.59,.834))),0.,1.),8.2);
         vec3 keyDirection=normalize(mix(keyN,normalize(mat3(viewMatrix)*sunPath),.349));
         float viewTurn=clamp(dot(normal,keyDirection),-1.,1.);
         vec4 profile=texture2D(diffusionProfile,vec2(viewTurn*.5+.5,microTurn));
         vec3 spread=profile.rgb-max(0.,viewTurn);
         float density=mix(.521,.851,capillaryBed)*(1.-.678*poreOcclusion);
         float backScatter=vTissue.z*(.22+.78*pow(max(0.,-viewTurn),1.73));
         vec3 transmission=vec3(.243,.064,.028)*backScatter;
         vec3 blushLight=spread*vec3(.538,.395,.348)*density+transmission;
         outgoingLight+=diffuseColor.rgb*blushLight;
         float tangentLight=profile.w*pow(1.-max(0.,dot(normal,gazeDir)),1.117);
         outgoingLight+=diffuseColor.rgb*vec3(.146,.068,.029)*tangentLight*(.37+.63*access);
         outgoingLight*=1.-vec3(.177,.213,.251)*poreOcclusion;
         outgoingLight*=1.-.06*cheekWarm*(1.-abs(viewTurn))*(1.-.513*lipTone);
         #ifdef SILVERFACE
          outgoingLight+=vec3(.014,.011,.021)*access*wetLid*shine;
         #else
          outgoingLight*=1.-vec3(.059,.036,.014)*facialHair*access*(1.-lipTone)*clamp(.58+.493*capillary+.22*dry,0.,1.);
         #endif
       `)
    }
    if(iris){
       varying('vec2','domeUV','uv')
       sh.uniforms.globe={value:opt.sky?.skyTexture||opt.tex.vary}
       sh.uniforms.skyImage={value:opt.sky?.skyTexture?1:0}
       sh.fragmentShader='uniform sampler2D globe;\nuniform float skyImage;\n'+sh.fragmentShader
       sh.fragmentShader=sh.fragmentShader.replace('smoothstep(.416,.549,d)','smoothstep(.378+.079*wetMoon.x+.115*wetMoon.y,.489+.079*wetMoon.x+.115*wetMoon.y,d)')
       // Photometric pooling under the upper lid, a limbal falloff, and a
       // corneal reflection that follows the viewing direction.
       insert(surface,`
         vec2 panel=localEye-vec2(-.295,.203)-clamp(corneal.xy,vec2(-.5),vec2(.5))*.116;
         float upperPane=exp(-dot(panel*vec2(5.7,9.7),panel*vec2(5.7,9.7)));
         float finePane=1.-smoothstep(.037,.089,length(panel*vec2(.846,1.28)));
         float lidShine=exp(-pow(abs(domeUV.y-.038)*28.,2.))*sin(3.14159265*domeUV.x);
         float torus=exp(-pow(abs(d-.831)*9.01,2.));
         float crescent=exp(-pow(abs(r.y+.45+.138*r.x)*5.124,2.));
         float softLid=1.-smoothstep(.0,.312,1.-domeUV.y);
         outgoingLight*=1.-.212*softLid-.154*torus;
         outgoingLight+=vec3(.089,.041,.014)*inter*crescent*torus*clamp(.56+ray+.252*threads,.18,1.);
         vec3 skyBlue=mix(vec3(.916,.966,1.),vec3(.517,.704,1.142),wetMoon.y);
         vec3 pearlReflection=skyBlue*(.186*upperPane+.895*finePane);
         vec3 corneaWorld=normalize(corneal*mat3(viewMatrix));
         vec2 glassUV=vec2(atan(corneaWorld.z,corneaWorld.x)*.15915494+.5,
               asin(clamp(corneaWorld.y,-.999,.999))*.31830989+.5);
         vec3 worldLight=textureLod(globe,glassUV,0.).rgb;
         float reflected=.021+.979*pow(1.-max(0.,dot(eyV,normal)),5.);
         float rim=exp(-pow(abs(d-.965)*18.,2.));
         float windowFilm=(1.-.91*softLid)*(.194+.806*inter);
         float pin=clamp((.54+.531*threads)*(.47+.71*ray),0.,1.);
         vec3 radiance=mix(skyBlue*.25,min(worldLight,vec3(3.94)),skyImage);
         outgoingLight+=radiance*(1.-.71*wetMoon.y)*windowFilm*reflected;
         outgoingLight+=pearlReflection*inter+.104*skyBlue*lidShine*(1.-.64*softLid);
         outgoingLight*=1.-.14*rim;
         outgoingLight+=vec3(.039,.019,.009)*pin*inter*crescent;
         outgoingLight+=vec3(.047,.043,.041)*lidShine*(1.-inter)*sin(3.14159*domeUV.x);
       `)
    }
    if(waterline){
       varying('vec3','lashPos','position*1000.')
       varying('vec2','rimUV','uv')
       insert(surface,`
         float x=abs(lashPos.x);
         float moisture=smoothstep(.18,.46,diffuseColor.r)*smoothstep(62.,93.,lashPos.z);
         float meniscus=exp(-pow(abs(rimUV.y-.481)*5.4,2.))*(.34+.66*sin(rimUV.x*3.14159));
         float sheen=pow(max(0.,dot(normalize(vViewPosition),normal)),4.);
         outgoingLight+=vec3(.256,.203,.171)*moisture*meniscus*(.423+.73*sheen)*(.53+.47*sin(.371*x));
       `)
    }
    if(brow){
       varying('vec3','browPos','position*1000.')
       // Preserve the swept direction. Reduce the sheen on the hair roots.
       insert(surface,`
         float base=smoothstep(130.,143.,browPos.y)*(1.-smoothstep(154.,171.,browPos.y));
         float root=1.-smoothstep(12.,34.,abs(browPos.x));
         outgoingLight*=1.-base*(.073+.248*root);
       `)
    }
    if(neck){
       varying('vec3','throatP','position')
       insert(surface,`
         vec2 uvN=vec2(throatP.x-.17*throatP.z,throatP.y+.06*throatP.z);
         vec3 tissue=texture2D(follicles,uvN/.107).rgb;
         float jawLine=throatP.y-.26*abs(throatP.x);
         float falloff=smoothstep(.544,.61,jawLine);
         float nape=smoothstep(.566,.646,jawLine);
         float catchLight=pow(max(0.,dot(normal,normalize(vec3(-.647,.324,.855)))),3.);
         outgoingLight*=vec3(1.09,1.06,1.041)-falloff*vec3(.234,.282,.314)-.214*nape;
         outgoingLight*=1.+(.095*(tissue.r-.497)+.066*(.478-tissue.g));
         outgoingLight+=vec3(.021,.014,.011)*catchLight*(1.-nape);
       `)
    }
 }
}
