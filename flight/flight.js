/* 雾隐山 · 水边图志. All geometry, joints and atlas pixels are local. */
;(function(host){
'use strict'
const DATA={"version":1,"sha":"4cc88f4325196b7c1cf120b223b4a30eeb2863b0911202ef5592bcd5640b34dd","models":[{"key":"kingfisher","label":"翠鸟","count":22910,"offset":[-0.16190533339977264,-0.04287780076265335,-0.09389755129814148],"span":[0.3238096833229065,0.10192780196666718,0.21289755403995514],"bones":[["body",-1,0,0,0,0,0,1],["tail",0,0,0.00232,-0.034,0,0,-1],["neck",0,0,0.024,0.024,0,0,1],["head",2,0,0.034,0.03,0,0,1],["lidR",3,-0.01938,0.0372,0.04022,0.3827733,0,0.9238423],["lidL",3,0.01938,0.0372,0.04022,0.3827733,0,-0.9238423],["jaw",3,0,0.02906,0.048,0,0,1],["claws",0,0,-0.021,-0.006,1,0,0],["wingR",0,-0.016,0.01,0.018,-1,0,0],["elbowR",8,-0.056,0.01,0.002,-1,0,0],["wristR",9,-0.091,0.013,0.025,-1,0,0],["tipR",10,-0.134,0.01,0.012,-1,0,0],["wingL",0,0.016,0.01,0.018,1,0,0],["elbowL",12,0.056,0.01,0.002,1,0,0],["wristL",13,0.091,0.013,0.025,1,0,0],["tipL",14,0.134,0.01,0.012,1,0,0],["fish",3,0,0.03037,0.09716,1,0,0],["flick",16,-0.012,0.03037,0.09716,-1,0,0]],"fold":0.00000468317024671486,"faces":[35672,4520,1144],"solid":[35672,4520,1144],"bytes":843676},{"key":"swallowtail","label":"蓝凤蝶","count":7700,"offset":[-0.06740249693393707,-0.007395538035780191,-0.05514814332127571],"span":[0.13480499386787415,0.013539029285311699,0.09644947946071625],"bones":[["body",-1,0,0,0,0,0,1],["head",0,0,0,0.00741,0,0,1],["tail",0,0,0.00031,-0.00202,0,0,-1],["tongue",1,0,-0.00043,0.0109,0,0,1],["foreR",0,-0.00156,0.00181,0.00421,-1,0,0],["aftR",0,-0.00156,0.00123,-0.00094,-1,0,0],["foreL",0,0.00156,0.00181,0.00421,1,0,0],["aftL",0,0.00156,0.00123,-0.00094,1,0,0]],"fold":0,"faces":[12832,2262,584],"solid":[12832,2262,584],"bytes":232668},{"key":"dragonfly","label":"碧水蜻蜓","count":6947,"offset":[-0.0514378659427166,-0.008271963335573673,-0.06338271498680115],"span":[0.1028757318854332,0.014280740171670914,0.08244961500167847],"bones":[["body",-1,0,0,0,0,0,1],["head",0,0,-0.00041,0.01096,0,0,1],["tail",0,0,0,-0.004,0,0,-1],["tip",2,0,-0.00012,-0.032,0,0,-1],["foreR",0,-0.001953,0.00447,0.00561,-1,0,0],["aftR",0,-0.001953,0.00421,0.000142,-1,0,0],["foreL",0,0.001953,0.00447,0.00561,1,0,0],["aftL",0,0.001953,0.00421,0.000142,1,0,0]],"fold":0,"faces":[10410,1944,350],"solid":[8650,1504,206],"bytes":201270},{"key":"goshawk","label":"苍鹰","count":26257,"offset":[-0.17002315819263458,-0.02722027152776718,-0.14076057076454163],"span":[0.34004631638526917,0.07550152391195297,0.21574696898460388],"bones":[["body",-1,0,0,0,0,0,1],["tail",0,0,0.00232,-0.034,0,0,-1],["neck",0,0,0.024,0.024,0,0,1],["head",2,0,0.034,0.03,0,0,1],["lidR",3,-0.01786,0.0319,0.04501,0.5070824,0,0.8618976],["lidL",3,0.01786,0.0319,0.04501,0.5070824,0,-0.8618976],["jaw",3,0,0.01982,0.053,0,0,1],["claws",0,0,-0.0183,-0.0147,1,0,0],["wingR",0,-0.016,0.01,0.018,-1,0,0],["elbowR",8,-0.056,0.01,0.002,-1,0,0],["wristR",9,-0.091,0.013,0.025,-1,0,0],["tipR",10,-0.134,0.01,0.012,-1,0,0],["wingL",0,0.016,0.01,0.018,1,0,0],["elbowL",12,0.056,0.01,0.002,1,0,0],["wristL",13,0.091,0.013,0.025,1,0,0],["tipL",14,0.134,0.01,0.012,1,0,0]],"fold":0,"faces":[40472,4186,1184],"solid":[40472,4186,1184],"bytes":747678},{"key":"willow","label":"临水枯枝","count":6427,"offset":[-0.6381469964981079,-1.4651319980621338,-0.6877289414405823],"span":[0.9203101396560669,1.4792600870132446,0.852005124092102],"bones":[["body",-1,0,0,0,0,0,1]],"fold":0,"faces":[9904,1188,248],"solid":[9904,1188,248],"bytes":183726}]}
const BUFFER="@asset(flight/01.z)"
const PRINT="@asset(flight/02-print.webp)"
const COAT="@asset(flight/03-coat.webp)"
const {min,max,abs,exp,sin,cos,sqrt,atan2,PI}=Math
const TAU=2*PI
const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x))
const lerp=(a,b,t)=>a+(b-a)*t
function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
function approach(a,b,speed,dt){return a+(b-a)*(1-exp(-speed*dt))}
function angleDelta(a,b){return atan2(sin(b-a),cos(b-a))}
function angleLerp(a,b,t){return a+angleDelta(a,b)*t}
/* Local kinematics. Blender and the Three.js runtime evaluate the same poses.
 * A channel holds Euler ZYX, uniform scale, and an optional local-axis arc. */
