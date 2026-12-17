/* Original seven keepsakes. One mesh per item, one PBR material per library. */
;(function(){
'use strict';
const specs=[{"id":"windbell","name":"风铃","size":[0.210443,0.45,0.218361],"vertices":7230,"triangles":11560},{"id":"register","name":"渡册","size":[0.28448,0.45,0.055578],"vertices":7107,"triangles":10354},{"id":"fan","name":"折扇","size":[0.45,0.356198,0.041452],"vertices":9243,"triangles":12588},{"id":"knot","name":"绛结","size":[0.304217,0.45,0.050016],"vertices":12268,"triangles":19608},{"id":"medicine","name":"药笺","size":[0.294843,0.45,0.049986],"vertices":6645,"triangles":10058},{"id":"clapper","name":"铃舌","size":[0.17468,0.45,0.16486],"vertices":9339,"triangles":14888},{"id":"soot","name":"松烟","size":[0.170493,0.45,0.050921],"vertices":8174,"triangles":13332}];
const shapes='@asset(keepsakes/01-shapes.z)',pigments='@asset(keepsakes/02-pigments.webp)',surface='@asset(keepsakes/03-surface.webp)';
const catalog=Object.freeze(specs.map(o=>{Object.freeze(o.size);return Object.freeze(o)}));
async function unfold(){
  const str=atob(shapes),bytes=new Uint8Array(str.length);
  for(let i=0;i<bytes.length;i++)bytes[i]=str.charCodeAt(i);
  const data=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(data).arrayBuffer());
}
window.FordKeepsakes=function FordKeepsakes(T){
  const geometry=[],queue=[];
  let stopped=false;
  const loader=new T.TextureLoader();
  const material=new T.MeshStandardMaterial({
    name:'旧物 · 手作铜金、丝与松墨',color:0xffffff,vertexColors:true,
    roughness:1,metalness:1,bumpScale:.00033,envMapIntensity:.72
  });
  function load(data,color){
    return new Promise((resolve,reject)=>{
      const tex=loader.load('data:image/webp;base64,'+data,()=>resolve(),undefined,()=>reject(Error('Unable to decode keepsake pigments')));
      tex.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
      tex.name=color?'旧物 · 矿色':'旧物 · 起伏、粗糙与金属';
      tex.anisotropy=4;
      if(color)material.map=tex;
      else material.bumpMap=material.metalnessMap=material.roughnessMap=tex;
    });
  }
  function unpack(data){
    if(stopped)return;
    let p=0;
    function words(n){
      const result=new Uint16Array(n);
      for(let i=0;i<n;i++)result[i]=data[p+i]|data[p+n+i]<<8;
      p+=n*2;return result;
    }
    for(const spec of catalog){
      const n=spec.vertices;
      const points=words(n*3),mapping=words(n*2);
      const positions=new Float32Array(n*3),normals=new Int8Array(n*3),uv=new Uint16Array(n*2),colours=new Uint8Array(n*3);
      for(let j=0;j<n;j++){
        for(let d=0;d<3;d++){
          const k=d*n+j;
          positions[3*j+d]=((points[k]<<16)>>16)*(.225/32766);
          normals[3*j+d]=data[p+k];
          colours[3*j+d]=data[p+3*n+j];
          if(d<2)uv[2*j+d]=mapping[k];
        }
      }
      p+=n*4;
      const index=words(spec.triangles*3);
      for(let j=1;j<index.length;j++)index[j]+=index[j-1];
      const g=new T.BufferGeometry();g.name=spec.name;
      g.setAttribute('position',new T.BufferAttribute(positions,3));
      g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
      g.setAttribute('color',new T.BufferAttribute(colours,3,true));
      g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
      g.setIndex(new T.BufferAttribute(index,1));
      g.computeBoundingBox();g.computeBoundingSphere();
      geometry.push(g);
    }
    if(p!==data.length)throw Error('Unexpected keepsake mesh length');
    for(const [root,i] of queue)mount(root,i);
    queue.length=0;
  }
  function mount(root,i){
    const mesh=new T.Mesh(geometry[i],material);
    mesh.name=catalog[i].name;root.add(mesh);
  }
  function create(i){
    if(stopped)throw Error('Keepsake library disposed');
    if(!Number.isInteger(i)||i<0||i>=catalog.length)throw RangeError('Keepsake index must be zero through six');
    const root=new T.Group();root.name='遗物 · '+catalog[i].name;
    root.userData.keepsake=i;
    if(geometry[i])mount(root,i);
    else queue.push([root,i]);
    return root;
  }
  function dispose(){
    if(stopped)return;
    stopped=true;queue.length=0;
    for(const g of geometry)g.dispose();
    geometry.length=0;
    material.map.dispose();material.bumpMap.dispose();material.dispose();
  }
  const ready=Promise.all([load(pigments,true),load(surface,false),unfold().then(unpack)]).then(()=>!stopped);
  return {create,ready,catalog,material,dispose};
};
})();
