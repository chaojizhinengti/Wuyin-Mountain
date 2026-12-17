/* 雾隐山 · 木心   /   Wuyin heartwood
   An independent near-field layer. The original forest retains ownership of
   its meshes, textures, world transforms, visibility and collision positions. */
(function(host){
'use strict';
const kit={"rows":[{"kind":0,"vertices":3929,"triangles":5939,"layers":[3308,52,569],"bytes":"@asset(heartwood/01-bytes.bin)"},{"kind":1,"vertices":3907,"triangles":6020,"layers":[3356,52,499],"bytes":"@asset(heartwood/02-bytes.bin)"},{"kind":2,"vertices":4008,"triangles":6135,"layers":[3387,52,569],"bytes":"@asset(heartwood/03-bytes.bin)"},{"kind":3,"vertices":4173,"triangles":6439,"layers":[3552,52,569],"bytes":"@asset(heartwood/04-bytes.bin)"},{"kind":4,"vertices":4196,"triangles":6508,"layers":[3641,56,499],"bytes":"@asset(heartwood/05-bytes.bin)"}],"patina":"@asset(heartwood/06-patina.webp)","fibres":"@asset(heartwood/07-fibres.webp)","shade":"@asset(heartwood/08-shade.webp)"};
const {min,max,floor,ceil,abs,sqrt}=Math;
const clamp=a=>min(1,max(0,a)),fract=a=>a-floor(a);
function ramp(a,b,x){let h=clamp((x-a)/(b-a));return h*h*(3-2*h)}
const capacity=10,record=17,maxGrid=9,shadeStride=7;
function recover(row){
 const chars=atob(row.bytes),bytes=new Uint8Array(chars.length);
 const {vertices,triangles,kind}=row;
 if(chars.length!==vertices*23+triangles*6)throw Error('Invalid bark table '+kind);
 for(let j=0;j<chars.length;j++)bytes[j]=chars.charCodeAt(j);
 const view=new DataView(bytes.buffer);
 const data=new Float32Array(vertices*record),control=new Float32Array(vertices*3);
 const indices=new Uint16Array(triangles*3);
 const variety=kind===2||kind===3?3:0;
 for(let i=0;i<vertices;i++){
  const a=i*23,b=i*record,c=i*3;
  for(let j=0;j<3;j++){
   data[b+j]=view.getInt16(a+j*2,true)/6144;
   data[b+3+j]=view.getInt8(a+6+j)/127;
   data[b+6+j]=bytes[a+9+j]/127.5
  }
  data[b+9]=view.getInt16(a+12,true)/4096;
  data[b+10]=view.getInt16(a+14,true)/4096;
  data[b+11]=bytes[a+16]/255;data[b+12]=bytes[a+17]/255;
  data[b+13]=bytes[a+21]/255;data[b+14]=bytes[a+22]/255;
  data[b+15]=(bytes[a+18]>>>3)||variety;
  control[c]=bytes[a+18]&7;control[c+1]=bytes[a+19]/127.5;control[c+2]=bytes[a+20]/255
 }
 for(let i=0;i<indices.length;i++)indices[i]=view.getUint16(vertices*23+i*2,true);
 return {kind,data,control,vertices,triangles,indices}
}
function rind(T,wood,fibres,patina,levels,weather){
 const m=new T.MeshStandardMaterial({map:wood.map,normalMap:wood.normalMap,vertexColors:true,
  roughness:1,metalness:0,side:T.DoubleSide});
 m.name='木心 · 鱼鳞、瘤节、苔衣';m.normalScale.copy(wood.normalScale);
 m.customProgramCacheKey=()=>'heartwood-collar-2';
 m.onBeforeCompile=s=>{
  s.uniforms.woundAtlas={value:patina};
  s.uniforms.woundGrain={value:fibres};
  s.uniforms.woundWeather={value:weather};
  s.uniforms.woodOpacity={value:levels};
  s.vertexShader=[
   'attribute vec4 callus;',
   'attribute vec2 stratum;',
   'varying vec4 vCallus;',
   'varying vec2 vTissue;',
   'uniform float woodOpacity[10];'
  ].join('\n')+'\n'+s.vertexShader.replace('#include <begin_vertex>',[
   '#include <begin_vertex>',
   'vCallus=callus;',
   'vTissue=vec2(stratum.x,woodOpacity[int(stratum.y+.5)]);'
  ].join('\n'));
  s.fragmentShader=[
   'uniform sampler2D woundAtlas,woundGrain;',
   'uniform vec4 woundWeather;',
   'varying vec4 vCallus;',
   'varying vec2 vTissue;'
  ].join('\n')+'\n'+s.fragmentShader
   .replace('#include <clipping_planes_fragment>',[
    '#include <clipping_planes_fragment>',
    // The exact same dither lattice as the forest. Its camera fade wins.
    'if(vTissue.y<.9999){',
    ' vec3 tile=fract(gl_FragCoord.xyx*.1031);',
    ' tile+=dot(tile,tile.yzx+33.33);',
    ' if(fract((tile.x+tile.y)*tile.z)>=vTissue.y)discard;',
    '}'
   ].join('\n'))
   .replace('#include <map_fragment>',[
    'float woundType=vTissue.x;',
    'bool pith=woundType>.5&&woundType<1.5;',
    'bool cushion=woundType>1.5&&woundType<2.5;',
    'bool deciduous=woundType>2.5;',
    'float tissue=(pith||cushion)?1.:0.;',
    'float rain=clamp(woundWeather.x,0.,1.);',
    'float patinaWeight=vCallus.z;',
    'float mature=1.-vCallus.w;',
    'vec2 cutUv=vec2((deciduous||cushion)?1.:0.,1.-tissue);',
    // Mirror each repeat to preserve the bark seam, including UV shifts
    // which are different on every trunk. End grain gets a separate chart.
    'vec2 fold=vec2(1.)-abs(fract(vMapUv*vec2(1.,.646))*2.-1.);',
    'vec2 cell=mix(fold,vCallus.xy,tissue);',
    'vec3 optic=texture2D(woundAtlas,(cutUv+.016+.968*cell)*.5).rgb;',
    'vec2 lineUv=vMapUv*vec2(4.,2.537);',
    'vec3 fibre=texture2D(woundGrain,lineUv).rgb;',
    'vec3 body=texture2D(map,vMapUv).rgb;',
    'float breakUp=clamp(.219+.218*(1.-fibre.b)+.067*patinaWeight,0.,.66);',
    'vec3 tint=mix(body,optic,breakUp*mature*(1.-tissue));',
    'float pore=mix(1.,clamp(.485+fibre.b*.916,.417,1.328),mature);',
    'float island=patinaWeight*smoothstep(.49,.76,fibre.b+optic.g*.57);',
    'tint=mix(tint,tint*vec3(.729,1.123,.673),island*.834);',
    'float infill=cushion?smoothstep(.18,.93,patinaWeight+.12*(fibre.b-.54)):tissue;',
    'tint=mix(tint*pore,cushion?optic*vec3(.924,.866,.914):optic,infill);',
    'diffuseColor.rgb*=tint*(1.-rain*mature*(.22+.184*patinaWeight));'
   ].join('\n'))
   .replace('#include <roughnessmap_fragment>',[
    'vec3 oldGrowth=texture2D(normalMap,vNormalMapUv).rgb;',
    'float cuticle=clamp(oldGrowth.b+.176*(.53-fibre.b),.482,.943);',
    'float roughnessFactor=mix(cuticle,cushion?.917:.786,infill);',
    'roughnessFactor=max(.372,roughnessFactor-rain*mature*(.231+.096*patinaWeight));'
   ].join('\n'))
   .replace('#include <normal_fragment_maps>',[
    'vec2 grain=(oldGrowth.rg*2.-1.)*normalScale*(1.-.861*infill);',
    'vec2 strands=(fibre.rg*2.-1.);',
    'float closeDetail=1.-smoothstep(14.,91.,dot(vViewPosition,vViewPosition));',
    'grain+=strands*mature*closeDetail*(deciduous?.486:.632);',
    'grain/=max(1.,length(grain)*1.114);',
    'normal=normalize(tbn*vec3(grain,sqrt(max(.037,1.-dot(grain,grain)))));'
   ].join('\n'))
 };
 return m
}
function shadow(T,shade,levels){
 return new T.ShaderMaterial({
  name:'木心 · 林下接地',transparent:true,depthTest:true,depthWrite:false,toneMapped:false,
  polygonOffset:true,polygonOffsetFactor:-.27,polygonOffsetUnits:-.5,
  uniforms:{woodOpacity:{value:levels},contactField:{value:shade}},
  vertexShader:[
   'attribute vec4 coverage;',
   'uniform float woodOpacity[10];',
   'varying vec4 vCover;',
   'void main(){',
   ' vCover=vec4(coverage.xyz,woodOpacity[int(coverage.w+.5)]);',
   ' gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);',
   '}'
  ].join('\n'),
  fragmentShader:[
   'uniform sampler2D contactField;',
   'varying vec4 vCover;',
   'void main(){',
   ' vec2 p=vec2((vCover.x+vCover.z)*.2,vCover.y);',
   ' vec3 a=texture2D(contactField,p).rgb;',
   ' if(max(abs(vCover.x-.5),abs(vCover.y-.5))>.494)discard;',
   ' float density=dot(a,vec3(.362,.129,.107));',
   ' gl_FragColor=vec4(.0073,.0081,.0032,density*vCover.w);',
   '}'
  ].join('\n')
 })
}
function patch(T,root,material,slots,vertices,indices,stride,channels){
 const data=new T.InterleavedBuffer(new Float32Array(vertices*slots*stride),stride).setUsage(T.DynamicDrawUsage);
 const table=new T.BufferAttribute(new Uint16Array(indices*slots),1).setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry();
 for(const [key,size,offset]of channels)g.setAttribute(key,new T.InterleavedBufferAttribute(data,size,offset));
 g.setIndex(table);g.setDrawRange(0,0);
 const mesh=new T.Mesh(g,material);
 mesh.name=material.name;mesh.castShadow=false;mesh.receiveShadow=!material.transparent;
 mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=material.transparent?-2:0;
 root.add(mesh);
 return {mesh,vertices,indices,stride,table,data}
}
function obstacles(land){
 const nearby=new Map();
 for(const o of land.hard||[]){
  const lim=Math.hypot(o.w,o.d)+1.39;
  for(let a=floor((o.x-lim)/8);a<=floor((o.x+lim)/8);a++)
   for(let b=floor((o.z-lim)/8);b<=floor((o.z+lim)/8);b++){
    const k=4096*a+b;
    if(!nearby.has(k))nearby.set(k,[]);
    nearby.get(k).push(o)
   }
 }
 return (x,z)=>nearby.get(floor(x/8)*4096+floor(z/8))
}
function blocked(list,x,z){
 if(list)for(const b of list){
  const u=x-b.x,v=z-b.z;
  if(abs(u*b.a-v*b.b)<b.w+.068&&abs(v*b.a+u*b.b)<b.d+.068)return true
 }
 return false
}
function dirty(buffer,start,count){
 if(buffer.updateRanges.length>=capacity){
  buffer.clearUpdateRanges();
  buffer.addUpdateRange(0,buffer.array.length)
 }else buffer.addUpdateRange(start,count);
 buffer.needsUpdate=true
}
// Convert an original only when a tree enters the active set. CPU placement
// keeps the two GPU passes free of palette lookups and height-map fetches.
function seat(slot,form,skin,L,cells){
 const p=slot.pose,{x,y,z,c,s,t,width,red,green,blue}=p;
 const data=form.data,control=form.control;
 const start=skin.vertices*slot.id*record,out=skin.data.array;
 const du=fract(x*.193),dv=fract(z*.146);
 const sx=c/width,sz=s/width,stretch=width/t;
 const H=L.height,boxes=cells(x,z);
 const N=L.N,base=L.base,R=L.R;
 const fn=slot.drops;
 for(let j=0;j<form.vertices;j++){
  const k=j*record,b=start+k,point=3*j;
  const knee=control[point],bend=control[point+1],grade=control[point+2];
  const u=data[k],v=data[k+1],w=data[k+2];
  let ux=u*c+w*s,uz=w*c-u*s;
  let Y=y+t*(v+(knee?fn[knee-1]*bend:0));
  // Only the new, low feeder roots have a ground-following endpoint. Limit
  // their radius to 1.19m even on the widest pines, well short of neighbours.
  if(grade>0&&ux*ux+uz*uz>.81){
   const d=sqrt(ux*ux+uz*uz),k=(.9+.289*(d-.9)/(.289+d-.9))/d;
   ux*=k;uz*=k
  }
  const X=x+ux,Z=z+uz;
  let nx=sx*data[k+3]+sz*data[k+5],ny=data[k+4]*stretch,nz=sx*data[k+5]-sz*data[k+3];
  let wet=data[k+13],shade=1;
  if(v<1.32||grade>0){
   const h=H(X,Z);
   if(grade>0){
    Y+=grade*(h-y-.052*t);
    const rise=.045+(1-grade)*.169;
    Y=min(Y,h+rise);
    // Avoid the edge of a deck or a player's traversable lane. Saturated
    // roots terminate in the bed and cannot poke through the water plane.
    if(h<=max(L.water,L.freshet(X,Z))+.028||L.onBridge(X,Z)||L.pier(X,Z)||
      L.path(X,Z)<1.782||blocked(boxes,X,Z))Y=min(Y,h-.028);
    if(grade>.16&&base&&abs(X)<R-.001&&abs(Z)<R-.001){
     const u=X+R,v=Z+R,a=floor(u),b=floor(v),i=a+b*N;
     const upper=u-a+v-b>1;
     const hx=upper?base[i+N+1]-base[i+N]:base[i+1]-base[i];
     const hz=upper?base[i+N+1]-base[i+1]:base[i+N]-base[i];
     nx-=ny*hx*grade;nz-=ny*hz*grade
    }
   }
   const ground=1-ramp(-.021,.224,Y-h);
   shade=1-.296*ground;wet=clamp(wet+.284*ground)
  }
  const inv=1/sqrt(max(.00001,nx*nx+ny*ny+nz*nz));
  out[b]=X;out[b+1]=Y;out[b+2]=Z;
  out[b+3]=nx*inv;out[b+4]=ny*inv;out[b+5]=nz*inv;
  out[b+6]=data[k+6]*red*shade;out[b+7]=data[k+7]*green*shade;out[b+8]=data[k+8]*blue*shade;
  out[b+9]=data[k+9]+du;out[b+10]=data[k+10]+dv;
  out[b+11]=data[k+11];out[b+12]=data[k+12];
  out[b+13]=wet;out[b+14]=data[k+14];out[b+15]=data[k+15];out[b+16]=slot.id
 }
 dirty(skin.data,start,form.vertices*record);
 slot.form=form
}
// Reuse the *exact* terrain grid and triangle diagonal. This draws a soft
// contact penumbra with the shape of the seven buttresses, not a flat disc.
function ground(slot,batch,L){
 const {x,z,c,s,width,kind}=slot.pose;
 const cover=min(2.89,width*1.38),r=1/(width*width*2.76);
 const x0=floor(x-cover),x1=ceil(x+cover),z0=floor(z-cover),z1=ceil(z+cover);
 const nx=x1-x0+1,nz=z1-z0+1;
 if(nx>maxGrid||nz>maxGrid)throw Error('Root footprint exceeded grid');
 const base=batch.vertices*slot.id;
 const vertices=batch.data.array;
 let count=0,k=base*shadeStride;
 for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
  const u=i-x,v=j-z;
  vertices[k++]=i;vertices[k++]=L.height(i,j)+.000321;vertices[k++]=j;
  vertices[k++]=.5+(u*c-v*s)*r;vertices[k++]=.5-(v*c+u*s)*r;
  vertices[k++]=kind;vertices[k++]=slot.id;
  if(i===x1||j===z1)continue;
  const a=base+(j-z0)*nx+(i-x0),indices=slot.floor;
  indices[count++]=a;indices[count++]=a+nx;indices[count++]=a+1;
  indices[count++]=a+nx;indices[count++]=a+nx+1;indices[count++]=a+1
 }
 slot.grade=count;
 dirty(batch.data,base*shadeStride,nx*nz*shadeStride)
}
function setDraw(batch,n){
 batch.mesh.visible=n>0;batch.mesh.geometry.setDrawRange(0,n);
 if(n){
  batch.table.clearUpdateRanges();
  batch.table.addUpdateRange(0,n);batch.table.needsUpdate=true
 }
}
function paintAtlas(T,key,textures,jobs){
 const tex=textures[key]=new T.Texture();
 tex.name='木心 · '+key;
 tex.colorSpace=key==='patina'?T.SRGBColorSpace:T.NoColorSpace;
 if(key==='fibres')tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=key==='shade'?1:2;
 jobs.push(new Promise((resolve,reject)=>{
  new T.ImageLoader().load('data:image/webp;base64,'+kit[key],img=>{
   if(textures[key]){tex.image=img;tex.needsUpdate=true}
   resolve()
  },undefined,reject)
 }));
 return tex
}
function pose(){return {x:0,y:0,z:0,c:1,s:0,t:1,width:1,red:1,green:1,blue:1,kind:-1}}
function same(a,b){
 return a.kind===b.kind&&a.x===b.x&&a.z===b.z&&a.y===b.y&&a.c===b.c&&a.s===b.s&&a.t===b.t
}
function priority(a,b){return a.distance-b.distance||a.pose.z-b.pose.z||a.pose.x-b.pose.x}
host.FordHeartwood=function(T,scene,land,opts={}){
 const forest=opts.forest,camera=opts.camera;
 const root=new T.Group();root.name='雾隐山 · 木心 / Heartwood';root.userData.heartwood=true;
 const stats={trees:0,triangles:0,batches:0,wood:0,shade:0,uploads:0,updates:0};
 const focus=kit.rows.map((row,id)=>forest?.root?.getObjectByName(id+' close bark'));
 if(!focus.every(m=>m?.isInstancedMesh&&m.geometry.attributes.rootA&&m.geometry.attributes.rootB&&m.geometry.attributes.transition)){
  throw Error('FordHeartwood requires a live FordForest with five fitted tree meshes')
 }
 // Borrow the two parent textures. Ownership and disposal stay with forest.
 const base=focus[0].material,assets={},jobs=[forest.ready];
 const levels=new Float32Array(capacity);
 const fibres=paintAtlas(T,'fibres',assets,jobs),patina=paintAtlas(T,'patina',assets,jobs);
 const penumbra=paintAtlas(T,'shade',assets,jobs);
 const bark=rind(T,base,fibres,patina,levels,opts.weather||new T.Vector4(0,0,0,1));
 const soil=shadow(T,penumbra,levels);
 const maxV=max(...kit.rows.map(row=>row.vertices)),maxI=3*max(...kit.rows.map(row=>row.triangles));
 if(maxV*capacity>=65536)throw Error('Too many heartwood vertices');
 const skin=patch(T,root,bark,capacity,maxV,maxI,record,[
  ['position',3,0],['normal',3,3],['color',3,6],['uv',2,9],['callus',4,11],['stratum',2,15]
 ]);
 const shade=patch(T,root,soil,capacity,maxGrid*maxGrid,(maxGrid-1)**2*6,shadeStride,[['position',3,0],['coverage',4,3]]);
 const heroKey=(x,z)=>Math.round(x*64)*65536+Math.round(z*64);
 const featured=new Set((forest.heroTrees||[]).map(([x,z])=>heroKey(x,z)));
 const forms=[],cache=Array.from({length:capacity},(_,id)=>({
  id,pose:pose(),drops:new Float32Array(7),floor:new Uint16Array(shade.indices),frame:-1,grade:0,form:null
 }));
 const cells=obstacles(land),pool=[],order=[],look=new T.Vector3();
 let frame=0,oldMask=0,closed=false;
 function install(slot,ticket){
  const p=ticket.pose;
  const {rootA,rootB}=ticket.source.geometry.attributes;
  const j=ticket.index*4;
  for(let k=0;k<7;k++)slot.drops[k]=(k>=4?rootB:rootA).array[j+k%4];
  const rgb=ticket.source.instanceColor.array;
  p.red=rgb[ticket.index*3];p.green=rgb[ticket.index*3+1];p.blue=rgb[ticket.index*3+2];
  Object.assign(slot.pose,p);
  const form=forms[p.kind]||(forms[p.kind]=recover(kit.rows[p.kind]));
  seat(slot,form,skin,land,cells);
  ground(slot,shade,land);
  stats.uploads++
 }
 function indices(mask){
  let a=0,b=0;
  for(const slot of cache){
   if(!(mask&(1<<slot.id)))continue;
   const src=slot.form.indices,sink=skin.table.array,offset=skin.vertices*slot.id;
   for(let j=0;j<src.length;j++)sink[a++]=offset+src[j];
   shade.table.array.set(slot.floor.subarray(0,slot.grade),b);b+=slot.grade
  }
  setDraw(skin,a);setDraw(shade,b);
  stats.wood=a/3;stats.shade=b/3;stats.triangles=(a+b)/3;
  stats.batches=Number(a>0)+Number(b>0)
 }
 function update(x,z,t=0,q=1,dt=0,force=false){
  if(closed)return;
  frame++;stats.updates++;
  const quality=max(0,min(2,q|0)),maximum=[3,6,10][quality],range=[6.82,10.84,14.06][quality];
  const eye=camera?.position,local=eye&&(eye.x||eye.y||eye.z)&&(eye.x-x)**2+(eye.z-z)**2<484;
  const cx=local?eye.x:x,cz=local?eye.z:z,cy=local?eye.y:land.height(x,z)+1.63;
  let fx=0,fz=0,edge=-1;
  if(local&&camera.isPerspectiveCamera){
   camera.getWorldDirection(look);
   const l=sqrt(look.x*look.x+look.z*look.z);
   if(l>.609){
    fx=look.x/l;fz=look.z/l;
    edge=Math.cos(Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+.218+abs(look.y)*.58)
   }
  }
  let count=0;
  for(let kind=0;kind<focus.length;kind++){
   const m=focus[kind];
   if(!m.visible||!m.count||!forest.root.visible)continue;
   const M=m.instanceMatrix.array,alpha=m.geometry.attributes.transition.array;
   for(let i=0;i<m.count;i++){
    if(alpha[i]<.00072)continue;
    const k=16*i,tx=M[k+12],tz=M[k+14],ty=M[k+13];
    const a=tx-cx,b=tz-cz,square=a*a+b*b;
    if(square>range*range*1.911)continue;
    const c=M[k],s=M[k+8],height=M[k+5],width=sqrt(c*c+s*s),d=sqrt(square);
    const beyond=max(0,edge*d-fx*a-fz*b-1.61-width*(kind===4?1.25:.47));
    const vertical=max(0,cy-ty-3.57*height,ty-cy-.418);
    const hero=featured.has(heroKey(tx,tz));
    const scale=.786+.201*width+(kind===4?.119:0)+(hero?.318:0);
    const distance=(sqrt(square+vertical*vertical)+3.31*beyond)/scale;
    if(distance>=range)continue;
    const player=sqrt((tx-x)**2+(tz-z)**2);
    // At the parent tree LOD boundary the original wood is already fading.
    // This finer layer has to finish its own fade before that point.
    const reach=[7.14,11.82,16.91][quality]*(hero?1.272:1),cap=1-ramp(reach-1.75,reach,player);
    if(cap<.0008)continue;
    const e=pool[count]||(pool[count]={pose:pose(),slot:null,opacity:0,source:null,index:0,distance:0});
    const p=e.pose;p.x=tx;p.y=ty;p.z=tz;p.c=c;p.s=s;p.t=height;p.width=width;p.kind=kind;
    e.index=i;e.distance=distance;e.opacity=alpha[i]*cap;e.source=m;e.slot=null;
    order[count++]=e
   }
  }
  order.length=count;order.sort(priority);
  const boundary=count>maximum?min(range,order[maximum].distance):range;
  const keep=min(count,maximum);
  let mask=0,changed=false,visible=0;
  levels.fill(0);
  // Keep an occupied slot stable when priorities cross. Camera motion only
  // changes a small uniform array unless a genuinely new tree enters view.
  for(let i=0;i<keep;i++){
   const next=order[i];
   next.opacity*=1-ramp(.644*boundary,boundary,next.distance);
   if(next.opacity<.001)continue;
   for(const slot of cache){
    if(!same(slot.pose,next.pose))continue;
    slot.frame=frame;next.slot=slot;break
   }
  }
  for(let i=0;i<keep;i++){
   const next=order[i];
   if(next.opacity<.001)continue;
   if(!next.slot){
    let oldest=null;
    for(const slot of cache)if(slot.frame!==frame&&(!oldest||slot.frame<oldest.frame))oldest=slot;
    install(oldest,next);oldest.frame=frame;next.slot=oldest;changed=true
   }
   const id=next.slot.id;
   levels[id]=next.opacity;visible++;mask|=1<<id
  }
  if(changed||mask!==oldMask){indices(mask);oldMask=mask}
  stats.trees=visible
 }
 function dispose(){
  if(closed)return;
  closed=true;root.removeFromParent();
  for(const group of [skin,shade]){
   group.mesh.geometry.dispose();group.mesh.material.dispose()
  }
  for(const item of Object.keys(assets)){assets[item].dispose();delete assets[item]}
  root.clear();pool.length=order.length=cache.length=forms.length=0
 }
 scene.add(root);
 const ready=Promise.all(jobs);
 update(opts.x??0,opts.z??78,0,opts.quality??1,0,true);
 return {ready,root,stats,update,dispose}
};
})(typeof window==='undefined'?globalThis:window);