function jointDriver(kind){
  const out=Object.create(null)
  function turn(name,x=0,y=0,z=0,k=1,axis=0){
     const v=out[name]||(out[name]=[0,0,0,1,0])
     v[0]=x;v[1]=y;v[2]=z;v[3]=k;v[4]=axis
  }
  const {sin,cos,abs,min,max}=Math
  const hawk=kind==='goshawk',bird=hawk||kind==='kingfisher'
  const insect=kind==='swallowtail'||kind==='dragonfly',odonata=kind==='dragonfly'
  return function(h){
    const {t,phase,beat,rest,look,alert,bank,pitch,fish,bill,shelter}=h
    const flying=1-rest
    turn('body')
    if(bird){
      const wing=beat*flying,beat1=sin(phase),lag=sin(phase-1.02)
      const breathe=sin(t*3.44)+.31*sin(t*6.61)
      const nod=rest*(.057*breathe+.22*alert-.33*bill+.44*shelter)
      turn('tail',.039*breathe+(hawk?.018:.145)*wing*lag+.05*rest,-.31*bank,.082*look)
      turn('neck',nod+.057*wing*lag,-.263*look,.061*look-.06*bank)
      turn('head',.53*nod-.161*pitch-.028*beat1*wing+sin(t*2.03)*.039,.901*look,.244*bank-.116*look)
      const at=(t*.849)%5.73
      const blink=max(0,1-abs((at-1.28)/.074),1-abs((at-4.56)/.081),1-abs((at-4.86)/.077))
      const close=min(1,max(blink,rest*shelter*(.74+.26*sin(t*1.93))))
      turn('lidL',0,0,0,1,2.36*close)
      turn('lidR',0,0,0,1,2.36*close)
      turn('jaw',bill*(hawk?.096:.172)+.017*fish)
      for(const s of [-1,1]){
         const n=s>0?'L':'R'
         const open=(hawk?.124:.093)*flying
         turn('wing'+n,.073*wing*cos(phase)+.02*rest*breathe,s*(.054*wing*cos(phase-.17)+.041*flying),
             s*(open+(hawk?.48:.895)*wing*beat1)+.178*bank*flying)
         turn('elbow'+n,.119*wing*lag,s*(.132*wing*sin(phase-.37)+.041*flying),
             s*flying*(.028+.204*beat*sin(phase-.71)))
         turn('wrist'+n,.183*wing*cos(phase-.72),s*wing*(.147-.144*beat1),
             s*flying*(-.103+.31*beat*lag))
         turn('tip'+n,.151*wing*sin(phase-.95),s*wing*.115*lag,
             s*flying*(-.073+.207*beat*sin(phase-1.54)))
      }
      if(hawk){
         turn('claws',.069*wing*lag-.023,.039*look,.035*bank)
      }else{
         turn('claws',-1.24*(Number.isFinite(h.stand)?h.stand:rest))
         const swallow=h.gulp||0
         turn('fish',.13*sin(31*t)+.26*bill,.22*sin(5.92*t)-1.35*bill,.26*sin(17.43*t),max(.0001,fish))
         // Slide the catch lengthwise through the opened mandibles. Length
         // is hidden progressively only after the gill plate reaches the jaw.
         out.fish[5]=-.0482*swallow
         turn('flick',.0,.21*sin(31*t),.76*sin(30*t+.45))
      }
    }else if(insect){
      const step=sin(phase),nodding=sin(t*3.91)
      turn('head',rest*.154+.044*nodding,.637*look,-.151*bank)
      turn('tail',.031+.126*flying+.057*nodding,.124*sin(4.48*t)-.17*bank)
      if(odonata)turn('tip',.116*nodding+.127*alert,.127*cos(t*3.61))
      else turn('tongue',-.13+1.64*flying-.036*nodding)
      for(const s of [-1,1]){
         const n=s>0?'L':'R'
         if(odonata){
           const tremor=rest*.017*sin(t*11.8)
           turn('fore'+n,.122*beat*cos(phase),s*(.041+.11*flying*step),
                s*(.031+.687*beat*step+tremor))
           turn('aft'+n,.159*beat*cos(phase-1.61),s*(.06+.079*flying*step),
                s*(-.052+.511*beat*sin(phase-1.61)-tremor))
         }else{
           const tent=rest*(.78+.398*sin(2.72*t)+.116*sin(5.17*t))*(1-.71*shelter)+1.085*rest*shelter
           const sweep=flying*.237+tent
           turn('fore'+n,.144*beat*cos(phase),s*(.108*rest+.184*beat*cos(phase-.17)),
                 s*(sweep+.992*beat*step)+.136*bank)
           turn('aft'+n,.141*beat*cos(phase-.424),s*(-.041*rest+.082*beat*cos(phase-.483)),
                 s*(sweep*.955+.837*beat*sin(phase-.382))+.11*bank)
         }
      }
    }
    return out
  }
}
async function decode(T){
   const bytes=atob(BUFFER),blob=new Uint8Array(bytes.length)
   for(let i=0;i<blob.length;i++)blob[i]=bytes.charCodeAt(i)
   const stream=new Blob([blob]).stream().pipeThrough(new DecompressionStream('deflate'))
   const buf=await new Response(stream).arrayBuffer()
   const source=new DataView(buf)
   let pos=0
   function plain(count){
      const v=new Uint8Array(buf,pos,count)
      pos+=count
      return v
   }
   function differential(n,dim,width,signed=false){
      const values=new Float32Array(n*dim),mask=width===1?255:65535,limit=(mask+1)/2
      for(let k=0;k<dim;k++){
         let value=0
         for(let i=k;i<values.length;i+=dim){
             value=(value+(width===1?source.getUint8(pos):source.getUint16(pos,true)))&mask
             pos+=width
             values[i]=signed&&value>=limit?value-mask-1:value
         }
      }
      return values
   }
   function getNormals(n){
      const v=differential(n,2,1,true),out=new Float32Array(3*n)
      for(let i=0;i<n;i++){
         let x=v[i*2]/127,y=v[i*2+1]/127,z=1-abs(x)-abs(y)
         if(z<0){
            const a=x;x=(1-abs(y))*(x<0?-1:1);y=(1-abs(a))*(y<0?-1:1)
         }
         const inv=1/sqrt(x*x+y*y+z*z)
         out[i*3]=x*inv;out[i*3+1]=y*inv;out[i*3+2]=z*inv
      }
      return out
   }
   const geometries={}
   for(const item of DATA.models){
      const n=item.count,geometry=new T.BufferGeometry(),start=pos
      geometry.name=item.label+' · 解剖与羽色'
      const attr=(name,v,dim,normalized=false)=>geometry.setAttribute(name,new T.BufferAttribute(v,dim,normalized))
      const p=differential(n,3,2)
      for(let i=0;i<p.length;i++){
         const j=i%3;p[i]=p[i]*item.span[j]/65535+item.offset[j]
      }
      attr('position',p,3)
      const normal=getNormals(n);attr('normal',normal,3)
      const rgb=differential(n,3,1)
      for(let i=0;i<rgb.length;i+=3){
         const r=rgb[i],g=(rgb[i+1]+r)&255,b=(rgb[i+2]+r)&255
         rgb[i]=r*r/46656;rgb[i+1]=g*g/46656;rgb[i+2]=b*b/46656
      }
      attr('color',rgb,3)
      const uv=differential(n,2,2)
      for(let i=0;i<uv.length;i++)uv[i]/=65535
      attr('uv',uv,2)
      const raw=plain(n*3)
      if(item.bones.length>1){
         const indices=new Uint8Array(n*4),weights=new Uint8Array(n*4)
         for(let i=0;i<n;i++){
            indices[i*4]=raw[i];indices[i*4+1]=raw[i+n]
            weights[i*4]=raw[i+n*2];weights[i*4+1]=255-raw[i+n*2]
         }
         attr('skinIndex',indices,4);attr('skinWeight',weights,4,true)
      }
      if(item.fold){
         const v=differential(n,3,2,true)
         for(let i=0;i<v.length;i++)v[i]*=item.fold
         const target=getNormals(n)
         for(let i=0;i<v.length;i++)target[i]-=normal[i]
         geometry.morphTargetsRelative=true
         geometry.morphAttributes.position=[new T.BufferAttribute(v,3)]
         geometry.morphAttributes.position[0].name='fold'
         geometry.morphAttributes.normal=[new T.BufferAttribute(target,3)]
      }
      const face=new Uint16Array(3*(item.faces[0]+item.faces[1]+item.faces[2]))
      let at=0
      const tiers=[]
      for(let k=0;k<3;k++){
         const count=item.faces[k]
         tiers.push({start:at,count:count*3,opaque:item.solid[k]*3})
         let a=0
         for(let i=0;i<count;i++){
           a+=source.getInt16(pos+2*i,true)
           face[at++]=a;face[at++]=a+source.getInt16(pos+2*(i+count),true)
           face[at++]=a+source.getInt16(pos+2*(i+count*2),true)
         }
         pos+=count*6
      }
      if(pos-start!==item.bytes)throw Error('飞羽模型数据长度损坏')
      geometry.setIndex(new T.BufferAttribute(face,1))
      geometry.computeBoundingSphere()
      geometry.boundingSphere.radius*=item.key==='willow'?1:1.49
      geometries[item.key]={geometry,tiers,item,used:0}
   }
   if(pos!==buf.byteLength)throw Error('飞羽末端数据校验失败')
   return geometries
}
function actor(T,root,model,solid,membrane,label,scale){
    const {item,tiers}=model,animated=item.bones.length>1
    // A second butterfly and each twig have independent draw ranges.
    const g=model.used++?model.geometry.clone():model.geometry
    const film=item.key==='dragonfly'
    const material=film?[solid,membrane]:solid
    const mesh=animated?new T.SkinnedMesh(g,material):new T.Mesh(g,material)
    mesh.name=label;mesh.visible=false;mesh.receiveShadow=true
    mesh.userData.species=item.key
    const joints=[]
    if(animated){
       mesh.boundingSphere=g.boundingSphere.clone()
       for(const [name,parent,x,y,z,i,j,k] of item.bones){
           const bone=new T.Bone(),up=item.bones[parent]
           bone.name=name
           bone.rotation.order='ZYX'
           bone.position.set(x-(up?.[2]||0),y-(up?.[3]||0),z-(up?.[4]||0))
           if(up)joints[parent].bone.add(bone);else mesh.add(bone)
           joints.push({bone,name,bindZ:bone.position.z,axis:new T.Vector3(i,j,k).normalize()})
       }
       mesh.updateMatrixWorld(true)
       mesh.bind(new T.Skeleton(joints.map(b=>b.bone)))
    }
    mesh.scale.setScalar(scale);root.add(mesh)
    const step=jointDriver(item.key)
    const action={t:0,phase:0,beat:0,rest:0,look:0,alert:0,bank:0,pitch:0,fish:0,bill:0,shelter:0}
    if(film){g.addGroup(0,0,0);g.addGroup(0,0,1)}
    let tier=-1
    function show(x,y,z,yaw,pitch,bank,lod){
       if(lod!==tier){
          const level=tiers[lod]
          g.setDrawRange(level.start,level.count)
          if(film){
             const a=g.groups[0],b=g.groups[1]
             a.start=level.start;a.count=level.opaque
             b.start=level.start+level.opaque;b.count=level.count-level.opaque
          }
          tier=lod
       }
       mesh.visible=true
       mesh.position.set(x,y,z)
       mesh.rotation.set(pitch,yaw,bank,'YXZ')
       if(!animated)return
       if(item.fold)mesh.morphTargetInfluences[0]=action.rest
       const channels=step(action)
       for(let i=0;i<joints.length;i++){
           const j=joints[i],ch=channels[j.name],b=j.bone
           if(ch[4])b.quaternion.setFromAxisAngle(j.axis,ch[4])
           else b.rotation.set(ch[0],ch[1],ch[2],'ZYX')
           if(ch[3]!==b.scale.x)b.scale.setScalar(ch[3])
           if(ch[5]!==undefined)b.position.z=j.bindZ+ch[5]
       }
    }
    function dispose(){mesh.removeFromParent();mesh.skeleton?.dispose();g.dispose()}
    return {key:item.key,mesh,action,show,dispose,scale,film}
}
// The same bank can hold a leaning pine, a cluster of lilies and just one
// flowering lotus. Keep the flower's *own* vertices as the attachment points.
// This index is built once from the forest's immutable X, Z and stem radius.
function gardenAir(land,trees){
   const cell=8,rows=new Map()
   const key=(x,z)=>x*2048+z
   for(const [x,z,r] of trees){
      const k=key(Math.floor(x/cell),Math.floor(z/cell))
      let row=rows.get(k)
      if(!row){row=[];rows.set(k,row)}
      row.push({x,z,low:max(.991,.361+1.781*r),high:max(1.244,.581+2.08*r)})
   }
   function plot(x,z,lotus,scale){
      const walls=[],bx=Math.floor(x/cell),bz=Math.floor(z/cell)
      let margin=9
      for(let i=bx-1;i<=bx+1;i++)for(let j=bz-1;j<=bz+1;j++){
         const row=rows.get(key(i,j))
         if(!row)continue
         for(const tree of row){
            const a=x-tree.x,b=z-tree.z,d2=a*a+b*b
            // Includes a 4.53 m transition from the previous flower.
            if(d2>7.98**2)continue
            const radius=lotus?tree.low:tree.high,slack=sqrt(d2)-radius
            // The swaying lily has two heads on opposite sides. Leave room
            // for the lower shelter point and the push of a passing foot.
            if(slack<(lotus?-.073:.358*scale+.042))return null
            margin=min(margin,slack)
            walls.push({x:tree.x,z:tree.z,radius})
         }
      }
      let nx=0,nz=0,shore=0
      if(lotus){
         const h=land.height,w=land.water||0
         const left=h(x-.83,z),right=h(x+.83,z),near=h(x,z-.83),far=h(x,z+.83)
         const gx=left-right,gz=near-far,gradient=sqrt(gx*gx+gz*gz)
         shore=smooth(-.19,.14,max(left,right,near,far)-w)*smooth(.011,.23,gradient)
         if(gradient>.001){nx=gx/gradient;nz=gz/gradient}
         // Follow the open side of a cove. Bias the offshore gradient
         // toward the direction away from a root on the bank.
         let bend=0
         for(const tree of walls){
            const dx=x-tree.x,dz=z-tree.z,slack=sqrt(dx*dx+dz*dz)-tree.radius
            const along=nx*dx+nz*dz
            if(slack>.91||along<=0)continue
            bend+=atan2(nx*dz-nz*dx,along)*1.394*(1.-smooth(.01,.91,slack))
         }
         bend=clamp(bend,-.513,.513)
         const u=nx,v=nz
         nx=u*cos(bend)-v*sin(bend);nz=u*sin(bend)+v*cos(bend)
      }
      return {walls,nx,nz,shore,margin}
   }
   return {plot}
}

