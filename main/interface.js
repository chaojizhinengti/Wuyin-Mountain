'use strict'
window.FordInterface=function(c,tale){
 const {stage,T,land,saved,scene,cam,sky,screen,fx}=c
 const {state:s,p,q,foes,pool}=tale
 const {hypot,abs,max,min,round,cos,sin,PI,atan2}=Math
 const $=id=>document.getElementById(id),query=x=>document.querySelector(x),all=x=>Array.from(document.querySelectorAll(x))
 const show=(node,on)=>{if(typeof node==='string')node=$(node);if(node.hidden===!!on)node.hidden=!on}
 const txt=WY.put
 const bind=(id,fn)=>{$(id).onclick=e=>{e.stopPropagation();$(id).blur();tale.unlock();fn()}}
 const set=(node,b)=>node.classList.toggle('on',!!b)
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 const names=['听潮客栈','栖云关','丹枫涧','旧钟台','照夜坛']
 const desc=['越过照影桥，栖云关就在对岸。路边的驿亭或许留着上一趟镖的线索。','桥北的两阵伏魈截断山道，守住月泠的三道护印。','东边红枫成林，是白面藏身的涧谷。躲开它的落点再回身连斩。','西岭古塔下传来铃音。等对方扑向月泠时回护，可以补回一道护印。','集齐三枚山印，在北面的照夜坛结束这趟护送。双魈相聚时出手，合印能同时伤到两者。']
 const {camps,relics,walk}=land
 const targets=relics.map(([x,z,name])=>({x,z,h:walk(x,z),name}))
 const goal=()=>s.voyage?shipMarks[s.voyage.dest]:s.active<0&&s.guideItem>=0?targets[s.guideItem]:camps[s.mission]
 let clue=-1
 const activeN=a=>a.kind==='small'?'伏魈':a.kind==='mask'?'白面':'鸣铃'
 const count=n=>n.toString(2).split('1').length-1
 const keys=all('#abilities button')
 const button={},ink=all('#gauges i'),seals=all('#gauges b'),health=query('.vitalbar i'),delayed=query('.vitalbar b'),bossBar=query('#enemyBar i')
 const line=query('#speak span'),speaker=query('#speak b'),meter=$('meter')
 const v=new T.Vector3()
 let view='',selected=0,stats=false,hide=false,oldHP=-1,count0=-1,lastMini=0,lastHud=0,candidate=-1
 let first=true,pausedBefore=false,art=false,photoFrom=false,previousPage='',markerLock=null
 let manual='',backTo='',hiddenPanel=false
 const combo=$('count'),digits=document.createElement('b')
 const comboUnit=document.createTextNode('');txt(comboUnit,'　连击');combo.append(digits,comboUnit);combo.hidden=true
 const holder=$('names'),floaters=$('hits')
 const labels=pool.map(()=>{
    const el=document.createElement('div');el.className='enemyLabel';el.innerHTML='<span></span><b><em></em></b>'
    el.hidden=true;holder.append(el)
    return {el,head:el.firstChild,life:el.querySelector('em')}
 })
 const residents=(c.neighbors?.people||[]).map(r=>{
    const label=document.createElement('div')
    label.className='localName';txt(label,r.name);label.hidden=true;holder.append(label)
    return {label,r}
 })
 const beacon=document.createElement('div')
 beacon.className='beacon';beacon.innerHTML='<span></span><i></i>';holder.append(beacon)
 const numbers=Array.from({length:22},()=>{
    const el=document.createElement('div');el.className='damage';el.hidden=true;floaters.append(el)
    return {el,age:1}
 })
 let current=0
 function number(f,n,major,source){
    const k=numbers[current++%numbers.length]
    k.x=f.x;k.y=f.h+(f.boss?2.76:1.96);k.z=f.z;k.age=0;k.side=(current%5-2)*.77;k.start=s.time
    txt(k.el,String(n));k.el.className='damage'+(major?' crit':source==='partner'?' spell':'')
 }
 function project(el,x,y,z,dx=0,dy=0){
    v.set(x,y,z).project(cam)
    const inFrame=v.z<1&&v.z>0&&Math.abs(v.x)<1.07&&Math.abs(v.y)<1.12
    show(el,inFrame)
    if(!inFrame)return false
    el.style.transform='translate3d('+(round((v.x+1)*.5*innerWidth+dx))+'px,'+round((1-v.y)*.5*innerHeight+dy)+'px,0) translate(-50%,-100%)'
    return true
 }
 function bindings(){
    for(const {r,label} of residents){
       const d=dist(r,p)
       if(d>16||s.active>=0||s.riding||!r.root.visible||(!r.id&&p.x>r.x-.16)||s.poi?.type==='speech'||s.stamp>0){show(label,false);continue}
       if(!project(label,r.x,r.h+r.body.height+.24,r.z))continue
       if(abs(v.x)>.84||v.y>.59||v.y<-.64){show(label,false);continue}
       label.style.opacity=String(min(1,(16-d)/3.7))
    }
    for(let i=0;i<labels.length;i++){
       const a=pool[i],label=labels[i]
       if(!a.alive||a.action==='dead'){show(label.el,false);continue}
       if(!project(label.el,a.x,a.h+(a.boss?3.14:2.21),a.z))continue
       txt(label.head,activeN(a)+(a.action==='wind'?'　！':''))
       label.el.classList.toggle('locked',a===s.lock)
       label.life.style.transform='scaleX('+max(0,a.hp/a.maxHp)+')'
    }
    for(const k of numbers){
       if(k.age>=1)continue
       k.age=(s.time-k.start)/.82
       if(k.age>=1){show(k.el,false);continue}
       project(k.el,k.x,k.y,k.z,k.side*innerHeight*.043,-(1-(1-k.age)**2)*innerHeight*.068)
       k.el.style.opacity=String(min(1,(1-k.age)*3.4))
    }
 }
 // Relief, original contour lines, paths and map inscriptions are generated
 // once from the collision field itself. The small radar reuses this atlas.
 const contour=document.createElement('canvas')
 contour.width=contour.height=900
 const cg=contour.getContext('2d'),px=x=>450+x*1.5
 function chart(){
    const img=cg.createImageData(900,900),a=img.data
    for(let j=0,k=0;j<900;j++)for(let i=0;i<900;i++,k+=4){
       const x=(i-450)/1.5,z=(j-450)/1.5,h=land.height(x,z)
       const diff=land.height(x-1,z-1)-h
       const crests=h%4.2<.254?1:0
       const s=Math.max(-.69,Math.min(.83,diff*.55))
       const hcol=Math.min(1,Math.max(0,h/54))
       const val=1-s*.37+.055*Math.sin(x*127+z*21)
       a[k]=h<=0?20:(35+hcol*82+crests*21)*val
       a[k+1]=h<=0?83:(65+hcol*55+crests*17)*val
       a[k+2]=h<=0?89:(63+hcol*41+crests*13)*val
       a[k+3]=255
    }
    cg.putImageData(img,0,0)
    for(const path of land.line){
       cg.beginPath()
       for(let i=0;i<path.length;i++){
          const [x,z]=path[i];if(i===0)cg.moveTo(px(x),px(z));else cg.lineTo(px(x),px(z))
       }
       cg.strokeStyle='#06202b81';cg.lineWidth=5;cg.stroke()
       cg.strokeStyle='#d7b683aa';cg.lineWidth=2;cg.stroke()
    }
    for(const [k,x,z,y,yaw,f] of land.places){
       cg.save();cg.translate(px(x),px(z));cg.rotate(-yaw);cg.fillStyle='#af7453'
       cg.fillRect(-5*f,-3*f,10*f,6*f);cg.strokeStyle='#f2cc98b0';cg.strokeRect(-5*f,-3*f,10*f,6*f);cg.restore()
    }
 }
 chart()
 function pin(ctx,x,z,yaw,size,trim='#f9ebb3'){
    ctx.save();ctx.translate(x,z);ctx.rotate(yaw);ctx.scale(size,size)
    ctx.beginPath();ctx.moveTo(0,-1.25);ctx.lineTo(.787,.88);ctx.lineTo(0,.496);ctx.lineTo(-.787,.88);ctx.closePath()
    ctx.lineWidth=.24;ctx.strokeStyle='#061b1e';ctx.stroke();ctx.fillStyle=trim;ctx.fill();ctx.restore()
 }
 function diamond(ctx,x,z,size,color){
    ctx.save();ctx.translate(x,z);ctx.rotate(Math.PI/4)
    ctx.fillStyle=color;ctx.fillRect(-size,-size,size*2,size*2)
    ctx.strokeStyle='#172121';ctx.lineWidth=1.5;ctx.strokeRect(-size,-size,size*2,size*2);ctx.restore()
 }
 const mc=$('radar').getContext('2d'),wc=query('#worldMap canvas').getContext('2d')
 function map(mini,yaw){
    const r=mini?301:1120,ctx=mini?mc:wc,scale=mini?2.24:1120/900
    const x0=mini?px(p.x):450,z0=mini?px(p.z):450
    const xx=x=>(px(x)-x0)*scale+r/2,zz=z=>(px(z)-z0)*scale+r/2
    ctx.fillStyle=mini?'#11222c':'#203536';ctx.fillRect(0,0,r,r)
    ctx.drawImage(contour,r/2-x0*scale,r/2-z0*scale,900*scale,900*scale)
    const shade=ctx.createRadialGradient(r*.5,r*.5,r*.1,r*.5,r*.5,r*.62)
    shade.addColorStop(0,'#05151d05');shade.addColorStop(1,mini?'#061b26ad':'#081c26e6')
    ctx.fillStyle=shade;ctx.fillRect(0,0,r,r)
    if(!mini){
       for(let j=0;j<relics.length;j++){
          const [x,z]=relics[j]
          if(!(s.collected&(1<<j)))diamond(ctx,xx(x),zz(z),j===s.guideItem?10:6,j===s.guideItem?'#ffbb55':'#fceec4')
       }
       ctx.strokeStyle='#ecd7a630';ctx.lineWidth=1
       for(let i=1;i<6;i++){
          ctx.beginPath();let step=i*r/6
          ctx.moveTo(0,step);ctx.lineTo(r,step);ctx.moveTo(step,0);ctx.lineTo(step,r);ctx.stroke()
       }
    }else{
       for(let j=0;j<camps.length;j++){
          const a=camps[j]
          diamond(ctx,xx(a.x),zz(a.z),8,j===s.mission?'#ffd38c':s.found&(1<<j)?'#89dddf':'#c19969')
       }
       for(const f of foes)if(f.alive)diamond(ctx,xx(f.x),zz(f.z),4.8,'#ff715a')
       diamond(ctx,xx(q.x),zz(q.z),5.5,'#aaf5ff')
       const dest=goal()
       if(dest){
          const angle=atan2(dest.x-p.x,p.z-dest.z)
          if(dist(dest,p)>38)diamond(ctx,r*.5+129*sin(angle),r*.5-129*cos(angle),8.4,'#ffbf53')
       }
    }
    const focus=targets[!mini&&clue>=0?clue:s.guideItem]
    if(focus&&(!mini||!s.voyage&&s.active<0)){
       const x=xx(focus.x),z=zz(focus.z)
       ctx.strokeStyle='#ffd48a';ctx.lineWidth=mini?1.7:2.86
       ctx.beginPath();ctx.arc(x,z,mini?13:24,0,2*PI);ctx.stroke()
       diamond(ctx,x,z,mini?7:11,'#ffc867')
    }
    for(let i=0;i<shipMarks.length;i++){
       const d=shipMarks[i],x=xx(d.x),z=zz(d.z-4),focus=s.voyage?.dest===i
       ctx.save()
       ctx.translate(x,z);ctx.strokeStyle=focus?'#ffd283':'#abe1de'
       ctx.fillStyle='#0e2731';ctx.lineWidth=mini?2.1:2.24
       const r=mini?11:12
       ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke()
       ctx.beginPath();ctx.moveTo(-7,1);ctx.lineTo(7,1);ctx.lineTo(4,5);ctx.lineTo(-4,5);ctx.closePath()
       ctx.moveTo(-2,1);ctx.lineTo(-2,-6);ctx.lineTo(5,-1);ctx.stroke()
       if(!mini){
          ctx.font='bold 19px serif';ctx.textAlign='center'
          ctx.fillStyle='#d6ebd9';ctx.lineWidth=4
          ctx.strokeStyle='#0d2a30';const label=WY.t(d.name);ctx.strokeText(label,0,34,119);ctx.fillText(label,0,34,119)
       }
       ctx.restore()
    }
    pin(ctx,xx(p.x),zz(p.z),yaw,mini?13.1:13.9)
 }
 const pins=camps.map((a,i)=>{
    const e=document.createElement('button');txt(e,a.name)
    e.style.left=100*px(a.x)/900+'%';e.style.top=100*px(a.z)/900+'%';e.onclick=()=>select(i)
    $('pins').append(e);return e
 })
 const way=camps.map((a,i)=>{
    const e=document.createElement('button');const text=document.createTextNode('');txt(text,a.name);e.append(text,document.createElement('span'))
    e.onclick=()=>select(i);$('routes').append(e);return e
 })
 function select(i){
    if(clue!==-1){
       clue=-1
       for(const b of $('relicShelf').children)b.classList.remove('selected')
       map(false,tale.view().yaw)
    }
    selected=i
    for(let n=0;n<way.length;n++){
       pins[n].classList.toggle('chosen',n===i);way[n].classList.toggle('chosen',n===i)
       pins[n].classList.toggle('open',!!(s.found&(1<<n)))
       txt(way[n].lastChild,n>0&&(s.bits&(1<<(n-1)))?'已解印':round(dist(p,camps[n]))+' 米')
    }
    txt('selected',camps[i].name)
    txt('description',desc[i])
    const available=!!(s.found&(1<<i))
    $('travel').disabled=!available||s.active>0
    txt('travel',s.active>0?'战斗中不可传送':available?'前往驿点':'抵达后开放')
    const trackable=i!==0&&!(s.bits&(1<<(i-1)))
    txt('tracking',trackable?'循迹':'已抵达');$('tracking').disabled=!trackable
 }
 const curio=FordCurio(c,tale)
 function openAtlas(){
    clue=-1;map(false,tale.view().yaw)
    select(s.mission>0?s.mission:s.lastCamp)
    txt('relicTitle','山中拾遗　'+count(s.collected)+' / 7')
    const row=$('relicShelf');row.replaceChildren()
    relics.forEach((r,i)=>{
       const b=document.createElement('button'),done=!!(s.collected&(1<<i))
       txt(b,done?r[2]:s.guideItem===i?'追踪':'未寻');b.classList.toggle('treasured',done)
       WY.attr(b,'aria-label',done?'查看'+r[2]:'拾遗线索 '+(i+1))
       b.classList.toggle('tracked',s.guideItem===i)
       b.onclick=()=>{
          if(done&&c.keepsakes){view='curio';curio.open(i,b);return}
          clue=i
          for(const el of $('relicShelf').children)el.classList.toggle('selected',el===b)
          for(const el of [...pins,...way])el.classList.remove('chosen')
          map(false,tale.view().yaw)
          txt('selected','拾遗　·　'+r[2])
          txt('description','距此约 '+round(hypot(r[0]-p.x,r[1]-p.z))+' 米。沿图中金环寻找，靠近后即可拾取。')
          txt('tracking',s.guideItem===i?'取消追踪':'追踪遗物');$('tracking').disabled=false
          txt('travel','选择驿点');$('travel').disabled=true
       };row.append(b)
    })
 }
 const quality=['流畅','均衡','精致']
 function refresh(){
    txt('climateBtn','天时　·　'+c.weather.label+'　V')
    txt('skyPhoto',c.weather.label+'　V')
    txt('qualityBtn','画质　·　'+quality[c.opt.quality])
    txt('adaptiveBtn','渲染分辨率　·　'+(c.opt.adaptive?'动态调节':'固定'))
    $('adaptiveBtn').setAttribute('aria-pressed',String(c.opt.adaptive))
    txt('soundBtn','声音　·　'+(s.muted?'关':'开'))
    txt('account','解印 '+count(s.bits)+' / 4　　拾遗 '+count(s.collected)+' / 7　　观物 '+notes.count()+' / 7　　退敌 '+s.total+'　　完成 '+(saved.wins||0)+' 趟')
 }
 function menu(name){
    if(name==='photo')return enterPhoto()
    if(view==='curio')curio.close()
    if(view==='photo')exitPhoto(true)
    backTo=name==='map'&&view==='pause'?'pause':''
    view=name
    tale.pause(!!view)
    show('live',!view&&!hide);show('overlay',!!view);show('meter',!view&&stats);show('photo',false)
    if(!view){refresh();lastMini=lastHud=0;return}
    show('system',name!=='map');show('atlas',name==='map')
    show('close',name!=='defeat')
    const fail=name==='defeat',end=name==='ending'
    txt('folio','雾 隐 山　 /　 '+(end?'镖 书':fail?'再 起':'山 海 志'))
    txt('panelTitle',name==='map'?'山行图':fail?(p.hp<=0?'镖人力竭':'护印尽碎'):end?'平安交镖':'暂歇')
    refresh()
    if(name==='map'){openAtlas();return}
    show('again',s.complete&&!fail)
    show('mapBtn',!fail);show('photoBtn',!fail)
    show('watchStory',!fail&&s.active<0&&!s.riding&&!s.mounted&&p.h>=-.1&&!p.air)
    txt('watchStory',end?'重温尾声':'重温开场')
    txt('retreat',fail?'回听潮客栈':'回到上一处驿点')
    txt('continue',fail?'重试本场':end?'继续游历':'继续行镖')
    txt('headingGuide',fail?'留意落点　守住护印':end?'山路有尽　镖途未央':'连解三印　再上照夜坛')
    txt('guideCopy',fail?'走出红圈，或在落地前按 Shift 闪身。月泠被盯上时按 E 回护，守住护印，连斩第三段或挑墨可积攒墨势。':end?'山中铃声已息。案头多了一枚燕印，底下压着下次的镖单。你可以留下寻找七处遗物，也可以保留拾遗记录，再次挑战各阵。':'栖云关、丹枫涧、旧钟台可自选次序。靠近石阵迎战，守好月泠的护印。击破三阵后，前往北面照夜坛。抵达的驿点可用山行图传送。')
 }
 function resume(){
    if(view==='defeat')return
    if(view==='curio'){curio.close();view='map';return}
    if(view==='photo'){exitPhoto();return}
    menu(backTo)
 }
 function retry(n){
    menu('');tale.teleport(n);tale.animate(.015,true)
 }
 bind('openPause',()=>menu('pause'));bind('miniPause',()=>menu('pause'))
 bind('openMap',()=>menu('map'));bind('mapBtn',()=>menu('map'))
 bind('close',resume);bind('continue',()=>view==='defeat'?retry(s.lastCamp):menu(''))
 bind('retreat',()=>retry(view==='defeat'?0:s.lastCamp))
 bind('again',()=>{tale.restart();menu('')})
 bind('watchStory',()=>{const end=view==='ending';menu('');c.cinema.begin(end,true)})
 function changeSky(){
    if(c.stills.busy)return
    c.weather.set((c.weather.mode+1)%3,!!view)
    if(view==='photo')photoClear=false
    if(!view)tale.tip('雾隐山　·　'+c.weather.label)
    refresh()
 }
 bind('climateBtn',changeSky);bind('skyPhoto',changeSky)
 bind('qualityBtn',()=>{c.setQuality((c.opt.quality+1)%3);refresh()})
 bind('adaptiveBtn',()=>{c.setAdaptive(!c.opt.adaptive);refresh()})
 bind('soundBtn',()=>{tale.mute();refresh()})
 bind('tracking',()=>{
    if(clue>=0){
       tale.guide(s.guideItem===clue?-1:clue)
       menu('');tale.tip(s.guideItem===-1?'已取消追踪':'追踪　·　'+targets[clue].name)
    }else{tale.mark(selected);menu('');tale.tip('循迹　·　'+names[selected])}
 })
 bind('travel',()=>retry(selected))
 bind('interact',()=>tale.interact())
 let drag=null,photoDx=0,photoDy=0,photoZoom=0,snapOrigin=null,photoClear=true
 const closeName=['山行','沈砚','月泠','同行','观物','寻迹']
 const notes=c.notes=FordFieldNotes(c,tale)
 function describeSpecies(){
    const d=notes.legend()
    if(!d)return
    txt('fieldNo',String(d.number).padStart(2,'0')+' / 07')
    txt('speciesName',d.name);txt('speciesAction',d.action)
    txt('speciesNote',d.note)
    txt('fieldLedger',d.at+'　·　已观 '+d.count+' / 7')
    show('bestiary',true)
    show('moodBtn',d.total>1)
    txt('moodBtn','下一种')
    WY.attr($('moodBtn'),'title','附近 '+d.total+' 种　3 / ← / →')
 }
 let sitter=0,mood=0,lookState=null
 const eyePt=new T.Vector3(),faceRot=new T.Quaternion(),stepVector=new T.Vector3()
 const moodText=['自然','浅笑','凝神','抬眉','闭目']
 // Read a recent pressure mark in place. Requiring clear space around
 // the print avoids aiming into a skirt hem, into the pier or below a hoof.
 const printNames=['沈砚 · 双沿玄靴','月泠 · 莲纹云履','坐骑 · 铁掌蹄印']
 let trail=[],markIndex=-1
 function findTrail(){
    const footprints=c.imprints,classes=new Map()
    markIndex=-1;trail=[]
    if(!footprints?.stats.alive)return 0
    const lane=s.mounted?2.35:1.57
    for(const m of footprints.records){
       if(m.birth<0||footprints.time-m.birth>m.duration*.812)continue
       const {x,z}=m
       const r=hypot(x-p.x,z-p.z)
       if(r>7.52||r<lane||hypot(x-q.x,z-q.z)<lane)continue
       const h=land.walk(x,z)
       if(land.onBridge(x,z)||land.pier(x,z)||h<.036||
          tale.blocked(x,z,h,.43)||land.biome(x,z)>.25)continue
       if(abs(land.walk(x-.19,z)-land.walk(x+.19,z))>.21||abs(land.walk(x,z-.19)-land.walk(x,z+.19))>.21)continue
       const n=classes.get(m.id)
       if(!n||n.birth<m.birth)classes.set(m.id,m)
    }
    trail=[...classes.values()].sort((a,b)=>s.mounted?b.id-a.id:a.id-b.id)
    return trail.length
 }
 function earthLook(dx=0,dy=0,dz=0){
    const a=trail[markIndex]
    if(!a)return
    photoDx+=dx;photoDy=max(-.685,min(.563,photoDy+dy));photoZoom=max(-1.713,min(8.7,photoZoom+dz))
    const v=.937+photoDy,dir=a.angle+PI+photoDx+.29
    const r=(a.id===2?.562:.671)*Math.exp(.183*photoZoom)*max(1,.71/cam.aspect)
    const x=a.x+r*cos(v)*sin(dir),z=a.z+r*cos(v)*cos(dir),h=land.walk(a.x,a.z)
    cam.position.set(x,max(land.walk(x,z)+.136,h+sin(v)*r),z)
    cam.lookAt(a.x,h,a.z);cam.fov=38;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
    c.frame.focusAt(hypot(x-a.x,cam.position.y-h,z-a.z),.00177,.24)
    cam.userData.inspectSoil=true;cam.userData.inspectPoint={x:a.x,z:a.z};photoClear=false
 }
 function poseSitter(which,cycle=false){
    if(!snapOrigin||c.stills.busy)return
    if(which===4&&!notes.total){
       txt('phototip','到桥头、荷塘或林间寻找生灵')
       return
    }
    if(which===5&&!trail.length){txt('phototip','到泥地或沙岸留下足迹，再靠近细看');return}
    if(sitter===4&&which!==4)notes.restore()
    if(sitter===5&&which!==5){cam.userData.inspectSoil=false;cam.userData.inspectPoint=null;markIndex=-1}
    if(lookState){lookState.restore();lookState=null}
    if(!cycle){photoDx=photoDy=photoZoom=0;mood=0}
    else mood=(mood+1)%moodText.length
    sitter=which
    for(let j=0;j<6;j++)$('pose'+j).setAttribute('aria-pressed',String(j===sitter))
    show('bestiary',false)
    txt('phototip','')
    if(sitter===5){
       markIndex=(markIndex+(cycle===-1?-1:1)+trail.length)%trail.length
       photoDx=photoDy=photoZoom=0
       show('moodBtn',trail.length>1);txt('moodBtn','下一枚')
       WY.attr($('moodBtn'),'title','切换足迹　3 / ← / →')
       txt('phototip',printNames[trail[markIndex].id]);earthLook()
       return
    }
    if(sitter===4){
       notes.select(cycle===-1?-1:1);describeSpecies()
       photoClear=false
       return
    }
    WY.attr($('moodBtn'),'title','切换神态　3')
    show('moodBtn',!!sitter)
    txt('moodBtn',moodText[mood])
    if(!sitter){
       cam.position.copy(snapOrigin.pt);cam.quaternion.copy(snapOrigin.rot);cam.fov=snapOrigin.fov
       cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
       c.frame.focusAt()
       photoClear=false
       return
    }
    const together=sitter===3&&!s.mounted&&!s.riding&&s.active<0&&!(p.air>.001)
    // Stage a tighter souvenir portrait only on clear, level ground. The
    // actors' navigation, follow path, live controls and stored pose stay put.
    const spread=dist(p,q),shift=together&&spread>1.007&&spread<3.21?(spread-.971)/(spread*2):0
    let safe=!!shift
    const spots=[p,q].map((a,i)=>{
       const b=i?p:q
       const x=a.x+(b.x-a.x)*shift,z=a.z+(b.z-a.z)*shift,h=land.walk(x,z)
       if(safe){
          for(let j=1;j<=3;j++){
             const u=a.x+(x-a.x)*j/3,v=a.z+(z-a.z)*j/3
             if(tale.blocked(u,v,land.walk(u,v),.353)){safe=false;break}
          }
          if(h<.14||abs(h-a.h)>.088||abs(p.h-q.h)>.163||land.onBridge(x,z)||land.pier(x,z))safe=false
          for(let j=0;j<8&&safe;j++)if(abs(land.walk(x+.28*cos(j*PI*.25),z+.28*sin(j*PI*.25))-h)>.067)safe=false
       }
       return new T.Vector3(x,h,z)
    })
    const sessions=(sitter===3?[p,q]:[sitter===1?p:q]).map((a,i)=>{
       const pose=a.model.head.userData.photoSession(),rot=a.root.quaternion.clone()
       return {
          origin:a.root.position.clone(),shade:a.shadow.position.clone(),
          restore(){
             if(together)a.root.quaternion.copy(rot)
             if(safe){a.root.position.copy(this.origin);a.shadow.position.copy(this.shade)}
             pose.restore()
          },
          act:pose.act,
          face(az){
             if(!together)return
             if(safe){
                a.root.position.copy(spots[i]);a.shadow.position.copy(spots[i]);a.shadow.position.y+=.041
             }
             // Pose the whole figure around the planted stance. Keep its
             // head turn subtle and leave the reins, paddle and attacks alone.
             const gaze=stepVector.set(0,0,1).applyQuaternion(a.model.head.getWorldQuaternion(faceRot))
             const d=az-atan2(gaze.x,gaze.z)
             a.root.rotateY(atan2(sin(d),cos(d)))
          }
       }
    })
    lookState={restore(){for(const v of sessions)v.restore()},act(...values){for(const v of sessions)v.act(...values)},
        face(az,inward){sessions[0].face(az+inward);sessions[1].face(az-inward)}}
    adjustPhoto(0,0,0)
 }
 function portrait(dx,dy,dz){
    const a=sitter===1?p:q
    const head=a.model.head
    photoDx+=dx
    photoDy=max(-.78,min(.74,photoDy+dy))
    photoZoom=max(-.66,min(5.5,photoZoom+dz*.61))
    lookState.restore()
    head.updateWorldMatrix(true,false)
    const f=sitter===2
    if(sitter===3){
       const h=a=>a.model.head.localToWorld(new T.Vector3(0,a===p?.127:.122,.071))
       const baseline=atan2(p.z-q.z,q.x-p.x)
       const front=atan2(sin(p.yaw)+sin(q.yaw),cos(p.yaw)+cos(q.yaw))
       const lower=cos(front-baseline)<0
       const lateral=baseline+(lower?PI:0)
       const az=lateral+photoDx+(s.mounted||s.riding?.216:.077)*sin(front-lateral)
       lookState.face(lateral+.167*sin(photoDx),lower?-.118:.118)
       const l=h(p),right=h(q),axis=right.clone().sub(l)
       const mid=l.clone().lerp(right,.5)
       const width=Math.hypot(axis.x,axis.z)
       const full=s.mounted||s.riding
       const narrow=max(0,min(1,(1.33-cam.aspect)/.875))
       const lens=(full?36:31)+narrow*(full?21:25)
       const tangent=Math.tan(lens*PI/360)
       const distance=max(full?4.94:1.853,(width+(full?1.73:.941-.146*narrow))/max(.19,2*tangent*cam.aspect))
       const radius=max(.89,distance*(1+photoZoom*.52))
       const inc=photoDy+(full?.027:.013)
       mid.y-=full?.92:.165+.46*narrow+max(0,photoZoom)*.18
       cam.position.set(mid.x+sin(az)*cos(inc)*radius,mid.y+sin(inc)*radius+.127,mid.z+cos(az)*cos(inc)*radius)
       cam.position.y=max(land.walk(cam.position.x,cam.position.z)+.174,cam.position.y)
       cam.lookAt(mid);cam.fov=lens;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
       lookState.act(mood,true,cam.position)
       const plane=(cam.position.distanceTo(l)+cam.position.distanceTo(right))*.5
       c.frame.focusAt(plane,.021+min(.012,distance*.004),.37)
       photoClear=false
       return
    }
    const focus=head.localToWorld(eyePt.set(0,f?.123:.13,.075))
    const k=max(1,.835/cam.aspect)
    const r=k*max(.692,1.31+photoZoom)
    const angle=photoDx+(f?-.308:.334),v=photoDy+.016
    head.getWorldQuaternion(faceRot)
    stepVector.set(sin(angle)*cos(v),sin(v),cos(angle)*cos(v)).applyQuaternion(faceRot)
    cam.position.copy(focus).addScaledVector(stepVector,r)
    cam.position.y=max(land.walk(cam.position.x,cam.position.z)+.088,cam.position.y)
    focus.y-=.048+max(0,photoZoom)*.084
    cam.lookAt(focus)
    cam.fov=min(45,max(23,25.35+photoZoom*3.4));cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
    lookState.act(mood,true,cam.position)
    const near=cam.position.distanceTo(head.localToWorld(eyePt.set(0,.128,.09)))
    c.frame.focusAt(near,.0166*max(.76,near),.68)
    photoClear=false
 }
 for(let i=0;i<6;i++)bind('pose'+i,()=>poseSitter(i))
 bind('moodBtn',()=>poseSitter(sitter,true))
 function enterPhoto(){
    if(view==='defeat'||s.loading)return
    photoFrom=view==='pause';refresh()
    c.photoSize(true)
    view='photo';tale.pause(true);show('overlay',false);show('meter',false);show('live',false);show('photo',true)
    photoDx=photoDy=photoZoom=0;snapOrigin={pt:cam.position.clone(),rot:cam.quaternion.clone(),fov:cam.fov,ratio:cam.aspect}
    $('pose4').disabled=!notes.scan()
    show('pose5',findTrail()>0)
    WY.attr($('pose4'),'title',notes.total?'附近 '+notes.total+' 种生灵　5':'靠近荷塘、桥头或野生动物再观察')
    poseSitter(0);txt('phototip','');photoClear=false
    WY.attr($('shutter'),'title','导出 '+c.stills.pixels().join(' × ')+' 原画照片　Enter')
 }
 function exitPhoto(toOther=false){
    if(!snapOrigin)return
    c.stills.release()
    cam.userData.inspectSoil=false;cam.userData.inspectPoint=null;trail=[];markIndex=-1
    notes.restore()
    show('bestiary',false)
    if(lookState)lookState.restore()
    lookState=null;sitter=0;c.frame.focusAt()
    cam.position.copy(snapOrigin.pt);cam.quaternion.copy(snapOrigin.rot);cam.fov=snapOrigin.fov
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
    snapOrigin=null;view='';show('photo',false)
    c.photoSize(false)
    if(!toOther)menu(photoFrom?'pause':'')
 }
 function adjustPhoto(dx,dy,dz=0){
    if(!snapOrigin||c.stills.busy)return
    if(sitter===4){notes.move(dx,dy,dz);photoClear=false;return}
    if(sitter===5){earthLook(dx,dy,dz);return}
    if(sitter)return portrait(dx,dy,dz)
    photoDx+=dx
    photoDy=max(-.67,min(.94,photoDy+dy));photoZoom=max(-2.98,min(8,photoZoom+dz))
    const {yaw,pitch}=tale.view(),phi=yaw+photoDx,e=pitch+photoDy
    const a=tale.p,ty=a.h+1.25+(a.air||0)+(s.mounted?.632:0),r=max(.83,tale.view().zoom+photoZoom)
    const x=a.x-sin(phi)*cos(e)*r,z=a.z+cos(phi)*cos(e)*r
    cam.position.set(x,max(land.walk(x,z)+.21,ty+r*sin(e)),z)
    cam.lookAt(a.x,ty,a.z)
    cam.fov=max(28,47+min(0,photoZoom)*6)
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true);photoClear=false
 }
 async function shutter(){
    if(!snapOrigin||c.stills.busy)return
    const stamp=snapOrigin
    txt('phototip','保存中')
    try{
       const result=await c.stills.take((n,m)=>txt('shutter','成像　'+n+' / '+m))
       if(!result)return
       const {blob,w,h}=result
       const a=document.createElement('a'),url=URL.createObjectURL(blob)
       a.href=url;a.download=WY.t('雾隐山')+'-'+WY.t(notes.legend()?.name||closeName[sitter])+'-'+Date.now()+'.png';a.click()
       setTimeout(()=>URL.revokeObjectURL(url),32000)
       txt('phototip',w+' × '+h+'　PNG')
    }catch(e){
       txt('phototip','导出失败，请重试')
       console.warn('留影',e.message)
    }finally{
       if(snapOrigin===stamp||!snapOrigin)txt('shutter','保存照片　↵')
       photoClear=false
    }
 }
 bind('photoBtn',enterPhoto);bind('exitPhoto',()=>exitPhoto());bind('minus',()=>adjustPhoto(0,0,.62));bind('plus',()=>adjustPhoto(0,0,-.62));bind('shutter',shutter)
 bind('callSteed',()=>tale.press('KeyX'))
 const hotkeys=new Set('KeyX KeyA KeyS KeyD KeyW KeyJ KeyK KeyQ KeyE KeyT KeyV KeyH KeyG KeyF KeyR KeyM KeyC ArrowLeft ArrowRight ArrowUp ArrowDown Tab Escape ShiftLeft ShiftRight Space F3 Enter Digit0 Digit1 Digit2 Digit3 Digit4 Digit5 Digit6'.split(' '))
 document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!hotkeys.has(e.code))return
    if((e.code==='Space'||e.code==='Enter')&&view&&e.target?.tagName==='BUTTON')return
    if(view&&e.code==='Tab')return
    if(s.loading)return
    const code=e.code
    e.preventDefault()
    if(e.repeat)return
    tale.unlock()
    if(code==='KeyV'&&(!view||view==='pause'||view==='photo')){changeSky();return}
    if(code==='Escape'){view?resume():menu('pause');return}
    if(view==='curio'){if(code==='KeyM')resume();else curio.input(code);return}
    if(view==='photo'){
       if(code==='KeyG')show('photo',$('photo').hidden)
       if(code==='KeyC')exitPhoto()
       if(code==='Enter')shutter()
       if(/^Digit[012]$/.test(code))poseSitter(Number(code[5]))
       if(code==='Digit3'&&sitter)poseSitter(sitter,true)
       if(code==='Digit4')poseSitter(3)
       if(code==='Digit5')poseSitter(4)
       if(code==='Digit6')poseSitter(5)
       if(sitter===5&&(code==='ArrowRight'||code==='ArrowLeft'))poseSitter(5,code==='ArrowLeft'?-1:1)
       if(sitter===4&&(code==='ArrowRight'||code==='ArrowLeft'))poseSitter(4,code==='ArrowLeft'?-1:1)
       return
    }
    if(view==='defeat'){if(code==='Enter')retry(s.lastCamp);return}
    if(code==='KeyM'){view==='map'?resume():menu('map');return}
    if(code==='KeyC'){enterPhoto();return}
    if(code==='KeyH'){tale.mute();refresh();tale.tip('声音已'+(s.muted?'关闭':'开启'));return}
    if(view)return
    if(code==='F3'){stats=!stats;show('meter',stats);return}
    if(code==='KeyG'){hide=!hide;show('live',!hide);return}
    tale.press(code)
 })
 document.addEventListener('keyup',e=>tale.lift(e.code))
 window.addEventListener('blur',()=>{drag=null;tale.release();if(!view&&!s.loading&&!s.movie)menu('pause')})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!view&&!s.loading&&!s.movie)menu('pause')})
 const pointer=new Map()
 screen.addEventListener('contextmenu',e=>e.preventDefault())
 function scroll(y){if(view==='photo')adjustPhoto(0,0,y);else if(!view)tale.zoomBy(y)}
 screen.addEventListener('wheel',e=>{e.preventDefault();scroll(min(.81,max(-.81,e.deltaY*.0039)))},{passive:false})
 screen.addEventListener('pointerdown',e=>{
    if(s.movie||s.loading||view&&view!=='photo')return
    tale.unlock()
    if(e.button===2&&!view){tale.press('KeyK');return}
    if(e.button!==0)return
    screen.setPointerCapture(e.pointerId)
    const tap={x:e.clientX,y:e.clientY,start:e.timeStamp,length:0,ptr:e.pointerId,type:e.pointerType}
    pointer.set(e.pointerId,tap)
    drag=tap
    if(!view&&s.active>0&&e.pointerType==='mouse'){tale.press('KeyJ');drag.hit=true}
 })
 screen.addEventListener('pointermove',e=>{
    const a=pointer.get(e.pointerId)
    if(!a)return
    const dx=e.clientX-a.x,dy=e.clientY-a.y
    if(pointer.size===2){
       const other=Array.from(pointer.values()).find(o=>o!==a)
       scroll((hypot(other.x-a.x,other.y-a.y)-hypot(other.x-e.clientX,other.y-e.clientY))*.018)
    }else{
       const x=dx*4.19/max(innerWidth,650),y=dy*1.83/max(innerHeight,480)
       if(view==='photo')adjustPhoto(x,y)
       else if(!view)tale.look(x,y)
    }
    a.length+=abs(dx)+abs(dy);a.x=e.clientX;a.y=e.clientY
 })
 function up(e){
    const a=pointer.get(e.pointerId)
    if(a){
       if(!view&&!a.hit&&e.type==='pointerup'&&a.length<9&&e.timeStamp-a.start<285&&a.type==='mouse')tale.press('KeyJ')
       if(a.type==='mouse')tale.lift('KeyJ')
       pointer.delete(e.pointerId)
    }
    if(drag===a)drag=null
    if(e.button===2)tale.lift('KeyK')
 }
 for(let evt of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(evt,up)
 for(const el of keys){
    const code=el.dataset.code
    button[code]={el,label:el.querySelector('span'),text:el.querySelector('strong')}
    el.onpointerdown=e=>{
       e.preventDefault();if(view||s.loading)return
       el.setPointerCapture(e.pointerId)
       tale.press(code)
    }
    el.onlostpointercapture=()=>tale.lift(code)
    el.onpointerup=()=>tale.lift(code)
    el.onpointercancel=()=>tale.lift(code)
 }
 const pad=$('pad'),dot=pad.firstElementChild
 let stick=-1,bounds=null
 function stickMove(e){
    if(e.pointerId!==stick)return
    const x=e.clientX-bounds.left-bounds.width*.5,y=e.clientY-bounds.top-bounds.height*.5,m=max(bounds.width*.36,hypot(x,y))
    tale.joy.x=x/m;tale.joy.y=-y/m
    dot.style.transform='translate('+(tale.joy.x*84)+'%,'+(-tale.joy.y*84)+'%)'
 }
 pad.onpointerdown=e=>{
    if(stick!==-1)return
    e.preventDefault();tale.unlock();pad.setPointerCapture(e.pointerId);stick=e.pointerId;bounds=pad.getBoundingClientRect();stickMove(e)
 }
 pad.onpointermove=stickMove
 function clearStick(e){if(e.pointerId===stick){stick=-1;dot.style.transform='';tale.joy.x=tale.joy.y=0}}
 pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=clearStick
 const bearings=['北','东北','东','东南','南','西南','西','西北']
 const ticks=Array.from({length:32},(_,i)=>{
    const f=document.createElement(i%4?'i':'span')
    if(i%4===0)txt(f,bearings[i/4])
    $('scale').append(f);return f
 })
 const shipMarks=land.docks.map((d,k)=>({...d,h:.43}))
 const boatRunes={
    KeyJ:'M5 32L10 38H37L43 32H5ZM23 9V32M24 10L38 27H24M19 16L10 27H19',
    KeyK:'M6 21L18 10V18H28Q39 18 39 32Q33 25 18 25V33ZM6 37H41',
    KeyE:'M24 9V38M18 14A6 6 0 1 0 30 14A6 6 0 1 0 18 14M11 29Q24 48 37 29M7 33L11 26L15 31M33 31L37 26L41 33',
    ShiftLeft:'M7 33Q24 27 37 13M20 13H38V30M9 20L15 15M28 36L37 30',
    Space:'M14 11H20V37H14ZM28 11H34V37H28Z'
 }
 let shipHud=false
 const horseRunes={
    KeyJ:'M24 8V37M12 27L24 40L36 27M8 14H15M33 14H40',
    KeyK:'M10 36L25 8L39 36L25 29ZM25 29V16',
    ShiftLeft:'M8 36C22 30 32 17 37 7M20 13L37 7L35 26M22 38L36 33',
    Space:boatRunes.Space
 }
 function shipHudMode(enabled){
    shipHud=enabled
    const horse=enabled==='ride'
    for(const [code,{el,label}] of Object.entries(button)){
       const icon=el.querySelector('path')
       if(!el.dataset.orig){
          el.dataset.orig=WY.original(label)
          if(icon)el.dataset.originalPath=icon.getAttribute('d')
       }
       if(icon)icon.setAttribute('d',enabled?(horse?horseRunes:boatRunes)[code]||el.dataset.originalPath:el.dataset.originalPath)
       show(el,!enabled||code!=='KeyQ'&&(!horse||code!=='KeyE'))
       if(!enabled){txt(label,el.dataset.orig);WY.attr(el,'aria-label',el.dataset.orig)}
    }
    const hints=$('shortcuts').querySelectorAll('span')
    const hint=(el,key,label)=>{
       const k=document.createElement('kbd'),word=document.createTextNode('')
       k.textContent=key;txt(word,' '+label);el.replaceChildren(k,word)
    }
    if(horse){hint(hints[0],'W A S D','骑行');hint(hints[1],'T','循径')}
    else if(enabled){hint(hints[0],'W S','进退');hint(hints[1],'A D','掌舵')}
    else{hint(hints[0],'Shift','长按疾行');hint(hints[1],'Tab','锁定')}
 }
 function shipInfo(sail){
    const target=shipMarks[sail.dest]
    txt('objective',sail.driving?'巡航　·　'+target.name:sail.mode>=3?'停靠　·　'+shipMarks[sail.near>=0?sail.near:sail.origin].name:'游湖　·　手动掌舵')
    txt('subtask',sail.speed.toFixed(1)+' 米/秒　　渡口　'+count(s.visitedDocks)+' / 3')
    for(const [code,word] of Object.entries({KeyJ:shipMarks[(sail.origin+1)%3].name,KeyK:shipMarks[(sail.origin+2)%3].name,KeyE:'返航',Space:'停桨',ShiftLeft:'加速'})){
       const a=button[code]
       const pilot=sail.driving&&code==='KeyJ'
       const label=pilot?'接管':word
       txt(a.label,label);WY.attr(a.el,'aria-label',label)
       a.el.classList.remove('cool')
       a.el.classList.toggle('active',pilot)
       txt(a.text,'')
    }
 }
 function saddleInfo(data){
    const ready=data.mode===2
    const label=data.mode===1?'上马':data.mode===3?'下马':data.auto?'循径　·　'+data.name:'骑行　·　骊影'
    txt('subtask',label+'　　'+data.speed.toFixed(1)+' 米/秒')
    for(const [code,word] of Object.entries({KeyJ:'下马',KeyK:data.auto?'接管':'循径',ShiftLeft:'疾驰',Space:'勒马'})){
       const a=button[code]
       txt(a.label,word);WY.attr(a.el,'aria-label',word)
       a.el.classList.toggle('cool',!ready)
       a.el.classList.toggle('active',data.auto&&code==='KeyK')
       txt(a.text,'')
    }
 }
 function updateHud(yaw){
    const combat=s.active>0,f=s.mission,trip=s.voyage,dest=goal(),trail=!combat&&!trip&&s.guideItem>=0
    const travel=s.mounted?'ride':trip?'boat':false
    if(shipHud!==travel)shipHudMode(travel)
    show('callSteed',!!c.riders&&!combat&&!travel)
    show('horseHint',!!c.riders&&!combat&&!trip)
    txt('horseHintWord',s.mounted?'下马':'唤马')
    const cleared=count(s.bits&7)
    txt('skyHour',['卯 时','山 雨','子 时'][c.weather.mode])
    txt('place',trip?'照影湖':names[s.zone])
    show('heading',!combat);show('alert',combat)
    txt('objective',trail?'拾遗　·　'+dest.name:combat?(s.active===4?'双魈临坛':'击退伏魈'):(s.complete?'山中拾遗':f===4&&cleared<3?'解开三道山印':'前往'+names[f]))
    txt('subtask',trail?'已寻 '+count(s.collected)+' / 7　·　循金印寻物':combat?'守护月泠　·　红圈收拢时回护':s.complete?'已寻 '+count(s.collected)+' / 7　·　驿点可传送':'山印　'+cleared+' / 3　　'+(cleared===3?'合印交镖':'循铃声破阵'))
    if(combat){
       let n=0,m=0,h=0
       for(const a of foes){if(a.alive)n++;m+=a.maxHp;h+=a.hp}
       txt('wave',s.active===4?'终 阵　·　照 夜 坛':names[s.active]+'　·　'+(s.wave?'第 二 阵':'第 一 阵'))
       txt('enemy',s.active===4?'白面　·　鸣铃':n?'余敌　'+n:'阵　破')
       bossBar.style.transform='scaleX('+h/max(1,m)+')'
    }
    if(!combat){
       ticks.forEach((el,i)=>{
          const x=i*Math.PI/16-yaw,frac=atan2(sin(x),cos(x))/.96
          const visible=abs(frac)<1.16
          show(el,visible)
          if(visible)el.style.left=50+frac*46+'%'
       })
       show('focusPoint',!!dest)
       if(dest){
          const k=atan2(dest.x-p.x,p.z-dest.z)-yaw,dir=atan2(sin(k),cos(k))/.96
          $('focusPoint').style.left=(50+min(1,max(-1,dir))*46)+'%'
          txt('distance',(dir< -1?'‹　':'')+round(dist(dest,p))+' 米'+(dir>1?'　›':''))
       }else txt('distance','')
    }
    const life=round(p.hp)
    if(life!==oldHP){
       oldHP=life;txt('health',life+' / 100');health.style.transform=delayed.style.transform='scaleX('+life/100+')'
    }
    for(let i=0;i<3;i++){set(ink[i],i<s.ink);set(seals[i],i<s.seal)}
    const ready={KeyJ:0,KeyE:p.cd,KeyK:p.rise,KeyQ:s.ink<3?-1:0,ShiftLeft:p.dodge,Space:0}
    for(const [k,x] of Object.entries(button)){
       const value=ready[k]||0
       x.el.classList.toggle('cool',value!==0)
       x.el.classList.toggle('active',k==='KeyQ'&&!value||k==='KeyE'&&foes.some(y=>y.action==='wind'&&y.aim===q))
       txt(x.text,value>0?value.toFixed(1):'')
    }
    txt(button.KeyJ.label,p.air>.04?'坠星':'连斩')
    if(trip)shipInfo(trip)
    if(s.saddle)saddleInfo(s.saddle)
    if(s.chain!==count0){count0=s.chain;show(combo,s.chain>1);if(s.chain>1)txt(digits,String(s.chain))}
    show('interact',!!s.poi)
    if(s.poi)txt('useLabel',s.poi.label)
    show('hint',!!s.notification)
    if(s.notification)txt('hint',s.notification.text)
    show('speak',!!s.dialog)
    if(s.dialog){txt(line,s.dialog.text);txt(speaker,s.dialog.name)}
    show('arrive',s.stamp>0&&!combat&&!s.notification)
    if(s.stamp>0){
       txt('arriveText',s.landmark)
       $('arrive').style.opacity=String(min(1,s.stamp*2))
    }
    const mark=!combat&&dest&&dist(dest,p)>14&&dist(dest,p)<128&&s.stamp<=0
    if(mark){txt(beacon.firstChild,dest.name);project(beacon,dest.x,dest.h+3.42,dest.z);v.set(dest.x,dest.h+3.42,dest.z).project(cam);if(abs(v.x)>.653||v.y>.675&&abs(v.x)<.47)show(beacon,false)}
    else show(beacon,false)
 }
 function draw(ms,dt){
    if(view==='curio'){curio.draw(ms);return}
    if(view==='photo'){
       if(cam.aspect!==snapOrigin.ratio){
          snapOrigin.ratio=cam.aspect
          if(sitter)adjustPhoto(0,0,0)
          photoClear=false
       }
       c.stills.view(ms,!photoClear)
       if(sitter===4&&c.stills.passes>=2&&notes.mark())describeSpecies()
       photoClear=true
    }
    if(view||s.movie)return
    const {yaw}=tale.view()
    if(!hide){
       if(ms-lastMini>108||first){lastMini=ms;map(true,yaw)}
       if(ms-lastHud>44||first){lastHud=ms;updateHud(yaw)}
       first=false;bindings()
    }
    if(stats){
       const m=c.metrics||{}
       const line=(m.ms?(1000/m.ms).toFixed(1)+' FPS   P90 '+m.p90.toFixed(1)+' ms':'测量中…')
       txt(meter,line+'\n'+m.width+' × '+m.height+'　'+quality[c.opt.quality]+(c.opt.adaptive?'  '+round(100*(m.ratio||1))+'%':'  固定')+'\nThree.js r'+T.REVISION+'　WebGL 2　·　'+sky.status+' 天空'+(c.lake.waves.report.backend==='WebGPU'&&c.opt.quality!==0?' · 波场':''))
    }
 }
 document.addEventListener('wuyinlanguage',()=>{
    lastMini=lastHud=0
    if(view==='map')map(false,tale.view().yaw)
 })
 return {menu,draw,number,get view(){return view}}
}
