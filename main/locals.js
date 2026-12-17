'use strict'
// Both residents share one Blender atlas and one material. The camera and the
// interaction anchors follow the sculpted eye bones, including the greeting.
window.FordNeighbors=function(T,scene,land,opt){
 const {min,max,cos,sin,hypot,exp,abs}=Math
 const sat=x=>max(0,min(1,x)),smooth=x=>x*x*(3-2*x)
 const kit=window.FordResidents(T,opt)
 const $=id=>document.getElementById(id)
 const profile=[
    {x:8.48190,z:74.69206,h:2.73686,yaw:-1.24,name:'温伯',role:'听潮客栈 · 掌柜',range:3.19},
    {x:-14.99,z:67.184,h:land.walk(-14.99,67.184),yaw:1.26,name:'青芦',role:'听潮埠 · 船娘',range:2.69}
 ]
 const memories=[
   '你爹每回来，都要两只碗。一只喝茶，一只倒扣着，压住那张写了十年的镖单。',
   '我头一回掌舵时，你娘就坐在船头。她折了两只纸燕，一只留给我，一只让水带走了。'
 ]
 const news=[
   '我把铜铃挂在客栈西边的坡上。没风的时候，它倒响得最勤。',
   '过桥往右看，栖云关的旧渡册还在。翻到末页，瞧瞧谁付的船钱。',
   '西山渡上岸往南走，落了一柄折扇。握在手里沉甸甸的。',
   '顺丹枫涧往东，山道尽头有一截红绳。那结法，只有月泠会。',
   '顺栖云关往北走，路的左边压着半张药方。背面也记得看。',
   '丹枫涧东北方有块石头，圆得很。捡起来，听听像不像铃声。',
   '从西山渡往西，山脚还有人磨墨。墨是热的，砚边却一个人也没有。'
 ]
 const people=profile.map((spec,id)=>{
    const body=kit.create(id),{root}=body
    root.position.set(spec.x,spec.h,spec.z);root.rotation.y=spec.yaw;scene.add(root)
    if(id===1)land.box(spec.x,spec.z,spec.yaw,.49,.49,1.65,spec.h)
    const item={...spec,id,body,root,greet:0,near:false,wave:0,turn:0,
      poi:{type:'speech',id,label:'交谈　·　'+spec.name}}
    return item
 })
 let ctx,a,s,p,other,talk=null
 const pane=$('localTalk'),live=$('live'),meter=$('meter')
 const btn=[0,1,2].map(i=>$('localChoice'+i))
 const eye=new T.Vector3(),v=new T.Vector3()
 function near(at){
    if(at.z<63||at.z>78)return
    for(const r of people){
       const u=at.x-r.x,w=at.z-r.z
       if(u*u+w*w>r.range*r.range||abs(at.h-r.h)>1.39)continue
       // The innkeeper is on the veranda. Only talk from the open side.
       if(!r.id&&u*sin(r.yaw)+w*cos(r.yaw)<.22)continue
       return r.poi
    }
 }
 function line(message){
    WY.put('localLine',message)
    talk.age=0;talk.length=.12+message.replace(/[，。？！、：]/g,'').length*.177
 }
 function greeting(id){
    if(s.collected===127&&s.complete)return id?'七样旧物，两只燕子。你们找了这么久，原来要接的人一直在身边。':'那张没结的账，总算可以划掉了。今儿我请客，回家的人，喝热茶。'
    if(s.complete)return id?'山上钟声停了。你们听，如今湖上只剩下两支桨声。':'门口的燕子又回来了。今年它俩把巢筑在一处了。'
    if((s.bits&7)===7)return id?'三道山印都醒了。往北去，最高的那座山就是照夜坛。':'山顶有人亮了灯。两枚燕印，记得一同带上去。'
    return id?'上船么？顺水去瀑声矶，绕过白练就是西山渡。':'这身行头，跟你爹当年一个样。尝尝刚煮的松针茶，去去山寒。'
 }
 function choose(n){
    if(!talk)return
    const id=talk.r.id
    if(n===3){end();return}
    a.play('chime')
    if(n===0){
       if(!id){
          s.seal=3;p.hp=100
          line('这第一碗是你的。第二碗，替我端给那边等你的姑娘。')
          WY.put('localResult','气血已满　·　护印已复')
       }else{
          line('沿木栈道走到尽头，自有船等你。西山渡离旧钟台近，沿岸上山就行。')
          WY.put('localResult',matchMedia('(pointer:coarse)').matches?'登船后，点渡口名即可巡航':'栈桥上按 F 乘船　·　J 去瀑声矶　·　K 去西山渡')
       }
    }else if(n===1){
       line(memories[id]);WY.put('localResult','')
    }else{
       if(s.collected===127){
          line(id?'把扇骨凑到镖单背面，七处落墨的地方连在一起，正是一条回家的水路。':'七样都带回来了？我认得那松烟墨，用它写的字遇水才显。快去问问青芦。')
          WY.put('localResult','山中拾遗　·　七件已齐')
       }else{
          const order=id?[2,6,0,4,1,5,3]:[0,1,4,3,5,2,6]
          const target=order.find(i=>!(s.collected&1<<i))
          a.guide(target);line(news[target])
          WY.put('localResult','已标在山行图上　·　'+land.relics[target][2])
       }
    }
    btn.forEach((b,k)=>b.classList.toggle('chosen',n===k))
 }
 function begin(id){
    if(talk||s.movie||s.paused||s.active>0||s.riding||s.loading||!people[id]||near(p)?.id!==id)return
    a.release();a.unlock();a.play('coin')
    const r=people[id]
    talk={r,live:live.hidden,meter:meter.hidden,elapsed:0,age:0,length:0}
    s.movie={neighbor:id,speaker:'',voice:0}
    s.poi=null;s.stamp=0;s.notification=s.dialog=null
    live.hidden=meter.hidden=true
    for(const h of [p,other])h.root.visible=h.shadow.visible=false
    WY.put('localWho',r.name);WY.put('localRole',r.role)
    WY.put('localResult','')
    btn.forEach((b,k)=>{
       b.classList.remove('chosen')
       WY.put(b.lastElementChild,k===2?(s.collected===127?'七件旧物':'打听遗物'):k===1?(id?'问起母亲':'问起父亲'):(id?'打听渡口':'喝碗热茶'))
    })
    line(greeting(id))
    pane.hidden=false
    pane.focus({preventScroll:true})
 }
 function end(){
    if(!talk)return
    pane.hidden=true
    live.hidden=talk.live;meter.hidden=talk.meter
    for(const h of [p,other])h.root.visible=true
    s.movie=talk=null
    a.release();ctx.frame.focusAt();a.animate(0,true)
 }
 function connect(game,tale){
    ctx=game;a=tale;s=a.state;p=a.p;other=a.q
    people.forEach(r=>{
       const sh=r.shadow=ctx.fx.shadow(.53)
       sh.position.set(r.x,r.h+.021,r.z)
       if(r.id)sh.quaternion.setFromUnitVectors(v.set(0,0,1),eye.set(
        land.walk(r.x-.22,r.z)-land.walk(r.x+.22,r.z),.44,
        land.walk(r.x,r.z-.22)-land.walk(r.x,r.z+.22)).normalize())
       else sh.rotation.x=-Math.PI*.5
       sh.material.opacity=.83
    })
    btn.forEach((b,i)=>b.onclick=()=>choose(i))
    $('localQuit').onclick=end
    document.addEventListener('keydown',e=>{
       if(!talk||e.altKey||e.metaKey||e.ctrlKey)return
       if(e.code==='Tab'||(e.code==='Enter'||e.code==='Space')&&pane.contains(e.target)&&e.target.tagName==='BUTTON'){
          e.stopImmediatePropagation();return
       }
       e.preventDefault();e.stopImmediatePropagation()
       if(e.repeat)return
       if(['Escape','KeyF','Enter'].includes(e.code))end()
       else if(/^Digit[123]$/.test(e.code))choose(+e.code.slice(-1)-1)
       else if(e.code==='KeyH')a.mute()
    },true)
 }
 function portrait(r){
    const {cam,frame}=ctx
    r.body.eye.getWorldPosition(eye)
    const u=smooth(sat(talk.elapsed/3.65)),portrait=cam.aspect<1.04
    const radius=(2.03-.13*u)*max(1,.621/cam.aspect)
    const y=r.yaw-(r.id?-.248:.264)+.057*u
    const side=portrait?0:.182*min(1.93,cam.aspect)
    const down=portrait?.269:.135
    cam.position.set(sin(y)*radius,.037+.029*u,cos(y)*radius).add(eye)
    cam.lookAt(eye.x+cos(y)*side,eye.y-down,eye.z-sin(y)*side)
    cam.fov=portrait?36.5:29.46;cam.updateProjectionMatrix();cam.updateMatrixWorld()
    frame.focusAt(cam.position.distanceTo(eye),.025,.56)
 }
 function update(t,dt,force){
    if(talk){talk.elapsed+=dt;talk.age+=dt}
    for(const r of people){
       const {body,root}=r,speaking=talk?.r===r
       const d=hypot(ctx.cam.position.x-r.x,ctx.cam.position.z-r.z)
       root.visible=r.shadow.visible=speaking||d<(opt.quality===0?34:51)
       if(!root.visible){r.near=false;r.wave=r.greet=0;continue}
       const dist=hypot(p.x-r.x,p.z-r.z)
       if(!r.near&&dist<6.3&&!s.movie&&!s.riding){r.near=true;r.wave=1.74}
       if(dist>9)r.near=false
       r.wave=max(0,r.wave-dt)
       const greet=speaking?max(0,1-talk.elapsed*.92)*.43:r.wave>0?smooth(min(1,r.wave/.71)):.0
       r.greet+=(greet-r.greet)*(1-exp(-dt*5.9))
       let turn=0
       if(!s.movie&&dist<8){
          const dx=p.x-r.x,dz=p.z-r.z
          const angle=Math.atan2(dx,dz)-r.yaw
          if(cos(angle)>-.27)turn=max(-.61,min(.61,Math.atan2(sin(angle),cos(angle))))*sat((8-dist)/3.2)
       }
       r.turn=speaking?0:r.turn+(turn-r.turn)*(1-exp(-dt*5.18))
       root.rotation.y=r.yaw+r.turn
       let voice=0
       if(speaking){
          const h=talk.age
          voice=sat(h*15)*sat((talk.length-h)*13)*(.29+.21*sin(h*27.8)+.129*cos(h*45.6)+.11*sin(h*14))
       }
       body.update(t,dt,r.greet,speaking||d<3.7||force&&s.loading?2:d<13?1:0,sat(voice))
       if(speaking)portrait(r)
    }
 }
 return {people,ready:kit.ready,near,connect,begin,end,update,get active(){return !!talk}}
}