// Bend the flight loop into open water before it reaches the bank. Preserve
// the dart, crosswind and alarm impulses. At rest all changes vanish.
function bankTurn(flower,p,flight){
   if(flight<=0)return
   const {walls,nx,nz,shore}=flower.air
   if(shore>0){
      const dx=p.x-flower.x,dz=p.z-flower.z,radial=dx*nx+dz*nz
      const push=(.757*flight-.577*radial)*shore
      p.x+=nx*push;p.z+=nz*push
   }
   for(const w of walls){
      let x=flower.x-w.x,z=flower.z-w.z
      const d2=x*x+z*z
      if(d2>(w.radius+1.98)**2)continue
      const d=sqrt(d2),margin=d-w.radius
      x/=d;z/=d
      const radial=(p.x-flower.x)*x+(p.z-flower.z)*z
      const lateral=(shore>0?.49:.784)*flight-.408*radial
      if(lateral>0){
         // Shift the centre of the loop away from the bark. Compress the
         // inward reach further using a C1 continuation of the tangent plane.
         const shift=lateral*(1.-smooth(.09,1.8,margin))
         const edge=min(.292,max(.009,margin-.026))
         const gap=margin+radial+shift
         const push=gap<edge?shift+edge*exp((gap-edge)/edge)-gap:shift
         p.x+=x*push;p.z+=z*push
      }
   }
}

