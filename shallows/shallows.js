/* 雾隐山 · 汀下 | The original riverbed survey is stored with this script. */
(function(host){
'use strict';
const assets={"species":[{"kind":"clast","vertices":86,"faces":168,"data":"@asset(shallows/01.bin)"},{"kind":"shingle","vertices":38,"faces":72,"data":"@asset(shallows/02.bin)"},{"kind":"grain","vertices":14,"faces":24,"data":"@asset(shallows/03.bin)"},{"kind":"ribbon","vertices":234,"faces":280,"data":"@asset(shallows/04.bin)"},{"kind":"litter","vertices":268,"faces":444,"data":"@asset(shallows/05.bin)"},{"kind":"root","vertices":353,"faces":552,"data":"@asset(shallows/06.bin)"}],"mineral":"@asset(shallows/07-mineral.webp)","bed":"@asset(shallows/08-bed.bin)"};
const {sin,cos,floor,max,min,sqrt,abs}=Math,TURN=Math.PI/128;
function bytes(s){
 const text=atob(s),buffer=new Uint8Array(text.length);
 for(let i=0;i<text.length;i++)buffer[i]=text.charCodeAt(i);
 return buffer
}
const unit=x=>min(1,max(0,x));
const ease=x=>x*x*(3-2*x);
function geometry(T,model){
 const d=new DataView(bytes(model.data).buffer),n=model.vertices;
 const positions=new Float32Array(n*3),normals=new Float32Array(n*3),colors=new Float32Array(n*3);
 const uv=new Float32Array(n*2),motion=new Float32Array(n);
 const linear=x=>x<.04045?x/12.92:((x+.055)/1.055)**2.4;
 for(let j=0,k=0;j<n;j++,k+=17){
  positions[j*3]=d.getInt16(k,true)/32768;
  positions[j*3+1]=d.getInt16(k+4,true)/32768;
  positions[j*3+2]=-d.getInt16(k+2,true)/32768;
  normals[j*3]=d.getInt8(k+6)/127;normals[j*3+1]=d.getInt8(k+8)/127;normals[j*3+2]=-d.getInt8(k+7)/127;
  colors[j*3]=linear(d.getUint8(k+9)/255);colors[j*3+1]=linear(d.getUint8(k+10)/255);colors[j*3+2]=linear(d.getUint8(k+11)/255);
  uv[j*2]=d.getInt16(k+12,true)/8192;uv[j*2+1]=d.getInt16(k+14,true)/8192;
  motion[j]=d.getUint8(k+16)/255
 }
 const indexes=new Uint16Array(model.faces*3);
 for(let j=0;j<indexes.length;j++)indexes[j]=d.getUint16(n*17+j*2,true);
 const g=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2],['current',motion,1]]){
  if(name!=='current'||model.kind==='ribbon')g.setAttribute(name,new T.BufferAttribute(arr,size))
 }
 g.setIndex(new T.BufferAttribute(indexes,1));return g
}
function materials(T,stone,flow,sky){
 // Pebbles and rhizomes use the local slope as a shear to keep contact.
 // r160's fast normal transform assumes orthogonal instance axes. The
 // cofactor columns below preserve lighting on sloped wet surfaces.
 const normals=T.ShaderChunk.defaultnormal_vertex.replace(
  /transformedNormal \/= vec3\( dot\( im[\s\S]*?transformedNormal = im \* transformedNormal;/,
  'transformedNormal=mat3(cross(im[1],im[2]),cross(im[2],im[0]),cross(im[0],im[1]))*transformedNormal;'
 );
 const conform=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <defaultnormal_vertex>',normals)};
 const mineral=new T.MeshStandardMaterial({map:stone,bumpMap:stone,bumpScale:.000275,vertexColors:true,roughness:.624,metalness:.012});
 mineral.name='细砂中的脉石英';
 mineral.onBeforeCompile=shader=>{
  conform(shader);
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',[
   '#include <uv_vertex>',
   'vec2 shift=fract(instanceMatrix[3].xz*vec2(1.381,1.773));',
   'vMapUv+=shift; vBumpMapUv+=shift;'
  ].join('\n'));
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',[
   '#include <roughnessmap_fragment>',
   'roughnessFactor=clamp(roughnessFactor+.126-.386*dot(diffuseColor.rgb,vec3(.3,.61,.09)),.431,.811);'
  ].join('\n'))
 };
 mineral.customProgramCacheKey=()=>'shoal.mineral';
 const drift=new T.MeshStandardMaterial({map:stone,vertexColors:true,roughness:.767,metalness:0,side:T.DoubleSide});
 drift.name='莲鞭与落木';
 drift.onBeforeCompile=shader=>{
  conform(shader);
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',
   '#include <uv_vertex>\nvMapUv+=fract(instanceMatrix[3].xz*vec2(1.381,1.773));');
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
   'diffuseColor.rgb*=.596+.754*texture2D(map,vMapUv).rgb;')
 };
 drift.customProgramCacheKey=()=>'shoal.rhizome';
 const grass=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 grass.name='随流苦草';
 grass.customProgramCacheKey=()=>'shoal.ribbon';
 grass.onBeforeCompile=shader=>{
  conform(shader);
  shader.uniforms.shoalTime=flow;shader.uniforms.shoalSky=sky;
  shader.vertexShader='uniform float shoalTime;\nuniform vec4 shoalSky;\nattribute float current;\nvarying vec2 shoalVein;\n'+shader.vertexShader
   .replace('#include <begin_vertex>',[
    '#include <begin_vertex>',
    'shoalVein=uv;',
    'vec2 origin=instanceMatrix[3].xz;',
    'float p=shoalTime*1.417+dot(origin,vec2(.587,-.34))-position.x*3.41;',
    'float mainWave=sin(p);',
    'float twist=sin(p*1.47+position.z*4.7+position.y*5.6);',
    'float w=current*(1.+.324*clamp(shoalSky.x,0.,1.));',
    'transformed.x+=w*(.028*mainWave+.016*twist);',
    'transformed.z+=w*(.048*mainWave-.019*twist);',
    'transformed.y-=w*(.023+.016*mainWave+.006*twist);'
   ].join('\n'));
  shader.fragmentShader='varying vec2 shoalVein;\n'+shader.fragmentShader.replace('#include <color_fragment>',[
    '#include <color_fragment>',
    'float vein=abs(shoalVein.x-.5);',
    'float tissue=1.-smoothstep(.014,.064,vein);',
    'float fibre=1.-smoothstep(.004,.023,abs(vein-.274));',
    'float weight=1.-smoothstep(.026,.163,fwidth(shoalVein.x));',
    'diffuseColor.rgb*=vec3(1.)+weight*vec3(.35,.21,.046)*(tissue+.42*fibre-.213);'
   ].join('\n')).replace('#include <lights_lambert_pars_fragment>',T.ShaderChunk.lights_lambert_pars_fragment
   .replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
     'float nl=dot(geometryNormal,directLight.direction);float dotNL=.144+.856*max(0.,nl)+.319*max(0.,-nl);'))
 };
 return [mineral,grass,drift]
}
const stride=16;
function habitats(land){
 const raw=bytes(assets.bed),count=raw.length/17,d=new DataView(raw.buffer);
 const rows=new Float32Array(count*stride),tiles=[];
 let cell=null;
 const coord=i=>((raw[i]|raw[i+1]<<8|raw[i+2]<<16)/32768);
 const water=land.water??0;
 for(let j=0,k=0,r=0;j<count;j++,k+=17,r+=stride){
  const x=coord(k)-164,z=coord(k+3)-68;
  const tx=floor(x/6)*6+3,tz=floor(z/6)*6+3;
  if(!cell||tx!==cell.x||tz!==cell.z){cell={x:tx,z:tz,start:r,end:r};tiles.push(cell)}
  cell.end+=stride;
  const sx=raw[k+6]/64,sy=raw[k+7]/64,sz=raw[k+8]/64,a=raw[k+9]*TURN;
  const dx=d.getInt8(k+10)/96,dz=d.getInt8(k+11)/96;
  const c=cos(a),s=sin(a),u=sx*c,v=-sx*s,g=sz*s,h=sz*c;
  const kind=raw[k+16]&7,grade=raw[k+16]>>3;
  const ground=land.height(x,z);
  rows[r]=x;rows[r+1]=ground+d.getInt8(k+12)/2048;rows[r+2]=z;
  rows[r+3]=u;rows[r+4]=u*dx+v*dz;rows[r+5]=v;rows[r+6]=sy;
  rows[r+7]=g;rows[r+8]=g*dx+h*dz;rows[r+9]=h;
  rows[r+10]=raw[k+13]/160;rows[r+11]=raw[k+14]/160;rows[r+12]=raw[k+15]/160;
  const lod=.78+.0108*grade;
  rows[r+13]=1/(lod*lod);rows[r+14]=kind;
  rows[r+15]=ground<water+.016&&ground>water-8.1&&Number.isFinite(ground)?1:0
 }
 return {rows,count,tiles}
}
host.FordShallows=function(T,scene,land,opts={}){
 const root=new T.Group();root.name='汀下 · Streambed';root.userData.shallows=true;scene.add(root);
 const camera=opts.camera,water=land.water??0;
 const flow={value:0},sky={value:opts.weather||new T.Vector4(0,0,0,1)};
 const texture=new T.Texture();texture.colorSpace=T.SRGBColorSpace;
 texture.name='河砾 · 石英与云母';texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=2;
 let disposed=false;
 const ready=new Promise((resolve,reject)=>{
  new T.ImageLoader().load('data:image/webp;base64,'+assets.mineral,image=>{
   if(!disposed){texture.image=image;texture.needsUpdate=true}
   resolve()
  },undefined,reject)
 });
 const mats=materials(T,texture,flow,sky);
 const {rows,count,tiles}=habitats(land);
 const order=new Float32Array(count),frustum=new T.Frustum(),matrix=new T.Matrix4();
 const view=new T.Vector3(),prior=new T.Vector3(),point=new T.Vector3();
 const quota=[[39,52,84,11,3,9],[84,116,228,28,8,19],[152,224,472,56,16,36]];
 const limits=[[11,8,5.7,12,7,6],[19,15,10,20,13,10],[26,20,14,27,18,15]];
 const labels=['卵石','片麻石','石英砾','苦草','落枝','莲鞭'];
 const groups=assets.species.map((model,id)=>{
  const m=new T.InstancedMesh(geometry(T,model),mats[id<3?0:id===3?1:2],quota[2][id]);
  m.name='汀下 · '+labels[id];m.count=0;m.visible=false;m.frustumCulled=false;
  m.matrixAutoUpdate=false;m.castShadow=false;m.receiveShadow=true;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(quota[2][id]*3),3).setUsage(T.DynamicDrawUsage);
  const batch={id,m,faces:model.faces,list:[],visible:0};
  // Only the primary view needs the submerged mesh. The lake's reflected
  // perspective camera clips the bed anyway. Keep the camera itself untouched.
  m.onBeforeRender=(_renderer,_scene,cam)=>{
   if(camera&&cam!==camera&&cam.isPerspectiveCamera&&cam.position.y<water-.038)m.count=0
  };
  m.onAfterRender=()=>{m.count=batch.visible};
  root.add(m);return batch
 });
 const stats={sites:count,tiles:tiles.length,triangles:0,batches:0,visible:0,activeTiles:0,
    pebbles:0,grass:0,litter:0,roots:0,updates:0};
 let lastX=1e6,lastZ=1e6,lastY=1e6,lastQ=-1,lastFov=0,lastAspect=0;
 const compare=(a,b)=>order[a]-order[b]||a-b;
 function place(m,j,id,index,opacity){
  const i=index*stride,p=j*16,v=j*3,a=m.instanceMatrix.array,c=m.instanceColor.array;
  const scale=.67+.33*opacity;
  a[p]=rows[i+3]*scale;a[p+1]=rows[i+4]*scale;a[p+2]=rows[i+5]*scale;
  a[p+5]=rows[i+6]*opacity;
  a[p+8]=rows[i+7]*scale;a[p+9]=rows[i+8]*scale;a[p+10]=rows[i+9]*scale;
  a[p+12]=rows[i];a[p+13]=rows[i+1]-(1-opacity)*(id===3?.13:.023);a[p+14]=rows[i+2];a[p+15]=1;
  c[v]=rows[i+10];c[v+1]=rows[i+11];c[v+2]=rows[i+12]
 }
 function update(x,z,t=0,quality=1,dt=0,force=false){
  if(disposed)return;
  flow.value=t;
  const q=max(0,min(2,quality|0)),cam=camera?.isPerspectiveCamera?camera:null;
  if(cam)cam.getWorldDirection(view);
  const ex=cam?cam.position.x:x,ez=cam?cam.position.z:z,ey=cam?cam.position.y:water+2;
  const d=(lastX-ex)**2+(lastZ-ez)**2+(lastY-ey)**2;
  const fov=cam?.fov||0,aspect=cam?.aspect||0;
  if(!force&&q===lastQ&&d<.097&&(!cam||view.dot(prior)>.9979&&abs(fov-lastFov)<1.34&&abs(aspect-lastAspect)<.036))return;
  lastQ=q;lastX=ex;lastZ=ez;lastY=ey;lastFov=fov;lastAspect=aspect;prior.copy(view);
  stats.updates++;stats.activeTiles=stats.triangles=stats.batches=stats.visible=0;
  for(const g of groups)g.list.length=0;
  const reach=limits[q],radius=reach[3]*1.12+4.37;
  const inRange=ex>-160-radius&&ex<71+radius&&ez>-58-radius&&ez<92+radius&&ey<water+radius;
  if(inRange&&cam)frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  if(inRange)for(const cell of tiles){
   const dx=cell.x-ex,dz=cell.z-ez;
   if(dx*dx+dz*dz>radius*radius)continue;
   stats.activeTiles++;
   for(let i=cell.start;i<cell.end;i+=stride){
    if(!rows[i+15])continue;
    const id=rows[i+14],d2=(rows[i]-ex)**2+(rows[i+2]-ez)**2+(rows[i+1]-ey)**2;
    const key=d2*rows[i+13];
    if(key>=reach[id]*reach[id])continue;
    if(cam&&d2>14){
     // Allow for refraction, motion between uploads and the full grass arc.
     const margin=1.18+.142*sqrt(d2)+(id===3?1.39:0);
     point.set(rows[i],rows[i+1],rows[i+2]);
     let visible=true;
     for(const plane of frustum.planes)if(plane.distanceToPoint(point)<-margin){visible=false;break}
     if(!visible)continue
    }
    const ix=i/stride;order[ix]=key;groups[id].list.push(ix)
   }
  }
  for(const batch of groups){
   const {m,list,id,faces}=batch,n=quota[q][id];
   if(list.length>n)list.sort(compare);
   const far=list.length>n?max(.00001,sqrt(order[list[n]])):reach[id];
   const length=min(n,list.length);let live=0;
   for(let j=0;j<length;j++){
    const item=list[j],opacity=ease(unit((1-sqrt(order[item])/far)*4.33));
    if(opacity<.015)continue;
    place(m,live++,id,item,opacity)
   }
   m.count=batch.visible=live;m.visible=live>0;
   if(!live)continue;
   for(const a of [m.instanceMatrix,m.instanceColor]){
    a.clearUpdateRanges?.();a.addUpdateRange?.(0,live*a.itemSize);a.needsUpdate=true
   }
   stats.batches++;stats.visible+=live;stats.triangles+=live*faces
  }
  stats.pebbles=groups[0].visible+groups[1].visible+groups[2].visible;
  stats.grass=groups[3].visible;stats.litter=groups[4].visible;stats.roots=groups[5].visible;
  root.visible=stats.batches>0
 }
 function dispose(){
  if(disposed)return;disposed=true;
  root.removeFromParent();
  for(const b of groups){b.m.dispose();b.m.geometry.dispose();b.list.length=0}
  for(const m of mats)m.dispose();
  texture.dispose();root.clear()
 }
 update(opts.x??0,opts.z??78,0,opts.quality??1,0,true);
 return {ready,update,root,stats,dispose}
};
})(window);
