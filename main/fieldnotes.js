'use strict'
// Compose a shot of a *living* animal near the party. Use its skinned mesh,
// pose, water and shelter in place. No capture room, no proxy or animation reset.
function FordFieldNotes(c,tale){
 const {T,cam,frame,land,flight,wildlife,opt}=c
 const {sin,cos,PI,atan2,min,max,exp,hypot}=Math
 const entries=[
   ['kingfisher','翠鸟','桥东枯柳','俯冲时双翅紧收，衔鱼回到同一截枯枝。'],
   ['swallowtail','蓝凤蝶','萱草花间','花茎随风起伏，蝶翼的蓝斑时隐时现。'],
   ['dragonfly','碧水蜻蜓','荷叶边','停在卷叶上，四片翅膀各压出一道微光。'],
   ['crane','丹顶鹤','听潮浅汀','退潮的石滩上，两行足印一直通到芦丛。'],
   ['koi','锦鲤','照影桥下','逐波游过桥墩，偶尔跃起，落下两圈水纹。'],
   ['deer','梅花鹿','松林草甸','风从坡底吹上来时，先抬头的是林边那一只。'],
   ['goshawk','苍鹰','北岭高空','借上升气流盘旋，偶尔振翅越过照夜坛。']
 ]
 const actions={waiting:'静候',alert:'侧听',dive:'入水',return:'衔鱼',swallow:'吞食',escape:'惊飞',settled:'停驻',flying:'展翅',flush:'飞离',sheltered:'避风',gliding:'滑翔',flapping:'振翅',listen:'侧耳',rest:'小憩',graze:'低首',bound:'奔跃',walk:'漫步',wade:'涉水',forage:'觅食',takeoff:'展翼',flight:'凌空',leap:'跃水',swim:'潜游'}
 Object.defineProperty(cam.userData,'observe',{enumerable:false,writable:true,configurable:true,value:null})
 const count=()=>entries.filter((_,i)=>opt.saved.fauna&(1<<i)).length
 const target=new T.Vector3(),from=new T.Vector3(),probe=new T.Vector3()
 let available=[],index=-1,record=null,base=0,tilt=0,lens=22,distance=2,az=0,inc=0,zoom=0,near=cam.near
 function scan(){
    const p=tale.p,seen=new Map()
    function include(key,mesh,x,y,z,yaw,state,rank,a=null){
       const n=entries.findIndex(e=>e[0]===key)
       if(n<0||!Number.isFinite(yaw))return
       const range=hypot(x-p.x,z-p.z)
       if(!seen.has(n)||seen.get(n).rank>rank)seen.set(n,{n,key,mesh,x,y,z,yaw,state,range,rank,a})
    }
    for(const a of flight.points){
       const {x,y,z}=a.position
       const d=hypot(x-p.x,z-p.z)
       if(!a.active||a.state==='gone'||d>({kingfisher:26,swallowtail:12.5,dragonfly:13.9,goshawk:89})[a.key])continue
       include(a.key,a.mesh,x,y,z,a.mesh.rotation.y,a.state,d,a)
    }
    for(const a of wildlife.animals){
       const {x,y,z,kind}=a
       const d=hypot(x-p.x,z-p.z)
       if(!a.awake||d>(kind==='koi'?[15,20,25][opt.quality]:kind==='crane'?41:34))continue
       const k=kind==='stag'||kind==='hind'?'deer':kind
       include(k,a.m,x,y,z,PI*.5-a.heading,a.state,d+(kind==='hind'?4:0)-(a.state==='leap'?7:0),a)
    }
    available=Array.from(seen.values()).sort((a,b)=>a.n-b.n)
    index=-1
    return available.length
 }
 function aimed(angle,r,pitch,out){
    out.set(target.x+sin(angle)*cos(pitch)*r,target.y+sin(pitch)*r,target.z+cos(angle)*cos(pitch)*r)
    out.y=max(out.y,land.walk(out.x,out.z)+.084,.068)
    return out
 }
 function clearance(angle){
    aimed(angle,distance,tilt,from)
    let score=0
    for(let j=2;j<=10;j++){
       probe.copy(target).lerp(from,j*.1)
       const {x,y,z}=probe
       const floor=land.walk(x,z)
       if(floor>.0&&y<floor+.07)score-=10
       const box=land.obstruct(x,z,.126)
       if(box&&y>box.base-.05&&y<box.top+.05)score-=8
       for(const a of [tale.p,tale.q]){
          const dy=y-a.h
          if(dy>-.1&&dy<2.5&&hypot(x-a.x,z-a.z)<.47)score-=3
       }
       if(j>5&&from.y-target.y>2.3)score-=.81
    }
    return score
 }
 function place(){
    if(!record)return
    const width=max(.39,cam.aspect),tight=min(1.68,max(1,1.337/width))
    const pitch=min(1.43,max(-.92,tilt+inc))
    const r=distance*exp(zoom*.136)*tight
    aimed(base+az,r,pitch,cam.position)
    cam.near=distance<1.3?.027:.092
    cam.lookAt(target)
    cam.fov=min(69,max(7.336,lens*exp(zoom*.435)*max(1,1.12/width/tight)))
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
    const f=cam.position.distanceTo(target)
    frame.focusAt(f,min(.027,max(.0033,f*.0091)),.438)
 }
 function select(dir=1){
    if(!available.length)return false
    if(index<0)near=cam.near
    index=(index+dir+available.length)%available.length
    record=available[index]
    const {mesh,x,y,z,key,n,yaw,a,state}=record
    if(cam.userData.observe)cam.userData.observe.layers.disable(6)
    cam.userData.observe=mesh
    if(key!=='koi'&&key!=='swallowtail'&&key!=='dragonfly')mesh.layers.enable(6)
    target.set(x,y,z);az=inc=zoom=0
    let side=1
    if(key==='kingfisher'){
       distance=.89;tilt=.098;lens=17.67;side=-1.713
       target.y+=state==='waiting'||state==='alert'?.013:.018
    }else if(key==='swallowtail'){
       distance=.59;tilt=.667;lens=16.7;side=2.16;target.y+=.011
    }else if(key==='dragonfly'){
       distance=.603;tilt=.746;lens=13.73;side=1.216;target.y+=.0064
    }else if(key==='goshawk'){
       distance=5.34;tilt=.087;lens=17.93;side=.981
    }else if(key==='deer'){
       distance=4.381;tilt=.086;lens=35.42;side=1.128
       target.x+=sin(yaw)*.165;target.z+=cos(yaw)*.165
       target.y+=a.scale*(a.graze>.31?.77:1.038)
    }else if(key==='crane'){
       distance=3.579;tilt=a.airborne?.18:.056;lens=a.airborne?34.6:30.8;side=1.139
       target.x+=sin(yaw)*.164;target.z+=cos(yaw)*.164
       target.y+=a.airborne?.864:.817
    }else{
       distance=1.719;tilt=state==='leap'?.237:.96;lens=29.6;side=1.302
    }
    let best=-Infinity
    for(const d of [side,-side,side*.694,-side*.694,side*1.53,-side*1.53]){
       const score=clearance(yaw+d)
       if(score>best){best=score;base=yaw+d}
       if(score===0)break
    }
    place()
    return true
 }
 function legend(){
    if(!record)return null
    const {n,state,key,mesh}=record
    const [,name,at,note]=entries[n]
    return {name,at,note,key,state,visible:mesh.visible,action:actions[state]||'静观',number:n+1,index,total:available.length,newEntry:!(opt.saved.fauna&(1<<n)),count:count()}
 }
 function mark(){
    if(!record||!record.mesh.visible)return false
    const bit=1<<record.n
    if((opt.saved.fauna||0)&bit)return false
    opt.saved.fauna=((opt.saved.fauna|0)|bit)&127
    opt.save()
    return true
 }
 function move(x,y,z){
    az+=x;inc=min(1.89,max(-1.83,inc+y))
    zoom=min(2.07,max(-1.654,zoom+z*.73))
    place()
 }
 function restore(){
    if(!record)return
    record=null;index=-1
    cam.userData.observe?.layers.disable(6)
    cam.userData.observe=null
    cam.near=near;cam.updateProjectionMatrix()
 }
 return {scan,select,mark,move,restore,legend,count,get total(){return available.length},get current(){return record}}
}
