'use strict'
// Chapter shots run directly on the live cast, water and lighting. A cut
// changes the camera and the actors' marks, never the renderer or the map.
window.FordCinema=function(c,tale){
 const {T,cam,scene,land,frame,saved,save}=c
 const {p,q,state:s}=tale
 const {min,max,sin,cos,PI,atan2}=Math
 const $=id=>document.getElementById(id)
 const screen=$('reel'),page=$('shotTitle'),sub=$('shotLine'),bar=$('shotTime')
 const at=new T.Vector3(),desired=new T.Vector3(),up=new T.Vector3(0,1,0),pt=new T.Vector3(),q1=new T.Quaternion()
 const cameraOperator=new T.PerspectiveCamera()
 const intro=[
    [3.83,'pan','雾隐山','序 · 两枚燕印'],
    [4.66,'yue','月泠','这半枚燕印是娘留给我的。另一半，怎么在你手里？'],
    [4.42,'shen','沈砚','十年前，有人托我爹送一趟镖。镖单上，只有你的名字。'],
    [3.71,'depart','沈砚','走吧。今天我替他送到。']
 ]
 const ending=[
    [3.42,'tableau','照夜坛','终 · 平安交镖'],
    [4.29,'shen','沈砚','两枚燕印，刚好合成一只归燕。你听，钟声停了。'],
    [4.45,'yue','月泠','镖单背面还有一行小字。平安抵达，请送镖人一同回家。'],
    [4.76,'return','月泠','沈砚，这一趟换我送你。']
 ]
 const poseKeys=['x','z','h','yaw','target','action','speed','t','dur','air','hit']
 const keep=a=>Object.fromEntries(poseKeys.map(k=>[k,a[k]]))
 const smooth=t=>t*t*(3-2*t)
 const unit=x=>min(1,max(0,x))
 const lerp=(a,b,t)=>a+(b-a)*t
 let playing=null
 function mark(a,x,z,yaw){
    a.x=x;a.z=z;a.h=land.walk(x,z);a.yaw=a.target=yaw
    a.action='idle';a.speed=a.air=a.t=a.hit=0;a.dur=1
 }
 function begin(end=false,replay=false){
    if(playing||s.active>0||s.riding||s.loading)return false
    const lines=end?ending:intro
    const duration=lines.reduce((u,e)=>u+e[0],0)
    const film={duration,lines,end,replay,time:0,local:0,cut:-1,pose:[keep(p),keep(q)],speaker:'',voice:0}
    film.restore=[s.dialog,s.notification,s.landmark,s.stamp,s.poi]
    playing=s.movie=film
    s.dialog=s.notification=s.poi=null;s.stamp=0
    tale.release()
    if(end){mark(p,4.23,-143.61,PI-.382);mark(q,5.68,-144.35,PI+.411)}
    else{mark(p,0,78,PI-.13);mark(q,1.52,77.38,PI+.319)}
    screen.hidden=false
    $('shotSound').hidden=s.unlocked&&!s.muted
    document.body.classList.add('watching')
    $('live').hidden=true
    step(0)
    return true
 }
 function endShot(){
    if(!playing)return
    const f=playing
    playing=s.movie=null
    c.pact?.stop()
    tale.release()
    Object.assign(p,f.pose[0]);Object.assign(q,f.pose[1])
    ;[s.dialog,s.notification,s.landmark,s.stamp,s.poi]=f.restore
    screen.hidden=true
    document.body.classList.remove('watching')
    frame.focusAt()
    if(!f.end){
       saved.opening=true
       if(f.replay)tale.voice('月泠','穿过照影桥，再往北走。',3.58)
    }else saved.coda=true
    save()
    tale.animate(0,true)
    if(f.end&&!f.replay)c.ui.menu('ending')
    else if(f.replay)c.ui.menu('pause')
    else c.ui.menu('')
 }
 function step(dt){
    const f=playing
    if(!f)return
    f.time+=min(.058,dt)
    let local=f.time
    let k=0
    while(k<f.lines.length&&local>=f.lines[k][0]){local-=f.lines[k][0];k++}
    if(k>=f.lines.length){endShot();return}
    const [len,type,name,text]=f.lines[k]
    f.local=local;f.unit=local/len;f.type=type
    if(k!==f.cut){
       f.cut=k;page.hidden=k>0;sub.hidden=k===0
       if(k===0){
          WY.put('shotAct',text);WY.put('shotName',name)
       }else{
          WY.put('shotWho',name);WY.put('shotWords',text)
       }
       if(k===0)tale.play(f.end?'seal':'chime')
       if(type==='return')c.pact?.start(p,q,'return')
    }
    f.speaker=type
    const weight=unit(min((local-.12)*5,(len-local-.35)*4))
    f.voice=k===0?0:weight*(.29+.285*sin(32.61*local)+.166*sin(16.33*local+.61)+.113*cos(57.13*local))
    const opacity=unit(min(local*4,(len-local)*3.6))
    if(k===0)page.style.opacity=opacity
    else sub.style.opacity=opacity
    bar.style.transform='scaleX('+unit(f.time/f.duration)+')'
 }
 function setCam(x,y,z,tx,ty,tz,fov){
    cam.position.set(x,y,z)
    cam.lookAt(tx,ty,tz)
    cam.fov=fov
 }
 function portrait(f,a,v,u){
    const head=a.model.head
    head.updateWorldMatrix(true,false)
    const sign=v?-1:1
    const distance=(v?1.69:1.82)-.316*u
    const lens=max(1,.757/cam.aspect)
    const orbit=sign*((v?.231:.329)+.153*(1-u))
    const target=head.localToWorld(at.set(0,.128,.071))
    const r=a.yaw+orbit
    desired.set(sin(r)*distance*lens,.03+.029*sin(PI*u),cos(r)*distance*lens).add(target)
    const shift=sign*.146*min(1,cam.aspect/1.34)
    const y=target.y-.047
    setCam(desired.x,desired.y,desired.z,target.x+cos(r)*shift,y,target.z-sin(r)*shift,v?25.233:25.96)
    const d=cam.position.distanceTo(target)
    return [d,d*.0169]
 }
 function camera(){
    const f=playing
    if(!f)return
    const u=f.unit,b=smooth(u)
    const wide=max(0,.87-cam.aspect)
    let lens=[0,0]
    if(f.type==='pan'){
        setCam(-17.44-6.33*u,2.12+1.82*b,52.86-5.87*u,-46.84-.78*u,10.95+2.73*b,20.6,48.3+wide*29.5)
    }else if(f.type==='tableau'){
        setCam(-1.81+2.21*u,40.37-.94*b,-134.92-2.39*u,5.2,38.6,-147.71,42.-1.91*u+wide*26.)
    }else if(f.type==='shen'||f.type==='yue'){
        const v=f.type==='yue'
        lens=portrait(f,v?q:p,v,u)
    }else if(f.type==='return'){
        setCam(7.21+1.85*u,37.32+.57*u,-147.-1.74*u,5.11,37.22,-143.42,36.65+wide*38.)
        lens=[cam.position.distanceTo(pt.set(5,37.1,-143.8)),.024]
    }else{
        cameraOperator.position.copy(cam.position)
        cameraOperator.quaternion.copy(cam.quaternion)
        const fov=cam.fov
        setCam(-1.83+.68*u,4.19+.31*u,80.64+.73*u,.73,3.78,75.21,41.3+wide*23.)
        const blend=smooth(unit(u*1.1))
        cam.position.lerp(cameraOperator.position,blend)
        cam.quaternion.slerp(cameraOperator.quaternion,blend)
        cam.fov=lerp(cam.fov,fov,blend)
    }
    const dark=1.-unit(f.time/.58)
    frame.focusAt(lens[0],lens[1],.62,dark*dark)
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 function allowSound(){
    tale.unlock()
    if(s.muted)tale.mute()
    $('shotSound').hidden=true;tale.play('chime')
 }
 $('shotSound').onclick=allowSound
 $('skipReel').onclick=()=>{tale.unlock();endShot()}
 document.addEventListener('keydown',e=>{
    if(!playing||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.repeat){e.preventDefault();e.stopImmediatePropagation();return}
    if(e.code==='KeyH'){e.preventDefault();e.stopImmediatePropagation();allowSound();return}
    if(e.code==='Tab')return
    if(['Space','Enter','Escape'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation()}
    tale.unlock();endShot()
 },true)
 return {begin,step,camera,skip:endShot,get active(){return !!playing},get cut(){return playing?.cut}}
}
