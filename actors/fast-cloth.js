// The dynamic costumes have packed, indexed triangles with no interleaved attributes.
// Accumulate area-weighted face normals in the original index order and normalize once.
// Keep the engine's normal generator for any geometry that does not have this layout.
;(function(){
 const original=window.makeCourier
 function clothNormals(){
   const p=this.attributes.position.array,n=this.attributes.normal.array,idx=this.index.array
   n.fill(0)
   for(let i=0;i<idx.length;i+=3){
     const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2]
     const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2]
     const vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2]
     const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
     n[a]+=x;n[a+1]+=y;n[a+2]+=z
     n[b]+=x;n[b+1]+=y;n[b+2]+=z
     n[c]+=x;n[c+1]+=y;n[c+2]+=z
   }
   for(let j=0;j<n.length;j+=3){
     const x=n[j],y=n[j+1],z=n[j+2],inv=1/(Math.sqrt(x*x+y*y+z*z)||1)
     n[j]=x*inv;n[j+1]=y*inv;n[j+2]=z*inv
   }
   this.attributes.normal.needsUpdate=true
 }
 function install(mesh){
   const pos=mesh?.attributes?.position,n=mesh?.attributes?.normal
   if(!mesh?.index||pos?.itemSize!==3||n?.itemSize!==3||pos.isInterleavedBufferAttribute||n.isInterleavedBufferAttribute||n.count!==pos.count)return
   if(!(pos.array instanceof Float32Array&&n.array instanceof Float32Array))return
   mesh.computeVertexNormals=clothNormals
 }
 window.makeCourier=function(...args){
   const actor=original(...args)
   for(const {geo} of actor.cloth)install(geo)
   return actor
 }
})()
