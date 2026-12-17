'use strict'
// The rider and companion retain their own world positions. A rigid planar
// footprint is swept in short substeps before the gait places individual feet.
function FordCavalry(c,a,network){
 const {p,q,state:s,key,joy}=a
 const {walk,camps,relics}=c.land
 const {min,max,abs,sqrt,sin,cos,hypot,atan2,PI,exp}=Math
 const sat=x=>min(1,max(0,x)),smooth=x=>{const t=sat(x);return t*t*(3-2*t)}
 const delta=q=>atan2(sin(q),cos(q))
 const master=()=>({speed:0,travel:0,turn:0,wait:0})
 const lead=master(),tail=master()
 const traces=[]
 let age=0,phase=0,pace=0,enter=0,auto=false,route=null,way=0,target=null
 let stuck=0,retry=0,request=false,flank=-1
 function release(){
    route=target=null;auto=request=false;network.clear();way=stuck=retry=0
 }
 function reset(){
    release()
    s.mounted=false;phase=age=pace=0
    s.saddle=null;traces.length=0
    Object.assign(lead,master());Object.assign(tail,master())
 }
 function dry(x,z,h){
    return x*x+z*z<293.87**2&&h>-.07&&h<109&&!c.land.pier(x,z)&&c.land.freshet(x,z)<h+.15
 }
 function place(x,z,angle,h=walk(x,z),r=.413){
    if(!dry(x,z,h)||a.blocked(x,z,h,r))return false
    const u=sin(angle),v=cos(angle)
    for(const d of [.868,-.657]){
       const xx=x+u*d,zz=z+v*d,y=walk(xx,zz)
       if(abs(y-h)>.841||!dry(xx,zz,y)||a.blocked(xx,zz,y,r*.81))return false
    }
    return true
 }
 function ring(who,k){
    if(s.loading)return
    const hue=k?0xbce5ff:0xffd78b
    c.fx.ring(who.x,who.h,who.z,1.14,hue,.46)
    c.fx.burst(who.x,who.h+.54,who.z,hue,26,.48)
 }
 function seat(who,angle){
    who.action='idle';who.speed=who.t=0;who.dur=1
    who.yaw=who.target=angle
 }
 function companionPlace(angle){
    const lateral=cos(angle)*(q.x-p.x)-sin(angle)*(q.z-p.z)
    flank=lateral>0?1:-1
    if(abs(lateral)>1.24&&hypot(p.x-q.x,p.z-q.z)<4.36&&place(q.x,q.z,angle))return
    for(const [u,v] of [[flank*1.71,-.86],[-flank*1.71,-.86],[flank*1.36,-1.84],[-flank*1.36,-1.84],[0,-3.04],[0,3.22],[2.04,1.94],[-2.04,1.94]]){
       const x=p.x+cos(angle)*u+sin(angle)*v,z=p.z-sin(angle)*u+cos(angle)*v
       const h=walk(x,z)
       if(abs(h-p.h)>1.4||!place(x,z,angle,h))continue
       q.x=x;q.z=z;q.h=h;flank=u>0?1:-1
       return
    }
    return false
 }
 function start(){
    if(s.movie||s.loading||s.paused||s.riding)return false
    if(s.active>0){a.tip('先平息眼前的山魈');return false}
    if(p.air>.001||!['idle','run'].includes(p.action)||s.ending>0){a.tip('站稳后再唤马');return false}
    for(let i=1;i<camps.length;i++){
       const b=camps[i]
       if(!(s.bits&(1<<(i-1)))&&hypot(p.x-b.x,p.z-b.z)<(i===4?16.5:13.5)){
          a.tip('离阵太近，稍退几步再唤马');return false
       }
    }
    const angle=p.yaw
    if(!place(p.x,p.z,angle,p.h,.485)||companionPlace(angle)===false){
       a.tip('此处不便上马，请移至开阔山道');return false
    }
    a.release();reset()
    seat(p,angle);seat(q,angle)
    s.mounted=true;s.lock=s.poi=s.dialog=null;q.cast=0;s.autoRun=false
    phase=1;age=0;enter=0;pace=0
    s.saddle={mode:phase,speed:0,auto:false,name:''}
    ring(p,0);ring(q,1);a.play('chime')
    a.tip('骊影　·　玉骢',1.27)
    return true
 }
 function stop(msg){
    if(!phase||phase===3)return
    if(phase===1&&age<.19)return
    enter=pace;phase=3;age=0
    release()
    s.poi=null;s.saddle.mode=3;s.saddle.auto=false
    a.play('coin')
    if(msg)a.tip(msg,1.81)
 }
 function choose(){
    if(phase===1){request=!request;return}
    if(phase!==2)return
    if(auto){release();a.tip('已收缰');return}
    const v=s.guideItem>=0?relics[s.guideItem]:null
    const goal=v?{x:v[0],z:v[1],name:v[2],treasure:true}:camps[s.mission]
    if(!goal){a.tip('先在山行图中标一处目的地');return}
    if(hypot(p.x-goal.x,p.z-goal.z)<2){a.tip('已在目的地附近');return}
    release();auto=true;target=goal;key.clear();joy.x=joy.y=0
    a.play('chime')
    trace()
 }
 function trace(){
    const name=target.name
    network.guide(p,target.x,target.z,v=>{
       if(!auto)return
       if(!v.length){a.tip('山路不通，回到大路再寻径');release();return}
       route=v;way=1;stuck=0
       if(!retry)a.tip('循径　·　'+name)
    })
 }
 function press(code){
    if(code==='KeyX'||code==='KeyF'||code==='KeyJ'){stop();return}
    if(code==='KeyT'||code==='KeyK'||code==='KeyE'){choose();return}
    if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){
       if(auto||request)release()
       key.add(code)
    }
    if(code==='ShiftLeft'||code==='ShiftRight')key.add(code)
 }
 function steer(x,z,b,k,angle,travel){
    const j=max(1,Math.ceil(travel/.073)),r=travel/j
    const sn=sin(angle),cs=cos(angle)
    let moved=0
    for(let n=0;n<j;n++){
       const u=x+sn*r,v=z+cs*r,y=walk(u,v)
       if(abs(y-b.h)>.127||!place(u,v,angle,y,.374))break
       x=b.x=u;z=b.z=v;b.h=y;moved+=r
    }
    return moved
 }
 function advance(b,k,dt,heading,want,rapid=false){
    const v=k.speed,ang=delta(heading-b.yaw)
    const limit=(v>7?2.98:v>2?3.97:6.73)*dt
    const yaw=b.yaw+max(-limit,min(limit,ang))
    if(place(b.x,b.z,yaw,b.h,.363)||v<.13)b.yaw=yaw
    b.target=heading
    const blend=1-exp(-dt*9.41)
    k.turn+=(max(-1,min(1,ang*2.43))*sat(v/4.83)-k.turn)*blend
    const desired=want*max(0,min(1,cos(ang)*1.22))*max(.62,1.-.334*abs(ang))
    const speed=v+min(dt*13.99,max(-dt*(rapid?44:20),desired-v))
    let moved=0
    if(speed>.008){
       moved=steer(b.x,b.z,b,k,b.yaw,speed*dt)
       if(moved<.00001&&desired>0){
          for(const sign of [1,-1])for(const offset of [.236,.614,1.047]){
             const dir=b.yaw+offset*sign
             if(moved<.00001&&place(b.x+sin(dir)*.36,b.z+cos(dir)*.36,b.yaw)){
                moved=steer(b.x,b.z,b,k,dir,speed*dt*.76)
             }
          }
       }
    }
    k.speed=moved>0?min(speed,moved/dt):0
    k.travel+=moved
    b.speed=k.speed/11.2
    return moved
 }
 function follow(dt){
    const d=hypot(p.x-q.x,p.z-q.z),angle=p.yaw
    const u=sin(angle),v=cos(angle),offset=flank*(c.land.onBridge(p.x,p.z)?1.46:1.83)
    const x=p.x+v*offset-u*.867,z=p.z-u*offset-v*.867
    let point=[x,z]
    const file=tail.wait>.236||d>5.9||!place(x,z,angle)
    if(file)point=traces[max(0,traces.length-13)]||[q.x,q.z]
    if(phase===3)point=[q.x,q.z]
    const dx=point[0]-q.x,dz=point[1]-q.z,dist=hypot(dx,dz)
    const lookahead=file?0:lead.speed*max(0,.215-.085*dist)
    const hold=lead.travel<.062||lead.speed<.29&&d<2.79||phase===3
    const aim=!hold&&(dist>.19||lookahead>.1)?atan2(dx+u*lookahead,dz+v*lookahead):angle
    const match=lead.speed+2.75*(file?dist:dx*u+dz*v)
    const close=!hold&&(lead.speed>.12||dist>.24)?min(11.97,sqrt(lead.speed**2+2*17.6*dist),max(dist*2.62,match,0)):0
    const progress=advance(q,tail,dt,aim,close,hold||lead.speed+.3<tail.speed)
    if(dist>1.23&&progress<.0004)tail.wait+=dt;else tail.wait=max(0,tail.wait-dt)
    if((d>14.8||tail.wait>3.2)&&traces.length>16){
       const w=traces[traces.length-14]
       if(place(w[0],w[1],angle)){
          q.x=w[0];q.z=w[1];q.h=walk(q.x,q.z);q.yaw=angle;tail.wait=0
          ring(q,1)
       }
    }
 }
 function tick(dt,yaw){
    age+=dt
    if(phase===1){
       pace=smooth((age-.045)/.84)
       if(age>=.91){phase=2;age=0;pace=1;if(request)choose()}
    }else if(phase===3){
       pace=enter*(1-smooth(age/.644))
       if(age>=.676){
          ring(p,0);ring(q,1)
          seat(p,p.yaw);seat(q,q.yaw);reset()
          return true
       }
    }
    const cruise=key.has('ShiftLeft')||key.has('ShiftRight')
    const brake=phase!==2||key.has('Space')
    const ux=+key.has('KeyD')-key.has('KeyA')+joy.x,uz=+key.has('KeyW')-key.has('KeyS')+joy.y
    const power=min(1,hypot(ux,uz))
    if(power>.14&&auto)release()
    let want=power>.125?power*(cruise?11:5.53):0
    let angle=want?PI-atan2(ux,uz)-yaw:p.yaw
    if(auto&&!brake){
       if(route&&target){
          const dest=hypot(target.x-p.x,target.z-p.z)
          if(dest<(target.treasure?1.97:2.14)){
             stop('抵达　·　'+target.name)
          }else{
             while(way+1<route.length&&hypot(p.x-route[way][0],p.z-route[way][1])<1.017+.123*lead.speed)way++
             const point=route[min(way,route.length-1)]
             const inc=atan2(point[0]-p.x,point[1]-p.z)
             angle=inc
             want=min(cruise?11:9.32,max(1.76,sqrt(2*12*max(0,dest-1.51))))
             if(way===route.length-1&&hypot(point[0]-p.x,point[1]-p.z)<.79){
                stop('已到近处　·　'+target.name)
             }
          }
       }else want=0
    }
    const moved=advance(p,lead,dt,angle,brake||phase!==2?0:want,brake)
    if(auto&&want>0&&moved<.0015&&abs(delta(angle-p.yaw))<.41){
       stuck+=dt
       if(stuck>.532){
          if(retry++===0){route=null;stuck=0;trace()}
          else{release();a.tip('前路狭窄，已交还缰绳')}
       }
    }else stuck=max(0,stuck-dt)
    const last=traces[traces.length-1]
    if(!last||hypot(last[0]-p.x,last[1]-p.z)>.227){
       if(traces.length>=54)traces.shift()
       traces.push([p.x,p.z])
    }
    if(phase!==1)follow(dt)
    if(phase===2){
       let closest=0,best=999
       for(let i=0;i<camps.length;i++){
          const b=camps[i],d=hypot(p.x-b.x,p.z-b.z)
          if(d<best){best=d;closest=i}
          if(i<1||s.bits&1<<(i-1))continue
          const alert=i===4?14:11.4
          if(d<alert-.065){
             if(i===4&&(s.bits&7)!==7)stop('三印未齐，先下马查看')
             else stop('前方有敌　·　下马应战')
             break
          }
       }
       if(best<22&&s.zone!==closest){
          s.zone=closest;s.stamp=2.21;s.landmark=camps[closest].name
       }
    }
    const f=s.saddle
    f.mode=phase;f.speed=lead.speed;f.auto=auto;f.name=target?.name||''
    f.phase=pace
 }
 return {start,press,stop,release,reset,tick,lead,tail,get auto(){return auto},get active(){return !!phase},
    get time(){return age},get blend(){return pace},get phase(){return phase}}
}
if(typeof module!=='undefined'&&module.exports)module.exports=FordCavalry