// A transfer may start on the far side of the trunk. Choose its side once,
// using a perpendicular to the chord, so heading stays stable in the wind.
function detour(flower,x,z,arc){
   arc.x=arc.z=0
   const dx=flower.x-x,dz=flower.z-z,d2=dx*dx+dz*dz
   if(d2<.01)return
   const len=sqrt(d2),ux=-dz/len,uz=dx/len
   let bow=0
   for(const w of flower.air.walls){
      const vx=w.x-x,vz=w.z-z,q=(vx*dx+vz*dz)/d2
      if(q<=.016||q>=.984)continue
      const offset=ux*vx+uz*vz
      const need=w.radius+.342-abs(offset)
      if(need<=0)continue
      const amount=min(2.18,need/max(.48,sin(PI*q)))
      if(amount>abs(bow))bow=offset<0?amount:-amount
   }
   arc.x=ux*bow;arc.z=uz*bow
}

// Final curved approach and rare multi-stem transfers. Operate on the centre
// plus the full wing allowance, independently of frustum culling and LOD.
function clearWing(flower,p){
   const walls=flower.air.walls
   for(let pass=0;pass<3;pass++){
      let contact=false
      for(const w of walls){
         let dx=p.x-w.x,dz=p.z-w.z
         const d2=dx*dx+dz*dz
         if(d2>=w.radius*w.radius)continue
         if(d2<1e-8){dx=flower.x-w.x;dz=flower.z-w.z}
         const scale=(w.radius+.0001)/sqrt(dx*dx+dz*dz)
         p.x=w.x+dx*scale;p.z=w.z+dz*scale;contact=true
      }
      if(!contact)return
   }
}
/* Aerodynamics and behaviour over the original FordLand grid.
 * The only environmental write is the supplied water-step callback. */
