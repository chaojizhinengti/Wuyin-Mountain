'use strict'
// Shore, freight and the user-steered sampan share one metric collision model.
// The body heaves, pitches and rolls at four support points. Only the planar
// rigid-body degrees of freedom are fed into the draft and clearance tests.
function FordHarbor(T,scene,L,opt,water){
 const {min,max,cos,sin,abs,hypot,exp,PI,atan2,sign,sqrt}=Math
 const clip=(a,b=-1,c=1)=>min(c,max(b,a)),angular=a=>atan2(sin(a),cos(a))
 const mix=(a,b,t)=>a+t*(b-a),ease=t=>t*t*(3-2*t)
 const kit=window.FordBoats(T),docks=L.docks
 const root=new T.Group(),racks=[],carts=[],boats=[],freight=[]
 scene.add(root);root.name='万壑渡 · 船坞'
 const newBoat=()=>({x:0,z:0,yaw:PI,speed:0,twist:0,bob:0,roll:0,pitch:0,sway:0})
 const boat=newBoat()
 const dockSpot=i=>({x:docks[i].x-3.08,z:docks[i].z-4.65,yaw:PI})
 const dis=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 const trace=(a,u,v)=>[a.x+u*cos(a.yaw)+v*sin(a.yaw),a.z-u*sin(a.yaw)+v*cos(a.yaw)]
 let time=0,tap=0,passage=null,mode=0,moored=0,pilot=-1,helm=0,wait=0,clock=0,landed=null
 const hold={near:-1,nearDist:1e5,through:0,splash:0,waypoint:null,blocked:0,move:0}
 const anchors=docks.map((d,i)=>dockSpot(i))
 Object.assign(boat,anchors[0])
 function put(name,x,y,z,rot,collide=true,limit=82){
    if(!kit.catalog[name])return null
    const seg=new T.Group()
    seg.position.set(x,y,z);seg.rotation.y=rot
    const near=kit.create(name),far=kit.create(name,1)
    seg.add(near,far)
    far.visible=false
    root.add(seg)
    const k=kit.catalog[name]
    const placement={name,seg,near,far,x,z,limit}
    racks.push(placement)
    if(collide)for(const [cx,cz,w,d] of k.boxes||[]){
       L.box(x+cx*cos(rot)+cz*sin(rot),z-cx*sin(rot)+cz*cos(rot),rot,w,d,k.h,y)
    }
    return placement
 }
 for(const [i,d] of docks.entries()){
    const {x,z}=d
    put('dock',x,.43,z,PI,true,151)
    put('coil',x+.86,.447,z-4.33,.51,false,23)
    put('basket',x+.86,.438,z-1.58,-.21,true,36)
    const ferry=put('ferry',anchors[i].x,0,anchors[i].z,PI,false,131)
    ferry.spot=anchors[i];ferry.id=i
    ferry.near.traverse(o=>{if(o.isMesh)o.layers.enable(6)})
    boats.push(ferry)
 }
 // Shore cargo, individual chests and nets. Keep the inboard side of each
 // pier clear and reserve the front of the inn for through-traffic.
 function stand(name,x,z,yaw,drop=0,range=69){
    const p=put(name,x,L.height(x,z)-drop,z,yaw,true,range)
    if(p)freight.push(p)
    return p
 }
 for(const [name,x,z,yaw,drop] of [
     ['net',-9.91,65.92,1.42,.14],['crate',-10.36,67.29,.076,.083],
     ['barrel',-10.87,67.85,-.34,.068],['basket',-11.32,67.14,.371,.058],
     ['cargo',-54.86,72.76,.62,.124],['barrel',-55.83,71.98,.421,.163],
     ['net',-89.77,57.99,-.914,.201],['basket',-89.04,58.45,.55,.138],
     ['cargo',7.27,79.32,-.33,.11],['crate',7.97,78.13,1.47,.09],
     ['post',-5.12,75.35,0,.05],['post',-6.17,81.52,0,.04],
     ['barrel',-8.99,83.18,.86,.154],['barrel',-9.31,82.42,-.253,.09],
     ['basket',-8.21,82.7,1,.09],['crate',-54.31,-57.8,.71,.094],
     ['cargo',-111,-59,.34,.096],['cargo',103,-53,-.42,.12],
     ['crate',18.2,18.01,.41,.129],['barrel',16.9,18.11,.14,.074]
 ])stand(name,x,z,yaw,drop)
 function wagon(x,z,yaw,lift=0,bank=0){
    const px=sin(yaw),pz=cos(yaw)
    const y=L.height(x,z)
    const cart=put('cart',x,y+lift,z,yaw,true,127)
    const hx=x+px*3.68,hz=z+pz*3.68
    const mare=put('horse',hx,L.height(hx,hz)-.025,hz,yaw,true,123)
    let tangent=atan2(L.height(hx,hz)-y,3.68)
    cart.seg.rotation.order='YXZ'
    cart.seg.rotation.x=-tangent
    cart.seg.rotation.z=bank
    carts.push({cart,mare,x,z,yaw})
 }
 wagon(5.16,85.1,PI+.02)
 wagon(-93.624,85.878,1.169)
 // Surveyed crossfall at the red maple stop, including the wheel chock.
 wagon(105.1,-48.98,.24,.024,.058)
 for(let k=0;k<racks.length;k++){
    const element=racks[k]
    element.seg.traverse(m=>{if(m.isMesh){
       m.castShadow=element.name!=='ferry'&&element.name!=='horse'
       m.receiveShadow=true
       if(element.name==='horse'){m.layers.enable(6);m.castShadow=true}
    }})
 }
 const base=(x,z)=>.017*sin(1.19*time+.423*x+.28*z)+.023*sin(1.766*time+.541*z-.253*x)+.006*sin(3.15*time+.93*x+.77*z)
 function waves(b,steer=0){
    const dx=sin(b.yaw),dz=cos(b.yaw)
    const front=base(b.x+dx*2.38,b.z+dz*2.38),rear=base(b.x-dx*2.38,b.z-dz*2.38)
    const left=base(b.x-dz,b.z+dx),right=base(b.x+dz,b.z-dx)
    b.bob=(front+rear+left+right)*.25-.0014*abs(b.speed)
    b.pitch=atan2(rear-front,4.76)-.0033*b.speed+.0023*sin(4*time)*abs(b.speed)
    b.roll=atan2(right-left,2)+steer*.014*b.speed+.009*sin(2.2*time+b.x)
 }
 function syncBoat(){
    const b=boats[moored]
    b.seg.position.set(boat.x,boat.bob,boat.z)
    b.seg.rotation.set(boat.pitch,boat.yaw,boat.roll,'YXZ')
    b.x=boat.x;b.z=boat.z
 }
 // Do not strand a boat in a two-corner collision. We test the submerged
 // footprint, including both tips, in increments under eight centimetres.
 const shape=[[0,0],[0,-2.92],[0,2.91],[.69,-2.16],[-.69,-2.16],[.67,2.18],[-.67,2.18],[1.07,0],[-1.07,0],[1.02,1.33],[-1.02,1.33],[1.02,-1.32],[-1.02,-1.32]]
 const rocks=[[-51,22,7.44,3.62],[-41.6,23.48,6.43,4.86],[-61,23,5.73,5.19],[-70,20,3.96,8.71]]
 function sound(x,z){
    if(x>-4.54||L.height(x,z)>-.264||L.reefs?.(x,z))return false
    for(const d of docks)if(abs(x-d.x)<1.45&&z<=d.z+.04&&z>=d.z-5.848)return false
    for(const [u,v,rx,rz] of rocks)if(((u-x)/rx)**2+((v-z)/rz)**2<1)return false
    return true
 }
 function clear(x,z,r){
    const a=sin(r),b=cos(r)
    for(const [u,v] of shape)if(!sound(x+b*u+a*v,z-a*u+b*v))return false
    return true
 }
 // Smoothly transfer both people between their actual scene locations.
 let from=[],to=[],phase=1
 function ramp(a,b,startMode){
    from=a;to=b
    mode=startMode;phase=0
 }
 function place(i){
    const yy=i?1.824:-1.665
    const [x,z]=trace(boat,i?0:.113,yy)
    return {x,z,h:.443+boat.bob-sin(boat.pitch)*yy,yaw:boat.yaw+(i?-.19:0)}
 }
 function clearMotion(p){
    p.hp=max(p.hp,0);p.speed=0;p.t=0;p.action='idle';p.dur=1
 }
 function record(p){return {x:p.x,z:p.z,h:p.h,yaw:p.yaw}}
 function pierPOI(p){
    for(let i=0;i<docks.length;i++){
       const d=docks[i]
       if(abs(p.x-d.x)<2.19&&p.z>=d.z-6.36&&p.z<=d.z+.89){
          return {type:'board',id:i,label:(moored===i?'乘船':'唤船')+'　·　'+d.name}
       }
    }
    return null
 }
 function nearPier(){
    hold.nearDist=1e5;hold.near=-1
    for(let i=0;i<docks.length;i++){
       const q=anchors[i]
       const delta=dis(boat,q)
       if(delta<8.28&&delta<hold.nearDist){hold.near=i;hold.nearDist=delta}
    }
    return hold.near
 }
 function sustain(S){
    const i=nearPier()
    S.poi=mode===2&&i>=0?{type:'land',id:i,label:'靠岸　·　'+docks[i].name}:null
    S.voyage={speed:abs(boat.speed),bearing:boat.yaw,dest:pilot>=0?pilot:(moored+1)%anchors.length,
       driving:pilot>=0,near:i,mode,origin:moored,drift:helm}
 }
 function arrival(i,p,q,S){
    Object.assign(boat,newBoat(),anchors[i])
    moored=i;pilot=-1;passage=null;syncBoat()
    const d=docks[i]
    const land=[{x:d.x-.18,h:.431,z:d.z-3.84,yaw:0},{x:d.x+.11,h:.431,z:d.z-2.02,yaw:0}]
    ramp([record(p),record(q)],land,4)
    S.poi=null
 }
 function board(p,q,i,S){
    if(mode!==0)return
    Object.assign(boat,newBoat(),anchors[i])
    moored=i;pilot=-1;wait=.62;passage=null;hold.move=0;helm=0
    waves(boat);syncBoat()
    clearMotion(p);clearMotion(q)
    p.air=0;q.cast=0;S.lock=null;S.autoRun=false
    ramp([record(p),record(q)],[place(0),place(1)],1)
    S.riding=true;S.poi=null;S.landmark=docks[i].name;S.stamp=1.88
    sustain(S)
 }
 function landAt(p,q,i,S){
    if(mode!==2)return
    pilot=-1;passage=null;boat.speed=boat.twist=0
    landed=i;S.poi=null
    const a=anchors[i]
    // End the approach parallel to the mooring. One-direction angular
    // interpolation prevents a flip at the ±pi boundary.
    wait=max(.46,dis(boat,a)/6.21)
    const target={...a,yaw:boat.yaw+angular(a.yaw-boat.yaw)}
    ramp([{...boat}],[target],3)
    sustain(S)
 }
 function cancel(S){
    if(mode)Object.assign(boat,newBoat(),anchors[moored])
    mode=0;pilot=-1;phase=1;passage=null
    S.voyage=null;S.riding=false;S.poi=null
 }
 // A compact navigation grid is built once from actual soundings. The
 // pilot follows line-of-sight shortcuts, and can be interrupted instantly.
 const cell=1.45,nx=110,nz=81
 const open=new Uint8Array(nx*nz)
 const grid=i=>({x:(i%nx)*cell-154,z:Math.floor(i/nx)*cell-40})
 function navigable(x,z){
    if(!sound(x,z))return false
    for(let j=0;j<12;j++){
       let theta=PI*j/6
       if(!sound(x+3.41*sin(theta),z+3.41*cos(theta)))return false
    }
    return true
 }
 for(let i=0;i<open.length;i++){
    const a=grid(i);open[i]=+navigable(a.x,a.z)
 }
 function safeLine(a,b){
    const num=max(1,Math.ceil(dis(a,b)/1.14))
    for(let i=1;i<num;i++)if(!navigable(mix(a.x,b.x,i/num),mix(a.z,b.z,i/num)))return false
    return true
 }
 function closest(a){
    let best=-1,price=1e4
    for(let i=0;i<open.length;i++)if(open[i]){
       const q=grid(i),d=dis(a,q)
       if(d<price){best=i;price=d}
    }
    return best
 }
 function path(target){
    const from=closest(boat),to=closest(anchors[target])
    if(from<0||to<0)return null
    const via=new Int32Array(open.length).fill(-1)
    const steps=[-nx,1,nx,-1,-nx+1,nx+1,nx-1,-nx-1]
    const seed=[from];via[from]=from
    for(let head=0;head<seed.length&&via[to]<0;head++){
       const a=seed[head]
       for(let n of steps){
          const b=a+n
          if(!open[b]||via[b]!==-1)continue
          via[b]=a;seed.push(b)
       }
    }
    if(via[to]===-1)return null
    const final=[grid(to)]
    let tail=to
    while(tail!==from){
       tail=via[tail];final.push(grid(tail))
    }
    const result=[],first=final.length-1
    for(let i=first;i>=0;){
       let j=0
       while(j<i&&!safeLine(final[i],final[j]))j++
       if(i===first&&dis(boat,final[i])>2)result.push(final[i])
       result.push(final[j])
       i=j===i?i-1:j-1
    }
    result.push(anchors[target])
    return result
 }
 function cruise(S,target=(moored+1)%docks.length){
    if(mode!==2)return false
    if(pilot>=0){pilot=-1;passage=null;sustain(S);return false}
    passage=path(target)
    if(!passage)return false
    pilot=target;hold.blocked=0;wait=0
    sustain(S);return true
 }
 function slip(dt,S,x,z,fast,brake,p,q){
    if(pilot>=0&&(abs(x)+abs(z)>.13||brake)){pilot=-1;passage=null}
    if(pilot>=0){
       if(dis(boat,anchors[pilot])<6.72){landAt(p,q,pilot,S);return}
       let next=passage[0]
       while(passage.length>1&&dis(boat,next)<2.86){passage.shift();next=passage[0]}
       const desired=atan2(next.x-boat.x,next.z-boat.z)
       const change=angular(desired-boat.yaw)
       let speed=clip(1.3-abs(change),0,1)
       x=-clip(change*1.84-boat.twist*.395)
       z=speed*.825
       if(!clear(boat.x,boat.z,boat.yaw-x*.14)&&abs(boat.speed)<.49){
          z=clear(boat.x+.48*sin(boat.yaw),boat.z+.48*cos(boat.yaw),boat.yaw)?.58:-.63
       }
    }
    const w=clip(x)
    const thrust=clip(z)
    const rate=(fast?9.05:6.33)*(thrust<0?.593:1)
    const want=brake?0:rate*thrust
    const drag=brake?8.62:abs(thrust)>.022?(boat.speed*thrust<0?3.386:1.91):1.67
    boat.speed=mix(boat.speed,want,1-exp(-dt*drag))
    const power=clip(1.32-abs(boat.speed)*.052,.75,1.42)
    helm=mix(helm,-w,1-exp(-dt*7.73))
    boat.twist=mix(boat.twist,helm*power,1-exp(-dt*7.16))
    const yaw=boat.yaw+dt*boat.twist
    let r=clear(boat.x,boat.z,yaw)?yaw:boat.yaw
    const dx=boat.speed*dt*sin(r),dz=boat.speed*dt*cos(r)
    if(clear(boat.x+dx,boat.z+dz,r)){
       boat.x+=dx;boat.z+=dz
       boat.yaw=angular(r)
       hold.blocked=max(0,hold.blocked-2*dt)
       if(abs(boat.speed)>.21)hold.move+=hypot(dx,dz)
    }else{
       boat.yaw=angular(r)
       boat.speed*=.187;hold.blocked+=dt
       if(hold.blocked>.35){
          if(pilot>=0){passage=path(pilot);if(!passage)pilot=-1}
          hold.blocked=0
          S.notification={text:'水浅　·　倒船或转向',left:1.56}
       }
    }
    if(abs(boat.speed)>.377){
       tap+=dt*(1+abs(boat.speed)*.81)
       if(tap>.694){
          tap=0
          const [u,v]=trace(boat,.69*sin(time*3.91),-2.36)
          water.step(u,v,.19+.22*min(1,abs(boat.speed)/5))
       }
    }
 }
 function tick(dt,s,x,z,fast,brake,p,q){
    time+=dt;wait=max(.01,wait)
    if(!mode){waves(boat);return}
    if(mode===2){
       slip(dt,s,x,z,fast,brake,p,q)
    }else{
       phase=clip(phase+dt/(mode===3?wait:.663),0,1)
       if(mode===3){
          const alpha=ease(phase)
          for(let k of ['x','z','yaw'])boat[k]=mix(from[0][k],to[0][k],alpha)
          if(phase>=1)arrival(landed,p,q,s)
       }
    }
    waves(boat,helm);syncBoat()
    for(let i=0;i<2;i++){
       const a=i===0?p:q
       a.speed=0
       if(mode===1||mode===4){
          const u=clip(i && mode===1?(phase-.08)/.92:phase,0,1),k=ease(u)
          const v=from[i],w=to[i]
          a.x=mix(v.x,w.x,k);a.z=mix(v.z,w.z,k)
          a.h=mix(v.h,w.h,k)+sin(u*PI)*.391
          a.yaw=v.yaw+angular(w.yaw-v.yaw)*k
          a.target=a.yaw
          a.action=u<.91?'jump':'idle';a.t=u;a.dur=1
       }else{
          const dest=place(i)
          a.x=dest.x;a.z=dest.z;a.h=dest.h;a.yaw=a.target=dest.yaw
          a.t+=dt;a.action='idle';a.dur=1
       }
    }
    if(phase>=1&&mode===1)mode=2
    if(phase>=1&&mode===4){
       const index=moored
       clearMotion(p);clearMotion(q)
       cancel(s)
       s.landmark=docks[index].name;s.stamp=2.02
       return 'land'
    }
    sustain(s)
 }
 // A short trail in world coordinates retains the turn radius. The two
 // cusp lines move apart independently of the boat when the throttle closes.
 const wakeN=31,wakeRows=5
 const wake=new T.BufferGeometry(),pos=new Float32Array(wakeN*wakeRows*3),uv=[],indices=[]
 for(let i=0;i<wakeN;i++)for(let j=0;j<wakeRows;j++){
    const k=i*wakeRows+j
    uv.push(j*.5-1,i/(wakeN-1))
    if(i&&j)indices.push(k-1,k-wakeRows-1,k,k,k-wakeRows-1,k-wakeRows)
 }
 const positions=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
 wake.setAttribute('position',positions);wake.setAttribute('uv',new T.Float32BufferAttribute(uv,2));wake.setIndex(indices)
 const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{grain:{value:opt.tex.breeze},clock:{value:0},power:{value:0}},
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;
      uniform sampler2D grain;
      uniform float clock,power;
      void main(){
         vec2 tl=vec2(v.x*.92,v.y*2.8-clock*.31);
         float noise=texture2D(grain,tl*.96).b;
         float f=texture2D(grain,tl.yx*vec2(3.,2.)+vec2(-clock*.11,.0)).b;
         float edge=abs(v.x)+.093*(noise-.41);
         float crest=exp(-pow(abs(edge-.614)*14.,2.))+.61*exp(-pow(abs(edge-.829)*20.,2.));
         float fade=(1.-smoothstep(.29,1.,v.y))*smoothstep(.01,.09,v.y)*(1.-smoothstep(.836,.981,edge));
         float bubbles=smoothstep(.37,.91,noise*.62+f*.57);
         float amount=fade*(.476*crest+.531*bubbles*(.71+crest))*(1.-.47*v.y);
         vec3 tint=mix(vec3(.223,.516,.475),vec3(.813,.907,.984),bubbles);
         gl_FragColor=vec4(tint,power*amount);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
      }`
 })
 const foam=new T.Mesh(wake,m)
 foam.frustumCulled=false;foam.renderOrder=5;root.add(foam)
 const track=Array.from({length:wakeN},()=>({x:0,z:0,a:0}))
 let power=0,previous=-1,cum=0
 function trail(dt){
    const strength=mode===2?clip(boat.speed/5.711,0,1):0
    power=mix(power,strength,1-exp(-dt*4))
    m.uniforms.power.value=power
    m.uniforms.clock.value=time
    foam.visible=power>.018
    if(!foam.visible){previous=-1;return}
    const sn=sin(boat.yaw),cs=cos(boat.yaw)
    const x=boat.x+1.89*sn,z=boat.z+1.89*cs
    if(previous<0){
       for(let k=0;k<wakeN;k++){const u=track[k];u.x=x-k*.264*sn;u.z=z-k*.264*cs;u.a=boat.yaw}
       previous=0
    }
    cum+=Math.max(.5,boat.speed)*dt
    if(cum>.338){
       cum%=.338
       const last=track.pop();track.unshift(last)
    }
    track[0].x=x;track[0].z=z;track[0].a=boat.yaw
    for(let i=0;i<wakeN;i++){
       const r=track[i],s=sin(r.a),c=cos(r.a),d=i/(wakeN-1)
       const width=1.27+.58*min(1,d*6)+d*2.74
       for(let j=0;j<wakeRows;j++){
          const k=(i*wakeRows+j)*3,u=j*.5-1
          pos[k]=r.x+u*c*width;pos[k+1]=.032
          pos[k+2]=r.z-u*s*width
       }
    }
    positions.needsUpdate=true
 }
 // Solve the off-hand chain to the actual oar grip in chest space. The
 // elbow pole stays lateral, clear of the embroidered waist panel.
 const localGrip=new T.Vector3(),wrist=new T.Vector3(),bend=new T.Vector3(),tip=new T.Vector3(),axis=new T.Vector3()
 const wristBasis=new T.Quaternion(),bodyBasis=new T.Quaternion(),localRotation=new T.Quaternion()
 const localDown=new T.Vector3(0,-1,0),forward=new T.Vector3(0,0,1),normal=new T.Vector3(0,1,0)
 const poleArm=new T.Vector3(),palmPoint=new T.Vector3(-.0372,-.079,0),restQ=new T.Quaternion()
 function oarSwing(){return sin(time*4.7)*min(.22,abs(boat.speed)*.044)}
 function row(a,isDriver){
    if(!mode)return
    const ride=mode===1?ease(phase):mode===4?1-ease(phase):1
    const side=boat.roll*ride
    const {chest,arms,root:body}=a.model
    body.rotation.order='YXZ'
    body.rotation.x=boat.pitch*ride
    body.rotation.z=side
    if(!chest)return
    if(!isDriver){
       chest.rotation.z-=side*.72
       chest.rotation.x+=.032*ride+.009*cos(time*2.95)*ride
       return
    }
    const left=arms.find(j=>j.a===1),right=arms.find(j=>j.a===-1)
    const {arm,elbow,hand,fingers}=left
    chest.rotation.z+=(-.048-.034*helm)*ride-side*.57
    chest.rotation.x+=(.179+.039*sin(time*4.7)*min(1,abs(boat.speed)/5))*ride
    chest.rotation.y+=.081*ride
    right.arm.rotation.z-=(.251+.103*helm+.065*sin(time*4.7))*ride
    right.elbow.rotation.x-=.164*ride
    const group=boats[moored]
    const oar=group.near.parts.oar
    if(!oar||ride<.005)return
    oar.rotation.y=oarSwing()
    oar.updateWorldMatrix(true,false)
    body.updateWorldMatrix(true,false)
    chest.updateWorldMatrix(true,false)
    chest.getWorldQuaternion(bodyBasis).invert()
    localGrip.set(-.36,.45,1.11)
    axis.copy(localGrip).normalize().applyQuaternion(oar.getWorldQuaternion(restQ))
    wristBasis.setFromUnitVectors(forward,axis).multiply(localRotation.setFromAxisAngle(forward,-.43))
    localGrip.applyMatrix4(oar.matrixWorld)
    tip.copy(palmPoint).applyQuaternion(wristBasis)
    wrist.copy(localGrip).sub(tip)
    chest.worldToLocal(wrist)
    wrist.sub(arm.position)
    const reach=wrist.length(),upper=.314,lower=.273
    const d=min(upper+lower-.0001,max(upper-lower+.001,reach))
    axis.copy(wrist).normalize()
    const along=(upper*upper-lower*lower+d*d)/(2*d)
    const high=sqrt(max(0,upper*upper-along*along))
    poleArm.set(1,-.82,-.644)
    poleArm.addScaledVector(axis,-poleArm.dot(axis)).normalize()
    bend.copy(axis).multiplyScalar(along).addScaledVector(poleArm,high)
    tip.copy(axis).multiplyScalar(d).sub(bend).normalize()
    localRotation.setFromUnitVectors(localDown,bend.normalize())
    arm.quaternion.slerp(localRotation,ride)
    tip.applyQuaternion(restQ.copy(arm.quaternion).invert())
    elbow.quaternion.slerp(localRotation.setFromUnitVectors(localDown,tip),ride)
    wristBasis.premultiply(bodyBasis).premultiply(restQ.copy(arm.quaternion).invert()).premultiply(localRotation.copy(elbow.quaternion).invert())
    hand.quaternion.slerp(wristBasis,ride)
    if(fingers?.morphTargetInfluences){
       fingers.morphTargetInfluences[0]=mix(fingers.morphTargetInfluences[0],.923,ride)
       fingers.morphTargetInfluences[1]*=1-ride
       fingers.morphTargetInfluences[2]*=1-ride
    }
    hold.gripError=max(0,reach-d)
 }
 function update(x,z,t,q,dt,force){
    if(!mode){time=t;waves(boat)}
    syncBoat()
    for(const r of racks){
       const active=r.name==='ferry'&&r.id===moored
       if(r.name==='ferry'&&!active){r.seg.visible=false;continue}
       const d=hypot(r.x-x,r.z-z)
       const visible=force||d<r.limit
       r.seg.visible=visible
       if(!visible)continue
       const full=force||d<[12,23,34][q]
       r.near.visible=full;r.far.visible=!full
       const obj=full?r.near:r.far
       const {oar,lantern,banner,canopy,neck,earL,earR,tail}=obj.parts
       if(oar&&active)oar.rotation.y=oarSwing()
       if(lantern)lantern.rotation.z=.066*sin(t*2.28+r.x)+.029*cos(t*1.81)
       if(banner)banner.rotation.y=.087*sin(4.27*t+r.x)+.052*sin(2.31*t+r.z)
       if(canopy)canopy.visible=true
       if(neck&&kit.poseHorse){kit.poseHorse(obj,t,0);continue}
       if(neck)neck.rotation.x=.044*sin(t*2.15+r.z)+.071*cos(t*.72+r.x)
       if(earL)earL.rotation.z=.137*sin(t*3.94+r.x)
       if(earR)earR.rotation.z=.159*sin(t*3.384+r.x)
       if(tail)tail.rotation.z=.19*cos(t*2.93+r.z)
    }
    trail(dt)
 }
 return {root,racks,carts,boat,boats,anchors,stats:hold,ready:kit.ready,clear,sound,path,update,board,landAt,
   row,cruise,pierPOI,tick,cancel,get phase(){return phase},get mode(){return mode},get pilot(){return pilot},get moored(){return moored}}
}
