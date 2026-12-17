'use strict'
// All geometry and texture fields are deterministic and locally authored.
// Conservative union of the horizontal extents of the real and virtual
// cameras. Reflecting through the lake plane preserves x and z for every
// ray, including a rolled photo camera. Treat large tilts as all-around.
function FordSight(T){
   const {abs,max,min,hypot,sin,cos,PI,atan2}=Math
   const ray=new T.Vector3(),forward=new T.Vector3()
   let x=0,z=0,fx=0,fz=-1,cs=-1,sn=0,angle=PI,yaw=0
   let active=false,enabled=true,revision=0,measured=0
   function touch(cam,force=false){
      if(!cam||!enabled){if(active){active=false;revision++;return true}return false}
      const pos=cam.position
      cam.getWorldDirection(forward)
      const norm=hypot(forward.x,forward.z)
      let half=norm<.117?PI:0
      const cx=forward.x/max(norm,.001),cz=forward.z/max(norm,.001)
      for(let i=0;i<4&&half<PI/2;i++){
         ray.set((i&1)?1:-1,(i&2)?1:-1,1).applyMatrix4(cam.projectionMatrixInverse).applyQuaternion(cam.quaternion)
         half=max(half,abs(atan2(cx*ray.z-cz*ray.x,cx*ray.x+cz*ray.z)))
      }
      const offset=hypot(pos.x-x,pos.z-z)
      if(!force&&active&&offset<=6.27&&half<=measured+.048&&half>=measured-.199&&fx*cx+fz*cz>.9938)return false
      fx=cx;fz=cz;x=pos.x;z=pos.z;active=true;revision++
      measured=half
      angle=half+.177
      if(angle>1.543)angle=PI
      cs=cos(angle);sn=sin(angle);yaw=atan2(cx,-cz)
      return true
   }
   function outside(px,pz,r){
      if(!active||angle>1.57)return false
      const u=px-x,v=pz-z
      return abs(fx*v-fz*u)*cs>(fx*u+fz*v)*sn+r+6.84
   }
   function mountains(geo,n,rows){
      const a=active&&hypot(x,z)<220.7?angle+Math.asin((hypot(x,z)+7)/227.8)+.018:PI
      const mid=yaw*n/(PI*2)
      const offset=Math.floor(mid-a*n/(PI*2))
      const len=Math.min(n,Math.ceil(mid+a*n/(PI*2))-offset)
      geo.setDrawRange(((offset%n+n)%n)*rows*6,len*rows*6)
   }
   return {touch,outside,mountains,get revision(){return revision},get enabled(){return enabled},set enabled(b){enabled=!!b}}
}
function FordGround(T,scene,L,opt){
 const {base,dist,N,R,at,fbm,noise,rand,height}=L
 const {PI,hypot,abs,min,max,sqrt,sin,cos,floor}=Math
 const clamp=x=>max(0,min(1,x))
 const sight=FordSight(T)
 const {tex}=opt
 const root=new T.Group()
 root.name='雾隐山 · 岩层与山径'
 scene.add(root)
 const count=N*N,p=new Float32Array(count*3),normal=new Int16Array(count*3),land=new Uint8Array(count*4)
 for(let z=-R;z<=R;z++)for(let x=-R;x<=R;x++){
   const i=at(x,z),h=base[i],a=i*3,b=i*4
   p[a]=x;p[a+1]=h;p[a+2]=z
   const dx=(x===R||x===-R?0:base[i-1]-base[i+1]),dz=(z===R||z===-R?0:base[i-N]-base[i+N])
   const scale=32767/sqrt(dx*dx+dz*dz+4)
   normal[a]=dx*scale;normal[a+1]=2*scale;normal[a+2]=dz*scale
   let bowl=0
   if(abs(x)<R-5&&abs(z)<R-5){
      for(const d of [3,3*N,5,5*N])bowl+=max(0,(base[i-d]+base[i+d]-2*h))*.041
   }
   const g=noise(x*.05,z*.05)
   land[b]=min(255,dist[i]*28)
   land[b+1]=clamp((1-clamp(bowl)*.371)*(.088+.912*L.ranges.occlusion[i]/255))*255
   land[b+2]=(noise(x*.017,z*.017)*.32+g*.18+.5)*255
   land[b+3]=255*L.clear[i]
 }
 // A coarse cell never drops its original edge vertices along a chunk
 // border. Neighbours may switch LOD independently without cracks or skirts.
 const chunks=[]
 function tile(x,z,step){
    const a=[]
    for(let j=0;j<32;j+=step)for(let i=0;i<32;i+=step){
       const b=at(x+i,z+j),r=b+step,l=b+N*step,u=l+step
       if(step===1||i>0&&j>0&&i+step<32&&j+step<32){a.push(b,l,r,l,u,r);continue}
       const c=b+(N+1)*step/2
       if(i===0){for(let s=0;s<step;s++)a.push(c,b+N*s,b+N*(s+1))}else a.push(c,b,l)
       if(j+step===32){for(let s=0;s<step;s++)a.push(c,l+s,l+s+1)}else a.push(c,l,u)
       if(i+step===32){for(let s=0;s<step;s++)a.push(c,u-N*s,u-N*(s+1))}else a.push(c,u,r)
       if(j===0){for(let s=0;s<step;s++)a.push(c,r-s,r-s-1)}else a.push(c,r,b)
    }
    return Uint32Array.from(a)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 g.setAttribute('ground',new T.BufferAttribute(land,4,true))
 for(let z=-R;z<R;z+=32)for(let x=-R;x<R;x+=32)chunks.push({x:x+16,z:z+16,index:[null,null,tile(x,z,4),tile(x,z,8)]})
 const indices=new Uint32Array(930000),idx=new T.BufferAttribute(indices,1).setUsage(T.DynamicDrawUsage)
 g.setIndex(idx)
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.91,metalness:0})
 m.name='苔痕 · 石径'
 const vertex=`
attribute vec4 ground;
varying vec4 vGround;
varying vec3 vRange;
varying vec3 vSurface;
`
 const uniforms={...opt.imprints?.uniforms,reliefSpan:{value:6},castAmount:{value:1},gQuartz:{value:tex.stone},gRelief:{value:tex.relief},skyTick:{value:opt.weather},gCliff:{value:tex.cliff},gGravel:{value:tex.shingle},gLoam:{value:tex.loam},gMoss:{value:tex.litter},gTint:{value:tex.vary}}
 m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader=vertex+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vRange=position;
      vSurface=normal;
      vGround=ground;`)
    s.fragmentShader=`
     varying vec4 vGround;
     varying vec3 vRange;
     varying vec3 vSurface;
     uniform sampler2D gCliff,gGravel,gLoam,gMoss,gTint,earthPrint;
     uniform sampler2D gQuartz,gRelief;
     uniform float reliefSpan,castAmount;
     uniform vec4 soilFrame;
     uniform vec4 skyTick;
     `+s.fragmentShader
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      vec3 geomN=normalize(vSurface);
      vec3 varT=texture2D(gTint,vRange.xz*.018).rgb;
      vec3 nwarp=texture2D(gTint,vRange.xz*.071+vec2(.18,.54)).rgb;
      vec2 dt=vRange.xz+(varT.rg-.5)*.6;
      vec3 gravel=texture2D(gGravel,dt*.231).rgb;
      vec3 herb=texture2D(gMoss,dt*.272+vec2(.561,.213)).rgb;
      vec3 axis=pow(abs(geomN),vec3(3.8));
      axis/=max(.0001,axis.x+axis.y+axis.z);
      vec3 scaled=vRange*vec3(.147,.168,.147)+.12*varT;
      vec3 rock=texture2D(gCliff,scaled.xz).rgb*axis.y
               +texture2D(gCliff,scaled.zy).rgb*axis.x
               +texture2D(gCliff,scaled.xy).rgb*axis.z;
      float road=vGround.x*9.107+.81*(nwarp.g-.5)+.93*(gravel.b-.5);
      float sand=1.-smoothstep(1.32,2.45,road);
      float steep=1.-smoothstep(.50,.94,geomN.y+(varT.r-.5)*.26-.12*(rock.b-.45));
      float stone=clamp(steep+smoothstep(.2,1.,nwarp.b-.32*vGround.a)*.29,0.,1.);
      float shore=1.-smoothstep(.12,1.21,vRange.y+(varT.r-.5)*.45);
      float runoff=skyTick.x*(.51+.34*sand+.21*varT.b);
      float wet=max(1.-smoothstep(.04,.52,vRange.y),min(1.,runoff));
      float soil=max(sand,shore);
      soil=max(soil,.66*(1.-vGround.w));
      vec3 blade=mix(vec3(.055,.089,.029),vec3(.212,.238,.083),clamp(vGround.b+.98*(varT.g-.5)+.8*(nwarp.g-.5),0.,1.));
      vec3 dirt=mix(vec3(.122,.068,.035),vec3(.298,.213,.13),varT.r);
      dirt=mix(dirt,vec3(.235,.221,.184),shore);
      vec3 granite=mix(vec3(.123,.116,.107),vec3(.293,.266,.214),nwarp.b);
      float lichen=smoothstep(.42,.83,varT.b*.66+nwarp.g*.55+.26*geomN.y);
      granite=mix(granite,granite*vec3(.655,.92,.42),lichen*.61);
      vec3 albedo=mix(blade*herb.b*herb.b*3.06,dirt*gravel.b*1.98,soil);
      albedo=mix(albedo,granite*rock.b*rock.b*2.23,stone);
      float track=1.-smoothstep(.058,.238,abs(road-.946));
      albedo*=mix(1.,.833,track)*(varT.b*.756+.577)*vGround.g*mix(1.,.39,wet);
      vec2 micro=mix(mix(herb.rg,gravel.rg,soil),rock.rg,stone)-.5;
      // The casts use world metres, including the 40 mm vertical domain.
      // March from above the tips toward the buried gravel. Walking cameras
      // cross several texture footprints per pixel, so derivatives come
      // from the unperturbed surface even when the final UV changes.
      vec2 stoneUV=vRange.xz/2.28+.043*(nwarp.rg-.5);
      vec2 bx=dFdx(stoneUV),by=dFdy(stoneUV);
      vec3 toEye=cameraPosition-vRange;
      float reach=length(toEye);
      float trailMix=castAmount*(1.-smoothstep(7.,22.,reach))*smoothstep(.29,.97,geomN.y)*(1.-.91*stone);
      float soilShelter=1.,soilOpen=1.,roughChip=0.;
      float supportBed=0.;
      vec2 bedShift=vec2(0.);
      if(trailMix>.019){
         float grazing=max(.018,dot(toEye,geomN)/max(.007,reach));
         float activeRange=1.-smoothstep(reliefSpan*.43,reliefSpan,reach);
         float bump=activeRange*trailMix*smoothstep(.026,.178,grazing);
         vec2 drift=toEye.xz*(.04/2.28)*geomN.y*bump/(max(.116,grazing)*max(.1,reach));
         if(bump>.018){
            float count=grazing<.58?12.:8.;
            float invCount=1./count;
            vec2 probe=stoneUV+drift*.775;
            vec2 hop=drift*invCount;
            float source=1.;
            float scale=1536.;
            float lod=max(.0,log2(scale*max(length(bx),length(by)))-.864);
            float prev=0.;
            for(int j=0;j<13;j++){
               float delta=source-textureLod(gRelief,probe,lod).g;
               if(delta<=0.||j>=int(count)){
                  float back=clamp(-delta/max(.00001,prev-delta),0.,1.);
                  bedShift=probe+hop*back-stoneUV;
                  break;
               }
               prev=delta;
               source-=invCount;
               probe-=hop;
            }
            stoneUV+=bedShift;
         }
         vec4 mineral=textureGrad(gQuartz,stoneUV,bx,by);
         vec3 form=textureGrad(gRelief,stoneUV,bx,by).rgb;
         // Use the same shadow elevation as the sky. Soft diffuse occlusion
         // remains visible in overcast light. Direct self shadow does not.
         float bedWeight=trailMix*(.23+.755*soil);
         float gravelMask=smoothstep(.272,.672,mineral.a);
         float basalt=smoothstep(.764,.961,mineral.a);
         vec3 quartz=mix(vec3(1.228,1.135,1.027),vec3(.856,1.063,1.252),basalt);
         vec3 warm=mix(albedo,albedo.g*quartz,gravelMask*.73);
         float range=clamp(mineral.b*2.114,.213,2.17);
         vec3 corrected=mix(warm,warm*range,bedWeight);
         albedo=corrected;
         roughChip=gravelMask*bedWeight;
         vec2 relief=mineral.xy-.5;
         micro=mix(micro,micro*.416-relief*vec2(-1.874,1.874),bedWeight);
         soilShelter=mix(1.,form.b,bedWeight*(1.-.848*skyTick.x-.81*skyTick.y));
         soilOpen=mix(1.,smoothstep(.041,.962,form.r),bedWeight);
         supportBed=(form.g-.225)*bedWeight;
         wet*=1.-smoothstep(.031,.328,supportBed)*.295;
      }
      // A second, submillimetre frequency band. World-space derivatives
      // choose the mip even on triangles crossing the fade distance.
      vec2 gritCoord=mat2(.8387,.5446,-.5446,.8387)*((vRange.xz+2.28*bedShift)*1.5083)+.513*nwarp.xy;
      vec2 ddx=dFdx(gritCoord),ddy=dFdy(gritCoord);
      float fine=1.-smoothstep(3.1,11.2,length(vViewPosition));
      if(fine>.001){
         vec4 silt=textureGrad(gLoam,gritCoord,ddx,ddy);
         float chip=smoothstep(.538,.83,silt.a),straw=1.-smoothstep(.20,.327,silt.a);
         float cover=fine*(1.-.91*stone)*(1.-.67*roughChip);
         vec3 soilMix=mix(albedo,albedo.g*vec3(1.321,1.146,1.047),chip*.51);
         soilMix=mix(soilMix,albedo.g*vec3(1.492,1.037,.54),straw*.715);
         soilMix*=mix(.338,1.79,silt.b);
         albedo=mix(albedo,soilMix,cover);
         vec2 raised=mat2(.8387,-.5446,.5446,.8387)*(silt.rg-.5);
         micro+=raised*vec2(1.,-1.)*(.49+.482*soil)*cover;
      }
      vec2 markUV=(vRange.xz-soilFrame.xy)*soilFrame.z;
      float margin=max(abs(markUV.x),abs(markUV.y));
      vec3 pressure=vec3(0.);
      if(soilFrame.w>.5&&margin<.499){
         vec4 plate=textureLod(earthPrint,markUV+.5,0.);
         float f=plate.a*(1.-smoothstep(.412,.498,margin));
         f*=smoothstep(.45,.86,geomN.y)*(1.-.73*stone)*(.51+.49*soil);
         f*=1.107+.412*gravel.b;
         pressure=vec3((plate.xy-.5)*2.,(plate.z-.2)*1.25)*f;
         float c=max(0.,pressure.z);
         albedo*=max(.215,1.-pressure.z*(.742+.132*wet));
         wet=clamp(wet+.46*c+.26*skyTick.x*c,.0,1.);
         micro*=max(.074,1.-.915*c);
      }
      diffuseColor.rgb=albedo;
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
      vec3 dWorld=vec3(-micro.x,0.,micro.y)*mix(1.07,1.55,stone);
      dWorld-=vec3(pressure.x,0.,pressure.y)*1.17;
      normal=normalize(normal+mat3(viewMatrix)*(dWorld-geomN*dot(geomN,dWorld)));`)
    s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.89,.29,wet)-roughChip*(.143-.086*wet);
      roughnessFactor=clamp(roughnessFactor+.042*supportBed,.19,.98);`)
    s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      reflectedLight.directDiffuse*=mix(.291,1.,soilShelter)*mix(.78,1.,soilOpen);
      reflectedLight.directSpecular*=mix(.124,1.,soilShelter);
      reflectedLight.indirectDiffuse*=mix(.158,1.,soilOpen);
      reflectedLight.indirectSpecular*=mix(.331,1.,soilOpen);`)
 }
 const terrain=new T.Mesh(g,m)
 terrain.name='石灰岩层 · LOD';terrain.frustumCulled=false;terrain.receiveShadow=true;terrain.castShadow=false
 root.add(terrain)
 let lastX=-1e3,lastZ=-1e3,oldQuality=-1,oldDir=4
 function update(x,z,yaw,quality=1,force=false){
    if(!force&&oldQuality===quality&&hypot(x-lastX,z-lastZ)<8&&cos(oldDir-yaw)>.951)return
    lastX=x;lastZ=z;oldQuality=quality;oldDir=yaw
    let n=0
    const fx=sin(yaw),fz=-cos(yaw)
    for(const t of chunks){
       const u=t.x-x,v=t.z-z,d=sqrt(u*u+v*v)
       if(d>386||d>76&&fx*u+fz*v<-.27*d-30||sight.outside(t.x,t.z,22.631))continue
       const lod=d<[39,62,83][quality]?0:d<[83,112,161][quality]?1:d<[163,203,232][quality]?2:3
       let a=t.index[lod]
       if(!a)t.index[lod]=a=tile(t.x-16,t.z-16,1<<lod)
       indices.set(a,n);n+=a.length
    }
    g.setDrawRange(0,n);idx.clearUpdateRanges();idx.addUpdateRange(0,n);idx.needsUpdate=true
 }
 update(0,78,0,1)

 // Limestone ridges continue behind the traversable slopes. Large-scale
 // fractured faces share a direction with the foreground strata.
 let mountainRange
 function skyline(){
    const pts=[],uv=[],cols=[],inds=[]
    const stone=new T.Color(),green=new T.Color(0x35453e),chalk=new T.Color(0xafaa93)
    const ns=635,rows=55
    for(let j=0;j<=rows;j++)for(let i=0;i<=ns;i++){
       const t=i/ns*2*PI,u=j/rows
       const ax=sin(t),az=-cos(t)
       const r=228+u*792
       const x=r*ax,z=r*az
       const coarse=fbm(x*.0079,z*.0087,4)
       const fine=fbm(x*.045,z*.022,4)
       const edge=1-abs(fbm(x*.006+17,z*.004,4))
       const alt=sin(u*PI*.883)**.87
       const y=-28+alt*(70+edge*128+coarse*118+fine*38+30*max(0,-az))
       const c=clamp((y-81)/184+.31*fine)
       stone.copy(green).lerp(chalk,c*.92).multiplyScalar(.78+.52*clamp(fine*.65+.43))
       pts.push(x,y,z);uv.push(x/33+z/23,y/26)
       cols.push(stone.r,stone.g,stone.b)

    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    for(let i=0;i<ns;i++)for(let j=0;j<rows;j++){
       const a=j*(ns+1)+i,b=a+ns+1
       inds.push(a,a+1,b,b,a+1,b+1)
    }
    geo.setIndex(inds);geo.computeVertexNormals()
    // Store one wrapped strip; crossing north never requires a second draw.
    const ring=new Uint16Array(inds.length*2);ring.set(inds);ring.set(inds,inds.length)
    geo.setIndex(new T.BufferAttribute(ring,1));geo.setDrawRange(0,inds.length)
    mountainRange=()=>sight.mountains(geo,ns,rows)
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    mat.onBeforeCompile=s=>{
       s.uniforms.cliff={value:tex.cliff}
       s.vertexShader='varying vec2 vRidge;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRidge=uv;')
       s.fragmentShader='uniform sampler2D cliff;varying vec2 vRidge;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.24+1.14*texture2D(cliff,vRidge).b;')
    }
    const mesh=new T.Mesh(geo,mat);mesh.name='层峦远山';root.add(mesh)
 }
 skyline()
 const stones=rand(30799),transform=new T.Object3D()
 const details=[]
 const boulder=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,metalness:.009})
 boulder.onBeforeCompile=s=>{
    s.uniforms.skyTick={value:opt.weather}
    s.uniforms.cliff={value:tex.cliff};s.uniforms.varyRock={value:tex.vary}
    s.vertexShader='varying vec3 rockPos,ledgeNormal;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      rockPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      ledgeNormal=normalize((vec4(transformedNormal,0.)*viewMatrix).xyz);`)
    s.fragmentShader='uniform vec4 skyTick;uniform sampler2D cliff,varyRock;varying vec3 rockPos,ledgeNormal;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 w=abs(ledgeNormal);
      w*=w;w*=w;w/=max(.0001,w.x+w.y+w.z);
      vec3 coarse=texture2D(varyRock,rockPos.xz*.073+.066*rockPos.y).rgb;
      vec3 pt=rockPos*vec3(.213,.244,.213)+.061*coarse;
      vec3 xx=texture2D(cliff,pt.zy).rgb;
      vec3 yy=texture2D(cliff,pt.xz).rgb;
      vec3 zz=texture2D(cliff,pt.xy).rgb;
      vec3 fines=w.x*xx+w.y*yy+w.z*zz;
      vec3 fault=texture2D(cliff,(pt.xz*.074+pt.y*vec2(.104,-.462))*.742).rgb;
      float edge=pow(clamp(fault.b,.15,1.),.438);
      float saturated=1.-smoothstep(.01,.55,rockPos.y+.097*coarse.b);
      float rain=max(skyTick.x,1.-smoothstep(.369,.708,coarse.r+.237*ledgeNormal.y));
      diffuseColor.rgb*=max(.21,2.44*fines.b*fines.b+.19*edge+.255*coarse.b)*mix(.73,1.,edge);
      diffuseColor.rgb*=mix(1.,.494,saturated)*mix(1.,.842,rain);
      float moss=smoothstep(.49,.916,ledgeNormal.y*.86+coarse.g*.94+fines.g*.37-.59);
      vec3 lichen=mix(vec3(.768,.894,.577),vec3(.242,.508,.128),coarse.b);
      diffuseColor.rgb*=mix(vec3(1.),lichen,moss*.934);`)
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
      vec3 grit=w.x*vec3(0.,xx.g-.5,xx.r-.5)+w.y*vec3(yy.r-.5,0.,yy.g-.5)+w.z*vec3(zz.r-.5,zz.g-.5,0.);
      normal=normalize(normal+1.14*mat3(viewMatrix)*grit);`).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=max(.18,.884-.132*rain-.393*saturated-.34*skyTick.x);`)
 }
 function rock(x,z,w,h,d,yaw=0,color=.7,foot=false){
    let y=height(x,z)
    if(w>2&&y<-.42)y=-.16
    details.push({x,y,z,w,h,d,yaw,color})
    if(foot)L.box(x,z,yaw,w*1.54,d*1.54,h*.7,y)
 }
 // Islands, the pillars under the pagoda and the two banks of the pass.
 for(const a of [[-27.8,31.7,2.28,2.2,2.21],[-23.2,31.2,2.64,2.47,2.05],[-20,32.6,2.85,2.11,2.2],[-34.72,34.92,2.58,2.12,1.98],[-31.04,35.59,1.91,1.46,1.74],[28.4,37,5.51,6.5,5.06],[33,38,4.37,4.4,4.07],[39,37.5,4.5,4.1,4.4],[-65,10,6,6.8,8]]){
    rock(...a,stones()*2,.76)
 }
 for(let i=0;i<4550;i++){
    const x=(stones()-.5)*548,z=(stones()-.5)*548
    const dist=L.path(x,z),h=height(x,z)
    if(dist<3||h<-.87||L.clear[L.at(Math.round(x),Math.round(z))]<.18)continue
    const cliff=abs(height(x+2,z)-height(x-2,z))+abs(height(x,z+2)-height(x,z-2))
    if(cliff<2.94&&h>1.4&&stones()>.16)continue
    const k=stones()**2
    const a=cliff>5.66?.83+k*2.14:.32+k*1.16
    if(a+.36>dist-2)continue
    rock(x,z,a,a*(cliff>4?1.23:.81),a*(.68+stones()*.54),stones()*3,.44+stones()*.38,a>1.01)
 }
 function drawStones(){
    const group=new T.Group();group.name='坠石与浅滩'
    const count=details.length
    const geometries=[...L.ranges.rocks[0],...L.ranges.rocks[1],L.ranges.rocks[2][2]]
    const markers=geometries.map((geo,i)=>{
       const mesh=new T.InstancedMesh(geo,boulder,count)
       mesh.receiveShadow=true;mesh.castShadow=i<5;mesh.frustumCulled=false
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
       group.add(mesh);return mesh
    })
    root.add(group)
    const gray=new T.Color()
    return (x,z,quality)=>{
       const counts=new Int32Array(markers.length)
       for(let i=0;i<details.length;i++){
          const a=details[i],d=hypot(a.x-x,a.z-z)
          if(d>(quality===0?125:209)||a.w/d<.0052||d>76&&sight.outside(a.x,a.z,2.3*max(a.w,a.h,a.d)))continue
          const ratio=a.w/max(1,d),variant=((i*73)^(i>>4))%5
          const level=(d<21&&ratio>.038||ratio>[.107,.078,.058][quality]&&d<79)?variant:ratio>.024||d<47?variant+5:10,mesh=markers[level],n=counts[level]++
          transform.position.set(a.x,a.y-.16*a.h,a.z)
          transform.rotation.set(.39*sin(i*5.1),a.yaw,.24*cos(i*.76))
          transform.scale.set(a.w,a.h,a.d)
          transform.updateMatrix()
          mesh.setMatrixAt(n,transform.matrix)
          mesh.setColorAt(n,gray.setRGB(a.color,a.color*.982,a.color*.934))
       }
       for(let i=0;i<markers.length;i++){
          const mesh=markers[i]
          mesh.count=counts[i];mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true
          if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
       }
    }
 }
 const rockUpdate=drawStones()
 const cliffs=FordStoneSkin(T,root,L,boulder,opt)
 let px=1e5,pz=1e5,qp=-1
 return {root,terrain,cliffs,sight,surface:uniforms,ready:cliffs.ready,rockCount:details.length+cliffs.count,update(x,z,yaw,q,force,cam){
    const changed=sight.touch(cam,force)
    if(changed)mountainRange()
    uniforms.reliefSpan.value=[.45,6.16,10.14][q]*(opt.stress?.63:1)
    update(x,z,yaw,q,force||changed)
    if(hypot(x-px,z-pz)>12||q!==qp||force||changed){px=x;pz=z;qp=q;rockUpdate(x,z,q);cliffs.step(x,z,q,sight)}
 }}
}
