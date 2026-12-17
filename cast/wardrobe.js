'use strict'
// A palette of rigid transforms for the many buckles, sleeve panels and
// cords sharing one surface. Keep all original vertices and normal matrices.
// Shape keys, eyes, alpha-sorted veils and skinned enemies stay independent.
function FordWardrobe(T,opt){
 const actors=[]
 const metadata={pieces:0,draws:0,castPieces:0,casters:0,vertices:0,shadowPoints:0,frames:0,dynamic:0}
 const origin=new T.Matrix4(),sphere=new T.Sphere()
 let enabled=true,cast=true
 function showing(o,root){
    for(;o&&o!==root;o=o.parent)if(!o.visible)return false
    return true
 }
 function dynamic(span,key,attr,offset){
    const tag=span[key]
    if(tag.version===tag.a.version)return false
    tag.version=tag.a.version
    const a=tag.a.array
    if(span.reindex){
       const ids=span.reindex,b=attr.array
       for(let i=0;i<ids.length;i++){
          const u=ids[i]*3,v=offset+3*i
          b[v]=a[u];b[v+1]=a[u+1];b[v+2]=a[u+2]
       }
    }else attr.array.set(a,offset)
    return true
 }
 function refresh(g,spans,shade){
    let low=1e9,high=0
    const attr=g.attributes
    for(const s of spans){
       const a=dynamic(s,'p',attr.position,s.start*3)
       const b=!shade&&dynamic(s,'n',attr.normal,s.start*3)
       if(a||b){low=Math.min(low,s.start);high=Math.max(high,s.end)}
    }
    if(low>=high)return
    metadata.dynamic+=high-low
    for(let i=0;i<(shade?1:2);i++){
       const a=i?attr.normal:attr.position
       // A frame can be skipped by the mirror or the shadow camera. Union
       // pending changes so its next real upload always has the whole span.
       for(const r of a.updateRanges){low=Math.min(low,r.start/3);high=Math.max(high,(r.start+r.count)/3)}
       a.clearUpdateRanges()
       a.addUpdateRange(low*3,(high-low)*3)
       a.needsUpdate=true
    }
 }
 function shadow(entry,nodes){
    const root=entry.a.root,spans=[],indices=[]
    const g=new T.BufferGeometry(),bones=[],rest=[]
    let n=0
    for(const source of nodes){
       const mesh=source.geometry,p=mesh.attributes.position
       const map=new Int32Array(p.count).fill(-1),ids=[],begin=n
       for(const j of mesh.index.array){
          if(map[j]===-1){map[j]=n++;ids.push(j)}
          indices.push(map[j])
       }
       spans.push({source,reindex:Uint32Array.from(ids),start:begin,end:n,p:{a:p,version:-1}})
       bones.push(new T.Bone());rest.push(new T.Matrix4())
    }
    const pos=new T.BufferAttribute(new Float32Array(3*n),3)
    pos.setUsage(T.DynamicDrawUsage)
    const skin=new T.BufferAttribute(new Uint8Array(4*n),4)
    const weights=new T.BufferAttribute(new Uint8Array(4*n),4,true)
    for(let j=0;j<spans.length;j++){
       const {start,end}=spans[j]
       for(let i=start;i<end;i++){skin.array[i*4]=j;weights.array[i*4]=255}
    }
    g.setAttribute('position',pos);g.setAttribute('skinIndex',skin);g.setAttribute('skinWeight',weights)
    g.setIndex(indices)
    const palette=new T.Skeleton(bones,rest)
    const o=new T.SkinnedMesh(g,new T.MeshDepthMaterial())
    o.bind(palette,new T.Matrix4())
    o.layers.set(6);o.name='行镖 · 轮廓合批';o.frustumCulled=false
    o.userData.noShade=o.userData.silhouette=true
    root.add(o)
    metadata.castPieces+=spans.length;metadata.casters++;metadata.shadowPoints+=n
    function select(value){
       for(const s of spans)value?s.source.layers.disable(6):s.source.layers.enable(6)
       value?o.layers.enable(6):o.layers.disable(6)
    }
    function sync(){
       for(let j=0;j<spans.length;j++){
          const s=spans[j],t=bones[j].matrixWorld
          if(showing(s.source,root))t.copy(s.source.matrixWorld)
          else t.makeScale(0,0,0)
       }
       refresh(g,spans,true)
    }
    select(cast)
    return {sync,select,o,spans,bones,shade:true}
 }
 function paint(base,count,matrices,normals){
    const m=base.clone()
    m.color=base.color
    if(base.emissive)m.emissive=base.emissive
    const old=base.onBeforeCompile,key=base.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+'|joint:'+count
    m.onBeforeCompile=function(shader,renderer){
       old.call(this,shader,renderer)
       const src=shader.vertexShader
       if(!src.includes('#include <defaultnormal_vertex>')||!src.includes('#include <skinning_vertex>'))throw Error('装束骨架与材质不匹配')
       shader.uniforms.fordFrame={value:matrices}
       shader.uniforms.fordNormal={value:normals}
       shader.vertexShader=`
          attribute float fordIndex;
          uniform mat4 fordFrame[${count}];
          uniform mat3 fordNormal[${count}];
       `+src.replace('#include <defaultnormal_vertex>',`
          int fordSlot=int(fordIndex+.5);
          objectNormal=fordNormal[fordSlot]*objectNormal;
          #ifdef USE_TANGENT
             objectTangent=mat3(fordFrame[fordSlot])*objectTangent;
          #endif
          #include <defaultnormal_vertex>
       `).replace('#include <skinning_vertex>',`
          #include <skinning_vertex>
          transformed=(fordFrame[fordSlot]*vec4(transformed,1.)).xyz;
       `)
    }
    return m
 }
 function combine(entry,nodes){
    const root=entry.a.root,g=new T.BufferGeometry(),spans=[]
    const matrices=[],normals=[]
    const tiers=new Map(entry.tiers.map(t=>[t.geo,t]))
    const n=nodes.reduce((s,o)=>s+o.geometry.attributes.position.count,0)
    const attributes=nodes[0].geometry.attributes
    for(const [k,a] of Object.entries(attributes)){
       const attr=new T.BufferAttribute(new a.array.constructor(n*a.itemSize),a.itemSize,a.normalized)
       if(k==='position'||k==='normal')attr.setUsage(T.DynamicDrawUsage)
       g.setAttribute(k,attr)
    }
    const partId=new Uint8Array(n)
    let at=0
    for(let i=0;i<nodes.length;i++){
       const source=nodes[i],mesh=source.geometry,a=mesh.attributes
       const end=at+a.position.count
       for(const [k,v] of Object.entries(a))g.attributes[k].array.set(v.array,at*v.itemSize)
       partId.fill(i,at,end)
       spans.push({source,start:at,end,p:{a:a.position,version:a.position.version},n:{a:a.normal,version:a.normal.version},
          flip:source.matrixWorld.determinant()<0})
       if(!mesh.boundingSphere)mesh.computeBoundingSphere()
       matrices.push(new T.Matrix4());normals.push(new T.Matrix3())
       at=end
    }
    g.setAttribute('fordIndex',new T.BufferAttribute(partId,1))
    function stitch(key){
       const ids=[]
       for(const s of spans){
          const src=s.source.geometry
          const a=(tiers.get(src)?.[key]||src.index).array
          for(let i=0;i<a.length;i+=3){
             ids.push(s.start+a[i],s.start+a[i+(s.flip?2:1)],s.start+a[i+(s.flip?1:2)])
          }
       }
       return new T.BufferAttribute(n>65535?new Uint32Array(ids):new Uint16Array(ids),1)
    }
    const hi=stitch('hi')
    g.setIndex(hi)
    if(spans.some(s=>tiers.has(s.source.geometry)))entry.tiers.push({geo:g,hi,game:stitch('game')})
    const base=nodes[0].material
    const o=new T.Mesh(g,paint(base,nodes.length,matrices,normals))
    o.name='行镖 · '+(base.name||'配饰')
    o.renderOrder=nodes[0].renderOrder
    o.userData.noShade=o.userData.fordJoined=true
    g.boundingSphere=new T.Sphere()
    root.add(o)
    metadata.pieces+=nodes.length;metadata.draws++;metadata.vertices+=n
    function select(value){
       for(const s of spans)value?s.source.layers.disable(0):s.source.layers.enable(0)
       value?o.layers.enable(0):o.layers.disable(0)
    }
    function sync(){
       const bound=g.boundingSphere
       bound.makeEmpty()
       for(let j=0;j<spans.length;j++){
          const {source}=spans[j],m=matrices[j]
          if(showing(source,root)){
             m.multiplyMatrices(origin,source.matrixWorld)
             normals[j].getNormalMatrix(m)
             sphere.copy(source.geometry.boundingSphere).applyMatrix4(m)
             bound.union(sphere)
          }else{
             m.makeScale(0,0,0)
             normals[j].identity()
          }
       }
       bound.radius+=.079
       refresh(g,spans,false)
    }
    select(enabled)
    return {sync,select,o,spans,matrices,normals,shade:false}
 }
 function join(entry,nodes){
    const root=entry.a.root,by=new Map(),parts=[],penumbra=[]
    root.updateMatrixWorld(true)
    root.traverse(o=>{if(o.userData.silhouette)penumbra.push(o)})
    for(const o of nodes){
       const m=o.material,g=o.geometry,a=g.attributes
       if(!g.index||!a.normal||!o.layers.isEnabled(0)||m.transparent||o.isSkinnedMesh||
          !(m.isMeshPhongMaterial||m.isMeshStandardMaterial)||g.morphAttributes.position?.length)continue
       const signature=[m.id,o.renderOrder,...Object.keys(a).sort().map(k=>{
          const v=a[k]
          return k+v.itemSize+v.array.constructor.name+Number(v.normalized)
       })].join('/')
       if(!by.has(signature))by.set(signature,[])
       by.get(signature).push(o)
    }
    for(const span of by.values())if(span.length>=3&&span.length<=25)parts.push(combine(entry,span))
    if(penumbra.length>=3&&penumbra.length<=64)parts.push(shadow(entry,penumbra))
    actors.push({root,parts})
 }
 function sync(){
    metadata.frames++;metadata.dynamic=0
    for(const {root,parts} of actors){
       if(!root.visible)continue
       origin.copy(root.matrixWorld).invert()
       for(const part of parts)if(part.shade?cast:enabled)part.sync()
    }
 }
 function use(main,shadow){
    enabled=main;cast=shadow
    for(const a of actors)for(const p of a.parts)p.select(p.shade?cast:enabled)
    sync()
 }
 return {join,actors,metadata,use,sync}
}