function branchSites(land,trees){
    const sites=[]
    for(const [x,z,heading,y] of [[5.33,66.12,2.93,.914],[12.7,62.2,3.16,.71]]){
       const rootX=x-.367*cos(heading)-.622*sin(heading)
       const rootZ=z+.367*sin(heading)-.622*cos(heading)
       const low=land.height(rootX,rootZ)
       if(!Number.isFinite(low)||land.height(x,z)>-.12)continue
       if(land.obstruct?.(x,z,.4)||land.obstruct?.(rootX,rootZ,.27))continue
       if(trees.some(([tx,tz,r])=>(tx-x)**2+(tz-z)**2<(r+.59)**2))continue
       if(low<-.882)continue
       const height=min(y,low+1.314)
       sites.push({x,z,y:height+.0532,heading,base:height,rootX,rootZ})
    }
    return sites
}
function fisherman(land,perches,ripple,counters){
    let site=0,arrival=0,rebound=false,track=null,age=0,elapsed=0,meal=0
    let timer=3.91,spooked=false,alarm=0,cool=1.36
    let submerged=false,emerged=false
    const origin=perches[0]
    const p={x:origin.x,y:origin.y,z:origin.z,yaw:origin.heading,pitch:0,bank:0,state:'waiting'}
    const path={x:0,y:0,z:0},before={x:0,y:0,z:0},after={x:0,y:0,z:0},future={x:0,y:0,z:0}
    const knot=(t,x,y,z)=>[t,x,y,z]
    // Non-uniform Catmull-Rom segments preserve velocity through the dive.
    function position(t,out){
       let j=1
       const end=track.length-1
       while(j<end&&t>track[j][0])j++
       const a=track[max(0,j-2)],b=track[j-1],c=track[j],d=track[min(end,j+1)]
       const delta=c[0]-b[0],r=clamp((t-b[0])/delta),u=r*r
       const k=1-u*(3-2*r),m=delta*r*(1-r)*(1-r)/(c[0]-a[0]),n=delta*u*(r-1)/(d[0]-b[0])
       out.x=k*b[1]+(1-k)*c[1]+m*(c[1]-a[1])+n*(d[1]-b[1])
       out.y=k*b[2]+(1-k)*c[2]+m*(c[2]-a[2])+n*(d[2]-b[2])
       out.z=k*b[3]+(1-k)*c[3]+m*(c[3]-a[3])+n*(d[3]-b[3])
    }
    function cast(){
       const {x,y,z}=perches[site]
       const s=site?-1:1
       arrival=site;age=0;spooked=false
       submerged=emerged=false
       track=[
          knot(0,x,y,z),knot(.212,x+.05*s,y+.177,z-.322),
          knot(.55,x+.19*s,y+.322,z-1.458),knot(.841,x+.27*s,.761,z-2.966),
          knot(1.045,x+.341*s,.031,z-3.458),knot(1.112,x+.374*s,-.084,z-3.57),
          knot(1.233,x+.419*s,.056,z-3.91),knot(1.53,x+.776*s,.396,z-5.12),
          knot(1.964,x+2.164*s,.611,z-5.445),knot(2.407,x+2.945*s,.778,z-3.91),
          knot(2.872,x+2.04*s,y+.16,z-1.611),knot(3.23,x+.39*s,y+.139,z-.186),
          knot(3.48,x,y,z)]
       counters.dives++
    }
    function depart(returning=false){
       const a=perches[site],b=perches[1-site]
       rebound=returning;spooked=true;arrival=1-site;age=0
       track=[knot(0,a.x,a.y,a.z),knot(.24,a.x+.02,a.y+.38,a.z-.81),
              knot(.719,lerp(a.x,b.x,.21),1.72,min(a.z,b.z)-1.67),
              knot(1.395,lerp(a.x,b.x,.68),1.341,min(a.z,b.z)-3.115),
              knot(1.949,lerp(a.x,b.x,.958),1.328,b.z-1.511),
              knot(2.213,b.x-.12,b.y+.21,b.z-.37),knot(2.476,b.x,b.y,b.z)]
       if(returning)counters.transfers++
       else counters.startles++
    }
    function advance(x,z,dt,wet,h){
       const a=perches[site],d2=(x-p.x)**2+(z-p.z)**2
       elapsed+=dt
       cool=max(0,cool-dt)
       h.t=elapsed;h.bank=0;h.pitch=0;h.bill=0;h.fish=0;h.gulp=0
       h.shelter=wet;h.look=.293*sin(elapsed*1.387)+.13*sin(elapsed*3.24)
       if(!track){
          const near=d2<5.72&&perches.length>1&&cool<=0
          const watching=1-smooth(6.64,25.,d2)
          const look=atan2(x-p.x,z-p.z)
          const angle=atan2(sin(look-a.heading),cos(look-a.heading))
          h.look=lerp(h.look,clamp(angle,-.88,.88),.42*watching)
          h.look*=1.-.77*wet
          alarm=approach(alarm,near?1:0,near?13.:4.67,dt)
          h.alert=alarm*.38+.24*watching+.121*sin(elapsed*4.44)
          p.state=wet>.71?'sheltered':near?'alert':'waiting'
          h.rest=1;h.stand=1;h.beat=0
          p.pitch=0;p.bank=0;p.yaw=a.heading
          if(meal>0){
             meal=max(0,meal-dt)
             h.fish=smooth(.066,.233,meal)
             h.gulp=smooth(.337,.069,meal)
             h.bill=smooth(.408,.328,meal)*smooth(.0,.168,meal)
             h.look*=.42;p.state='swallow'
          }else{
             if(near&&alarm>.819){depart()}
             else if(site!==0&&perches.length===2&&cool<=0&&d2>66&&(x-perches[0].x)**2+(z-perches[0].z)**2>8.5&&wet<.5){
                // A startled fisher returns once the quieter shelf is clear.
                depart(true)
             }else if(wet<.34){
                timer-=dt*(1-wet)
                if(timer<=0&&d2>4.26)cast()
             }
          }
       }
       if(track){
          age+=dt
          const end=track[track.length-1][0],to=perches[arrival]
          position(age,path);position(age-.027,before);position(age+.027,after);position(age+.124,future)
          p.x=path.x;p.y=path.y;p.z=path.z
          const vx=after.x-before.x,vy=after.y-before.y,vz=after.z-before.z
          const v=sqrt(vx*vx+vz*vz)
          let aim=atan2(vx,vz)
          const rise=atan2(-vy,max(.00001,v))
          const newAim=atan2(future.x-path.x,future.z-path.z)
          const start=smooth(0,.238,age),land=smooth(end-.388,end,age)
          const work=start*(1-land)
          const dive=spooked?0:smooth(.73,.963,age)*smooth(1.416,1.214,age)
          const glide=spooked?.18:.51*smooth(1.635,1.923,age)*smooth(2.603,2.232,age)
          const resting=max(1-start,land)
          h.rest=max(resting,dive);h.stand=resting
          h.beat=(1-h.rest)*(1-glide)
          h.look*=.116;h.alert=.0;h.shelter=0
          p.yaw=angleLerp(angleLerp(a.heading,aim,start),to.heading,land)
          p.pitch=clamp(rise,-.78,1.137)*work-.204*land*(1-land)
          p.bank=clamp(-sin(newAim-aim)*2.41,-.721,.721)*work
          h.pitch=p.pitch;h.bank=p.bank
          p.state=spooked?(rebound?'relocate':'escape'):age<1.112?'dive':'return'
          if(!spooked){
             if(!submerged&&age>=1.043){
                submerged=true;counters.rings++;ripple(p.x,p.z,.24)
             }
             if(!emerged&&age>=1.22){
                emerged=true;counters.rings++;counters.catches++;ripple(p.x,p.z,.159)
             }
             h.fish=smooth(1.071,1.138,age)
             h.bill=smooth(.983,1.044,age)*smooth(1.224,1.126,age)
          }
          if(age>=end){
             p.x=to.x;p.y=to.y;p.z=to.z;p.yaw=to.heading;p.pitch=p.bank=0
             if(!spooked)meal=1.286
             site=arrival;track=null;age=0;alarm=0;cool=spooked?6.21:1.33
             timer=6.67+1.74*sin(elapsed*1.46);p.state='waiting'
          }
       }
       h.phase=(h.phase+dt*TAU*(10.67+1.71*sin(elapsed*7.13)))%TAU
       return p
    }
    return {advance,p,get active(){return !!track}}
}
function flowerBed(scene,lotus,air){
    // Use a live, visible instance rather than a second, pre-placed flower.
    // Perch offsets come directly from the authored stamen and petal vertices.
    let batch=null,rest=null,second=null,lower=null,shade=null,anchorX=Infinity,anchorZ=Infinity,target=null
    let next=0,lastX=1e5,lastZ=1e5
    const nominal=lotus?'lotus':'Fieldwork • lily'
    const data={x:0,z:0,y:0,valid:false,kind:nominal,hx:0,hz:0},alternate={x:0,y:0,z:0,valid:false}
    function node(model,ref){
       const g=model.geometry.attributes
       const a=g.position
       let best=Infinity,id=0
       for(let i=0;i<a.count;i++){
          if(!lotus&&ref[1]>.5&&g.tissue&&g.tissue.getX(i)<1.5)continue
          const dx=a.getX(i)-ref[0],dy=a.getY(i)-ref[1],dz=a.getZ(i)-ref[2]
          const d=dx*dx+1.69*dy*dy+dz*dz
          if(d<best){best=d;id=i}
       }
       return [a.getX(id),a.getY(id),a.getZ(id),g.flex?.getX(id)||0]
    }
    function choose(x,z){
       if(!batch){
          batch=scene.getObjectByName(nominal)
          if(!batch?.instanceMatrix){batch=null;return}
          rest=node(batch,lotus?[-.0613,.4663,-.1133]:[.13,.609,.092])
          lower=node(batch,lotus?[-.256,.136,-.024]:[.036,.334,.06])
          if(!lotus){second=node(batch,[-.069,.482,-.126]);shade=node(batch,[-.15,.301,-.106])}
       }
       const g=batch.geometry.attributes
       let id=-1,priority=Infinity,plot=null
       const a=batch.instanceMatrix.array
       const limit=lotus?15.62:11.75
       for(let i=0;i<batch.count;i++){
           const k=i*16,fx=a[k+12],fz=a[k+14]
           const d2=(x-fx)**2+(z-fz)**2
           if(d2>limit*limit)continue
           if(lotus&&(g.grow?.getX(i)??1)<.95)continue
           if(!lotus&&(a[k+5]<.663||(g.habitat?.getX(i)??20)<sqrt(d2)+.78))continue
           const keep=(fx===anchorX&&fz===anchorZ)
           const score=d2*(keep?.463:1.)-3.7*a[k+5]-(keep?23.:0)
           if(score>=priority)continue
           const node=keep&&target?data.air:air.plot(fx,fz,lotus,a[k+5])
           if(!node)continue
           priority=score;id=i;plot=node
       }
       if(id<0){target=null;data.valid=false;return}
       const k=id*16
       data.air=alternate.air=plot
       const oldX=anchorX,oldZ=anchorZ
       anchorX=a[k+12];anchorZ=a[k+14]
       if(oldX!==anchorX||oldZ!==anchorZ){
          data.changed=true
          data.hx=anchorX;data.hz=anchorZ
       }
       target={x:a[k+12],y:a[k+13],z:a[k+14],c:a[k],s:a[k+8],sy:a[k+5],dx:a[k+1],dz:a[k+9],
          scale:sqrt(a[k]*a[k]+a[k+8]*a[k+8]),seed:g.habitat?.getZ(id)||0}
    }
    function perch(a,rest,lower,t,q,x,z,out){
       const rx=lerp(rest[0],lower[0],q),ry=lerp(rest[1],lower[1],q),rz=lerp(rest[2],lower[2],q)
       const px=rx*a.c+rz*a.s,pz=rz*a.c-rx*a.s
       const baseX=a.x+px,baseZ=a.z+pz
       const r=lerp(rest[3],lower[3],q)*a.scale
       let gx,gz,pressure=0
       if(lotus){
          const gust=sin(baseX*.29+baseZ*.194+t*1.54)
          const wave=sin(px*1.11+pz*.55+ry*.74+t*2.13+a.z+a.x)
          gx=.72*gust+.31*wave;gz=.31*wave-.33*gust
       }else{
          const sweep=sin(baseX*.62+baseZ*.39+t*1.58)
          const shiver=.22*sin(px*.43+pz*1.56+a.seed+t*3.017)
          const dx=a.x-x,dz=a.z-z,d=sqrt(dx*dx+dz*dz)
          pressure=.82*(1.-smooth(.18,.93,d))
          gx=.48*sweep+shiver+2.7*pressure*dx/max(.11,d)
          gz=.25*sweep-.53*shiver+2.7*pressure*dz/max(.11,d)
       }
       out.x=baseX+r*gx;out.z=baseZ+r*gz
       out.y=a.y+ry*a.sy+rx*a.dx+rz*a.dz-r*pressure*.76
       out.valid=true
    }
    function sample(x,z,t,wet,force,fixed){
       data.changed=false
       if((!fixed||!target)&&(force||t>=next||t<next-.4||(x-lastX)**2+(z-lastZ)**2>1.89)){
          choose(x,z);lastX=x;lastZ=z;next=t+.224
       }
       if(!target)return data
       // Each visitor settles on a distinct, authored leaf during rain.
       const q=smooth(.11,.81,wet)
       perch(target,rest,lower,t,q,x,z,data)
       if(!lotus){
          perch(target,second,shade,t,q,x,z,alternate)
          alternate.changed=data.changed
       }
       return data
    }
    return {data,sample,alternate}
}
function visitor(land,dragon,which,counters){
    let time=0,flight=0,alarm=0,escape=0,ux=0,uz=1,anchor=null
    let startX=0,startY=0,startZ=0,travel=1,span=1
    let prevYaw=0
    const arc={x:0,z:0}
    const p={x:0,y:0,z:0,yaw:0,bank:0,pitch:0,state:'roost'}
    const seed=which?2.09:dragon?1.18:.214
    function advance(x,z,dt,wet,flower,h){
       time+=dt
       if(!flower.valid){anchor=null;return null}
       // Exposure passes can solve the same instant several times.
       if(dt===0&&anchor&&!flower.changed&&wet===h.shelter)return p
       const beforeX=p.x,beforeY=p.y,beforeZ=p.z,continuing=!!anchor&&!flower.changed
       const d2=(flower.x-x)**2+(flower.z-z)**2
       const range=dragon?1.81:1.42
       const dry=1-smooth(.07,.623,wet)
       if(!anchor||flower.changed){
          const dx=p.x-flower.x,dz=p.z-flower.z
          const distance=sqrt(dx*dx+dz*dz)
          if(anchor&&distance<4.53&&dry>.09){
             startX=p.x;startY=p.y;startZ=p.z
             detour(flower,startX,startZ,arc)
             travel=0;span=clamp(distance/(dragon?2.74:1.73),.38,2.46)
          }else{
             travel=1;prevYaw=seed
          }
          anchor=flower;escape=0;alarm=0
       }
       if(d2<range*range&&escape<=0&&dry>.35){
          const a=atan2(flower.x-x,flower.z-z)+(which?-.52:.21)
          ux=sin(a);uz=cos(a)
          escape=dragon?2.04:2.93
          counters.flushes++
       }
       if(escape>0&&d2>range*range)escape=max(0,escape-dt)
       alarm=approach(alarm,escape>0?1.:0.,escape>0?(dragon?8.57:5.21):2.18,dt)
       const t=time+seed
       const cycle=dragon?7.11:8.84
       const u=(t+(which?1.36:.16))%cycle
       const f=smooth(1.4,2.71,u)*smooth(cycle-.47,cycle-2.26,u)
       travel=min(1,travel+dt/span)
       const transit=sin(PI*travel)
       const lift=max(f,alarm,transit)
       flight=lift*dry
       const loop=dragon?t*2.17:t*1.489+seed
       const radius=dragon?.972:which?.844:.668
       let offX=radius*(cos(loop)+.22*sin(2.204*loop))
       let offZ=radius*(.71*sin(loop)-.26*cos(loop*2.01))
       let height
       if(dragon){
          // Sharp dashes separated by brief stationary hovers.
          const dart=sin(4.302*t)
          offX+=.29*dart**3;offZ+=.187*cos(4.081*t)**3
          height=.134+.191*cos(loop*1.371)+.216*sin(loop*.58)
       }else{
          offX+=.193*sin(2.713*t+seed)
          height=.491+.173*cos(t*4.136)+.112*sin(t*2.41)+.074*cos(t*6.72)+.134*which
       }
       const heading=atan2(offX,offZ)+PI
       const perchYaw=dragon?1.81:which?4.42:1.471
       const up=dragon?.0082:.0063
       const dx=offX*(1.-alarm*.513)+ux*alarm*1.18
       const dz=offZ*(1.-alarm*.513)+uz*alarm*1.18
       const probe=dragon?.002:.0113
       p.x=flower.x+dx*flight-sin(perchYaw)*probe*(1.-flight)
       p.z=flower.z+dz*flight-cos(perchYaw)*probe*(1.-flight)
       p.y=flower.y+up+flight*(height+.37*alarm)
       bankTurn(flower,p,flight)
       if(travel<1){
          const f=smooth(.0,1.,travel),bow=sin(PI*f)
          p.x=lerp(startX,p.x,f)+bow*arc.x;p.z=lerp(startZ,p.z,f)+bow*arc.z
          p.y=lerp(startY,p.y,f)+.273*transit
       }
       // On a sudden footfall the stem can bow before the animal launches.
       // Limit the first stroke across that change, without damping a perched
       // insect's wind response or a close transfer at constant speed.
       if(continuing&&dt>0&&flight>.012){
          const x=p.x-beforeX,y=p.y-beforeY,z=p.z-beforeZ,d2=x*x+y*y+z*z
          const reach=dt*(dragon?6.94:3.73)
          if(d2>reach*reach){
             const factor=reach/sqrt(d2)
             p.x=beforeX+x*factor;p.y=beforeY+y*factor;p.z=beforeZ+z*factor
          }
       }
       if(flower.air.walls.length)clearWing(flower,p)
       // The tiny high-frequency bob stays under two centimetres at speed.
       if(flight>.02){
          const bottom=max(land.height(p.x,p.z),land.water||0)
          p.y=max(p.y,bottom+.135*flight)
       }
       const newYaw=angleLerp(perchYaw,heading+PI*.49,min(1,flight*1.36))
       const yaw=alarm>.061?angleLerp(newYaw,atan2(ux,uz),alarm):newYaw
       const turn=angleDelta(prevYaw,yaw)
       p.yaw=prevYaw=prevYaw+turn*(1-exp(-(dragon?12.44:7.83)*dt))
       // Bank from the remaining heading error. A paused exposure must
       // leave roll unchanged even if it starts partway through a turn.
       p.bank=flight*clamp(-angleDelta(p.yaw,yaw)*.734,-.57,.57)
       p.pitch=flight*(dragon?-.021+.106*sin(loop):-.19+.15*sin(t*5.12))
       const brush=dragon?.99:.83+.17*sin(loop*1.71)
       const beat=clamp(flight*1.81)*brush
       h.phase=(h.phase+dt*TAU*(dragon?16.71+.41*sin(t):7.26+1.89*sin(3.671*t)))%TAU
       p.y+=sin(h.phase-.711)*flight*(dragon?.0041:.0142)
       h.t=t;h.rest=1.-flight;h.beat=beat;h.look=.244*sin(3.84*t)
       h.alert=alarm;h.pitch=p.pitch;h.bank=p.bank;h.shelter=wet
       p.state=wet>.66?'sheltered':alarm>.35?'flush':flight>.14?'flying':'settled'
       return p
    }
    return {advance,p}
}
function soar(land,trees){
    // Route clearance is measured against actual terrain, buildings and
    // tree positions once. Samples are smoothed into a continuous glide.
    const cx=17,cz=-104,rx=29,rz=21,steps=48
    const height=new Float32Array(steps)
    for(let i=0;i<steps;i++){
       const a=i*TAU/steps,x=cx+rx*cos(a),z=cz+rz*sin(a)
       let y=land.height(x,z)+12
       for(const [tx,tz] of trees){
          if((tx-x)**2+(tz-z)**2<65)y=max(y,land.height(tx,tz)+21)
       }
       for(const o of land.hard||[]){
          if((o.x-x)**2+(o.z-z)**2<(o.w+o.d+9)**2)y=max(y,o.top+7.4)
       }
       height[i]=y
    }
    let floor=41
    for(let i=0;i<steps;i++)floor=max(floor,height[i])
    const p={x:0,y:0,z:0,yaw:0,pitch:0,bank:0,state:'gliding'}
    function advance(t,wet,h){
       const theta=.317*t+.81,wing=t%8.72
       const beat=smooth(.37,.89,wing)*smooth(3.41,2.64,wing)
       const lift=3.72*sin(theta*2.-.67)
       p.x=cx+rx*cos(theta);p.z=cz+rz*sin(theta)
       p.y=floor+4.2+lift+wet*32.
       p.yaw=atan2(-rx*sin(theta),rz*cos(theta))
       p.pitch=-.139*cos(2.*theta-.67)
       p.bank=.259+.063*cos(2.71*theta)
       h.t=t;h.phase=TAU*t*2.31;h.rest=0;h.beat=beat;h.bank=p.bank;h.pitch=p.pitch
       h.look=.474*sin(.94*t);h.alert=0;h.shelter=0
       p.state=wet>.69?'gone':beat>.37?'flapping':'gliding'
       return p
    }
    return {advance,p}
}
host.FordFlight=function FordFlight(T,scene,land,opt={}){
   const root=new T.Group()
   root.name='雾隐山 · 水边图志'
   root.userData.flight=true
   scene.add(root)
   const camera=opt.camera,trees=opt.trees||[],weather=opt.weather||{x:0,y:0}
   const ripple=typeof opt.ripple==='function'?opt.ripple:()=>{}
   const stats={triangles:0,batches:0,visible:0,perches:0,dives:0,catches:0,startles:0,transfers:0,flushes:0,rings:0,
      kingfisher:'away',dragonfly:'away',swallowtails:0,goshawk:'away',shelter:0}
   const map=new T.Texture()
   map.name='水畔 · 羽翎与翅膜'
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=3
   const coat=new T.Texture()
   coat.name='水畔 · 角质光泽与羽枝'
   coat.colorSpace=T.NoColorSpace
   coat.anisotropy=2
   const solid=new T.MeshStandardMaterial({map,vertexColors:true,roughness:1.,roughnessMap:coat,
       metalness:.29,metalnessMap:coat,bumpMap:coat,bumpScale:.000072,side:T.DoubleSide})
   solid.name='水畔 · 飞羽与鳞粉'
   const film=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.32,metalness:.101,side:T.DoubleSide,
           transparent:true,opacity:.89,depthWrite:false})
   film.name='水畔 · 翅膜';film.forceSinglePass=true
   let actors=[],models,dead=false,loaded=false,last=null,previous=null
   const eye=new T.Vector3(),view=new T.Vector3()
   const perches=branchSites(land,trees)
   const willow=[],pair=[],points=[]
   let king,angler,fly,skater,eagle,raptor
   const air=gardenAir(land,trees)
   const lily=flowerBed(scene,false,air),lotus=flowerBed(scene,true,air)
   const gather=(kind,name,scale=1)=>{
       const a=actor(T,root,models[kind],solid,film,name,scale)
       if(kind!=='willow'){
          const radius=kind==='kingfisher'?.192:kind==='dragonfly'?.073:kind==='swallowtail'?.089*scale:1.081
          const point={id:points.length,key:kind,name,mesh:a.mesh,position:new T.Vector3(),active:false,state:'away',radius}
          points.push(point);a.point=point
       }
       actors.push(a)
       return a
   }
   let q=1,dt=0,cone=-1,observe=null
   function draw(who,p,near,mid,limit,size,factor=1){
       const fixed=observe===who.mesh||(who.key==='willow'&&king&&observe===king.mesh&&
            (angler.p.x-p.x)**2+(angler.p.z-p.z)**2<.25)
       const dx=p.x-eye.x,dy=p.y-eye.y,dz=p.z-eye.z
       const dist=sqrt(dx*dx+dy*dy+dz*dz)
       const range=limit*(q===0?.801:q===1?1.:1.19)
       const far=mid*(q===0?.817:q===1?1.:1.22)
       let amount=fixed?1:factor*smooth(range,range*.76,dist)
       if(who.point){
          const point=who.point
          point.position.set(p.x,p.y,p.z)
          point.active=fixed||amount>.031
          point.state=p.state
          who.mesh.position.copy(point.position)
          who.mesh.rotation.set(p.pitch,p.yaw,p.bank,'YXZ')
          who.mesh.userData.behavior=p.state
       }
       if(!fixed&&camera?.isPerspectiveCamera){
          const aim=dx*view.x+dy*view.y+dz*view.z
          if(aim<cone*dist-size)return
          // Keep foreground wings out of the player's eye line, including
          // when a camera swings through a visitor or looks back at the bank.
          const avoid=who.key==='goshawk'?2.7:who.key==='kingfisher'?.47:.29
          amount*=smooth(avoid,avoid*2.09,dist)
          if(who.key!=='willow'&&dist<2.22){
             const lateral=sqrt(max(0,dist*dist-aim*aim))
             amount*=lerp(1.,smooth(size*.29,size*.94+.058,lateral),smooth(2.22,.7,dist))
          }
       }
       if(amount<=.031)return
       if(who.key==='willow'){
          who.mesh.scale.setScalar(who.scale)
       }else who.mesh.scale.setScalar(who.scale*amount)
       const tier=fixed?0:dist<near*(q===2?1.32:q===0?.663:1.)?0:dist<far?1:2
       who.show(p.x,p.y,p.z,p.yaw,p.pitch,p.bank,tier)
       who.mesh.userData.behavior=p.state
       stats.visible++
       stats.triangles+=who.mesh.geometry.drawRange.count/3
       stats.batches+=who.film?2:1
       return true
   }
   function update(x=0,z=78,t=0,quality=1,delta,force=false){
       if(dead)return
       if(!loaded){previous=[x,z,t,quality,delta,force];return}
       dt=clamp(Number.isFinite(delta)?delta:last==null?0:t-last,0,.098)
       q=clamp(quality|0,0,2)
       last=t;observe=camera?.userData?.observe||null
       if(camera?.isPerspectiveCamera){
           eye.copy(camera.position);camera.getWorldDirection(view)
           const opening=Math.atan(Math.tan(camera.fov*PI/360)*sqrt(1+camera.aspect**2))
           cone=cos(min(1.62,opening+.084))
       }else{eye.set(x,land.height(x,z)+1.51,z);view.set(0,0,0);cone=-1}
       const wet=clamp(max(weather.x*.927,weather.y))
       stats.batches=stats.triangles=stats.visible=stats.swallowtails=0
       stats.goshawk=stats.dragonfly=stats.kingfisher='away'
       stats.shelter=wet
       for(let i=0;i<actors.length;i++)actors[i].mesh.visible=false
       for(const p of points){p.active=false;p.state='away'}
       if(angler){
           for(let i=0;i<willow.length;i++){
               const branch=willow[i]
               draw(branch.actor,branch,3.2,14.,36.,1.31)
           }
           if(observe===king.mesh||angler.active||(x-8.91)**2+(z-64.)**2<43*43||force){
              const p=angler.advance(x,z,dt,wet,king.action)
              stats.kingfisher=p.state
              draw(king,p,3.42,13.14,33.,.262)
           }
       }
       const garden=lily.sample(x,z,t,wet,force,observe===pair[0].actor.mesh||observe===pair[1].actor.mesh)
       const pool=lotus.sample(x,z,t,wet,force,observe===fly.mesh)
       for(const b of pair){
          const source=garden.valid&&b===pair[1]?lily.alternate:garden
          const p=b.visit.advance(x,z,dt,wet,source,b.actor.action)
          if(p&&draw(b.actor,p,1.89,6.03,12.36,.093))stats.swallowtails++
       }
       const s=skater.advance(x,z,dt,wet,pool,fly.action)
       if(s){
          stats.dragonfly=s.state
          draw(fly,s,2.08,6.8,13.83,.083)
       }
       if(observe===eagle.mesh||(x-17)**2+(z+104)**2<144*144||force){
          const p=raptor.advance(t,wet,eagle.action)
          if(observe===eagle.mesh&&p.state==='gone')p.state=eagle.action.beat>.37?'flapping':'gliding'
          stats.goshawk=p.state
          draw(eagle,p,9.1,34.8,103.,1.06,smooth(.736,.266,wet))
       }
       // The camera is already steering LOD. Do not let the loading pose
       // advance time or emit additional disturbances on a zero-dt warm-up.
       return stats
   }
   const picture=(target,data)=>new Promise((resolve,reject)=>new T.ImageLoader().load('data:image/webp;base64,'+data,im=>{
       if(!dead){target.image=im;target.needsUpdate=true}
       resolve()
   },undefined,reject))
   const ready=Promise.all([decode(T),picture(map,PRINT),picture(coat,COAT)]).then(([decoded])=>{
       if(dead){Object.values(decoded).forEach(d=>d.geometry.dispose());return}
       models=decoded
       if(perches.length){
          king=gather('kingfisher','溪湾 · 翠鸟',1.12)
          for(let i=0;i<perches.length;i++){
              const p=perches[i]
              willow.push({x:p.x,y:p.base,z:p.z,yaw:p.heading,pitch:0,bank:0,state:'snag',
                       actor:gather('willow','浅滩 · '+(i?'东岸':'桥东')+'枯柳')})
          }
          stats.perches=perches.length
          angler=fisherman(land,perches,ripple,stats)
       }
       for(let i=0;i<2;i++){
          const actor=gather('swallowtail','萱草 · 蓝凤蝶'+(i?'乙':'甲'),i?.859:1.)
          pair.push({actor,visit:visitor(land,false,i,stats)})
       }
       fly=gather('dragonfly','莲池 · 碧水蜻蜓')
       skater=visitor(land,true,0,stats)
       eagle=gather('goshawk','北岫 · 苍鹰',4.68)
       raptor=soar(land,trees)
       loaded=true
       if(previous)update(...previous)
       else update(0,78,0,1,0,true)
       previous=null
   })
   function dispose(){
       if(dead)return
       dead=true;root.removeFromParent()
       actors.forEach(a=>a.dispose());actors.length=0;points.length=0
       if(models)Object.values(models).forEach(d=>{if(!d.used)d.geometry.dispose()})
       solid.dispose();film.dispose();map.dispose();coat.dispose()
   }
   return {ready,update,root,points,stats,dispose}
}
})(typeof window==='undefined'?globalThis:window)
