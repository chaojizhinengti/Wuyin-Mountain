/* 雾隐山 · 路隅 / Original roadside detritus and small plants.
   WebGL2 / Three.js r160. */
(function(host){
'use strict';
const assets={"atlas":"@asset(litter/01-atlas.webp)","rows":[{"key":"spar","family":0,"faces":44,"radius":0.08898,"height":0.021,"bytes":"@asset(litter/02-bytes.bin)"},{"key":"shale","family":0,"faces":44,"radius":0.090056,"height":0.015,"bytes":"@asset(litter/03-bytes.bin)"},{"key":"scree","family":0,"faces":42,"radius":0.115311,"height":0.011767,"bytes":"@asset(litter/04-bytes.bin)"},{"key":"grit","family":0,"faces":40,"radius":0.103451,"height":0.008345,"bytes":"@asset(litter/05-bytes.bin)"},{"key":"oak","family":0,"faces":44,"radius":0.078811,"height":0.011533,"bytes":"@asset(litter/06-bytes.bin)"},{"key":"bark","family":0,"faces":41,"radius":0.077527,"height":0.00806,"bytes":"@asset(litter/07-bytes.bin)"},{"key":"twig","family":0,"faces":43,"radius":0.110904,"height":0.011152,"bytes":"@asset(litter/08-bytes.bin)"},{"key":"chestnut","family":0,"faces":54,"radius":0.073276,"height":0.020381,"bytes":"@asset(litter/09-bytes.bin)"},{"key":"cone","family":0,"faces":54,"radius":0.043125,"height":0.030395,"bytes":"@asset(litter/10-bytes.bin)"},{"key":"needles","family":0,"faces":39,"radius":0.07906,"height":0.006724,"bytes":"@asset(litter/11-bytes.bin)"},{"key":"fine","family":1,"faces":64,"radius":0.141948,"height":0.152737,"bytes":"@asset(litter/12-bytes.bin)"},{"key":"stubble","family":1,"faces":64,"radius":0.092351,"height":0.08676,"bytes":"@asset(litter/13-bytes.bin)"},{"key":"rye","family":1,"faces":64,"radius":0.110153,"height":0.213319,"bytes":"@asset(litter/14-bytes.bin)"},{"key":"ribwort","family":1,"faces":64,"radius":0.098953,"height":0.05138,"bytes":"@asset(litter/15-bytes.bin)"},{"key":"sorrel","family":1,"faces":64,"radius":0.092864,"height":0.057996,"bytes":"@asset(litter/16-bytes.bin)"},{"key":"sweep","family":1,"faces":64,"radius":0.198751,"height":0.184028,"bytes":"@asset(litter/17-bytes.bin)"},{"key":"rush","family":1,"faces":62,"radius":0.151781,"height":0.171872,"bytes":"@asset(litter/18-bytes.bin)"},{"key":"lance","family":1,"faces":64,"radius":0.1262,"height":0.140158,"bytes":"@asset(litter/19-bytes.bin)"}]};
const {min,max,abs,cos,sin,sqrt,floor,imul}=Math,TAU=Math.PI*2;
const unit=x=>min(1,max(0,x));
const width=10,record=14,code=(x,z)=>x*4096+z;
function random(x,z,seed){
 let n=imul(x,0x8da6b343)^imul(z,0xd8163841)^seed;
 n=imul(n^(n>>>16),0x7feb352d);n=imul(n^(n>>>15),0x846ca68b)^(n>>>16);
 return function(a=0,b=1){
  n^=n<<13;n^=n>>>17;n^=n<<5;
  return a+(b-a)*((n>>>0)/4294967296)
 }
}
function dataMap(T,array,w,h,format){
 const map=new T.DataTexture(array,w,h,format,T.FloatType);
 map.colorSpace=T.NoColorSpace;map.generateMipmaps=false;
 map.minFilter=map.magFilter=T.NearestFilter;map.needsUpdate=true;
 return map
}
// Each line is the complete triangle stream of a Blender source. This allows
// ten different stones, husks and curled leaves to share a single instance
// submission. Shorter rows end in degenerate, zero-area triangles.
function pages(T,family){
 const rows=assets.rows.filter(x=>x.family===family);
 const corners=3*Math.max(...rows.map(x=>x.faces)),wide=corners*3;
 const data=new Float32Array(wide*4*rows.length);
 const linear=x=>x<11?x/3294.6:Math.pow((x+14.025)/269.025,2.4);
 for(let row=0;row<rows.length;row++){
  const item=rows[row],bytes=Uint8Array.from(atob(item.bytes),c=>c.charCodeAt(0));
  const view=new DataView(bytes.buffer);
  if(bytes.length!==item.faces*51)throw Error('Corrupt roadside sculpture '+item.key);
  for(let j=0;j<corners;j++){
   const v=17*min(item.faces*3-1,j),k=(row*corners+j)*12;
   for(let i=0;i<3;i++){
    data[k+i]=view.getInt16(v+2*i,true)/65536;
    data[k+i+4]=view.getInt8(v+6+i)/127;
    data[k+i+8]=linear(bytes[v+9+i])
   }
   data[k+3]=bytes[v+16]/255;
   data[k+7]=view.getUint16(v+12,true)/65535;
   data[k+11]=view.getUint16(v+14,true)/65535
  }
 }
 const lookup=dataMap(T,data,wide,rows.length,T.RGBAFormat);
 lookup.name=family?'草叶 / Eight clumps':'路隅 / Ten small specimens';
 return {rows,corners,lookup}
}
function material(T,book,atlas,uniforms,leaf){
 const params={map:atlas,vertexColors:true,side:T.DoubleSide};
 const mat=leaf?new T.MeshLambertMaterial(params):new T.MeshStandardMaterial({...params,bumpMap:atlas,bumpScale:.000136,roughness:.842,metalness:0});
 mat.name=leaf?'路畔 · Young shoots':'路肩 · Wet mineral and bark';
 mat.customProgramCacheKey=()=>leaf?'verge-shoots-1':'verge-grit-1';
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);
  s.uniforms.vergeBook={value:book.lookup};
  s.vertexShader=[
   'uniform highp sampler2D vergeBook,vergeSoil;',
   'uniform sampler2D earthPrint;',
   'uniform vec4 soilFrame,vergeAir;',
   'uniform float vergeHead,vergeTime;',
   'attribute vec4 roadside;',
   // Exact diagonal and height field of FordLand.height. All three fetches
   // address a few adjacent texels in the same, immutable terrain grid.
   'float vergeGround(vec2 pointXZ){',
   ' vec2 cell=pointXZ+vec2(vergeHead);',
   ' ivec2 base=ivec2(floor(cell));vec2 f=fract(cell);',
   ' float b=texelFetch(vergeSoil,base+ivec2(1,0),0).r;',
   ' float c=texelFetch(vergeSoil,base+ivec2(0,1),0).r;',
   ' bool upper=f.x+f.y>1.;',
   ' float a=texelFetch(vergeSoil,upper?base+ivec2(1,1):base,0).r;',
   ' return a+dot(upper?vec2(1.)-f.yx:f,vec2(b-a,c-a));',
   '}'
  ].join('\n')+'\n'+s.vertexShader
   .replace('#include <uv_vertex>',[
    '#include <uv_vertex>',
    'ivec2 slot=ivec2(gl_VertexID*3,int(roadside.x+.5));',
    'vec4 plant=texelFetch(vergeBook,slot,0);',
    'vec4 relief=texelFetch(vergeBook,slot+ivec2(1,0),0);',
    'vec4 mineral=texelFetch(vergeBook,slot+ivec2(2,0),0);',
    'vMapUv=vec2(relief.w,mineral.w);',
    '#ifdef USE_BUMPMAP',
    ' vBumpMapUv=vMapUv;',
    '#endif'
   ].join('\n'))
   .replace('#include <color_vertex>',[
    '#include <color_vertex>',
    'float damp=clamp(vergeAir.x,0.,1.);',
    leaf?'vColor.rgb*=mineral.rgb*(1.-.367*damp);':'vColor.rgb*=mineral.rgb*(1.-.513*damp);'
   ].join('\n'))
   .replace('#include <beginnormal_vertex>',[
    '#include <beginnormal_vertex>',
    'objectNormal=relief.xyz;',
    'objectNormal.xz-=objectNormal.y*roadside.zw;',
    leaf?'objectNormal=normalize(objectNormal+vec3(0.,.48,0.));':''
   ].join('\n'))
   .replace('#include <begin_vertex>',[
    '#include <begin_vertex>',
    'vec3 bed=instanceMatrix[3].xyz;',
    'mat2 roots=mat2(instanceMatrix[0].xz,instanceMatrix[2].xz);',
    'float reach=1.-smoothstep(.691*roadside.y,roadside.y,distance(cameraPosition.xz,bed.xz));',
    'vec2 around=plant.xz*(.756+.244*reach);',
    'vec2 footprint=bed.xz+roots*around;',
    'vec2 mark=(footprint-soilFrame.xy)*soilFrame.z;',
    'float edge=max(abs(mark.x),abs(mark.y));',
    'float dent=0.;',
    'if(soilFrame.w>.5&&edge<.499){',
    ' vec4 printVal=textureLod(earthPrint,mark+.5,0.);',
    ' dent=smoothstep(.016,.39,printVal.a*(1.-smoothstep(.402,.498,edge)))*smoothstep(.194,.384,printVal.b);',
    '}',
    'float rise=plant.y*reach;',
    leaf?[
     'float flutter=sin(dot(footprint,vec2(.763,.51))+vergeTime*1.54+plant.y*2.21);',
     'float stem=plant.w*reach;',
     'around+=stem*(.009+.006*damp)*vec2(flutter,.51*flutter);',
     'around+=plant.xz*stem*dent*.49;',
     'rise*=1.-.903*dent;'
    ].join('\n'):'rise=mix(rise,-.003,dent);',
    'float soil=vergeGround(bed.xz+roots*around);',
    'rise+=(soil-bed.y)/instanceMatrix[1].y;',
    'transformed=vec3(around.x,rise-.006*(1.-reach),around.y);'
   ].join('\n'));
  if(leaf){
   s.fragmentShader=s.fragmentShader
    .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
    .replace('#include <lights_lambert_pars_fragment>',T.ShaderChunk.lights_lambert_pars_fragment.replace(
      'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
      'float nx=dot(geometryNormal,directLight.direction);float dotNL=.112+.888*max(nx,0.)+.274*max(-nx,0.);'))
  }else{
   s.fragmentShader='uniform vec4 vergeAir;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',[
    '#include <roughnessmap_fragment>',
    'roughnessFactor=clamp(roughnessFactor-.32*vergeAir.x-.21*diffuseColor.g,.376,.91);'
   ].join('\n'))
  }
 };
 return mat
}
function batch(T,root,book,mat,limit,leaf){
 const g=new T.BufferGeometry(),n=book.corners,data=book.lookup.image.data;
 const pos=new Float32Array(n*3),normal=new Float32Array(n*3),uv=new Float32Array(n*2);
 for(let i=0;i<n;i++){
  for(let j=0;j<3;j++){pos[i*3+j]=data[i*12+j];normal[i*3+j]=data[i*12+j+4]}
  uv[i*2]=data[i*12+7];uv[i*2+1]=data[i*12+11]
 }
 for(const [k,a,size] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',new Float32Array(n*3).fill(1),3]])g.setAttribute(k,new T.BufferAttribute(a,size));
 const m=new T.InstancedMesh(g,mat,limit);
 m.name=mat.name;m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);
 m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(limit*3),3).setUsage(T.DynamicDrawUsage);
 const variation=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage);
 g.setAttribute('roadside',variation);
 root.add(m);return {book,m,variation,tri:n/3,leaf}
}
// A tile contains only cluster centres that belong to it. Satellites may
// cross an edge. They travel with the parent and therefore never duplicate
// when the adjacent cache entry is created.
function habitat(L,trees,books,seed){
 const H=L.height,water=L.water??0,radius=min(L.radius,L.R)-1.18;
 const boxes=new Map(),trunks=new Map(),groves=new Map();
 function register(bank,o,r){
  for(let a=floor((o.x-r)/width);a<=floor((o.x+r)/width);a++){
   for(let b=floor((o.z-r)/width);b<=floor((o.z+r)/width);b++){
    const key=code(a,b);
    if(!bank.has(key))bank.set(key,[]);
    bank.get(key).push(o)
   }
  }
 }
 function protect(x,z,c,s,w,d){
  register(boxes,{x,z,c,s,w,d},sqrt(w*w+d*d)+.68)
 }
 for(const b of L.hard||[])protect(b.x,b.z,b.a,b.b,b.w+.087,b.d+.087);
 for(const [x,z,c,s,w,d] of L.levels||[])protect(x,z,c,s,w+.239,d+.239);
 for(const [x,z] of L.relics||[])protect(x,z,1,0,.68,.68);
 for(const p of L.docks||[])protect(p.x,p.z-2.9,1,0,1.79,3.46);
 protect(0,52,1,0,3.41,18.34);
 for(const [x,z,a] of [[5.16,85.1,Math.PI+.02],[-93.17,84.81,1.169],[105.1,-48.98,.24]]){
  protect(x+1.65*sin(a),z+1.65*cos(a),cos(a),sin(a),1.71,3.85)
 }
 for(const [x,z,r] of trees){
  const tree={x,z,r};
  register(trunks,tree,r+.81);register(groves,tree,0)
 }
 const clearings=(L.camps||[]).map((a,i)=>({x:a.x,z:a.z,r:i===0?1.78:i===4?10.42:7.93}));
 function apron(x,z){
  let d=32;
  for(const a of clearings){
   const u=x-a.x,v=z-a.z;
   if(abs(u)>25||abs(v)>25)continue;
   d=min(d,sqrt(u*u+v*v)-a.r)
  }
  return d
 }
 function safe(x,z,r,blade){
  if(x*x+z*z>radius*radius||L.path(x,z)<(blade?1.715:1.176)+r||apron(x,z)<r)return false;
  const k=code(floor(x/width),floor(z/width));
  const near=boxes.get(k);
  if(near)for(const o of near){
   const u=x-o.x,v=z-o.z;
   if(abs(o.c*u-o.s*v)<o.w+r&&abs(o.s*u+o.c*v)<o.d+r)return false
  }
  const roots=trunks.get(k);
  if(roots)for(const o of roots)if((x-o.x)**2+(z-o.z)**2<(r+o.r*.82+.035)**2)return false;
  return true
 }
 function dry(x,z,y,extent){
  return y>max(water,L.freshet?.(x,z)??water)+.196+extent*.71
 }
 function gather(tx,tz){
  const r=random(tx,tz,seed),paint=random(tx,tz,seed^0x6fe31d9b);
  const list=[];
  function drop(x,z,id,k,seedAngle,spread=1){
   const grass=id>=10,shape=grass?id-10:id;
   const size=k*paint(.896,1.124);
   const extent=books[+grass].rows[shape].radius*size;
   if(!safe(x,z,extent,grass))return;
   const y=H(x,z);
   if(!dry(x,z,y,extent))return;
   const delta=.067+extent*.51;
   const dx=(H(x+delta,z)-H(x-delta,z))/(2*delta),dz=(H(x,z+delta)-H(x,z-delta))/(2*delta);
   const tilt=dx*dx+dz*dz;
   if(tilt>(grass?1.47:1.31)||!Number.isFinite(tilt))return;
   if(tilt>.41&&id>3&&id<10)return;
   const c=cos(seedAngle),s=sin(seedAngle);
   const ix=L.at(Math.round(x),Math.round(z)),light=L.ranges?.occlusion?.[ix]??255;
   // Bare courtyards grow short, dusty stems around the edges of the wear.
   // Keep the colour and height change continuous across the grass line.
   const exposed=grass?unit(1.-L.clear[ix]*1.31):0;
   const tall=size*(grass?paint(.864,1.161)*(1.-.369*exposed):paint(.814,1.043));
   const color=paint(.721,1.114)*(.796+.204*light/255)*spread;
   const tone=paint(-.19,.14);
   // Entry is a compact pose and chromatic shift, never an expanded mesh.
   list.push(x,y,z,size*c,size*s,tall,(c*dx-s*dz)*size/tall,(s*dx+c*dz)*size/tall,
    color*(1+tone+.034*exposed),color*paint(.96,1.045)*(1-.176*exposed),color*(1-.63*tone)*(1-.12*exposed),id,paint(.794,1.169)*min(1,.639+.371*size),0)
  }
  function pocket(x,z,tree=false){
   if(x*x+z*z>radius*radius)return;
   const y=H(x,z),a=apron(x,z),road=L.path(x,z);
   if(a<-.83||road<.746||!dry(x,z,y,.096))return;
   const slope=Math.max(abs(H(x+.49,z)-H(x-.49,z)),abs(H(x,z+.49)-H(x,z-.49)));
   if(slope>1.49)return;
   const edge=unit((4.71-road)*.554),bank=unit((6.8-a)*.297),worn=max(edge,bank);
   const scrub=unit(.53+.684*L.noise(x*.108-6.3,z*.108+9.2));
   const bare=1-unit(L.biome(x,z)*1.5);
   const bareSlope=unit((slope-.097)*2.12)*(.576+.424*bare);
   const abundance=.227+scrub*.396+max(.414*worn,.471*bareSlope);
   if(!tree&&r()>abundance)return;
   const angle=r(0,TAU),drySoil=unit(.5+L.noise(x*.057-2,z*.057+67)*.8);
   const rock=unit(.41-.396*scrub+.38*bareSlope+.19*edge+.195*bank);
   const chips=tree||r()<.48+.41*rock+.094*edge;
   const axis=r(0,TAU);
   if(chips){
    const q=r();
    let main=tree?(q<.213?5:q<.373?6:q<.573?7:q<.741?8:q<.856?4:9):
      q<.188?4:q<.244?6:q<.354?9:q<.522?2:q<.777?3:slope>.24?1:0;
    if(!tree&&r()<rock)main=r()<.58?r()<.49?2:3:r()<.46?0:1;
    const n=tree?2+floor(r(0,3)):1+floor(r(0,3.45));
    const size=r(.81,1.39)*(.89+.53*bareSlope)*(road<1.88||a<.64?.717:1);
    for(let j=0;j<n;j++){
     const d=j?r(.192,.646):0,v=j?angle+j*2.37+r(-.81,.81):0;
     const xx=x+d*cos(v),zz=z+d*sin(v);
     let pick=j?(main<=3?(r()<.6?3:2):r()<.52?9:r()<.54?4:3):main;
     drop(xx,zz,pick,size*(j?r(.551,.877):1),axis+r(-1.1,1.16),tree?.891:1)
    }
   }
   const leafy=tree?r()<.649:r()<.36+.26*scrub+.19*bareSlope+.063*edge;
   if(!leafy)return;
   const open=road>2.81&&a>2.25;
   const taper=unit(min((road-1.18)/2.54,(a+.28)*.363));
   const high=open&&scrub>.56;
   const kind=tree?(scrub>.49?14:13):!open?11:high?(drySoil>.58?12:15):
     drySoil>.693?12:r()<.37?16:r()<.417?17:10;
   const n=tree?2:1+floor(r(0,2.73));
   const height=(.501+.626*taper)*r(.83,1.26)*(high?1.22:1);
   for(let j=0;j<n;j++){
    const distance=j?r(.184,.594):chips?r(.147,.293):0;
    const t=angle+j*2.404+r(-.71,.731);
    const xx=x+sin(t)*distance,zz=z+cos(t)*distance;
    const key=j?(r()<.34?kind:r()<.32&&open?13:r()<.41?10:11):kind;
    drop(xx,zz,key,height*(j?r(.701,.956):1),axis+r(-1.043,1.11),.856+.232*scrub)
   }
  }
  // Clusters grow independently of roads in neighbouring tiles. Keep the
  // parent seed stable even when a geologic or architectural exclusion changes.
  for(let i=0;i<33;i++){
   const offset=random(tx,tz,seed^imul(i+1,0x6c8e9cf5));
   pocket((tx+offset())*width,(tz+offset())*width)
  }
  const stands=groves.get(code(tx,tz));
  if(stands)for(const o of stands){
   const n=2+floor(r(0,4));
   for(let j=0;j<n;j++){
    const d=o.r+r(.213,1.517),a=r(0,TAU);
    pocket(o.x+cos(a)*d,o.z+sin(a)*d,true)
   }
  }
  if(list.length>=65536)throw Error('Roadside cell is too large');
  return {tx,tz,rows:new Float32Array(list)}
 }
 return {gather,safe,apron}
}
host.FordLitter=function(T,scene,L,opts={}){
 const camera=opts.camera;
 const root=new T.Group();root.name='雾隐山 · 路隅 / Roadside';root.userData.litter=true;
 const stats={chips:0,grass:0,triangles:0,batches:0,tiles:0,updates:0};
 const soil=dataMap(T,L.base,L.N,L.N,T.RedFormat),atlas=new T.Texture();
 atlas.name='路隅 · Silt, leaf veins and husks';atlas.anisotropy=2;atlas.colorSpace=T.SRGBColorSpace;
 let closed=false;
 const ready=new Promise((resolve,reject)=>{
  new T.ImageLoader().load('data:image/webp;base64,'+assets.atlas,image=>{
   if(!closed){atlas.image=image;atlas.needsUpdate=true}
   resolve()
  },undefined,reject)
 });
 const uniforms={
  vergeSoil:{value:soil},vergeHead:{value:L.R},vergeTime:{value:0},vergeAir:{value:opts.weather||new T.Vector4(0,0,0,1)},
  soilFrame:opts.imprints?.uniforms?.soilFrame||{value:new T.Vector4(0,0,0,0)},
  earthPrint:opts.imprints?.uniforms?.earthPrint||{value:atlas}
 };
 const quotas=[[88,138],[195,340],[354,615]],ranges=[[10.6,18],[16,36],[21,49]];
 const books=[pages(T,0),pages(T,1)];
 const groups=books.map((b,i)=>batch(T,root,b,material(T,b,atlas,uniforms,i),quotas[2][i],i));
 const sites=habitat(L,opts.trees||[],books,opts.seed??0x462a8579);
 const cache=new Map(),live=[],selected=[[],[]],view=new T.Vector3();
 let px=Infinity,pz=0,pq=-1,fx=0,fz=0,gate=-1,overhead=false;
 const rank=a=>live[a>>>16][(a&65535)+13];
 const compare=(a,b)=>rank(a)-rank(b);
 function upload(i,quality){
  const g=groups[i],m=g.m,a=m.instanceMatrix.array,c=m.instanceColor.array,v=g.variation.array;
  let reach=ranges[quality][i],set=selected[i];
  const cap=quotas[quality][i],n=min(set.length,cap);
  if(n<set.length){
   // The last retained instance is already underground. Crowded views
   // shorten the reach a little, keeping both batches inside the budget.
   set.sort(compare);reach=min(reach,sqrt(rank(set[n])))
  }
  m.visible=!!n;m.count=n;
  if(!n)return 0;
  for(let j=0;j<n;j++){
   const k=set[j],r=live[k>>>16],f=k&65535,h=j*16,b=j*3,d=j*4;
   a[h]=a[h+10]=r[f+3];a[h+2]=-r[f+4];a[h+8]=r[f+4];a[h+5]=r[f+5];
   a[h+12]=r[f];a[h+13]=r[f+1];a[h+14]=r[f+2];
   c[b]=r[f+8];c[b+1]=r[f+9];c[b+2]=r[f+10];
   v[d]=r[f+11]-10*i;v[d+1]=reach*r[f+12];v[d+2]=r[f+6];v[d+3]=r[f+7]
  }
  for(const attr of [m.instanceMatrix,m.instanceColor,g.variation]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
  }
  stats.triangles+=g.tri*n;stats.batches++;
  return n
 }
 function update(x,z,t=0,q=1,dt=0,force=false){
  if(closed)return;
  uniforms.vergeTime.value=t;
  const quality=min(2,max(0,q|0));
  const eye=camera?.position,eyeActive=eye&&(eye.x!==0||eye.z!==0||eye.y!==0);
  const cx=eyeActive?eye.x:x,cz=eyeActive?eye.z:z;
  const high=eyeActive&&eye.y>L.height(cx,cz)+[13,21,31][quality];
  let ux=0,uz=0,edge=-1;
  if(camera){
   camera.getWorldDirection(view);
   const horizontal=sqrt(view.x**2+view.z**2);
   if(horizontal>.48){
    ux=view.x/horizontal;uz=view.z/horizontal;
    edge=cos(min(2.41,Math.atan(Math.tan((camera.fov||56)*Math.PI/360)*(camera.aspect||1.78))+.276+abs(view.y)*.609))
   }
  }
  if(!force&&pq===quality&&overhead===high&&(cx-px)**2+(cz-pz)**2<.498
    &&(fx-ux)**2+(fz-uz)**2<.013&&abs(gate-edge)<.074)return;
  px=cx;pz=cz;pq=quality;fx=ux;fz=uz;gate=edge;overhead=high;
  stats.updates++;stats.triangles=stats.batches=0;
  selected[0].length=selected[1].length=live.length=0;
  if(!high){
   const reaches=ranges[quality],r=reaches[1]*1.17+9.84;
   const x0=floor((cx-r)/width),x1=floor((cx+r)/width),z0=floor((cz-r)/width),z1=floor((cz+r)/width);
   for(let a=x0;a<=x1;a++)for(let b=z0;b<=z1;b++){
    const dx=(a+.5)*width-cx,dz=(b+.5)*width-cz;
    const len=dx*dx+dz*dz;
    if(len>r*r||dx*ux+dz*uz<edge*sqrt(len)-14.3)continue;
    const key=code(a,b);
    let tile=cache.get(key);
    if(!tile){tile=sites.gather(a,b);cache.set(key,tile)}
    const row=tile.rows;
    if(!row.length)continue;
    const slot=live.length<<16;
    live.push(row);
    for(let f=0;f<row.length;f+=record){
     const u=row[f]-cx,v=row[f+2]-cz,d=u*u+v*v;
     const family=+(row[f+11]>=10),lod=row[f+12],limit=reaches[family]*lod;
     if(d>limit*limit||d>24&&u*ux+v*uz<edge*sqrt(d)-2.4)continue;
     row[f+13]=d/(lod*lod);
     selected[family].push(slot|f)
    }
   }
   if(cache.size>128){
    for(const [key,item] of cache)if(item.tx<x0-1||item.tx>x1+1||item.tz<z0-1||item.tz>z1+1)cache.delete(key)
   }
  }
  stats.tiles=cache.size;stats.chips=upload(0,quality);stats.grass=upload(1,quality)
 }
 function dispose(){
  if(closed)return;
  closed=true;root.removeFromParent();
  for(const {m,book}of groups){
   m.dispose();m.geometry.dispose();m.material.dispose();book.lookup.dispose()
  }
  soil.dispose();atlas.dispose();cache.clear();live.length=0;root.clear()
 }
 scene.add(root);
 update(opts.x??0,opts.z??78,0,opts.quality??1,0,true);
 return {ready,root,stats,update,dispose}
};
})(typeof window==='undefined'?globalThis:window);
