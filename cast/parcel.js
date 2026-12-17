'use strict'
// Transfer the exact, non-interleaved attribute buffers to the main realm.
// No JSON serialisation of millions of floats, no second set of morph targets.
function FordParcel(){
 function signature(o){
    return [o.name,o.parent.name,o.material.name,o.material.type].join('|')
 }
 function save(actor){
    const items=[],transfer=new Set()
    const record=a=>{
       transfer.add(a.array.buffer)
       return [a.array,a.itemSize,a.normalized,a.name,a.usage]
    }
    actor.root.traverse(o=>{
       if(!o.isMesh)return
       const g=o.geometry,data={},morph={}
       for(const [key,a] of Object.entries(g.attributes))data[key]=record(a)
       for(const [key,arr] of Object.entries(g.morphAttributes))morph[key]=arr.map(record)
       items.push([signature(o),data,g.index&&record(g.index),morph,g.morphTargetsRelative,o.userData.curves])
    })
    return {items,transfer:[...transfer]}
 }
 function load(items,root){
    const make=([ar,w,norm,name,usage])=>{
       const a=new THREE.BufferAttribute(ar,w,norm)
       a.setUsage(usage);a.name=name
       return a
    }
    let i=0
    root.traverse(o=>{
       if(!o.isMesh)return
       const g=o.geometry
       const [tag,data,idx,shapes,relative,count]=items[i++]
       if(signature(o)!==tag)throw Error('关节顺序不匹配 '+i+' · '+tag+' / '+signature(o))
       for(const key of Object.keys(g.attributes))g.deleteAttribute(key)
       for(const [key,record] of Object.entries(data))g.setAttribute(key,make(record))
       g.setIndex(idx&&make(idx));g.morphAttributes={}
       for(const [key,arr] of Object.entries(shapes))g.morphAttributes[key]=arr.map(make)
       g.morphTargetsRelative=relative
       g.boundingBox=null;g.boundingSphere=null
       if(count)o.userData.curves=count
       o.updateMorphTargets()
    })
    if(i!==items.length)throw Error('角色子网格数量变化')
 }
 return {save,load}
}
if(typeof module!=='undefined'&&module.exports)module.exports=FordParcel
