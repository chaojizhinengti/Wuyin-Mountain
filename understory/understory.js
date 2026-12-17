/* 雾隐山 · 林下微景 / original botanical sculpture, scatter and near-ground motion. */
(function(){
'use strict';
const record={"info":{"fern":[1294,2724],"fan":[1008,1764],"lily":[681,2031],"stump":[1676,5598],"log":[980,3336],"agaric":[670,2811],"litter":[9,24]},"bytes":150300,"stream":"@asset(understory/01.z)"};
const pigment="@asset(understory/02-pigment.webp)";
const TAU=Math.PI*2,cos=Math.cos,sin=Math.sin,abs=Math.abs;
const clip=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function dice(seed){
 let s=seed>>>0;
 return function(a=0,b=1){s=(Math.imul(s,1664525)+1013904223)>>>0;return a+(b-a)*s/4294967296}
}
async function geometry(T){
 const streamData=atob(record.stream),raw=new Uint8Array(streamData.length);
 for(let i=0;i<raw.length;i++)raw[i]=streamData.charCodeAt(i);
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'));
 const bytes=await new Response(stream).arrayBuffer();
 if(bytes.byteLength!==record.bytes)throw Error('林下模型数据长度异常');
 const data=new DataView(bytes),models={};let offset=0;
 const lin=k=>k<=10?k/3294.6:Math.pow((k+14.025)/269.025,2.4);
 for(const [name,[n,count]] of Object.entries(record.info)){
  const g=new T.BufferGeometry();
  const p=new Float32Array(n*3),normal=new Float32Array(n*3),color=new Float32Array(n*3);
  const uv=new Float32Array(n*2),flex=new Float32Array(n),tissue=new Float32Array(n);
  for(let i=0;i<n;i++,offset+=18){
   const k=offset;
   const mode=data.getUint8(k+17);
   for(let j=0;j<3;j++){
    p[3*i+j]=data.getInt16(k+j*2,true)/16384;
    normal[3*i+j]=data.getInt8(k+6+j)/127;
    color[3*i+j]=lin(data.getUint8(k+13+j));
   }
   if(mode===1||mode===2||mode===4){
    const sign=normal[3*i+1]<0?-1:1;
    normal[3*i]*=sign;normal[3*i+1]=normal[3*i+1]*sign+.27;normal[3*i+2]*=sign
   }
   uv[2*i]=data.getUint16(k+9,true)/65535;uv[2*i+1]=data.getUint16(k+11,true)/65535;
   flex[i]=data.getUint8(k+16)*.08/255;tissue[i]=mode
  }
  for(const [key,a,size] of [['position',p,3],['normal',normal,3],['color',color,3],['uv',uv,2],['flex',flex,1],['tissue',tissue,1]]){
   g.setAttribute(key,new T.BufferAttribute(a,size))
  }
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes,offset,count),1));offset+=2*count;
  models[name]=g
 }
 if(offset!==bytes.byteLength)throw Error('林下模型索引不匹配');
 return models
}

