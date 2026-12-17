'use strict'
function FordWorks(T,scene,L,opt){
 const {cos,sin,PI,max,min,hypot,abs}=Math
 const {height,box,rand,places}=L,rnd=rand(123009)
 const building=window.FordArchitecture?.(T),actors=[]
 const root=new T.Group();scene.add(root);root.name='栖云 · 渡桥与民居'
 const targets=[],matrix=new T.Object3D()
 const cube=new T.BoxGeometry()
 const wall=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
 const brass=new T.MeshStandardMaterial({vertexColors:true,metalness:.61,roughness:.32})
 for(const [mat,tile] of [[wall,opt.tex.cliff]]){
    mat.customProgramCacheKey=()=>'slab'
    mat.onBeforeCompile=s=>{
       s.uniforms.scratch={value:tile}
       s.vertexShader='varying vec2 vGrain;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGrain=uv;')
       s.fragmentShader='uniform sampler2D scratch;varying vec2 vGrain;\n'+s.fragmentShader
       s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec3 patina=texture2D(scratch,vGrain).rgb;
         diffuseColor.rgb*=.32+1.25*patina.b;
       `).replace('#include <normal_fragment_maps>',`
         normal=normalize(normal+vec3((patina.rg-.5)*.48,0.));
       `)
    }
 }
 const color=new T.Color(),v=new T.Vector3(),u=new T.Vector3(),tn=new T.Matrix3(),up=new T.Vector3(0,1,0)
 function batch(name){
    const pools=new Map()
    function part(geo,mat,x,y,z,w,h,d,c,rot=0,spin=0){
       if(!pools.has(mat))pools.set(mat,{p:[],n:[],uv:[],c:[],i:[]})
       const dst=pools.get(mat),a=geo.attributes.position,b=geo.attributes.normal,k=geo.attributes.uv,base=dst.p.length/3
       const tint=.81+rnd()*.34
       color.set(c).multiplyScalar(tint)
       matrix.position.set(x,y,z);matrix.scale.set(w,h,d)
       if(typeof rot==='number')matrix.rotation.set(rot,spin,0,'YXZ')
       else matrix.quaternion.copy(rot)
       matrix.updateMatrix();tn.getNormalMatrix(matrix.matrix)
       const seed=rnd(),wide=w>=max(h,d),uvx=(wide?h:w)*1.2+.09,uvy=(wide?w:max(h,d))*.46+.43
       for(let i=0;i<a.count;i++){
          v.fromBufferAttribute(a,i).applyMatrix4(matrix.matrix)
          u.fromBufferAttribute(b,i).applyNormalMatrix(tn)
          dst.p.push(v.x,v.y,v.z);dst.n.push(u.x,u.y,u.z)
          dst.uv.push((wide?k.getY(i):k.getX(i))*uvx+seed,(wide?k.getX(i):k.getY(i))*uvy)
          const ao=.87+.13*u.y
          dst.c.push(color.r*ao,color.g*ao,color.b*ao)
       }
       for(let i=0;i<geo.index.count;i++)dst.i.push(geo.index.getX(i)+base)
    }
    function done(){
       for(const [mat,d] of pools){
          const geo=new T.BufferGeometry()
          for(const [key,buf,k] of [['position',d.p,3],['normal',d.n,3],['uv',d.uv,2],['color',d.c,3]])geo.setAttribute(key,new T.Float32BufferAttribute(buf,k))
          geo.setIndex(d.i);geo.computeBoundingSphere()
          const obj=new T.Mesh(geo,mat)
          obj.name=name;obj.castShadow=obj.receiveShadow=true
          root.add(obj);targets.push(obj)
       }
    }
    return {part,done}
 }
 const masonry=window.FordMasonry(T,scene,L,opt)
 root.add(masonry.root)
 function foundation(){
    const {part,done}=batch('山台')
    const shape={inn:[13.5,8.1],tower:[8.5,8.5],house:[8,5.7],shrine:[2.86,2.57],pavilion:[6.4,6.4],gate:[0,0]}
    for(const [n,x,z,y,yaw,k] of places){
       const c=cos(yaw),s=sin(yaw),[w,d]=shape[n]
       if(w){
         part(cube,wall,x,y-1.843,z,w*k,3.644,d*k,0x736c60,0,yaw)
         part(cube,wall,x,y-.153,z,(w+.24)*k,.222,(d+.24)*k,0x958e81,0,yaw)
       }
       let boxes=building?.catalog?.[n]?.boxes
       if(!boxes)boxes=n==='gate'?[[-4,0,2.7,1.62],[4,0,2.7,1.62]]:n==='pavilion'?[]:[[0,0,w-.5,d-.5]]
       for(let [u,v,ww,dd] of boxes)box(x+(u*c+v*s)*k,z+(-u*s+v*c)*k,yaw,ww*k,dd*k,(building?.catalog?.[n]?.h||6)*k,y)
       if(building){
          const pair=[]
          for(let l=0;l<2;l++){
             const g=building.create(n,l)
             g.scale.multiplyScalar(k)
             g.position.set(x,y-.025,z);g.rotation.y=yaw
             g.traverse(m=>{if(m.isMesh){m.castShadow=l===0&&!m.material.transparent;m.receiveShadow=true}})
             g.updateMatrixWorld(true);g.visible=false;root.add(g);pair.push(g)
          }
          actors.push({x,z,n,pair})
       }
    }
    done()
 }
 foundation()
 // The membrane of the altar sits directly on the same terrain lattice.
 const altars=[]
 {
    const {part,done}=batch('古坛石阶')
    for(let i=1;i<5;i++){
       const [x,z]=[L.camps[i].x,L.camps[i].z],r=i===4?10:7.5
       for(let k=0;k<36;k++){
         const a=k*PI/18,u=x+r*sin(a),v=z+r*cos(a)
         part(cube,wall,u,height(u,v)-.096,v,.168*r,.204,.49,0x9b9280,0,a)
         if(k%3===0)part(cube,brass,u,height(u,v)+.015,v,.082*r,.008,.071,0xb08a46,0,a)
       }
       const m=new T.MeshBasicMaterial({color:0xf9c582,transparent:true,opacity:.39,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
       const circle=new T.Mesh(new T.RingGeometry(r-.38,r-.34,96),m)
       circle.rotation.x=-PI/2;circle.position.set(x,height(x,z)+.085,z)
       root.add(circle);altars.push(circle)
    }
    done()
 }
 let lastX=1e8,lastZ=lastX,prev=-1
 function update(x,z,t,Q,cleared=0){
    masonry.update(x,z,t,Q)
    if(hypot(x-lastX,z-lastZ)>2.5||Q!==prev){
       for(const a of actors){
          const d=hypot(a.x-x,a.z-z)
          const near=d<(a.n==='gate'||a.n==='tower'?1.37:1)*[37,58,91][Q]
          a.pair[0].visible=near
          a.pair[1].visible=!near&&d<(a.n==='tower'?365:[118,188,248][Q])
       }
       lastX=x;lastZ=z;prev=Q
    }
    for(let i=0;i<altars.length;i++){
       let a=altars[i]
       a.visible=!(cleared&(1<<i))&&hypot(a.position.x-x,a.position.z-z)<24
       if(a.visible)a.material.opacity=.32+.17*sin(t*3.55)
    }
 }
 update(0,78,0,1)
 return {root,update,building,masonry,actors,ornaments:masonry.ornaments}
}
