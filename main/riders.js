'use strict'
// The hands and boot soles use live saddle anchors. No per-frame Euler tables
// are tied to a particular gait, frame rate or fixed orientation.
function FordRiders(T,scene,L,opt){
 const kit=window.FordSteeds(T,opt)
 const mounts=[kit.create(0),kit.create(1)]
 const {sin,cos,min,max,hypot,atan2,abs,exp,PI}=Math
 const sat=x=>max(0,min(x,1)),smooth=x=>{const t=sat(x);return t*t*(3-2*t)}
 const lerp=(x,y,q)=>x+(y-x)*q
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion()
 const point=V(),target=V(),knee=V(),local=V(),forward=V(),heel=V()
 const orient=Q(),footAngles=new T.Euler(),err=V()
 let c,tale,s,control,network,rigs=[]
 const appear={value:0}
 for(const m of mounts){scene.add(m.root);m.root.visible=false;m.setRidden(false,true)}
 const ready=kit.ready.then(()=>{
    const baked=new Set()
    for(const item of mounts){
       item.root.traverse(o=>{
          if(!o.isMesh)return
          o.castShadow=false;o.receiveShadow=true
          o.layers.enable(6)
          for(const m of Array.isArray(o.material)?o.material:[o.material]){
             if(baked.has(m))continue
             baked.add(m)
             const original=m.onBeforeCompile,base=m.customProgramCacheKey()
             m.customProgramCacheKey=()=>base+'_woven_mount'
             m.onBeforeCompile=function(shader,gl){
                original.call(this,shader,gl)
                shader.uniforms.rideLight=appear
                shader.fragmentShader='uniform float rideLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
                    if(rideLight<.999){
                       float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
                       if(grain>rideLight)discard;
                       outgoingLight+=vec3(.42,.644,.9)*pow(1.-rideLight,1.45);
                    }
                    #include <opaque_fragment>
                `)
             }
          }
       })
    }
 })
 function rider(actor,index){
    const m=mounts[index],body=actor.model
    const {chest,base,pelvis,head,arms,legs,root}=body
    const boot=index?.085:.087,sit=index?.088:.094
    const metrics={seat:0,foot:0,hand:0}
    const last=[false,false,false,false]
    const hem=[]
    let beat=-1
    function footfalls(phase,t,speed){
       let count=0,id=0
       for(let i=0;i<4;i++){
          const down=m.legs[i].contact
          if(down&&!last[i]){
             count++;id=i
             if(phase===2&&speed>.64&&c.imprints){
                m.feet[i].getWorldPosition(heel)
                c.imprints.hoof(heel,actor.yaw,speed,i%2)
             }
          }
          last[i]=down
       }
       if(!count||phase!==2||speed<=.64||t-beat<.045)return
       beat=t
       m.feet[id].getWorldPosition(heel)
       c.nature?.hoof?.(heel,speed,index===0,count>1)
    }
    let blend=0,swing=0,run=0,lean=0,time=0
    function prepare(t,dt,phase,weight,travel,speed,turn){
       time=t;blend=weight
       swing=sin(PI*weight)
       run=sat(speed/11.)
       lean=turn
       const direction=actor.yaw,d=sin(direction),e=cos(direction),distance=hypot(c.cam.position.x-actor.x,c.cam.position.z-actor.z)
       const detail=distance<9&&opt.quality>0?2:distance<23?1:0
       m.root.position.set(actor.x,actor.h,actor.z)
       m.root.rotation.y=direction
       m.setRidden?.(phase!==3)
       m.update(t,dt,travel,speed,turn,detail,L.walk)
       m.root.updateMatrixWorld(true)
       footfalls(phase,t,speed)
       m.seat.getWorldPosition(target)
       const rise=(phase===3?.41:.53)*swing
       root.position.x=lerp(actor.x,target.x,blend)+e*.196*swing
       root.position.y=lerp(actor.h,target.y+sit-.96*base.scale.y,blend)+rise
       root.position.z=lerp(actor.z,target.z,blend)-d*.196*swing
       actor.shadow.scale.set(.91+.76*blend,.91+1.55*blend,1)
       actor.shadow.material.opacity=.844-.167*blend
       root.updateWorldMatrix(true,false)
       base.updateWorldMatrix(false,false)
       return api
    }
    function solve(t,lowerBody,reachFor){
       const weight=blend
       pelvis.position.lerp(point.set(0,.96,0),weight)
       pelvis.rotation.set(lerp(pelvis.rotation.x,.028+.065*run,weight),
         lerp(pelvis.rotation.y,.013*sin(t*1.51),weight),
         lerp(pelvis.rotation.z,.11*lean,weight),'YXZ')
       chest.rotation.x=lerp(chest.rotation.x,.043+.242*run+.13*swing+.029*cos(t*3.53),weight)
       chest.rotation.z=lerp(chest.rotation.z,.112*lean+.011*sin(t*2.17),weight)
       chest.rotation.y=lerp(chest.rotation.y,-.122*lean,weight)
       head.rotation.x=lerp(head.rotation.x,-.041-.203*run+.016*sin(t*1.36),weight)
       head.rotation.z=lerp(head.rotation.z,-.091*lean,weight)
       chest.updateWorldMatrix(true,false)
       pelvis.getWorldPosition(point);point.y-=sit
       metrics.seat=point.distanceTo(m.seat.getWorldPosition(target))
       metrics.hand=metrics.foot=0
       for(const leg of legs){
          const side=leg.a
          const contact=side>0?m.heelL:m.heelR
          contact.getWorldPosition(heel)
          point.copy(heel);base.worldToLocal(point)
          const u=smooth((blend-.021)/.926)
          leg.pitch=lerp(leg.pitch,-.046+.031*run,u)
          leg.yaw=lerp(leg.yaw,.13*side,u)
          leg.bank=lerp(leg.bank,.023*side,u)
          orient.setFromEuler(footAngles.set(leg.pitch,leg.yaw,leg.bank,'YXZ'))
          point.sub(local.set(0,-boot,.031).applyQuaternion(orient))
          leg.goal.lerp(point,u)
          leg.goal.y+=swing*(side>0?.14:.27)
          leg.goal.x+=side*swing*.109
          leg.pole=lerp(leg.pole,side*(index?.595:.742),u)
          lowerBody(leg)
          leg.foot.updateWorldMatrix(true,false)
          local.set(0,-boot,.031);leg.foot.localToWorld(local)
          metrics.foot=max(metrics.foot,local.distanceTo(heel))
       }
       for(const hand of arms){
          const side=hand.a,contact=side>0?m.gripL:m.gripR
          contact.getWorldPosition(target)
          point.copy(target);chest.worldToLocal(point)
          forward.set(-.186*side,.086,.988).normalize()
          // Palm centre offsets include the authored thumb and glove, measured
          // in the wrist's local frame. Refine the target after joint rotation.
          local.set(-.0372*side,-.079,.001)
          const u=smooth(blend/.885)
          knee.copy(point).addScaledVector(forward,-.079)
          reachFor(hand,u,knee.x,knee.y,knee.z,forward.x,forward.y,forward.z,false)
          if(u>.95){
             // Use measured palm coordinates, including non-uniform costume
             // scaling and the elbow's small lateral carrying angle.
             for(let j=0;j<3;j++){
                hand.hand.updateWorldMatrix(true,false)
                err.copy(local);hand.hand.localToWorld(err)
                chest.worldToLocal(err)
                knee.add(err.subVectors(point,err))
                reachFor(hand,u,knee.x,knee.y,knee.z,forward.x,forward.y,forward.z,false)
             }
          }
          if(hand.fingers?.morphTargetInfluences){
             const fingers=hand.fingers.morphTargetInfluences
             fingers[0]=lerp(fingers[0],.935,weight)
             fingers[1]*=1-weight;fingers[2]*=1-weight
          }
          hand.hand.updateWorldMatrix(true,false);hand.hand.localToWorld(local)
          metrics.hand=max(metrics.hand,local.distanceTo(target))
       }
    }
    // Each moving vertex is a linear combination of a base, speed, and
    // two harmonic displacement fields. Evaluate these fields once in the
    // loading pass. Both the depth and colour passes share the same buffer.
    function capture(g,pointAt){
       const p=g.attributes.position,n=g.attributes.normal
       const original=p.array.slice(),normal=n.array.slice()
       const size=original.length
       const channels=[]
       const build=(speed,a,b)=>{
          run=speed
          for(let i=0,j=0;i<size;i+=3,j++){
             point.fromArray(original,i)
             pointAt(point,j,a,b)
             point.toArray(p.array,i)
          }
          g.computeVertexNormals()
          return [p.array.slice(),n.array.slice()]
       }
       for(const params of [[0,0,0],[1,0,0],[0,1,0],[0,0,1]]){
          const channel=build(...params)
          if(channels.length)for(let k=0;k<2;k++){
             const src=channel[k],rest=channels[0][k]
             for(let i=0;i<size;i++)src[i]-=rest[i]
          }
          channels.push(channel)
       }
       run=0
       p.array.set(original);n.array.set(normal)
       hem.push({g,p,n,normal,original,channels})
    }
    function coat(obj,azimuth){
       for(const o of obj.children){
          if(!o.isMesh)continue
          const g=o.geometry,p=g.attributes.position,arr=p.array,n=p.count
          const attributes=new Float32Array(n*6)
          const front=cos(azimuth),side=.5+.5*sin(azimuth)
          const length=.704-.129*front+.048*sin(Math.round((azimuth-.24)*9/(2*PI))*4.81)-.016*side
          for(let i=0,j=0;i<n;i++,j+=6){
             const x=arr[i*3],y=arr[i*3+1],z=arr[i*3+2]
             const v=sat(-y/length),axial=(z+.092*v*v)/(.8+.11*v),r=hypot(x,axial)
             const angle=atan2(x,axial*(1+.029/max(r,.13)))
             attributes[j]=sin(angle);attributes[j+1]=cos(angle)
             attributes[j+2]=v
             attributes[j+3]=r-(.153+.211*v+.102*v*v)
             attributes[j+4]=sin(v*3.72+angle*2)
             attributes[j+5]=cos(v*3.72+angle*2)
          }
          capture(g,(v,i,a,b)=>{
             const j=i*6,y=attributes[j+2],wave=a*attributes[j+5]+b*attributes[j+4]
             fold(v,attributes[j],attributes[j+1],y,0,wave,attributes[j+3],smooth(y*6.1))
          })
       }
    }
    function silk({geo,n,m,skirtLayer:layer},side){
       capture(geo,(v,i,a,b)=>{
          const x=(i%(n+1))/n,y=Math.floor(i/(n+1))/m
          const phi=layer===0?x*PI*2-PI:layer===1?side*(.032+.29*y+x*(1.81+.32*y)):
                (x*2-1)*(PI-(.78+.34*y)*y)+(x<.5?PI:-PI)
          const sn=sin(phi),cs=cos(phi),t=y*4.14+phi*2
          const wave=a*cos(t)+b*sin(t)
          const depth=.056*cos(13*phi-1.9*y+.227)+.021*cos(19*phi+y*3)
          v.set(sn*(.157+.003*layer),1.067-y*.817,cs*(.119+.003*layer)+.005)
          fold(v,sn,cs,y,layer,wave,depth,smooth(y*6.1))
       })
    }
    function panel(obj,azimuth){
       const v=1-blend
       obj.rotation.set(obj.rotation.x*v,obj.rotation.y*v,obj.rotation.z*v,'YXZ')
       obj.position.y=lerp(obj.position.y,.106,blend)
    }
    // Model the coat as an arched support surface over each thigh. The hem
    // drops outside the knee. Long panels taper along the horse's croup.
    function fold(v,sn,cs,y,layer,wave,depth,weight){
       const side=abs(sn),front=max(0,cs),back=max(0,-cs)
       const diagonal=side*front*2,leg=diagonal*diagonal
       const up=1-y,wide=index?1.072:1,far=index?1.06:1
       const w=1-up*up,edge=smooth((y-.383)*1.622)
       const reach=(.361+.104*leg+.084*side*back)*w
       const flow=.014*wave*y+depth*y*.71+.008*layer*y
       const spread=wide*(.16+reach+flow-.031*edge+.018*y*run)
       const px=sn*spread+.019*wave*edge
       const fore=.123+(.356+.082*leg)*w-.043*edge+.023*run*y
       const aft=.122+(.685+.156*run+(index?.098:0))*y
       const pz=far*(front*fore-back*aft+.7*cs*flow)-(.066+.1*run)*y*y
       const fall=(.201+.241*side+.061*leg+(index?.073+.036*back:0))*side
       const sag=front*.172+back*(.205-.059*run)+.097*leg
       const py=1.067-y*sag-edge*fall+.019*layer*w+(.041*wave+.054*run+.46*depth)*y*y
       v.x=lerp(v.x,px,weight)
       v.y=lerp(v.y,py-(index?0:1.066),weight)
       v.z=lerp(v.z,pz,weight)
    }
    function interpolate(out,p,v,w,h,a,b,z){
       const vec=out.array
       if(z){
          for(let i=0;i<p.length;i++)vec[i]=p[i]+run*v[i]+a*w[i]+b*h[i]
       }else{
          for(let i=0;i<p.length;i++){
             const next=p[i]+run*v[i]+a*w[i]+b*h[i]
             vec[i]+=(next-vec[i])*blend
          }
       }
       out.needsUpdate=true
    }
    function finish(){
       const phase=time*(index?3.52:3.17)+run*.73
       const a=sin(phase),b=cos(phase),full=blend>.999
       for(const {p,n,normal,original,channels} of hem){
          if(!full){if(index)p.array.set(original);n.array.set(normal)}
          const [rest,speed,sc,cc]=channels
          interpolate(p,rest[0],speed[0],sc[0],cc[0],a,b,full)
          interpolate(n,rest[1],speed[1],sc[1],cc[1],a,b,full)
       }
    }
    function cloth(v,x,y,layer){
       if(!index){
          v.y+=blend*(.21+.27*run)*y*y
          v.z-=blend*(.243+.056*run)*y
       }else if(layer<0){
          v.z-=y*blend*(.046+run*.142)
          v.y+=y*blend*(.13+run*.176)
       }
    }
    if(index){
       let side=-1
       for(const sheet of body.cloth){
          if(sheet.skirtLayer>=0)silk(sheet,side)
          if(sheet.skirtLayer===1)side=1
       }
    }else for(const {panel,A} of body.panels)coat(panel,A)
    function pickUp(){
       if(index)for(const {p,n,normal,original} of hem){
          original.set(p.array);normal.set(n.array)
       }
    }
    function release(){
       if(index)return
       for(const {n,normal} of hem){n.array.set(normal);n.needsUpdate=true}
    }
    const api={prepare,solve,panel,cloth,finish,metrics,release,pickUp}
    return api
 }
 function chart(trees){
    if(network)return
    network=FordBridleway(L,trees)
    network.prepare()
 }
 function connect(game,a){
    c=game;tale=a;s=a.state
    chart(c.forest.trees)
    control=FordCavalry(c,a,network)
    rigs=[rider(a.p,0),rider(a.q,1)]
    window.addEventListener('blur',()=>control.release())
 }
 let ridden=false
 function before(){
    const live=control.active
    if(!live&&ridden)rigs[0].release()
    if(live&&!ridden)rigs[1].pickUp()
    ridden=live
    const warm=s.loading
    appear.value=smooth((control.blend-.16)/.736)
    for(let i=0;i<2;i++){
       const m=mounts[i]
       m.root.visible=live||warm
       if(warm){
          const a=i?tale.q:tale.p
          m.root.position.set(a.x,a.h,a.z)
          m.root.rotation.y=a.yaw
          m.update(0,0,0,0,0,2,L.walk)
       }
    }
 }
 function drive(a,t,dt){
    const i=a===tale.p?0:1
    const k=i?control.tail:control.lead
    return rigs[i].prepare(t,dt,control.phase,control.blend,k.travel,k.speed,k.turn)
 }
 return {before,chart,connect,ready,drive,mounts,get control(){return control},get metrics(){return rigs.map(r=>r.metrics)},get blend(){return control?.blend||0}}
}