function materials(T,atlas,u){
 const leaves=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,vertexColors:true,alphaTest:.407});
 const sheets=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,alphaTest:.001,polygonOffset:true,polygonOffsetFactor:-.47,polygonOffsetUnits:-.45});
 sheets.forceSinglePass=true;
 const header=[
  'uniform vec2 walker;',
  'uniform float breath;',
  'uniform float touch;',
  'attribute vec4 habitat;',
  'varying float vFade;'
 ];
 const visibility=[
  'vec2 anchor=instanceMatrix[3].xz;',
  'vec2 delta=anchor-walker;',
  'float reach=length(delta);',
  'vFade=smoothstep(0.,1.,(habitat.x-reach)*habitat.y);'
 ];
 leaves.customProgramCacheKey=()=>'ford-woodland-shoots-v2';
 leaves.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,u);
  shader.vertexShader=header.concat([
   'attribute float flex;',
   'attribute float tissue;',
   'varying float vMembrane;'
  ]).join('\n')+'\n'+shader.vertexShader.replace('#include <begin_vertex>',[
   '#include <begin_vertex>',...visibility,
   'vec2 heading=normalize(instanceMatrix[0].xz);',
   'mat2 frame=mat2(heading,normalize(instanceMatrix[2].xz));',
   'vec2 p=mat2(instanceMatrix[0].xz,instanceMatrix[2].xz)*position.xz;',
   'float sweep=sin(dot(anchor+p,vec2(.62,.39))+breath*1.58);',
   'float shiver=.22*sin(dot(p,vec2(.43,1.56))+habitat.z+breath*3.017);',
   'vec2 flow=vec2(.48*sweep+shiver,.25*sweep-shiver*.53);',
   'float pressure=(.82+touch*.54)*(1.-smoothstep(.18,.93,reach));',
   'vec2 repel=delta/max(.11,reach);',
   'transformed.xz+=((flow+2.7*pressure*repel)*frame)*flex;',
   'transformed.y-=flex*pressure*.76;',
   'vMembrane=(tissue>.5&&tissue<2.5)?1.:0.;',
   'if(tissue>1.5&&tissue<2.5){',
   '  float warm=habitat.w;',
   '  if(warm>2.5)vColor.rgb=vColor.r*vec3(.436,.42,1.12);',
   '  else if(warm>1.5)vColor.rgb=vColor.r*vec3(1.12,1.03,.829);',
   '  else if(warm>.5)vColor.rgb*=vec3(1.1,.38,.65);',
   '}else if(tissue>2.5){',
   '  vColor.rgb*=mix(vec3(.76,.98,1.04),vec3(1.21,.62,.49),fract(habitat.z));',
   '}'
  ].join('\n'));
  shader.fragmentShader='varying float vFade;\nvarying float vMembrane;\n'+shader.fragmentShader
   .replace('#include <clipping_planes_fragment>',[
    '#include <clipping_planes_fragment>',
    'float alpha=vFade*smoothstep(.058,.368,dot(vViewPosition,vViewPosition));',
    'if(alpha<.997&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>alpha)discard;'
   ].join('\n'))
   .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', 'normal*=mix(faceDirection,1.,vMembrane);'))
   .replace('#include <lights_lambert_pars_fragment>',T.ShaderChunk.lights_lambert_pars_fragment
    .replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',[
     'float signedCos=dot(geometryNormal,directLight.direction);',
     'float dotNL=mix(max(0.,signedCos),.14+.83*max(0.,signedCos)+.14*max(0.,-signedCos),vMembrane);',
     'dotNL+=vMembrane*.18*pow(max(0.,dot(-geometryViewDir,directLight.direction)),4.);'
    ].join('\n')))
 };
 sheets.customProgramCacheKey=()=>'ford-woodland-litter-v2';
 sheets.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,u);
  shader.vertexShader=header.concat([
   'attribute vec3 bedA;',
   'attribute vec3 bedB;',
   'attribute vec3 bedC;',
   'varying vec2 card;',
   'varying float vLeaf;'
  ]).join('\n')+'\n'+shader.vertexShader.replace('#include <begin_vertex>',[
   '#include <begin_vertex>',...visibility,
   'card=position.xz*2.;',
   'vLeaf=habitat.w;',
   'vec3 row=position.z>.1?bedA:position.z<-.1?bedC:bedB;',
   'float y=position.x<-.1?row.x:position.x>.1?row.z:row.y;',
   'transformed.y=y+(vLeaf < 0.0 ? 0.0012 : 0.003);',
   'if(vLeaf>=0.){',
   '  float curl=length(instanceMatrix[0].xz);',
   '  float breeze=.5+.5*sin(breath*2.17+habitat.z);',
   '  float pressure=touch*(1.-smoothstep(.17,.69,reach));',
   '  transformed.y+=.001+curl*position.y+(.0029*breeze+.019*pressure)*max(0.,.23-position.z);',
   '  vMapUv+=vec2(mod(vLeaf,2.)/6.,-floor(vLeaf*.5)/4.);',
   '}'
  ].join('\n'));
  shader.fragmentShader='varying float vFade;\nvarying float vLeaf;\nvarying vec2 card;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',[
    'if(vLeaf<0.){',
    ' float falloff=max(0.,1.-dot(card,card));',
    ' diffuseColor=vec4(.011,.016,.006,falloff*falloff*.481*vFade);',
    '}else{',
    ' diffuseColor*=texture2D(map,vMapUv);',
    ' diffuseColor.a*=vFade;',
    '}'
   ].join('\n'))
 };
 return {leaves,sheets}
}
const pitch=10,cellKey=(x,z)=>Math.floor(x/pitch)*4096+Math.floor(z/pitch);
const radius={fern:.665,fan:.419,lily:.345,stump:.618,log:.701,agaric:.207};
const cover={fern:.82,fan:.73,lily:.547,stump:1.27,log:1.59,agaric:.477};
const names=Object.keys(radius).concat('litter');
const caps={
 fern:[5,10,17],fan:[5,10,18],lily:[5,12,19],
 stump:[1,2,3],log:[1,2,4],agaric:[2,5,8],litter:[235,640,1090]
};
const range={fern:16,fan:13.8,lily:17.6,stump:23,log:21,agaric:12.4,litter:13.6};

