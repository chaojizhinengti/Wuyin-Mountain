'use strict'
window.FordTale=function(c){
 const {T,scene,hero,partner,beasts,land,cam,fx,opt,saved,save,forest,lake,harbor}=c
 const {min,max,cos,sin,PI,atan2,hypot,sqrt,exp,pow,abs,sign,floor}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x)),dec=(t,dt)=>max(0,t-dt)
 const delta=a=>atan2(sin(a),cos(a)),lerp=(a,b,r)=>a+(b-a)*r
 const d=(a,b)=>hypot(a.x-b.x,a.z-b.z),heading=(a,b)=>atan2(b.x-a.x,b.z-a.z)
 const key=new Set(),joy={x:0,y:0},A=window.NightSound
 const {walk,camps,relics}=land
 const roadBook=[
    ['月泠','三道封印在山里。听见铃声，就循着它走。'],
    ['沈砚','雾到关前就散了。有人在等我们。'],
    ['月泠','涧水倒着流，树上的红叶却不曾动。'],
    ['沈砚','这口钟十年前就哑了。谁在敲？'],
    ['月泠','两道影子只有一颗心。趁它们交错时合印！']
 ]
 const S={time:0,paused:false,bits:0,found:1,collected:0,kick:0,flash:0,muted:!!saved.mute,stamp:0,
    zone:0,mission:-1,active:-1,wave:0,wait:0,kill:0,total:0,chain:0,chainT:0,seal:3,ink:0,complete:false,
    loading:true,dialog:null,notification:null,poi:null,guideItem:-1,hold:0,track:0,battleTime:0,lastCamp:0,lock:null,autoRun:false,riding:false,mounted:false,saddle:null,voyage:null,visitedDocks:(+saved.docks||0)&7}
 function voice(name,text,time=3.6){S.dialog={name,text,left:time}}
 function tip(text,time=1.8){S.notification={text,left:time}}
 function play(name,pan=0){if(!S.muted&&!S.loading)A.play(name,pan)}
 function unlock(){
   if(S.unlocked)return
   S.unlocked=true;A.start();A.mute(S.muted);A.pause(S.paused);A.scene(S.active>0?'fight':'travel')
 }
 function mute(){S.muted=!S.muted;A.mute(S.muted);saved.mute=S.muted;save()}
 function store(){
    Object.assign(saved,{bits:S.bits,collected:S.collected,found:S.found,lastCamp:S.lastCamp,total:S.total,won:S.complete,docks:S.visitedDocks})
    save()
 }
 function make(model,kind,scale){
    const a={root:model.root,model,kind,x:0,z:0,h:0,yaw:PI,target:PI,speed:0,t:0,action:'idle',dur:1,hit:0,maxHp:100,hp:100,
       alive:true,boss:kind==='mask'||kind==='bell',shadow:fx.shadow(scale)}
    a.shadow.material.opacity=.82
    a.shadow.material.forceSinglePass=true
    a.root.traverse(o=>{if(o.isMesh&&!o.material?.transparent&&!o.userData.noShade)o.layers.enable(6)})
    return a
 }
 const p=make(hero,'hero',1.46),q=make(partner,'partner',1.51)
 const pool=beasts.map(b=>make(b,b.kind,b.kind==='small'?1.62:2.68)),foes=[]
 // The visible outer boundary is always the true horizontal contact radius.
 // A moving inner stroke converges on it at the actual landing instant.
 function markArea(a){
    const seg=18,grid=new T.PlaneGeometry(1,1,seg,seg),pos=grid.attributes.position
    const state=new T.Vector4()
    const material=new T.ShaderMaterial({
        name:'山魈 · 落点预警',uniforms:{moment:{value:state}},transparent:true,
        depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-2,
        vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`
            varying vec2 p;uniform vec4 moment;
            void main(){
                float r=length(p),a=atan(p.y,p.x+.000001);
                float border=max(.0045,fwidth(r));
                float progress=moment.x,time=moment.y;
                float edge=1.-smoothstep(1.-border,1.+border,r);
                if(edge<.005)discard;
                float plume=pow(max(0.,cos(6.*a-time*.36)),6.);
                float notch=pow(max(0.,cos(32.*a)),11.);
                float wave=progress+.005*sin(16.*a-4.*time);
                float running=exp(-abs(r-wave)*44.)*smoothstep(0.,.14,progress);
                float thickness=max(.011,border);
                float outer=1.-smoothstep(.012,.017+thickness,abs(r-.978));
                float band=1.-smoothstep(.004,.004+border,abs(r-.893));
                float swirl=smoothstep(.73,.945,r)*(1.-smoothstep(.944,.955,r));
                float thin=1.-smoothstep(.0,.012+border,abs(r-.833-plume*.036));
                float layers=outer+band*.84+swirl*(notch*.8+plume*.5)+thin*.43;
                float fill=smoothstep(.5,1.,r)*(.12+.08*sin(time*11.));
                vec3 ember=mix(vec3(.58,.029,.013),vec3(.69,.074,.031),moment.w);
                vec3 frame=mix(vec3(1.44,.126,.027),vec3(1.45,.518,.105),progress*.73+moment.z*.27);
                vec3 dye=mix(ember,frame,min(1.,layers))+.73*running*frame;
                float alpha=.128+.053*progress+fill+layers*.883+running*.763;
                gl_FragColor=vec4(dye,edge*min(.97,alpha));
                #include <colorspace_fragment>
            }`})
    material.forceSinglePass=true
    const node=new T.Mesh(grid,material)
    node.renderOrder=1;node.visible=false;node.frustumCulled=false;scene.add(node)
    let lastX=NaN,lastZ=NaN,lastR=-1
    node.userData.align=()=>{
       if(lastX!==a.tx||lastZ!==a.tz||lastR!==a.rad){
          lastX=a.tx;lastZ=a.tz;lastR=a.rad
          for(let j=0,i=0;j<=seg;j++)for(let k=0;k<=seg;k++,i++){
             const x=a.tx+(2*k/seg-1)*a.rad,z=a.tz+(2*j/seg-1)*a.rad
             pos.setXYZ(i,x,walk(x,z)+.063,z)
          }
          pos.needsUpdate=true
       }
       const leap=a.action==='leap',airtime=(a.boss?.59:.53)*.708
       const ratio=leap?.71+.29*clamp(a.t/airtime):.71*clamp(a.t/a.dur)
       state.set(ratio,t,a.aim===q?1:0,a.boss?1:0)
    }
    return node
 }
 for(const a of pool)a.area=markArea(a)
 const collectible=relics.map(([x,z],i)=>{
    const mesh=new T.Group(),orb=opt.glow(0,0,0,1.24,0xffce75,.41)
    if(c.keepsakes){
       const loot=c.keepsakes.create(i)
       loot.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
       mesh.add(loot)
    }
    mesh.add(orb)
    mesh.position.set(x,walk(x,z)+.95,z);scene.add(mesh);return mesh
 })
 const locations=[p,q,...pool]
 let fightMix=0,rideMix=0,velocityLens=0,camGrade=0,camShoulder=0
 let yaw=0,pitch=.144,zoom=4.42,xAim=0,yAim=.144,zAim=4.42,focusH=4.1,camD=4.42,t=0
 let air=0,vy=0,slam=false,jumpBuffer=0,stop=0,step=0,jolt=0,spark=0,atkGate=0,combatWait=0
 let lastLook=-8,moveX=0,moveZ=0,mag=0,moving=false,queue='',grace=0,direction=PI,axis=PI,linger=0
 let readyFor=false,previousYaw=0,postpone=0,bridgeT=0
 const follows=[],vec=new T.Vector3(),point=new T.Vector3(),dir=new T.Vector3(),v2=new T.Vector3()
 const up=new T.Vector3(0,1,0)
 const layer=new Map()
 const cell=(x,z)=>(floor(x/8)+64)*256+floor(z/8)+64
 function add(obj,r){
    for(let row=floor((obj.z-r)/8);row<=floor((obj.z+r)/8);row++)for(let col=floor((obj.x-r)/8);col<=floor((obj.x+r)/8);col++){
       const k=(col+64)*256+row+64
       if(!layer.has(k))layer.set(k,[])
       layer.get(k).push(obj)
    }
 }
 for(let b of land.hard)add(b,hypot(b.w,b.d)+.95)
 if(forest)for(const tree of forest.trees){
    const [x,z,r]=tree
    add({x,z,r:max(.094,r*.84),top:land.height(x,z)+7,base:land.height(x,z)},r+1.1)
 }
 const empty=[]
 function blocked(x,z,h,r,cameraCheck=false){
    for(const b of layer.get(cell(x,z))||empty){
       if(h>b.top+.03||h<b.base-2.4)continue
       const u=x-b.x,v=z-b.z
       if(b.r!==undefined){if(!cameraCheck&&u*u+v*v<(b.r+r)**2)return true}
       else if(abs(u*b.a-v*b.b)<b.w+r&&abs(u*b.b+v*b.a)<b.d+r)return true
    }
    return false
 }
 function relocate(a,x,z,r=PI){
    a.x=x;a.z=z;a.yaw=a.target=r;a.h=walk(x,z);a.speed=0;a.alive=true;a.hit=0
    a.root.visible=true;set(a,'idle',1)
 }
 function set(a,action,dur){
    a.t=0;a.dur=dur;a.action=action;a.did=false
 }
 function legal(a,x,z,h,rad,horizontal=true){
    if(x*x+z*z>294*294||h<-.34||h>111)return false
    if(land.onBridge(x,z)!==land.onBridge(a.x,a.z)&&x* x>6.3&&z>34.1&&z<69.9)return false
    let diff=h-a.h
    if(diff>.166+max(0,a===p?min(.37,air*.3):0)||diff<-.363)return false
    if(blocked(x,z,h+(a===p?air*.51:0),rad))return false
    return true
 }
 function push(a,dx,dz){
    if(abs(dx)+abs(dz)<1e-6)return
    const x=a.x,z=a.z
    const radius=a===p?.255:a.boss?.42:.243
    const pieces=max(1,Math.ceil(hypot(dx,dz)/.088))
    dx/=pieces;dz/=pieces
    for(let i=0;i<pieces;i++){
       let u=a.x+dx,v=a.z+dz,h=walk(u,v)
       if(!legal(a,u,v,h,radius)){
          // Preserve movement tangent to round trunks. A consistent side
          // handles head-on approaches without pushing through the collision.
          let slid=false
          for(const b of layer.get(cell(u,v))||empty){
             if(!b.r)continue
             const sx=u-b.x,sz=v-b.z,len=hypot(sx,sz)
             if(len>b.r+radius)continue
             const nx=sx/max(.00001,len),nz=sz/max(.00001,len)
             const k=nx*dz-nz*dx
             const walkAlong=(sign(k)||1)*max(abs(k),.48*hypot(dx,dz))
             const px=a.x-nz*walkAlong+nx*.003,pz=a.z+nx*walkAlong+nz*.003,y=walk(px,pz)
             if(legal(a,px,pz,y,radius)){a.x=px;a.z=pz;a.h=y;slid=true;break}
          }
          if(slid)continue
          if(abs(dx)>.0001&&legal(a,u,a.z,walk(u,a.z),radius)){v=a.z;h=walk(u,v)}
          else if(abs(dz)>.0001&&legal(a,a.x,v,walk(a.x,v),radius)){u=a.x;h=walk(u,v)}
          else break
       }
       a.x=u;a.z=v;a.h=h
    }
    return (a.x-x)**2+(a.z-z)**2
 }
 function move(a,ang,r){return push(a,sin(ang)*r,cos(ang)*r)}
 function warpSafe(a,x,z,r=PI){
    for(let k=0;k<94;k++){
       let angle=2.3999632*k,u=x+sin(angle)*sqrt(k)*.57,v=z+cos(angle)*sqrt(k)*.57,h=walk(u,v)
       if(h>=.13&&!blocked(u,v,h,.39)){relocate(a,u,v,r);return}
    }
    relocate(a,x,z,r)
 }
 function nearest(a=p,screen=false){
    let dist=1e6,target=null
    for(const b of foes){
       if(!b.alive)continue
       const v=d(a,b)+(screen?2.94*(1-cos(heading(a,b)-(PI-yaw))):0)
       if(v<dist){dist=v;target=b}
    }
    return target
 }
 function clear(){
    for(let a of pool){a.alive=a.root.visible=a.shadow.visible=a.area.visible=false}
    foes.length=0;S.lock=null;atkGate=combatWait=0;S.wave=0
 }
 function free(){return ['run','idle'].includes(p.action)}
 function idle(){set(p,'idle',1)}
 function release(){
    key.clear();joy.x=joy.y=0;queue='';jumpBuffer=grace=0;S.autoRun=false
 }
 function pause(y){
    S.paused=!!y;release()
    if(y&&S.mounted)c.riders.control.release()
    A.pause(!!y)
 }
 function resetPose(){
    c.riders?.control?.reset()
    c.pact?.stop();harbor?.cancel(S)
    stop=jolt=air=vy=step=jumpBuffer=mag=0;moveX=moveZ=0;queue='';slam=false
    Object.assign(p,{hp:100,ifr:0,cd:0,dodge:0,rise:0,guard:0,chain:0,reset:0,leap:0,burst:0})
    S.seal=3;S.ink=S.kick=S.flash=S.chain=S.chainT=0
    S.active=-1;S.hold=0;S.battleTime=0;S.lock=null;S.failed=false
    q.t=0;q.cast=0;q.cool=1
    spark=0;postpone=0;bridgeT=0;camGrade=0;camShoulder=.563
 }
 function teleport(n,initial=false){
    if(!camps[n])return
    clear();release();resetPose()
    const place=camps[n],[x,z]=place.entry
    yaw=xAim=place.facing;pitch=yAim=.152;zoom=zAim=4.66;camD=zoom
    warpSafe(p,x,z,PI-yaw)
    warpSafe(q,x+1.52*cos(yaw)+sin(yaw)*.62,z+sin(yaw)*1.52-.62*cos(yaw),PI-yaw)
    follows.length=0
    S.lastCamp=n;S.zone=n;S.mission=nextObjective()
    focusH=p.h+1.19;S.dialog=null;S.notification=null;S.poi=null
    S.landmark=place.name;S.stamp=2.63
    fx.update(3)
    S.found|=1<<n
    if(!initial){store();play('chime');A.scene('travel')}
 }
 function nextObjective(){
    if(S.complete)return -1
    if((S.bits&7)===7)return 4
    if(S.track>=1&&S.track<=3&&!(S.bits&(1<<(S.track-1))))return S.track
    let best=1e8,k=0
    for(let i=1;i<4;i++)if(!(S.bits&(1<<(i-1)))){
       const n=d(p,camps[i]);if(n<best){best=n;k=i}
    }
    return k
 }
 function charge(n){S.ink=min(3,max(0,S.ink+n))}
 function impulse(v){
    S.kick=max(S.kick,v);jolt=max(jolt,v)
 }
 function impact(a,hue,amount,force){
    fx.burst(a.x,a.h+1.12,a.z,hue,amount,force)
    fx.flash(a.x,a.h+1.02,a.z,hue,1+force*.451)
 }
 function describe(n){
    const spec=[
        [],[['small','small'],['small','small','small']],
        [['small','small','small'],['mask','small']],
        [['bell','small','small'],['small','small','small','small']],
        [['mask','bell']]
    ]
    return spec[n]
 }
 function wave(n,index){
    const before=S.active
    clear();S.active=n;S.wave=index;S.wait=0;atkGate=.74;S.lock=null
    const kinds=describe(n)[index],a=camps[n]
    if(index===0){
       S.seal=3;S.battleTime=0;S.found|=1<<n;S.lastCamp=n;S.total=Number(S.total)||0
       S.stamp=2.15;S.landmark=a.name;voice(...roadBook[n]);store()
       A.scene(n===4?'boss':'fight')
    }
    const from=heading(a,p)
    for(let i=0;i<kinds.length;i++){
       const f=pool.find(b=>b.kind===kinds[i]&&!b.alive)
       let phi=from+PI+(i-(kinds.length-1)*.5)*(kinds.length>2?1.04:.93)
       const rad=index===0?(n===4?4.05:3.17):6.18
       let x=a.x+sin(phi)*rad,z=a.z+cos(phi)*rad
       warpSafe(f,x,z,heading({x,z},p))
       f.aim=i===0?p:i%2?q:p
       f.wait=.57+i*.74;f.round=i;f.maxHp=f.hp=f.boss?(n===4?584:294):122+n*11
       f.alive=true;f.trigger=0;f.rage=false;foes.push(f)
       set(f,'roar',.74+.046*i)
       fx.ring(f.x,f.h,f.z,f.boss?2.95:1.89,0xfeaa56,.65)
       fx.burst(f.x,f.h+.79,f.z,0xffb35c,27)
    }
    play('roar')
    if(index)tip('林中又有动静　·　第二阵',1.67)
 }
 function done(){
    let n=S.active
    clear();S.active=-1
    S.bits|=1<<(n-1);S.lastCamp=n
    p.hp=100;S.seal=3;S.ink=min(2,S.ink);S.battleTime=0
    S.track=0;S.complete=S.bits===15
    S.mission=nextObjective()
    const words=[null,'石阶已开，去听下一声铃。','这道红线，通往渡口。','沉钟醒了。山上该有人来接我们。','把燕印交给我。下一趟，换我护你。']
    voice('月泠',words[n],4.1)
    tip(n===4?'夜尽云开　·　雾隐山交镖':'解开山印　·　'+camps[n].name,3.2)
    play('seal');A.scene(n===4?'win':'travel')
    fx.wave(p.x,p.h,p.z,4.7,0xb8eeff)
    if(n===4){saved.wins=(saved.wins||0)+1;S.ending=3.3}
    store()
 }
 function abandon(){
    clear();S.active=-1;p.hp=100;S.seal=3;S.lock=null
    A.scene('travel');tip('已脱离战斗　·　再靠近可重新挑战')
 }
 function interact(){
    if(S.mounted){c.riders.control.stop();return}
    const k=S.poi
    if(!k)return
    if(k.type==='speech'){c.neighbors?.begin(k.id);return}
    if(k.type==='board'){
       if(S.active>0||air||!free())return
       release();S.dialog=null;S.notification=null
       harbor.board(p,q,k.id,S);S.visitedDocks|=1<<k.id
       xAim=0;yAim=.209;zAim=7.15;lastLook=-5;step=0;mag=0;moveX=moveZ=0
       play('chime');store()
       voice('月泠','沿水声往西，能到瀑声矶。',2.86)
    }else if(k.type==='land'){
       release();play('coin')
       harbor.landAt(p,q,k.id,S)
    }else if(k.type==='loot'){
       if(S.collected&1<<k.id)return
       S.collected|=1<<k.id
       if(k.id===S.guideItem)S.guideItem=-1
       S.poi=null
       const r=relics[k.id]
       play('coin');voice(r[2],r[3],4.4)
       tip('拾取　'+r[2]);charge(1);store()
       fx.burst(r[0],walk(r[0],r[1])+.8,r[1],0xf7cf74,39,.84)
    }else if(k.type==='camp'){
       if(S.active>=0)return
       p.hp=100;S.seal=3;play('chime')
       S.lastCamp=k.id;store()
       c.ui?.menu?.('map')
    }
 }
 function damage(f,amount,stun=false,source='hero'){
    if(!f.alive)return
    f.hp=max(0,f.hp-amount);f.hit=.185
    if(source==='hero'){
       S.chain=S.chainT>0?S.chain+1:1;S.chainT=1.68
    }
    c.ui?.number?.(f,amount,stun,source)
    if(source==='hero')fx.strike(f.x,f.h+1.08,f.z,heading(f,p),stun||amount>25)
    impact(f,source==='hero'?0xff9c5c:0x91e8ff,stun?49:24,stun?1.3:.74)
    if(f.hp<=0){
       S.kill++;S.total++;f.alive=f.area.visible=false
       set(f,'dead',.92);play('break')
       if(S.lock===f)S.lock=null
       if(source==='hero'&&p.action!=='ult')charge(1)
       fx.wave(f.x,f.h,f.z,1.82,0xffb974)
    }else if(stun&&(!f.boss||f.action!=='leap')){
       set(f,'stun',f.boss?.47:.86);f.area.visible=false;f.wait=.59
       move(f,heading(p,f),f.boss?.14:.36)
    }else if(!f.boss&&(f.action==='run'||f.action==='idle')){
       set(f,'hit',.18);move(f,heading(p,f),.13)
    }
 }
 function focus(prefer,range=6){
    const a=(S.lock?.alive&&S.lock)||nearest(p,prefer)
    return a&&d(a,p)<range?a:null
 }
 function startJump(){
    if(air>0||p.action==='ult'||p.action==='guard'||p.action==='dash'&&p.t<.185)return
    jumpBuffer=0;air=.005;vy=8.3;slam=false;queue=''
    set(p,'jump',.811)
    fx.ring(p.x,p.h,p.z,1.08,0x9addff,.42)
    fx.burst(p.x,p.h+.14,p.z,0xa5dcff,18,.67)
    play('jump')
 }
 function dive(){
    if(slam||p.leap>0||air<.05)return
    const a=focus(true)
    if(a)p.target=heading(p,a)
    slam=true;p.leap=1.62;axis=p.target
    set(p,'air',.36);vy=max(vy,1.53);play('air')
    fx.arc(p.x,p.h+air,p.z,p.target,'air',2.25)
 }
 function attack(name){
    if(air>0&&name==='slash'){dive();return}
    if(air>0||p.action==='ult'&&p.t<.83||p.action==='dash'&&p.t<.157||p.action==='guard'&&p.t<.26)return
    const f=focus(true)
    if(name==='dash'){
       if(p.dodge>0)return
       p.target=axis=moving?atan2(moveX,moveZ):f?heading(f,p):PI-yaw
       p.dodge=.75;p.ifr=.41;queue=''
       set(p,'dash',.36);play('dash')
       c.stride?.impact(p.x,p.z,.85,p.target)
       fx.burst(p.x,p.h+.8,p.z,0x87daff,27,.8)
       return
    }
    if(name==='guard'){
       if(p.cd>0){tip('回护尚需 '+p.cd.toFixed(1)+' 秒',.74);return}
       p.cd=3.46;p.ifr=.77;p.guard=.89
       p.guardDir=heading(p,q);p.guardV=min(4,max(0,d(p,q)-1.31))
       p.target=nearest(q)?heading(q,nearest(q)):PI-yaw
       set(p,'guard',.66);play('guard')
       fx.ring(q.x,q.h,q.z,3.09,0x89eeff,.94,.042)
       fx.ring(p.x,p.h,p.z,2.74,0x87f9ff,.63,.026)
       c.pact?.start(p,q,'guard')
       q.cast=.72;q.cool=.45
       return
    }
    if(name==='ult'){
       if(S.ink<3){tip('攒满三格墨势后可双环合印',1.24);return}
       p.ifr=1.41;p.target=f?heading(p,f):PI-yaw
       set(p,'ult',1.3);charge(-3);q.cast=1.15;queue=''
       c.pact?.start(p,q,'union')
       play('ult');impulse(.61)
       fx.burst(p.x,p.h+.61,p.z,0xe5a1ff,98,1.55)
       fx.arc(p.x,p.h,p.z,p.target,'ult',5.9)
       fx.ring(p.x,p.h,p.z,8,0xc68bff,1.06,.044)
       return
    }
    if(!free()){
       if(p.t>.4*p.dur){queue=name;grace=.25}
       return
    }
    if(name==='rise'&&p.rise>0){tip('挑墨尚需 '+p.rise.toFixed(1)+' 秒',.75);return}
    p.target=f?heading(p,f):moving?atan2(moveX,moveZ):PI-yaw
    p.lunge=f?clamp(d(p,f)-1.69,.03,1.46):.78
    if(name==='rise'){set(p,'rise',.62);p.rise=1.36}
    else{p.chain=p.reset>0?p.chain%3+1:1;p.reset=1.23;set(p,'slash'+p.chain,[0,.39,.45,.65][p.chain])}
 }
 function castStrike(){
    const isUlt=p.action==='ult',heavy=p.action==='slash3',rise=p.action==='rise'
    const r=isUlt?9.74:heavy?3.73:rise?3.64:3.09
    let hits=0
    p.did=true
    if(!isUlt){
       fx.arc(p.x,p.h,p.z,p.target,p.action,r*.779)
       play(p.action)
    }else{
       fx.wave(p.x,p.h,p.z,8.3,0xd79cff)
       fx.wave(q.x,q.h,q.z,6.13,0x72efff)
       fx.burst(p.x,p.h+.73,p.z,0xedc5ff,136,1.96)
       play('shatter')
    }
    for(const f of foes){
       if(!f.alive||d(f,p)>r+(f.boss?.43:0))continue
       if(isUlt||d(p,f)<1.64||cos(heading(p,f)-p.target)>(rise?.04:heavy?-.53:-.11)){
          damage(f,isUlt?107:heavy?47:rise?36:p.chain===2?26:22,heavy||rise||isUlt);hits++
       }
    }
    if(hits){
       stop=isUlt?.099:heavy?.079:rise?.052:.035
       impulse(isUlt?1:heavy?.642:rise?.46:.253)
       if(!isUlt){play(heavy?'heavy':'impact');if(heavy||rise)charge(1)}
    }
 }
 function actions(dt){
    p.t+=dt;p.hit=dec(p.hit,dt)
    p.ifr=dec(p.ifr,dt);p.cd=dec(p.cd,dt);p.guard=dec(p.guard,dt);p.reset=dec(p.reset,dt)
    p.dodge=dec(p.dodge,dt);p.rise=dec(p.rise,dt);p.leap=dec(p.leap,dt)
    jumpBuffer=dec(jumpBuffer,dt);grace=dec(grace,dt)
    if(grace<=0)queue=''
    if(jumpBuffer>0&&air<=0)startJump()
    if(!free()&&air===0&&p.t>=p.dur){
       idle()
       if(queue){let a=queue;queue='';attack(a)}
    }
    if(free()&&key.has('attack'))attack('slash')
    const dash=key.has('ShiftLeft')||key.has('ShiftRight')||key.has('sprint')
    const v=mag*(dash?7.95:5.45)
    if(air>0){
       if(slam){
          if(p.t<.108)vy=1.1;else vy=min(-7.31,vy-26*dt)
          move(p,axis,dt*4.35)
          if(p.t<.46&&Math.random()<.65)fx.burst(p.x,p.h+.3,p.z,0x89d9ff,2,.42)
       }else{
          vy-=dt*20.39
          if(moving){p.target=direction;push(p,moveX*v*dt,moveZ*v*dt)}
       }
       air+=vy*dt
       if(air<=0){
          const hard=slam,r=hard?4.42:1.25
          air=vy=0;slam=false
          set(p,'land',hard?.333:.18)
          fx.ring(p.x,p.h,p.z,r,0xa9e9ff,hard?.55:.36)
          fx.burst(p.x,p.h+.13,p.z,0xbddfff,hard?82:17,hard?1.33:.63)
          play(hard?'smash':'land');impulse(hard?.878:.118)
          if(hard){
             c.stride?.impact(p.x,p.z,1.07)
             p.ifr=.324;fx.wave(p.x,p.h,p.z,r,0xaef0ff)
             let n=0
             for(const f of foes)if(f.alive&&d(p,f)<r){damage(f,52,true);n++}
             if(n){stop=.07;charge(1)}
          }
       }
    }else if(free()){
       const movingNow=moving&&v>.14
       if(movingNow){
          p.target=direction
          if(p.action!=='run')set(p,'run',1)
          const sq=push(p,moveX*v*dt,moveZ*v*dt)
          if(sq>.000003){
             step-=dt
             if(step<=0){
                step=dash?.225:.307;const wet=p.h<.13
                if(!c.nature?.step(wet))play(wet?'splash':'step')
                if(wet){lake.step(p.x,p.z,1.23);fx.burst(p.x,.1,p.z,0xb4edff,10,.357)}
             }
          }
       }else if(p.action!=='idle')idle()
       if(!movingNow&&S.lock?.alive)p.target=heading(p,S.lock)
    }else if(p.action==='dash'){
       move(p,axis,dt*10.86)
       if(Math.random()<.6)fx.burst(p.x,p.h+.3,p.z,0x8ad2ff,3,.38)
    }else if(p.action==='guard'){
       if(p.t<.19)move(p,p.guardDir,dt*p.guardV/.19)
       if(p.t>.174&&!p.did){
          p.did=true;fx.arc(p.x,p.h,p.z,p.target,'guard',2.31)
          for(const f of foes)if(f.alive&&min(d(p,f),d(q,f))<3.17&&f.action!=='leap')damage(f,17,true)
       }
    }else if(p.action.startsWith('slash')||p.action==='rise'||p.action==='ult'){
       const f=p.t/p.dur
       if(f<.46&&p.action!=='ult')move(p,p.target,dt*p.lunge/(p.dur*.46))
       if(!p.did&&f>=(p.action==='ult'?.365:.335))castStrike()
    }
    p.speed=lerp(p.speed,free()?mag*(dash?1.21:.94):0,1-exp(-14*dt))
    p.yaw+=delta(p.target-p.yaw)*(1-exp(-26*dt))
 }
 function protect(f){
    const g=f.aim
    if(g===q&&p.guard>0&&d(p,q)<4.2||g===p&&p.guard>0){
       S.seal=min(3,S.seal+1);p.hp=min(100,p.hp+10);charge(1);impulse(.52)
       play('parry');tip('回护成功　·　护印 +1',1.26)
       damage(f,39,true);fx.wave(g.x,g.h,g.z,3.05,0x7bfeff)
       return
    }
    if(g===q){
       if(spark>0)return
       spark=1.34;S.seal--;S.flash=.43;voice('月泠','它冲着护印来的！',1.53)
    }else{
       if(p.ifr>0||air>.66)return
       p.hp=max(0,p.hp-(f.boss?17:10));p.ifr=.789;p.hit=.214;S.flash=.734;impulse(.43)
       if(free())set(p,'hit',.243)
    }
    play('hurt');impact(g,0xff9b63,27,.76)
 }
 function enemy(f,dt){
    const boss=f.boss,a=f.aim
    f.t+=dt;f.wait-=dt;f.hit=dec(f.hit,dt)
    if(!f.alive){if(f.t>=f.dur)f.shadow.visible=f.root.visible=false;return}
    const range=d(a,f)
    if(f.action==='wind'){
       if(f.t>=f.dur){
          f.sx=f.x;f.sz=f.z;set(f,'leap',boss?.59:.53);play('windup')
       }
    }else if(f.action==='leap'){
       const k=clamp(f.t/f.dur)
       const v=clamp(k/.713)
       push(f,lerp(f.sx,f.tx,v)-f.x,lerp(f.sz,f.tz,v)-f.z)
       if(k>.708&&!f.did){
          f.area.visible=false;f.did=true
          c.stride?.impact(f.x,f.z,boss?1.19:.882)
          fx.ring(f.x,f.h,f.z,f.rad,0xff6734,.51)
          fx.burst(f.x,f.h+.16,f.z,0xff8648,40)
          if(d(f,a)<f.rad)protect(f);else play('impact')
       }
       if(f.t>=f.dur&&f.action==='leap'){
          set(f,'stun',boss?.86:1.19);f.wait=boss?2.19:2.93;f.round++
          f.aim=f.round%5===2&&S.seal>0?q:p
       }
    }else if(['roar','hit','stun'].includes(f.action)&&f.t<f.dur){
       f.target=heading(f,a)
    }else{
       let to=heading(f,a)
       f.target=to
       const rush=range>(boss?3.73:2.62)
       if(f.action!==(rush?'run':'idle'))set(f,rush?'run':'idle',1)
       if(rush){
          const ahead=(boss?4.62:3.57)*dt
          if(!move(f,to,ahead))move(f,to+1.13,ahead)
       }
       if(range<(boss?5.4:3.64)&&atkGate<=0&&f.wait<=0){
          const rage=boss&&f.hp<f.maxHp*.44
          atkGate=rage?.92:boss?1.25:1.37
          f.tx=a.x;f.tz=a.z;f.rad=boss?2.56:1.98
          set(f,'wind',a===q?1.16:rage?.68:boss?.912:1.11)
          f.area.visible=true
          play(a===q?'bell':'windup')
          if(a===q)tip('月泠遇袭　·　按 E 回护',1.27)
       }
    }
    if(f.action==='run'||f.action==='idle'){
       for(const o of foes)if(o!==f&&o.alive&&d(f,o)<1.52)move(f,heading(o,f),dt*.97)
    }
    f.yaw+=delta(f.target-f.yaw)*(1-exp(-11*dt))
    f.speed=lerp(f.speed,f.action==='run'?.898:0,1-exp(-9*dt))
 }
 function companion(dt){
    q.t+=dt;q.cool-=dt;q.cast=dec(q.cast,dt)
    let range=d(p,q),combat=S.active>0
    const f=combat?nearest(q):null
    const closeIn=combat&&range>3.95
    const recall=range>12||abs(q.h-p.h)>4.3
    if(recall){
       const a=follows.length>9?follows[follows.length-8]:[p.x,p.z]
       warpSafe(q,a[0],a[1],p.yaw);range=d(p,q);fx.burst(q.x,q.h+.46,q.z,0x77efff,31)
    }
    if(combat&&f&&q.cool<=0&&d(f,q)<10.7&&q.cast<=0){
       q.cast=.87;q.cool=3.61;set(q,'cast',.87);q.victim=f
    }
    if(q.cast>0){
       if(q.action!=='cast')set(q,'cast',.68)
       if(f)q.target=heading(q,f)
       if(q.t>.404&&!q.did&&q.victim){
          q.did=true;const b=q.victim;q.victim=null
          if(b.alive){fx.ring(b.x,b.h,b.z,1.5,0x82f7ff,.59);damage(b,12,false,'partner');play('chime')}
       }
    }else{
       const bridge=land.onBridge(p.x,p.z)
       const followAngle=moving?direction:PI-yaw
       const behind=bridge?.56:.72,side=bridge?.94:1.32
       let aim={x:p.x-cos(followAngle)*side-sin(followAngle)*behind,z:p.z+sin(followAngle)*side-cos(followAngle)*behind}
       if(blocked(aim.x,aim.z,walk(aim.x,aim.z),.28)||walk(aim.x,aim.z)<-.15||closeIn){
          const tail=follows[max(0,follows.length-6)]
          aim=tail?{x:tail[0],z:tail[1]}:p
       }
       if(combat&&!closeIn&&range>1.22&&range<4.17)aim=q
       const a=d(aim,q)
       let velocity=0
       if(a>.36&&(moving||a>.67||closeIn||combat)){
          const rho=heading(q,aim);q.target=rho
          velocity=clamp((a-.22)*5.7,1.3,9.18)
          if(!move(q,rho,dt*velocity))move(q,heading(q,p),dt*velocity)
       }else q.target=f?heading(q,f):p.yaw+.135
       if(q.action!==(velocity>.13?'run':'idle'))set(q,velocity>.13?'run':'idle',1)
       q.speed=lerp(q.speed,clamp(velocity/5.65,0,1.2),1-exp(-11*dt))
    }
    q.yaw+=delta(q.target-q.yaw)*(1-exp(-11.6*dt))
 }
 function scan(){
    const active=S.active
    let closest=0,md=d(p,camps[0]),poi=null
    for(let i=1;i<camps.length;i++){
       const h=d(p,camps[i])
       if(h<md){closest=i;md=h}
    }
    if(md<22&&S.zone!==closest){
       S.zone=closest;S.landmark=camps[closest].name;S.stamp=2.25
       if(closest===0)S.lastCamp=0
    }
    if(active>0){
       if(d(p,camps[active])>36){abandon();return}
       if(!foes.some(a=>a.alive)){
          if(S.wait<=0)S.wait=1.18
          if(S.wait<.027){
             if(S.wave+1<describe(active).length)wave(active,S.wave+1)
             else done()
          }
       }
    }else if(closest>0&&md<(closest===4?14:11.4)&&!(S.bits&(1<<(closest-1)))){
       if(closest===4&&(S.bits&7)!==7){
          if(postpone<=0){voice('月泠','三印未齐，照夜坛仍在沉睡。');postpone=7}
       }else wave(closest,0)
    }
    if(md<6.45&&S.active<0&&air<=0&&free()&&!moving&&!S.dialog&&S.stamp<=0&&(S.found&(1<<closest)))poi={type:'camp',id:closest,label:'歇脚　·　山行图'}
    if(S.active<=0)for(let k=0;k<relics.length;k++){
       if(S.collected&(1<<k))continue
       const [x,z,name]=relics[k]
       if(hypot(p.x-x,p.z-z)<2.58)poi={type:'loot',id:k,label:'拾取　'+name}
    }
    if(S.active<0&&!air&&free())poi=c.neighbors?.near(p)||poi
    if(harbor&&S.active<0&&!air&&free())poi=harbor.pierPOI(p)||poi
    S.poi=poi
    if(S.active<=0)S.mission=nextObjective()
    if(S.active>0)S.mission=S.active
 }
 function updateInput(){
    let x=+key.has('KeyD')-key.has('KeyA')+joy.x
    let z=+key.has('KeyW')-key.has('KeyS')+joy.y
    if(S.autoRun&&x===0&&z===0)z=1
    mag=clamp(hypot(x,z));moving=mag>.078
    const ang=atan2(x,z)+yaw
    moveX=sin(ang);moveZ=-cos(ang);direction=PI-ang
 }
 function tick(dt){
    if(S.paused)return
    if(S.movie){t+=dt;S.sim=t;fx.update(dt);return}
    if(S.dialog&&(S.dialog.left-=dt)<=0)S.dialog=null
    if(S.notification&&(S.notification.left-=dt)<=0)S.notification=null
    if(S.ending>0&&(S.ending-=dt)<=0){
       if(!c.cinema?.begin(true))c.ui?.menu?.('ending')
       return
    }
    if(S.paused)return
    S.time+=dt
    S.stamp=dec(S.stamp,dt);S.kick*=exp(-dt*8.53);jolt*=exp(-dt*14)
    S.flash=dec(S.flash,dt*1.61);postpone=dec(postpone,dt)
    const pan=(+key.has('ArrowRight')-key.has('ArrowLeft'))*dt*2.33
    if(pan){xAim+=pan;lastLook=S.time}
    yAim=clamp(yAim+(+key.has('ArrowUp')-key.has('ArrowDown'))*dt,-.28,1.06)
    if(S.lock?.alive&&S.time-lastLook>.36){
       const want=PI-heading(p,S.lock)
       xAim+=delta(want-xAim)*(1-exp(-5.91*dt))
    }else if(S.active>0&&S.time-lastLook>1.44){
       const a=nearest(p,true)
       if(a&&d(p,a)<9.5){
          const change=delta(PI-heading(p,a)-xAim)
          if(abs(change)>.69)xAim+=clamp(change,-1.58,1.58)*dt*(1.45+(key.has('attack')?.75:0))
       }
    }
    yaw+=delta(xAim-yaw)*(1-exp(-18*dt));pitch=lerp(pitch,yAim,1-exp(-17*dt));zoom=lerp(zoom,zAim,1-exp(-9*dt))
    if(stop>0){stop=dec(stop,dt);return}
    t+=dt;S.sim=t;S.chainT=dec(S.chainT,dt)
    if(!S.chainT)S.chain=0
    spark=dec(spark,dt);atkGate-=dt
    if(S.active>0)S.battleTime+=dt
    if(S.mounted){
       const ride=c.riders.control
       const left=ride.tick(dt,yaw)
       if(left){
          follows.length=0;step=0;p.air=0;mag=0;moveX=moveZ=0;moving=false
          if(!key.has('KeyW'))S.autoRun=false
          if(!['KeyW','KeyA','KeyS','KeyD'].some(k=>key.has(k)))joy.x=joy.y=0
          scan()
       }else if(ride.auto&&S.time-lastLook>.967){
          xAim+=delta(PI-p.yaw-xAim)*(1-exp(-4.21*dt))
       }
       fx.update(dt)
       return
    }
    if(S.riding){
       const rudder=+key.has('KeyD')-key.has('KeyA')+joy.x
       const drive=+key.has('KeyW')-key.has('KeyS')+joy.y
       const report=harbor.tick(dt,S,rudder,drive,key.has('ShiftLeft')||key.has('ShiftRight'),key.has('Space'),p,q)
       if(report==='land'){
          release();follows.length=0;pitch=yAim=.159;zAim=4.66;xAim=PI;lastLook=S.time
          const old=S.visitedDocks
          S.visitedDocks|=1<<harbor.moored
          if(old!==7&&S.visitedDocks===7){charge(3);voice('沈砚','三渡相连。往后的路，水声也记得。',3.34);tip('踏遍三渡　·　墨势已满',3.2)}
          store();play('chime')
       }else if(S.time-lastLook>1.65){
          const want=PI-harbor.boat.yaw
          xAim+=delta(want-xAim)*(1-exp(-4.12*dt))
       }
       fx.update(dt)
       return
    }
    updateInput()
    actions(dt)
    let last=follows[follows.length-1]
    if(!last||hypot(last[0]-p.x,last[1]-p.z)>.249){
       follows.push([p.x,p.z]);if(follows.length>32)follows.shift()
    }
    companion(dt)
    for(const b of foes)enemy(b,dt)
    if(p.hp<=0||S.seal<=0){
       if(!S.failed){S.failed=true;play('hurt');c.ui?.menu?.('defeat')}
       return
    }
    S.wait=dec(S.wait,dt)
    scan()
    if(S.active<0&&p.hp<100)p.hp=min(100,p.hp+dt*3)
    fx.update(dt)
    p.air=air
 }
 function actor(a,dt){
    if(!a.root.visible)return
    const lift=a===p?air:0
    a.root.position.set(a.x,a.h+lift,a.z);a.root.rotation.set(0,a.yaw,0,'YXZ')
    const shadow=a.shadow
    shadow.position.set(a.x,a.h+.041,a.z)
    const k=.25
    vec.set(walk(a.x-k,a.z)-walk(a.x+k,a.z),2*k,walk(a.x,a.z-k)-walk(a.x,a.z+k)).normalize()
    shadow.quaternion.setFromUnitVectors(dir.set(0,0,1),vec)
    shadow.visible=a.h>-.03&&(!S.riding||harbor.mode===2||harbor.mode===3)
    if(S.riding){shadow.position.y=a.h+.017;shadow.quaternion.setFromUnitVectors(dir.set(0,0,1),up)}
    shadow.scale.setScalar(1+lift*.17)
    shadow.material.opacity=.847/(1+lift*1.13)
    if(a.area?.visible)a.area.userData.align()
    const f=S.movie,talk=f&&((a===p&&f.speaker==='shen')||(a===q&&f.speaker==='yue'))
    const saddle=S.mounted&&(a===p||a===q)?c.riders.drive(a,t,dt):null
    a.model.tick(t,dt,{saddle,calm:S.riding||!!saddle||!!f||S.active<0&&free()&&p.speed<.12,warmth:talk?.82:.11,say:talk?max(0,f.voice):0,action:a.action,phase:a.action==='cast'?1:clamp(a.t/a.dur),speed:saddle?0:a.speed,hit:clamp(a.hit/.186),detail:true,close:!!talk||!f&&c.cam.position.distanceToSquared(a.root.position)<7.8,focus:a===p?(free()?.212:.582):.085})
    if(a===p&&a.model.prop?.isObject3D)a.model.prop.visible=!S.riding&&!S.mounted
    if(S.riding&&(a===p||a===q))harbor.row(a,a===p)
 }
 // Soft clearance along the whole path starts the camera retreat
 // before a post reaches the sightline. The inner radius remains solid.
 function boom(ax,az,dx,dz,dy,length){
    let limit=length
    for(let l=.145;l<=length+.187;l+=.187){
       const v=min(l,length)
       if(v-.265>=limit)break
       const x=ax-dx*v,z=az-dz*v,y=focusH+v*dy
       let clearance=1.37
       if(walk(x,z)>y-.161)clearance=0
       for(const b of layer.get(cell(x,z))||empty){
          if(b.r!==undefined||y>b.top+1.44||y<b.base-2.43)continue
          const u=x-b.x,w=z-b.z
          const near=max(abs(u*b.a-w*b.b)-b.w,abs(u*b.b+w*b.a)-b.d,y-b.top)
          clearance=min(clearance,near)
       }
       if(clearance>1.17)continue
       const gap=max(0,clearance-.168)
       limit=min(limit,max(.22,v-.239)+gap*gap*5.93)
    }
    return limit
 }
 function camera(dt,force){
    // Blend the lens, shoulder and elevation together. The first enemy used
    // to rotate and translate the camera on exactly the frame it appeared.
    const sail=S.riding,fight=S.active>0,dx=sin(yaw),dz=-cos(yaw)
    fightMix=force?+fight:lerp(fightMix,+fight,1-exp(-dt*(fight?8.73:5.06)))
    rideMix=force?+!!sail:lerp(rideMix,+!!sail,1-exp(-dt*6.07))
    velocityLens=force?p.speed:lerp(velocityLens,p.speed,1-exp(-dt*9.8))
    const horse=c.riders?.blend||0
    const dist=zoom+.83*fightMix+1.21*rideMix+1.44*horse,offset=.563-.323*fightMix-.247*rideMix-.183*horse
    const high=p.h+1.225+.115*fightMix+.185*rideMix+air*.54+.585*horse
    focusH=force?high:lerp(focusH,high,1-exp(-16*dt))
    const lift=clamp(pitch+.114*fightMix+.103*rideMix+.061*horse,lerp(-.31,.051,rideMix),1.04)
    // The requested heading always drives movement. Only the view boom
    // climbs the local slope, and only as far as a near obstruction needs.
    const ahead=sail?(harbor.mode===1?harbor.phase:harbor.mode===4?1-harbor.phase:1)*1.648:horse*.346
    const rootX=p.x+sin(p.yaw)*ahead,rootZ=p.z+cos(p.yaw)*ahead
    let arm=offset
    while(arm>.034){
       const x=rootX+arm*cos(yaw),z=rootZ+arm*sin(yaw)
       if(walk(x,z)<focusH-.24&&!blocked(x,z,focusH,.187,true))break
       arm=max(0,arm-.112)
    }
    camShoulder=force||camShoulder>arm?arm:lerp(camShoulder,arm,1-exp(-7.4*dt))
    let startX=rootX+camShoulder*cos(yaw),startZ=rootZ+camShoulder*sin(yaw)
    const reach=dist*cos(lift),slope=Math.tan(lift)
    let incline=lift
    for(let f=.263;f<=reach;f+=.27){
       const gx=startX-dx*f,gz=startZ-dz*f
       let y=walk(gx,gz)+.374-focusH
       if(f<3.4){
          for(const b of layer.get(cell(gx,gz))||empty){
             if(b.r!==undefined||b.top+.174<focusH||focusH<b.base-1.83)continue
             const a=gx-b.x,w=gz-b.z
             const r=max(abs(a*b.a-w*b.b)-b.w,abs(a*b.b+w*b.a)-b.d)
             const available=clamp((.79-r)/.634)*clamp((3.4-f)*.63)
             if(available<=0)continue
             const k=available*available*(3-2*available)
             incline=max(incline,lerp(lift,atan2(b.top+.285-focusH,max(.046,f-.21)),k))
          }
       }
       if(y<=slope*f)continue
       const a=clamp((1-f/reach)*2.58)
       incline=max(incline,lerp(lift,atan2(y,f),a*a*(3-2*a)))
    }
    const step=min(1.454,incline)-lift
    camGrade=force?step:lerp(camGrade,step,1-exp(-(step>camGrade?22.6:5.4)*dt))
    const newPitch=min(1.454,lift+camGrade),yVertical=sin(newPitch),xz=cos(newPitch)
    let allowed=boom(startX,startZ,dx*xz,dz*xz,yVertical,dist)
    if(allowed<2.24&&camShoulder>.005){
        const suit=clamp((allowed-.72)/1.52)
        const lateral=camShoulder*suit*suit*(3-2*suit)
        startX=rootX+lateral*cos(yaw);startZ=rootZ+lateral*sin(yaw)
        const center=boom(startX,startZ,dx*xz,dz*xz,yVertical,dist)
        allowed=min(center,allowed+(1-suit)*1.71)
    }
    camD=force||camD>allowed?allowed:lerp(camD,allowed,1-exp(-6.73*dt))
    const as=cam.aspect
    const h=camD
    let px=startX-dx*h*xz,pz=startZ-dz*h*xz,py=focusH+h*yVertical
    const floor=walk(px,pz)
    py=max(py,floor+.309)
    cam.position.set(px,py,pz)
    const tight=clamp((1.69-h)/1.17)
    cam.lookAt(lerp(startX,rootX,tight),focusH+.058+tight*.17,lerp(startZ,rootZ,tight))
    // Reserve screen space for the combatant in front of the player
    // even when the camera must be steeply above the character's head.
    const brace=clamp((newPitch-.44)*1.322)*clamp(camGrade*1.7)
    cam.rotateX((.33+.142*clamp((newPitch-.94)*2.9))*brace)
    cam.rotateZ(jolt*.018*cos(t*106));cam.rotateX(jolt*.019*sin(t*118))
    cam.fov=52+25*brace+14*tight+min(18,max(0,1.13-as)*32)+velocityLens*(1.65+4.34*horse)+air*.75-S.kick*2.45
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 function animate(dt,force=false){
    c.riders?.before()
    const deltaTime=stop>0?0:dt
    for(const a of locations)actor(a,deltaTime)
    for(let i=0;i<relics.length;i++){
        const k=collectible[i],r=relics[i]
        k.visible=!(S.collected&(1<<i))&&hypot(p.x-r[0],p.z-r[1])<57
        if(k.visible){
           k.position.y=1.16+walk(r[0],r[1])+.064*sin(t*1.73+i)
           k.rotation.y=.52*sin(t*.83+i*.56);k.rotation.z=.08*sin(t+i)
        }
    }
    camera(dt,force)
 }
 function recenter(){
    if(S.riding){xAim=PI-harbor.boat.yaw;yAim=.213;zAim=7.15;lastLook=-1;return}
    const a=nearest()
    xAim=a&&d(a,p)<17?PI-heading(p,a):PI-p.yaw
    yAim=.15;zAim=4.66;lastLook=S.time;S.lock=null
 }
 function press(code){
    if(S.loading||S.paused||S.movie)return
    unlock()
    if(S.mounted){
       if(code==='KeyR')recenter()
       else c.riders.control.press(code)
       return
    }
    if(code==='KeyX'&&c.riders){c.riders.control.start();return}
    if(S.riding){
       if(code==='KeyF')interact()
       else if(code==='KeyR')recenter()
       else if(code==='KeyJ'||code==='KeyK'||code==='KeyE'){
          const to=code==='KeyJ'?undefined:code==='KeyK'?(harbor.moored+2)%3:harbor.moored
          const active=harbor.cruise(S,to)
          if(active){release();recenter();play('coin');tip('巡航　·　'+land.docks[harbor.pilot].name)}
          else if(harbor.mode===2)tip('手动掌舵')
       }else if(['KeyA','KeyD','KeyS','KeyW','ShiftLeft','ShiftRight','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))key.add(code)
       return
    }
    if(code==='KeyJ'){key.add('attack');attack('slash')}
    else if(code==='KeyK')attack('rise')
    else if(code==='KeyE')attack('guard')
    else if(code==='KeyQ')attack('ult')
    else if(code==='Space'){jumpBuffer=.175;if(!air)startJump()}
    else if(code==='ShiftLeft'||code==='ShiftRight'){updateInput();attack('dash')}
    else if(code==='KeyF')interact()
    else if(code==='KeyR')recenter()
    else if(code==='KeyT')S.autoRun=!S.autoRun
    else if(code==='Tab'){
       S.lock=S.lock?null:nearest(p,true);lastLook=-1
       tip(S.lock?'锁定　'+(S.lock.kind==='small'?'伏魈':S.lock.kind==='mask'?'白面':'鸣铃'):'自由视角',.84)
    }
    if(['KeyA','KeyD','KeyS','KeyW'].includes(code))S.autoRun=false
    key.add(code)
 }
 function lift(code){key.delete(code);if(code==='KeyJ')key.delete('attack')}
 function look(dx,dy){
    if(S.paused)return
    xAim+=dx;yAim=clamp(yAim+dy,-.32,1.06);lastLook=S.time
 }
 function zoomBy(k){zAim=clamp(zAim+k,S.riding?5.45:2.64,S.riding?12:8.82)}
 function preview(){
    resetPose();warpSafe(p,0,78);relocate(q,1.46,77.16)
    for(let i=0;i<pool.length;i++){
       const a=pool[i]
       relocate(a,-3.94+1.42*i,73.85,0);a.shadow.visible=true
       a.aim=p;a.tx=a.x;a.tz=a.z;a.rad=1.94;a.area.visible=true
    }
    for(const a of collectible)a.visible=true
    for(let i=-2;i<=2;i++){
       fx.strike(i*1.45,3.25,74,i*.65,i%2===0)
       fx.burst(i*1.45,3.05,74,0xfab163,11)
       fx.ring(i*1.45,2.3,74,1.7,0x8fccff)
    }
    fx.wave(.67,2.33,74.3,4.38,0xffbe8a)
    fx.wave(-1.17,2.81,76.2,3.13,0xa6ddfe)
    fx.arc(0,2.33,75,3.12,'ult',5)
    fx.update(.082)
    animate(.016,true)
 }
 function start(){
    S.loading=false
    S.bits=(+saved.bits||0)&15
    S.collected=(+saved.collected||0)&127
    S.found=((+saved.found||1)&31)|1
    S.total=max(0,Math.floor(+saved.total||0));S.complete=S.bits===15
    const n=clamp((+saved.lastCamp||0)|0,0,4)
    teleport(S.found&(1<<n)?n:0,true)
    animate(.015,true)
    if(!S.bits)voice(...roadBook[0],5)
    A.mute(S.muted)
 }
 function restart(){
    S.bits=0;S.found=1;S.complete=false;S.track=0;S.guideItem=-1;S.kill=0;S.total=0;S.ending=0
    teleport(0);voice(...roadBook[0]);store()
 }
 function go(x,z,az=0){
    clear();resetPose();release()
    relocate(p,x,z,PI-az);warpSafe(q,x+1.43*cos(az),z-.76+sin(az)*1.45,PI-az)
    yaw=xAim=az;camD=zAim=zoom=4.66;pitch=yAim=.152;lastLook=S.time
    follows.length=0;animate(.01,true)
 }
 function guide(n){S.guideItem=Number.isInteger(n)&&relics[n]&&!(S.collected&1<<n)?n:-1}
 function mark(n){guide(-1);S.track=n;S.mission=nextObjective()}
 return {state:S,p,q,pool,foes,animate,tick,preview,start,view:()=>({x:p.x,z:p.z,yaw,pitch,zoom}),interact,play,mark,guide,
    pause,release,press,lift,key,joy,zoomBy,look,tip,voice,teleport,restart,mute,unlock,blocked,go}
}
