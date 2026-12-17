'use strict'
// Force the close, mid and long silhouettes to use the real baked Blender
// vertices. The four families share one world-space weathered granite material.
function FordStoneSkin(T,parent,L,material,opt){
 const root=new T.Group()
 root.name='悬溪壁 · 四层叠岩'
 parent.add(root)
 const details=FordCrags(L)
 const groups=[],mic=new T.Object3D(),color=new T.Color()
 const counts=new Uint16Array(12)
 const ready=FordRanges(T,FORD_BEDS).then(data=>{
    if(details.length!==FORD_BEDS.instances)throw Error('石脉图与地形未对齐')
    for(let i=0;i<12;i++){
       const lv=i>>2,k=i%4
       const mesh=new T.InstancedMesh(data.rocks[lv][k],material,details.filter(o=>o.kind===k).length)
       mesh.name=['风切','断层','层积','浅滩'][k]+' · '+lv
       mesh.visible=false;mesh.castShadow=i<8;mesh.receiveShadow=true
       mesh.frustumCulled=false
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
       groups.push(mesh);root.add(mesh)
    }
    step(0,78,opt.quality)
 })
 function step(x,z,q,sight){
    if(!groups.length)return
    const distance=Math.hypot(x+83,z+11)
    root.visible=distance<(q===0?199:257)
    if(!root.visible)return
    counts.fill(0)
    for(let i=0;i<details.length;i++){
       const b=details[i],d=Math.hypot(x-b.x,z-b.z)
       if(d>(q===0?133:193)||d>76&&sight&&sight.outside(b.x,b.z,2.71*Math.max(b.w,b.h,b.d)))continue
       const size=Math.max(b.h,b.w,b.d)/Math.max(1,d)
       if(size<.0076)continue
       const level=size>(q===2?.104:.139)&&d<46?0:(size>(q===0?.069:.042)||d<41)?1:2
       const k=level*4+b.kind,slot=counts[k]++
       mic.position.set(b.x,b.y,b.z)
       mic.scale.set(b.w,b.h,b.d);mic.rotation.set(0,b.a,0)
       mic.updateMatrix();groups[k].setMatrixAt(slot,mic.matrix)
       const a=b.tint
       groups[k].setColorAt(slot,color.setRGB(a*.958,a*.995,a*.974))
    }
    for(let i=0;i<groups.length;i++){
       const mesh=groups[i]
       mesh.count=counts[i];mesh.visible=mesh.count>0
       mesh.instanceMatrix.needsUpdate=true
       if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
 }
 return {root,ready,count:details.length,step}
}