function groundPlan(L,trees,seed){
 const cells=new Map(),boxes=new Map(),stands=new Map(),cache=new Map();
 const H=(x,z)=>L.height(x,z),road=(x,z)=>L.path?L.path(x,z):12;
 const world=L.radius||320,lake=L.water??0;
 const hydro=(x,z)=>Math.max(lake,L.freshet?.(x,z)||lake);
 let count=0,clusters=0;
 function region(x,z){
  const k=cellKey(x,z);
  let place=cells.get(k);
  if(!place){place={points:[],litter:[]};cells.set(k,place)}
  return place
 }
 function register(grid,entry,d){
  const left=Math.floor((entry.x-d)/pitch),right=Math.floor((entry.x+d)/pitch);
  const north=Math.floor((entry.z-d)/pitch),south=Math.floor((entry.z+d)/pitch);
  for(let u=left;u<=right;u++)for(let v=north;v<=south;v++){
   const key=u*4096+v;
   if(!grid.has(key))grid.set(key,[]);
   grid.get(key).push(entry)
  }
 }
 function box(x,z,c,s,w,d){
  register(boxes,{x,z,c,s,w,d},Math.hypot(w,d)+1.28)
 }
 for(const h of L.hard||[])box(h.x,h.z,h.a,h.b,h.w+.12,h.d+.12);
 for(const [x,z,c,s,w,d] of L.levels||[])box(x,z,c,s,w+.24,d+.24);
 for(const [x,z] of L.relics||[])box(x,z,1,0,.62,.62);
 for(const dock of L.docks||[])box(dock.x,dock.z-2.85,1,0,1.91,3.49);
 box(0,52,1,0,3.424,18.386);
 // The drawbars run between horse and carriage, outside their independent
 // contact boxes. Keep the whole harness and the passenger step clear.
 for(const [x,z,a] of [[5.16,85.1,Math.PI+.02],[-93.17,84.81,1.169],[105.1,-48.98,.24]]){
  box(x+1.65*sin(a),z+1.65*cos(a),cos(a),sin(a),1.76,3.89)
 }
 for(const [x,z,radius] of trees)register(stands,{x,z,radius:radius+.166,wood:false,tree:true},radius+1.71);
 function obstruct(x,z,extent){
  const close=boxes.get(cellKey(x,z));
  if(!close)return false;
  for(const b of close){
   const dx=x-b.x,dz=z-b.z;
   if(abs(dx*b.c-dz*b.s)<b.w+extent&&abs(dx*b.s+dz*b.c)<b.d+extent)return true
  }
  return false
 }
 function crowded(x,z,extent,wood){
  const close=stands.get(cellKey(x,z));
  if(!close)return false;
  for(const mark of close){
   const limit=(mark.radius+extent)*(wood||mark.wood?1:mark.tree?.78:.47);
   if((x-mark.x)**2+(z-mark.z)**2<limit*limit)return true
  }
  return false
 }
 function pathClear(x,z,s,leaf){
  if(x*x+z*z>(world-1.2)**2||obstruct(x,z,s))return false;
  if(road(x,z)<(leaf?.63:1.99+s*.54))return false;
  for(let i=0;i<(L.camps?.length||0);i++){
   const c=L.camps[i];
   const halo=i===0?(leaf?1.58:4.22):i===4?10.76:8.19;
   if((x-c.x)**2+(z-c.z)**2<(halo+s)**2)return false
  }
  return true
 }
 function place(r,kind,x,z,scale,palette=0,garden=false){
  const wood=kind==='stump'||kind==='log',extent=radius[kind]*scale;
  if(!pathClear(x,z,extent,false)||crowded(x,z,extent,wood))return;
  if(wood&&road(x,z)<4.13)return;
  const y=H(x,z);
  if(!Number.isFinite(y)||y<hydro(x,z)+.332)return;
  if(!garden&&L.biome&&L.biome(x,z)<=0)return;
  const gx=(H(x+.234,z)-H(x-.234,z))/.468,gz=(H(x,z+.234)-H(x,z-.234))/.468;
  const steep=Math.sqrt(gx*gx+gz*gz);
  if(steep>(wood?.387:kind==='agaric'?.511:.761))return;
  let yaw=r(0,TAU);
  if(kind==='log'&&steep>.068)yaw=Math.atan2(gx,gz)+r(-.428,.428)+(r()<.5?Math.PI:0);
  const c=cos(yaw)*scale,s=sin(yaw)*scale;
  const weight=kind==='log'||kind==='agaric'?.968:kind==='stump'?.53:.349;
  const hx=(gx*c-gz*s)*weight,hz=(gx*s+gz*c)*weight;
  for(let k=0;k<8;k++){
   const a=TAU*k/8,dx=cos(a)*extent,dz=sin(a)*extent;
   const h=H(x+dx,z+dz);
   if(h<=hydro(x+dx,z+dz)+.08)return;
   if(wood&&abs(h-y-gx*dx-gz*dz)>(kind==='stump'?.157:.082))return
  }
  if(kind==='log'){
   for(const u of [-.5,-.25,0,.25,.5]){
    const h=H(x+c*u,z-s*u);
    if(h<y+hx*u-.022||h>y+hx*u+.072)return
   }
  }
  const tint=r(.79,1.13),vigor=wood?[tint,tint*r(.88,1.07),tint*r(.86,1.06)]:
       kind==='agaric'?[tint,tint,tint]:[tint*r(.77,.99),tint,tint*r(.91,1.36)];
  const origin=y-(kind==='log'?.047:kind==='stump'?.038:.015)*scale;
  const o={x,y:origin,z,c,s,hx,hz,scale:scale*r(wood?.94:.854,wood?1.04:1.161),kind,palette,
    phase:r(.02,TAU),color:vigor,lod:r(.83,1.09),radius:extent,wood};
  region(x,z).points.push(o);
  register(stands,o,extent+1.39);
  count++;
  return o
 }
 function bed(x,z,angle,w,d){
  const c=cos(angle),s=sin(angle),steps=new Float32Array(9),y=H(x,z);
  let min=Infinity,max=-Infinity;
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const u=(i-1)*w*.5,v=(1-j)*d*.5;
   const px=x+u*c+v*s,pz=z-u*s+v*c,h=H(px,pz);
   min=Math.min(h,min);max=Math.max(h,max);steps[i+j*3]=h-y
  }
  return {x,y,z,c:c*w,s:s*w,zc:c*d,zs:s*d,scale:1,min,max,steps}
 }
 function shade(o){
  const s=Math.hypot(o.c,o.s)*cover[o.kind];
  const a=Math.atan2(o.s,o.c);
  const copy=bed(o.x,o.z,a,s,o.kind==='log'?s*.417:s);
  copy.palette=-1;copy.phase=0;copy.color=[.86,.746,.512];copy.lod=o.lod;return copy
 }
 function drift(r,x,z,span,n,red=.09){
  if(x*x+z*z>(world-2)**2||H(x,z)<hydro(x,z)+.161)return;
  region(x,z).litter.push({x,z,span,n,red,seed:r(0,4294967295)>>>0});
  clusters++
 }
 function litter(k,cell){
  if(cache.has(k))return cache.get(k);
  const objects=[];
  for(const mound of cell.litter){
   const r=dice(mound.seed),axis=r(0,TAU),short=r(.27,.681);
   for(let i=0;i<mound.n;i++){
    const a=r(0,TAU),v=r(.051,1)**.625*mound.span;
    const u=cos(a)*v,w=sin(a)*short*v;
    const x=mound.x+u*cos(axis)+w*sin(axis),z=mound.z-u*sin(axis)+w*cos(axis);
    const q=r(),palette=q<mound.red?0:q<mound.red+.23?1:q<.786?2:3;
    const span=palette===3?r(.158,.364):palette===2?r(.102,.192):r(.104,.189);
    if(!pathClear(x,z,span*.69,true))continue;
    const y=H(x,z);
    if(y<hydro(x,z)+.242||!Number.isFinite(y))continue;
    const shift=r(0,TAU);
    const o=bed(x,z,shift,span*r(.771,1.097),span);
    if(o.min<hydro(x,z)+.084||o.max-o.min>span*.91)continue;
    // Reject a leaf poised on a hard discontinuity rather than letting the
    // card cross a sharp ridge. Each remaining corner has its own elevation.
    if(Math.abs(o.steps[1]+o.steps[7])>.026||Math.abs(o.steps[3]+o.steps[5])>.026)continue;
    const dry=r(.48,1.15);
    o.phase=r(0,TAU);o.palette=palette;o.kind='litter';o.lod=r(.788,1.087);
    o.color=[dry*r(.744,1.1),dry*r(.773,1.31),dry*r(.762,1.41)];
    objects.push(o)
   }
  }
  cache.set(k,objects);
  if(cache.size>119)cache.delete(cache.keys().next().value);
  return objects
 }
 // Small garden escapes at the bridgeheads, beside the guesthouse and at
 // pavilion steps. These low flowers can occupy swept soil beyond path edges.
 const garden=dice(seed+119);
 function cluster(r,kind,x,z,size,palette=0,forced=false){
  const main=place(r,kind,x,z,size,palette,forced);
  if(!main)return;
  const offsets=kind==='lily'?2:kind==='agaric'?0:1;
  for(let j=0;j<offsets;j++){
   const a=r(0,TAU),dist=r(.36,.829)*size;
   place(r,kind==='fern'?'fan':kind,x+cos(a)*dist,z+sin(a)*dist,size*r(.53,.82),palette,forced)
  }
  return main
 }
 for(const [kind,x,z,size,palette] of [
  ['lily',-4.74,71.73,.97,2],['fan',-5.89,72.25,.94],['fern',-6.14,73.15,.81],
  ['lily',-6.07,74.69,.87,0],['agaric',-7.66,73.92,1.12],['fan',-4.44,76.06,.73],
  ['lily',4.136,71.196,.93,0],['fern',5.38,70.91,.91],['lily',6.37,71.21,.91,2],
  ['fan',4.57,72.64,.92],['lily',4.93,74.61,.67,1],['fern',5.886,76.22,.89],
  ['fern',-8.88,69.283,.871],['lily',-10.48,71.24,.982,2],['fan',-12.23,69.36,1.026],
  ['stump',-15.971,73.47,.781],['fern',-15.417,72.849,.806],['agaric',-15.46,73.77,1.061],
  ['lily',-17.36,74.16,.95,0],['fan',-18.79,75.042,.826],
  ['lily',-4.112,33.03,.82,0],['fan',-5.096,33.285,.945],['fern',-5.743,32.901,.894],
  ['lily',4.516,32.142,.997,2],['fan',5.133,33.19,.812],['lily',5.72,31.377,.869,1],
  ['stump',-7.564,30.813,.761],['agaric',-7.046,31.079,.95],
  ['log',9.76,31.294,.821],['agaric',10.406,31.393,.913],['fan',9.592,30.871,.893],
  ['lily',-4.36,24.756,.891,0],['fern',-5.014,24.713,.88],
  ['fan',4.208,24.661,.913],['lily',4.932,24.112,.827,3]
 ])cluster(garden,kind,x,z,size,palette||0,true);
 for(const [x,z,spread,n,red] of [
  [-5.736,73.21,2.27,56,.582],[-4.13,74.3,1.216,36,.412],[-3.172,72.512,1.697,21,.32],
  [-2.56,75.43,1.067,12,.193],[-2.413,78.801,2.385,18,.147],[-6.33,76.213,1.728,23,.476],
  [3.763,72.91,1.828,21,.089],[4.871,76.37,1.559,29,.081],[5.31,70.656,1.34,19,.122],
  [-15.78,72.21,2.21,34,.126],[-7.411,69.176,1.89,24,.276],
  [-4.319,32.71,1.281,26,.142],[4.241,32.21,1.854,24,.263],[3.731,24.57,1.664,18,.251]
 ])drift(garden,x,z,spread,n,red);
 for(const [kind,x,z,y,yaw,k] of L.places||[])if(kind==='pavilion'||kind==='shrine'){
  const a=cos(yaw),b=sin(yaw),size=(kind==='pavilion'?3.975:1.913)*k;
  for(const sign of [-1,1]){
   const px=x+sign*size*.793*a+size*1.13*b,pz=z-sign*size*.793*b+size*1.13*a;
   cluster(garden,sign<0?'fan':'lily',px,pz,garden(.74,1.07),garden()<.55?2:0,true);
   drift(garden,px,pz,1.669,27,.187)
  }
 }
 const grove=dice(seed+3741);
 const amber=(L.heroTrees||[]).filter(s=>s[2]==='maple');
 for(const [x,z,treeRadius] of trees){
  const maple=amber.some(([a,b])=>(x-a)**2+(z-b)**2<17);
  const a=grove(0,TAU),b=grove(.87,1.66)+treeRadius;
  const px=x+b*cos(a),pz=z+b*sin(a);
  if(grove()<.855)drift(grove,px,pz,grove(1.123,2.626),Math.floor(grove(15,44)),maple?.54:.071);
  if(maple)for(let j=0;j<4;j++){
   const angle=a+j*1.568;
   drift(grove,x+cos(angle)*2.71,z+sin(angle)*2.71,grove(1.51,2.76),Math.floor(grove(26,54)),.613)
  }
  const choice=grove();
  const kind=choice<.093?'stump':choice<.207?'log':choice<.397?'agaric':choice<.74?'fern':'fan';
  const specimen=cluster(grove,kind,px,pz,grove(.71,1.088));
  if(specimen?.wood){
   const theta=grove(0,TAU);
   place(grove,'agaric',px+cos(theta)*.826,pz+sin(theta)*.826,grove(.756,1.146));
   drift(grove,px,pz,1.425,27,.074)
  }
 }
 const verge=dice(seed+82768);
 for(const route of L.line||[])for(let i=1;i<route.length-1;i+=Math.floor(verge(4.3,10.9))){
  const [x,z]=route[i],dx=route[i+1][0]-route[i-1][0],dz=route[i+1][1]-route[i-1][1];
  const span=Math.hypot(dx,dz);if(span<.01)continue;
  const a=(verge()<.5?-1:1)*verge(2.674,4.732)/span;
  const px=x-dz*a,pz=z+dx*a;
  const hue=verge();
  if(verge()<.774)drift(verge,x-dz*a*.794,z+dx*a*.794,verge(1.046,2.338),Math.floor(verge(9,27)),.176);
  const kind=verge()<.526?'lily':verge()<.61?'fan':'fern';
  cluster(verge,kind,px,pz,verge(.664,1.106),hue<.421?0:hue<.55?1:hue<.83?2:3)
 }
 const loose=dice(seed+95672);
 for(let j=-world;j<world;j+=8.88)for(let i=-world;i<world;i+=8.88){
  const x=i+loose(.4,8.48),z=j+loose(.4,8.48);
  if(x*x+z*z>world*world||loose()<.31)continue;
  const kind=loose()<.32?'fern':loose()<.53?'fan':'lily';
  if(cluster(loose,kind,x,z,loose(.682,1.104),loose()<.52?0:3)&&loose()<.28)
   drift(loose,x,z,1.339,18,.049)
 }
 return {cells,cache,shade,litter,count,clusters}
}
window.FordUnderstory=function(T,scene,land,opts={}){
 const root=new T.Group();root.name='林下微景 · 近景地被';root.userData.understory=true;
 scene.add(root);
 const tex=new T.Texture();
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const u={walker:{value:new T.Vector2(opts.x??0,opts.z??78)},breath:{value:0},touch:{value:0}};
 const mat=materials(T,tex,u);
 const groups={},pools=Object.fromEntries(names.map(n=>[n,[]]));
 const stats={triangles:0,batches:0,instances:0,leaves:0,sites:0,drifts:0};
 let loaded=false,dead=false,sites;
 const view=new T.Vector3();
 let lastX=Infinity,lastZ=Infinity,lastQ=-1,lastYaw=Infinity,lastTime=0;
 let previous=[opts.x??0,opts.z??78,0,opts.quality??1];
 function pool(name,g){
  const flat=name==='litter';
  const cap=caps[name][2]+(flat?104:0);
  const m=new T.InstancedMesh(g,flat?mat.sheets:mat.leaves,cap);
  m.name='Fieldwork • '+name;m.visible=false;m.count=0;
  m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;
  m.renderOrder=flat?2:1;
  const dynamic=(size,key)=>{
   const attr=new T.InstancedBufferAttribute(new Float32Array(cap*size),size);
   attr.setUsage(T.DynamicDrawUsage);
   if(key)g.setAttribute(key,attr);
   return attr
  };
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor=dynamic(3);
  const patch=dynamic(4,'habitat'),beds=flat?['bedA','bedB','bedC'].map(k=>dynamic(3,k)):[];
  root.add(m);
  groups[name]={m,patch,beds,cap,triangles:g.index.count/3,attributes:[m.instanceMatrix,m.instanceColor,patch,...beds]}
 }
 function emit(group,o,distance,fade){
  const m=group.m,k=m.count;
  if(k>=group.cap)return;
  const j=k*16,a=m.instanceMatrix.array;
  a[j]=o.c;a[j+1]=o.hx||0;a[j+2]=-o.s;a[j+5]=o.scale;
  a[j+8]=o.zs??o.s;a[j+9]=o.hz||0;a[j+10]=o.zc??o.c;
  a[j+12]=o.x;a[j+13]=o.y;a[j+14]=o.z;a[j+15]=1;
  m.instanceColor.array.set(o.color,k*3);
  group.patch.setXYZW(k,distance,1/fade,o.phase,o.palette);
  for(let i=0;i<group.beds.length;i++)group.beds[i].setXYZ(k,o.steps[i*3],o.steps[i*3+1],o.steps[i*3+2]);
  m.count++
 }
 function update(x,z,t=0,quality=1){
  if(dead)return;
  const q=clip(quality|0,0,2);
  if(!loaded){previous=[x,z,t,q];return}
  const dt=clip(t-lastTime,0,.21),focus=u.walker.value;
  const speed=clip(Math.hypot(x-focus.x,z-focus.y)/(Math.max(.01,dt)*3.8));
  u.touch.value+=(speed-u.touch.value)*(1-Math.exp(-dt*9.4));
  lastTime=t;focus.set(x,z);u.breath.value=t;
  let yaw=0;
  if(opts.camera?.isPerspectiveCamera){
   opts.camera.getWorldDirection(view);
   yaw=Math.atan2(view.x,view.z);
  }else view.set(0,0,0);
  if(lastQ===q&&(x-lastX)**2+(z-lastZ)**2<.177&&Math.abs(yaw-lastYaw)<.18)return;
  lastX=x;lastZ=z;lastQ=q;lastYaw=yaw;
  const qualityScale=[.731,1,1.259][q];
  const outer=range.stump*qualityScale*1.17,inner=range.litter*qualityScale*1.19+2.84;
  for(const k of names){pools[k].length=0;groups[k].m.count=0}
  const classify=o=>{
   const dx=o.x-x,dz=o.z-z,d=Math.sqrt(dx*dx+dz*dz);
   const front=clip(.5+.5*(dx*view.x+dz*view.z)/Math.max(1,d));
   const factor=o.lod*(.806+.216*front);
   const priority=d/factor;
   if(priority>range[o.kind]*qualityScale)return;
   o.priority=priority;o.factor=factor;pools[o.kind].push(o)
  };
  const x0=Math.floor((x-outer)/pitch),x1=Math.floor((x+outer)/pitch);
  const z0=Math.floor((z-outer)/pitch),z1=Math.floor((z+outer)/pitch);
  for(let a=x0;a<=x1;a++)for(let b=z0;b<=z1;b++){
   const key=a*4096+b,tile=sites.cells.get(key);if(!tile)continue;
   for(const o of tile.points)classify(o);
   if(abs((a+.5)*pitch-x)<inner+pitch*.5&&abs((b+.5)*pitch-z)<inner+pitch*.5)
    for(const o of sites.litter(key,tile))classify(o)
  }
  stats.leaves=0;
  for(const k of names){
   const list=pools[k],cap=caps[k][q],batch=groups[k];
   if(list.length>cap)list.sort((a,b)=>a.priority-b.priority);
   const limit=list[cap]?.priority??range[k]*qualityScale;
   const fade=Math.max(1.39,limit*.244);
   for(let i=0;i<Math.min(list.length,cap);i++){
    const o=list[i],edge=limit*o.factor;
    if(k!=='litter'){
     if(!o.shade)o.shade=sites.shade(o);
     emit(groups.litter,o.shade,edge,fade);
    }else stats.leaves++;
    emit(batch,o,edge,fade);
   }
  }
  stats.triangles=stats.batches=stats.instances=0;
  for(const k of names){
   const g=groups[k],m=g.m;
   if(!(m.visible=m.count>0))continue;
   stats.triangles+=m.count*g.triangles;stats.batches++;stats.instances+=m.count;
   for(const attr of g.attributes){
    attr.clearUpdateRanges?.();attr.addUpdateRange?.(0,m.count*attr.itemSize);attr.needsUpdate=true
   }
  }
 }
 function dispose(){
  if(dead)return;
  dead=true;root.removeFromParent();
  for(const g of Object.values(groups)){g.m.geometry.dispose();g.m.dispose()}
  mat.leaves.dispose();mat.sheets.dispose();tex.dispose();
  sites?.cache.clear();sites?.cells.clear();
  for(const n of names)pools[n].length=0
 }
 const image=new Promise((ok,fail)=>new T.ImageLoader().load('data:image/webp;base64,'+pigment,ok,undefined,fail));
 const ready=Promise.all([geometry(T),image]).then(([meshes,img])=>{
  if(dead){for(const g of Object.values(meshes))g.dispose();return}
  tex.image=img;tex.needsUpdate=true;
  for(const name of names)pool(name,meshes[name]);
  sites=groundPlan(land,opts.trees||[],opts.seed??824913);
  stats.sites=sites.count;stats.drifts=sites.clusters;
  loaded=true;update(...previous)
 });
 return {ready,root,stats,update,dispose}
};
})();
