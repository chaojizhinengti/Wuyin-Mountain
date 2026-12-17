/* 雾隐山 | The sounds of the hanging valley.
   Generate PCM locally. A real gesture still gates playback and the mixer.
   No URL requests, external samples, AudioWorklet, or additional devices. */
;(()=>{
'use strict'
const SR=32000
const keys=['stone0','wood0','grass0','wet0','pass','robin','fall','lake','leaves','spray',
            'brook','oar0','creak','stone1','wood1','grass1','wet1','oar1','thrush','bush',
            'tack','foam','gust','cuckoo','bell','eddy','snort','earth0','earth1','wing','hoof','rain','night','fish','lotus','lace','thunder']
// This function has no captured state. The worker and its idle fallback render
// identical samples. Material variations differ in excitation and modal pitch.
function* forge(key,sr){
 let quantum=1536
 const {sin,exp,ceil,pow,tan,PI,max,min,abs,round,sqrt}=Math
 const turn=PI*2
 let seed=311461
 for(let j=0;j<key.length;j++)seed=Math.imul(seed^key.charCodeAt(j),16777619)
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
 const between=(lo,hi)=>lo+(hi-lo)*rand()
 const type=key.replace(/\d$/,''),alt=key.endsWith('1')
 const size={stone:.31,wood:.42,grass:.34,wet:.51,earth:.3,pass:6.21,gust:4.91,leaves:4.66,
   fall:5.173,spray:3.971,lake:4.189,brook:5.512,foam:3.482,eddy:1.03,
   oar:.695,creak:.9,robin:1.25,bush:1.53,thrush:2.02,cuckoo:1.72,
   night:6.834,rain:5.33,wing:.584,hoof:.42,snort:1.33,tack:.76,bell:2.36,fish:1.738,lotus:2.18,lace:1.312,thunder:2.535}[type]
 const loop=/^(pass|gust|leaves|fall|spray|lake|brook|foam|rain|night)$/.test(type)
 const n=ceil(sr*size),overlap=loop?round(sr*.122):0,span=n+overlap
 const wav=new Float32Array(span)
 // Topology-preserving state variable resonator with white excitation.
 function* band(f,q,v,time=0,d=span/sr,attack=.23,falloff=3,mod){
    const g=tan(PI*f/sr),k=1/q,c=1/(1+g*(k+g)),b=g*c,h=g*b
    const start=round(time*sr),len=min(span-start,ceil(d*sr))
    let j=0,z=0
    const up=v/max(1,len*attack),down=exp(-falloff/max(1,len)),mult=k*min(6.1,sqrt(1600/f))
    let level=0
    for(let i=0;i<len;i++){
       if(--quantum===0){quantum=1536;yield}
       const dx=rand()*2-1-z,bp=c*j+b*dx,lp=z+b*j+h*dx
       j=2*bp-j;z=2*lp-z
       level=i<len*attack?level+up:level*down
       wav[start+i]+=bp*level*mult*(mod?mod(i/sr):1)
    }
 }
 function* bed(hz,q,level,mod){yield* band(hz,q,level,0,span/sr,.00001,0,mod)}
 // A lightly damped body, initially sharp and then dispersing. Integrated
 // pitch avoids discontinuities for metal, wood, bubbles, leather and reeds.
 function* mode(f,v,tau,t=0,glide=0,relax=.021,attack=.0016){
    const start=round(sr*t),len=min(span-start,ceil(sr*tau*8))
    const decay=exp(-1/(tau*sr)),slow=exp(-1/(sr*relax)),inc=turn*f/sr
    let phase=0,step=turn*glide/sr
    for(let i=0;i<len;i++){
       if(--quantum===0){quantum=1536;yield}
       phase+=inc+step;step*=slow
       wav[start+i]+=sin(phase)*v*min(1,i/(sr*attack));v*=decay
    }
 }
 function* bubbles(t,d,count,level,hz){
    for(let i=0;i<count;i++){
       const at=t+d*rand(),f=hz*pow(2,rand()*2.7),a=between(.15,1)
       yield* mode(f,level*a,min(.026,14/f),at,-.19*f,.019,.0018)
       if(a>.81)yield* band(f*1.15,1.03,.32*level,at,.042,.124,5)
    }
 }
 function* grit(t,d,count,vol,bright=1){
    for(let i=0;i<count;i++){
       const start=t+rand()*d,fr=between(1180,4300)*bright
       yield* band(fr,between(.59,2.4),vol*between(.23,1.15),start,between(.008,.041),.08,4.3)
    }
 }
 function breath(t){return .78+.151*sin(t*.81+.34)+.093*sin(t*2.13)+.069*sin(t*5.41+1)}
 function* call(t,d,f0,fm,f1,v,rate=0,flutter=0,grit=.063){
    let a=0
    const len=ceil(sr*d),first=round(t*sr),vibr=between(0,turn)
    for(let i=0;i<len&&first+i<span;i++){
       if(--quantum===0){quantum=1536;yield}
       const u=i/len,k=1-u,b=i/sr,lfo=sin(vibr+turn*rate*b),click=sin(1011*b+sin(77*b))
       const hz=k*k*f0+2*k*u*fm+u*u*f1+flutter*lfo+f0*.002*click
       a+=turn*hz/sr
       const env=min(1,sqrt(u*8))*min(1,5*k)*pow(sin(PI*u),.27)
       wav[first+i]+=v*env*(.90+.10*lfo)*(sin(a)+grit*sin(2*a+.3)+grit*.46*sin(3*a+.61))
    }
    yield* band(fm,1.4,.062*v,t,d,.27,2)
 }
 if(type==='pass'||type==='gust'){
    const swell=type==='gust'
    yield* bed(swell?248:123,.74,1.03,breath)
    yield* bed(swell?541:347,1.1,.56,t=>.72-.28*sin(2.16*t))
    yield* bed(swell?1349:784,.87,.21,breath)
 }else if(type==='rain'){
    // A diffuse sheet of hiss, short hits in the needles, and lower resonant
    // drops striking tile and loose wood. No external recordings.
    yield* bed(407,.766,.67,breath);yield* bed(1517,.72,.86)
    yield* bed(4129,.89,.59,t=>.83+.13*sin(t*3.19))
    yield* bed(8956,.71,.139)
    yield* grit(0,size,1495,.384,1.53)
    for(let i=0;i<234;i++){
       const f=between(350,1360),d=between(.0024,.014),a=between(.056,.246)
       yield* mode(f,.66*a,d,rand()*size,-.4*f,.005,.00052)
       yield* mode(f*2.41,a*.193,d*.371,rand()*size,-f,.003,.00038)
    }
 }else if(type==='night'){
    // Two remote insect choirs drift out of phase along opposite banks.
    yield* bed(3594,1.23,.018,t=>.56+.277*sin(t*3.18))
    yield* bed(5264,1.78,.017,breath)
    for(let i=0;i<19;i++){
       let t=rand()*(size-.326),n=3+round(4*rand())
       const pitch=between(3220,5106),delay=between(.023,.041),level=between(.014,.088)
       for(let k=0;k<n;k++){
          yield* mode(pitch*between(.996,1.011),level*(.73+.27*sin(k*PI/n)),.0074,t,pitch*.041,.006,.003)
          yield* band(pitch,7.,level*.31,t,.019,.25,2.4)
          t+=delay
       }
    }
 }else if(type==='fall'){
    yield* bed(79,.72,1.18,breath);yield* bed(203,.67,.97);yield* bed(486,1.2,.48)
    for(let k=0;k<39;k++)yield* band(between(52,440),.625,between(.043,.371),rand()*size,between(.25,.59),.44,3.3)
 }else if(type==='spray'){
    yield* bed(776,.67,1.05,breath);yield* bed(1590,.8,.74);yield* bed(3690,1.1,.33,breath)
    yield* bed(7050,.98,.08)
    yield* grit(0,size,380,.13)
 }else if(type==='brook'||type==='lake'||type==='foam'){
    const running=type==='brook',wake=type==='foam'
    yield* bed(running?636:245,.77,.43,breath)
    yield* bed(running?1650:820,.93,wake?.49:.28,breath)
    for(let k=0;k<(running?87:wake?64:21);k++){
       const t=between(0,size),f=between(161,running?2480:1160)
       yield* band(f,.92,between(.093,.41),t,between(.082,.519),.3,3.4)
       if(!running)yield* band(f*1.67,.84,.11,t,between(.18,.579),.26,4.6)
    }
    yield* bubbles(0,size,running?663:wake?541:104,running?.157:.080,running?487:377)
    if(running)for(let i=0;i<114;i++){
       // Short clusters of bubbles form as the high stream passes the stones.
       const t=between(0,size),f=between(270,1137),a=between(.059,.231)
       for(let j=0;j<5;j++)yield* mode(f*between(.73,1.36),a*between(.39,1.1),
          between(.006,.017),t+between(0,.158),-f*between(.07,.32),.017,.0015)
    }
    yield* grit(0,size,running?277:144,.21)
 }else if(type==='leaves'){
    yield* bed(1480,.91,.44,breath);yield* bed(3762,1.1,.16)
    for(let i=0;i<48;i++){
       const t=rand()*size
       yield* band(between(870,2600),.773,between(.091,.36),t,between(.091,.277),.19,3.86)
       yield* grit(t,.17,8,.184)
    }
 }else if(['stone','wood','earth','grass','wet'].includes(type)){
    const hard=type==='stone'||type==='wood',p=alt?.951:1.031
    // Heel contact, sole compression, toe pad and the loose plant layer.
    yield* band(161,.7,.85,0,.153,.037,5.5)
    yield* mode(102*p,.31,.025,.003,74,.011)
    yield* band(446,1.06,.51,.014,.167,.09,4.9)
    yield* band(hard?1730:818,.9,.44,.002,.082,.064,5)
    yield* band(hard?621:351,.73,.38,.066,.152,.164,5)
    if(hard){
       const notes=type==='wood'?[142,255,331,557,1010]:[477,793,1294,2169,3027]
       for(let i=0;i<notes.length;i++)yield* mode(notes[i]*p,.31/(1+.45*i),(.039-.004*i)*(type==='wood'?1.38:.7),.006+i*.0017)
       yield* band(2150,.79,.22,.064,.11,.11,6.1)
       if(type==='wood')yield* mode(348*p,.052,.065,.11,-41,.054)
       else yield* grit(.011,.12,16,.199)
    }else if(type==='wet'){
       yield* band(730,.6,.75,.008,.274,.091,3.1);yield* band(1794,.64,.39,.061,.346,.184,3.9)
       yield* bubbles(.011,.27,151,.227,435);yield* grit(0,.22,63,.31)
    }else if(type==='grass'){
       yield* band(1134,.58,.42,0,.185,.19,3.21);yield* band(3710,.8,.42,.063,.19,.22,4)
       yield* grit(.014,.191,66,.355);yield* grit(.058,.071,32,.397,.65)
    }else{
       yield* band(592,.78,.24,.012,.24,.09,4.2);yield* grit(.043,.082,21,.317,.71)
    }
 }else if(type==='oar'||type==='eddy'){
    const dip=type==='oar'
    if(dip){
       yield* mode(202,.101,.042,.005,-33,.013);yield* mode(399,.04,.024,.009)
       yield* band(255,.7,.57,.005,.269,.083,4.3)
    }
    yield* band(dip?650:399,.75,.62,.008,dip?.426:.915,dip?.184:.3,2.85)
    yield* band(1467,.76,.49,.093,dip?.472:.813,.17,3.58)
    yield* band(3030,.58,.148,.18,.417,.252,3.)
    yield* bubbles(.075,dip?.441:.795,195,.164,dip?429:321)
    for(let i=0;i<24;i++)yield* mode(between(196,1084),between(.027,.077),.014,between(.142,dip?.374:.79),-113,.015)
    yield* grit(.088,.412,101,.19)
 }else if(type==='creak'||type==='tack'){
    if(type==='creak'){
       for(let i=0;i<17;i++){
          const t=.032*i+.009*rand(),f=176+35*sin(i*.22)
          const v=.244*pow(sin((i+1)*PI/18),.76)*between(.46,1)
          yield* mode(f,v,.036,t,-21,.021);yield* mode(2.47*f,v*.28,.022,t,-44)
          yield* band(789,1.04,.53*v,t,.037,.115,3.82)
       }
       yield* band(158,.94,.19,.001,.56,.26,3)
    }else{
       for(const t of [0,.085,.158,.36]){
          const h=between(.77,1.12)
          yield* mode(184*h,.52,.043,t,46);yield* mode(311*h,.27,.024,t+.007,119)
          yield* band(436,.86,.71,t,.104,.092,4.28)
          yield* mode(1924*h,.058,.119,t+.035)
       }
    }
 }else if(type==='wing'){
    for(const t of [0,.282]){
       yield* band(192,.65,.84,t,.253,.28,3.22);yield* band(819,.79,.36,t+.018,.256,.32,3.65)
       yield* band(2221,.99,.124,t+.029,.226,.4,3.29)
    }
 }else if(type==='hoof'){
    for(const t of [.003,.102,.243]){
       const k=between(.64,1)
       yield* mode(168*k,.34,.021,t,79)
       yield* band(263,.86,.71*k,t,.132,.07,5.43)
       yield* band(1103,.82,.36*k,t+.013,.081,.12,4.08)
       yield* grit(t,.099,18,.28)
    }
 }else if(type==='snort'){
    const exhale=t=>.5+.21*sin(turn*28*t-7*t*t)+.24*sin(turn*47*t-29*t*t)
    yield* band(166,.84,1.1,0,.714,.324,4.52,exhale)
    yield* band(477,.82,.84,.061,.78,.237,4.38,exhale)
    yield* band(1036,.734,.39,.14,.814,.155,2.99,exhale)
    yield* band(2120,.71,.131,.27,.69,.3,3.4)
 }else if(['fish','lotus','lace','thunder'].includes(type)){
    // Modal pairs resolve the clapper, shell and split rim. The two
    // members of each pair slowly beat against one another after a hit.
    const [base,tau,gap,partial]={
       fish:[932.33,.323,5.61,[1,1.553,2.406,3.71,5.32,7.023]],
       lotus:[1174.66,.452,4.37,[1,1.749,2.67,3.91,5.43,6.902]],
       lace:[1396.91,.241,7.21,[1,1.621,2.39,3.923,4.832,6.473]],
       thunder:[698.46,.526,3.92,[1,1.594,2.281,3.758,5.33,6.771]]
    }[type]
    for(let i=0;i<partial.length;i++){
       const f=base*partial[i],a=[.73,.196,.247,.098,.054,.024][i],d=tau/(1+i*.443)
       yield* mode(f,a,d,.0015,6.51+i,.007,.0021)
       yield* mode(f+gap*(1.+i*.143),a*(i?.526:.394),d*.783,.0028)
    }
    yield* mode(.427*base,.176,.042,.0007,-59,.014)
    yield* band(2341,1.94,.038,0,.076,.036,6.41)
 }else if(type==='bell'){
    for(const [f,a,t] of [[783,1,.54],[1111,.363,.316],[2099,.212,.319],[3356,.061,.21]]){
       yield* mode(f,a,t,0,0,.02,.005);yield* mode(f+4.91,.29*a,t*.76)
    }
 }else if(type==='robin'){
    yield* call(.01,.116,2420,3160,2980,.86,44,64)
    yield* call(.18,.175,2700,2070,3460,.76,33,56)
    yield* call(.465,.219,2330,3200,1790,.92,37,115)
    yield* call(.91,.106,2330,3060,1950,.54,36,101)
 }else if(type==='thrush'){
    yield* call(.01,.337,1695,2231,1911,.81,17,51,.109)
    yield* call(.435,.186,2150,1789,2275,.61,32,59)
    yield* call(.871,.163,2090,2316,1790,.52,31,101)
    yield* call(1.124,.418,1860,2190,1450,.731,14,62,.117)
    yield* call(1.714,.127,2560,2990,2078,.353,28,47)
 }else if(type==='bush'){
    for(let i=0;i<4;i++){
       yield* call(.121*i,.092,2312+i*43,2891+i*62,3520-i*116,.63+.1*i,45,141)
    }
    yield* call(.758,.125,3460,2630,3504,.46,63,193)
    yield* call(1.039,.257,3220,2260,1799,.72,26,96)
 }else if(type==='cuckoo'){
    yield* call(.011,.195,738,853,743,.84,15,14,.13)
    yield* call(.258,.31,563,649,537,.721,12,13,.115)
    yield* call(.879,.211,705,829,705,.69,17,18,.146)
    yield* call(1.15,.235,553,623,533,.641,11,9,.134)
 }
 if(loop)for(let i=0;i<overlap;i++){
    const u=i/(overlap-1)
    wav[i]=wav[i+n]*sqrt(1-u)+wav[i]*sqrt(u)
 }
 let peak=.00001,power=0,prev=0,hp=0
 if(loop)for(let i=max(0,n-2600);i<n;i++){
    hp=.992*hp+wav[i]-prev;prev=wav[i]
 }
 for(let i=0;i<n;i++){
    if((i&4095)===0)yield
    const value=wav[i]
    hp=.992*hp+value-prev;prev=value
    wav[i]=hp*(loop?1:min(1,i/32,(n-1-i)/1179))
    peak=max(peak,abs(wav[i]));power+=wav[i]*wav[i]
 }
 // Match the RMS of the independent beds before applying spatial envelopes.
 const scale=loop?min(.959/peak,.179/sqrt(power/n)):.936/peak
 for(let i=0;i<n;i++){
    if((i&8191)===0)yield
    wav[i]*=scale
 }
 return wav.slice(0,n)
}

const {abs,exp,hypot,sqrt,PI,sin,cos,min,max,floor}=Math
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t
const level=(d,r)=>1/(1+d*d/(r*r))
const shore=[]
for(let n=0;n<16;n++)shore.push({x:cos(n*PI/8),z:sin(n*PI/8)})
// Each row sets a distinct pitch and starting offset. The diffuse beds
// are uncorrelated even where they share one bank buffer.
const recipe={
   rain:[['showerL',.93,.125],['showerR',1.069,.631]],
   night:[['reedL',.946,.31],['reedR',1.04,.82]],
   pass:[['passA',.86,.174],['passB',1.04,.729]],
   gust:[['gust',.94,.239]],leaves:[['leaves',.983,.051]],
   fall:[['fall',.911,.638]],spray:[['spray',.929,.482]],
   lake:[['lakeL',.853,.701],['lakeR',1.044,.162]],
   brook:[['brook',.98,.668]],foam:[['foam',1,.47]]
}
window.FordNature=function FordNature(c,tale){
 const {land:L,cam,harbor:H}=c,{state:s,p}=tale
 const bank=new Map(),waiting=[],beds=Object.create(null),ones=new Set(),history=Object.create(null)
 const points=L.stream.filter((_,k)=>k%9===0)
 const lip=c.falls?.stats?.lip||[-51,26,17.35],pool=c.falls?.stats?.impact||[-51,0,23]
 const fluid=Object.create(null),trees=c.forest?.trees||[],grove=[]
 const ss=window.NightSound
 let seed=0x9343a37
 const rng=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 const pick=(a,b)=>a+(b-a)*rng()
 let ac=null,room=null,world=null,body=null,worker=null,url='',idle=0,closed=false,broken=false
 let audioTime=0,last=-1,silent=true,workerState='asleep',audioClock=0
 let x=0,z=0,y=1,rx=1,rz=0,ox=1e3,oz=1e3
 let cover=0,nextMap=-1,nextSong=1.75,nextHorse=5.7,nextWake=1,nextMoor=6,nextBell=13
 let treeBias=1,lastSong=-1,answer=false
 let prevSwing=0,prevSign=0,prevBoard=0,lastOar=-1,lastStep=-1,side=1
 let sounds=0,visits=0
 const bronze={fish:932.33,lotus:1174.66,lace:1396.91,thunder:698.46}
 const struck=new Uint32Array(c.chimes?.points.length||0)
 let lastChime=-1,playedChime=-1,collisions=0
 function strike(o){
    if(!o||audioClock-lastChime<.332||!bronze[o.kind])return false
    if(o.id===playedChime&&audioClock-lastChime<.811)return false
    const v=.025+.046*sqrt(sat(o.strength))
    if(!spatial(o.kind,o.x,o.z,o.y,o.pitch/bronze[o.kind],v,6.74))return false
    playedChime=o.id;lastChime=audioClock;collisions++
    return true
 }
 function windBells(){
    let strongest=null,high=.0036
    for(const o of c.chimes.points){
       if(struck[o.id]===o.serial)continue
       struck[o.id]=o.serial
       const age=(c.chimes.clock??s.sim)-o.time
       if(age>.193||age<-.04)continue
       const gain=(.31+o.strength)*level(hypot(o.x-x,o.z-z,o.y-y),6)
       if(gain>high){strongest=o;high=gain}
    }
    strike(strongest)
 }
 const bake={path:'none',slices:0,longest:0,milliseconds:0,late:0}
 const stat=(k)=>{history[k]=(history[k]||0)+1}
 const gain=(to,v=1)=>{const n=ac.createGain();n.gain.value=v;n.connect(to);return n}
 function releaseWorker(){
    if(worker)worker.terminate()
    worker=null
    if(url)URL.revokeObjectURL(url)
    url=''
 }
 function localBake(){
    releaseWorker()
    if(!ac){workerState='asleep';return}
    const jobs=keys.filter(name=>!bank.has(name)&&!waiting.some(v=>v[0]===name))
    workerState=bake.path='local'
    let current=null,name=''
    // If a page disallows Blob workers, yield after a bounded number of
    // samples. Never build several seconds of running water in one frame.
    function one(){
       if(closed||broken)return
       if(silent||s.paused||s.muted){idle=setTimeout(one,300);return}
       if(!current){
          name=jobs.shift()
          if(!name){workerState='done';return}
          current=forge(name,SR)
       }
       const start=performance.now()
       try{
          let part
          do{part=current.next()}while(!part.done&&performance.now()-start<1.12)
          if(part.done){waiting.push([name,part.value]);current=null}
       }catch(e){
          broken=true;dispose();console.warn('本地音色合成已停止',e);return
       }
       const elapsed=performance.now()-start
       bake.slices++;bake.longest=max(bake.longest,elapsed);bake.milliseconds+=elapsed
       if(elapsed>4)bake.late++
       idle=setTimeout(one,9)
    }
    idle=setTimeout(one,9)
 }
 function library(){
    if(!window.Worker||!window.Blob||!window.URL)return localBake()
    try{
       const code=forge.toString()+'\nfor(const k of '+JSON.stringify(keys)+
          '){const it=forge(k,'+SR+');let q;do q=it.next();while(!q.done);const a=q.value;postMessage([k,a],[a.buffer])}postMessage(null)'
       url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
       worker=new Worker(url)
       workerState=bake.path='worker'
       worker.onmessage=e=>{
          if(!e.data){releaseWorker();workerState='done'}
          else waiting.push(e.data)
       }
       worker.onerror=e=>{e.preventDefault();localBake()}
    }catch{localBake()}
 }
 // The bank can be synthesised off the main thread during scene lighting.
 // This never starts a source or even asks for a context. A blocked worker
 // defers the incremental local fallback to the first audible gesture.
 function prime(){
    if(closed||broken||s.muted||workerState!=='asleep'||!window.Worker||!window.URL||!window.Blob)return
    library()
 }
 function attach(){
    const bus=ss?.nature?.()
    if(!bus||bus.ac.state==='closed')return false
    ac=bus.ac
    if(!ac.createStereoPanner||!ac.createBiquadFilter){broken=true;return false}
    world=gain(bus.field,0)
    body=gain(bus.main,0)
    if(bus.wet){room=gain(bus.wet,.094);body.connect(room)}
    // First gesture also wakes the music and its convolution. Keep even the
    // cost of constructing a Blob Worker out of that input handler's frame.
    function launch(){
       if(closed||broken)return
       if(silent||s.paused||s.muted){idle=setTimeout(launch,275);return}
       library()
    }
    if(workerState==='asleep'){workerState='queued';idle=setTimeout(launch,78)}
    return true
 }
 function channel(out,fc=13600){
    fc=min(ac.sampleRate*.49,fc)
    const f=ac.createBiquadFilter(),pan=ac.createStereoPanner(),v=gain(out,0)
    f.type='lowpass';f.Q.value=.59;f.frequency.value=fc
    f.connect(pan);pan.connect(v)
    return {f,pan,v,val:0,lr:0,hz:fc}
 }
 function cut(q){
    try{q.source.stop()}catch{}
    q.source.disconnect()
    q.f?.disconnect();q.pan.disconnect();q.v.disconnect()
 }
 function unpack(){
    const [name,pcm]=waiting.shift()
    if(bank.has(name))return
    const b=ac.createBuffer(1,pcm.length,SR)
    b.getChannelData(0).set(pcm);bank.set(name,b)
    if(!recipe[name])return
    for(const [id,rate,offset] of recipe[name]){
       const q=beds[id]=channel(world),src=q.source=ac.createBufferSource()
       src.buffer=b;src.loop=true;src.playbackRate.value=rate
       src.connect(q.f);src.start(ac.currentTime,offset*b.duration)
    }
 }
 function assign(q,v,pan,fc,lag){
    if(!q)return
    const now=ac.currentTime
    if(abs(q.val-v)>.00013||v===0&&q.val>0){
       q.v.gain.setTargetAtTime(v,now,lag);q.val=v
    }
    if(abs(q.lr-pan)>.009){
       q.lr=max(-.965,min(.965,pan));q.pan.pan.setTargetAtTime(q.lr,now,.078)
    }
    fc=min(ac.sampleRate*.49,fc)
    if(abs(q.hz-fc)>68){q.hz=fc;q.f.frequency.setTargetAtTime(fc,now,.197)}
 }
 function place(id,v,pan,fc,lag=.197){assign(beds[id],v,pan,fc,lag)}
 function source(key,vol,rate,pan,target=world,at=null){
    const buffer=bank.get(key)
    if(!buffer||ones.size>12||vol<=.0001||silent||s.paused||s.muted)return false
    const src=ac.createBufferSource(),q=channel(target,at?.fc||13700)
    q.source=src;src.buffer=buffer;src.playbackRate.value=rate
    q.v.gain.value=q.val=vol;q.pan.pan.value=q.lr=pan
    src.connect(q.f)
    q.at=at;ones.add(q);sounds++;stat(key)
    src.onended=()=>{
       if(!ones.delete(q))return
       src.disconnect();q.f.disconnect();q.pan.disconnect();q.v.disconnect()
    }
    src.start(ac.currentTime)
    return true
 }
 function panFor(dx,dz,spread=1){
    return (dx*rx+dz*rz)/sqrt(dx*dx+dz*dz+spread*spread)
 }
 function muffling(px,py,pz){
    const dx=px-x,dz=pz-z
    if(dx*dx+dz*dz<9)return 1
    let high=0
    for(let i=1;i<6;i++){
       const t=i/6
       high=max(high,L.height(x+dx*t,z+dz*t)-mix(y,py,t))
    }
    return 1-.84*sat(high*.175)
 }
 function position(at){
    const dx=at.x-x,dz=at.z-z,d=hypot(dx,dz,y-at.y)
    const wall=muffling(at.x,at.y,at.z)
    const front=.5+.5*(dx*rz-dz*rx)/max(1,d)
    at.lr=.84*panFor(dx,dz,2.1)
    at.vol=at.v*level(d,at.r)*wall*(.869+.131*front)
    at.fc=1251+(4379+6399*level(d,21))*wall*(.74+.26*front)
 }
 function spatial(key,a,b,h,rate,v,r){
    const at={x:a,z:b,y:h,v,r}
    position(at)
    return source(key,at.vol,rate,at.lr,world,at)
 }
 function events(){
    for(const q of ones){
       const a=q.at
       if(!a)continue
       position(a);assign(q,a.vol,a.lr,a.fc,.063)
    }
 }
 function bedGate(on){
    if(silent===!on)return
    silent=!on
    if(world){
       world.gain.setTargetAtTime(on?1:0,ac.currentTime,on?.212:.017)
       body.gain.setTargetAtTime(on?1:0,ac.currentTime,on?.025:.009)
    }
    last=-1;prevSign=0
 }
 // Planar listener orientation is taken from the current camera's right axis.
 // On foot keep the ear near the protagonists; use the actual lens in a shot.
 function listener(){
    const camPos=cam.position,m=cam.matrixWorld.elements
    const k=s.movie?1:s.riding?.13:.187
    x=mix(p.x,camPos.x,k);z=mix(p.z,camPos.z,k)
    y=mix(p.h+(p.air||0)+1.61,camPos.y,k)
    const scale=1/max(.001,hypot(m[0],m[2]))
    rx=m[0]*scale;rz=m[2]*scale
 }

 // A small near-field stencil tracks the shoreline also from the bridge, whose
 // deck is separate from L.height. Integrate directions to avoid pan flips.
 function survey(){
    const within=x>-181&&x<88&&z>-68&&z<106
    let wet=0,u=0,v=0
    if(within&&y<22){
       for(let i=0;i<16;i++){
          const d=shore[i]
          for(let j=1;j<=5;j++){
             const r=.52+j*j*.93
             if(L.height(x+d.x*r,z+d.z*r)<-.06){
                const weight=1/(1+.11*r+.009*r*r)
                wet+=weight;u+=weight*d.x;v+=weight*d.z
                break
             }
          }
       }
    }
    fluid.shore=sat(.132*wet)*level(max(0,y-1.75),7.9)
    fluid.x=u;fluid.z=v
    let shade=0
    grove.length=0
    for(let i=0;i<trees.length;i++){
       const t=trees[i],dx=t[0]-x,dz=t[1]-z,w=dx*dx+dz*dz
       if(w>1472)continue
       if(w>48)grove.push(t)
       shade+=1/(1+w*.018)
    }
    cover=sat(shade*.146+.19*L.biome(x,z))
    ox=x;oz=z;nextMap=audioClock+.45
 }
 function hills(){
    const t=audioTime
    const up=sat((y-9)/42),swell=.49+.22*sin(t*.279+x*.031)+.17*sin(t*.771-z*.053)+.092*sin(t*1.466+.424)
    const rain=c.weather?.beat?.x||0,dark=c.weather?.beat?.y||0
    const volume=(.022+.018*up+.018*swell)*(1-.28*cover)*(1.+rain*.23-dark*.32)
    const i=L.at(Math.round(p.x),Math.round(p.z))
    const eave=(c.weather?.altitude?.image?.data?.[i*4+3]||0)/255
    const shower=rain*(.061+.028*swell+.009*cover-.016*eave)
    const insects=dark*(.0098+.0138*cover)*(.71+.26*sin(.452*t))
    place('showerL',shower,-.531+.071*sin(t),7277-4808*eave,.19)
    place('showerR',shower*.89,.678+.03*sin(t*.61),8077-4903*eave,.22)
    place('reedL',insects,-.74,7354,.43)
    place('reedR',insects*(.84+.19*cos(.329*t)),.62,6282,.56)
    const gust=.36*sin(t*.247)
    place('passA',volume,-.58+.41*gust,1224+649*swell,.53)
    place('passB',volume*.931,.64+.52*gust,1320+749*swell,.54)
    place('gust',.006+(.015+.025*up)*swell,.47*sin(t*.392),1491+2686*swell,.43)
    place('leaves',cover*(.0105+.023*swell),.71*sin(t*.217+3.67),4289+4031*swell,.34)
 }
 function water(){
    const dx=pool[0]-x,dz=pool[2]-z
    const d=hypot(dx,dz,y-pool[1]-2),top=hypot(lip[0]-x,lip[2]-z,lip[1]-y)
    const wall=muffling(pool[0],pool[1]+6.3,pool[2])
    const crest=muffling(lip[0],lip[1]+.8,lip[2])
    const cinematic=s.movie?.type==='pan'?1.37:1
    const wash=(.216*level(d,15.7)*(.31+.69*wall)+.071*level(top,17.1)*crest)*cinematic
    const impact=(.145*level(d,16.1)*wall+.075*level(top,12.9)*crest)*cinematic
    fluid.fall=d;fluid.top=top;fluid.occluded=1-wall
    const front=.5+.5*(rz*dx-rx*dz)/max(d,1)
    const pan=panFor(dx,dz,11)
    place('fall',wash>.001?wash:0,pan*.65,688+1930*wall*front)
    place('spray',impact>.00086?impact:0,.81*pan,995+6581*level(d,31)*wall*(.57+.43*front)+2044*level(top,19))
    let score=0,lateral=0,a=null
    for(const b of points){
       const u=b.x-x,v=b.z-z,h=y-b.y
       const d2=u*u+v*v+h*h
       if(d2>2085)continue
       const k=1/(d2+b.w*b.w*.64+.1)
       const w=k*k
       score+=w;lateral+=w*panFor(u,v,4)
       if(!a||k>fluid.near){a=b;fluid.near=k}
    }
    if(a){
       const dist=max(0,hypot(x-a.x,z-a.z,y-a.y)-a.w*.674)
       const oc=muffling(a.x,a.y+1.64,a.z)
       const levelS=.124*level(dist,6.45)*oc
       place('brook',levelS,.81*lateral/max(1e-12,score),1551+6350*oc*level(dist,15))
       fluid.brook=dist
    }else{
       place('brook',0,0,2100);fluid.brook=null
    }
    const lap=fluid.shore*(.042+.009*sin(audioTime*1.51))
    const side=panFor(fluid.x,fluid.z,.9)
    place('lakeL',lap,.64*side-.28,3450+1991*fluid.shore,.22)
    place('lakeR',lap*.82,.64*side+.28,3900+1791*fluid.shore,.22)
 }
 const calls=['robin','thrush','bush','cuckoo']
 function birds(){
    if((c.weather?.beat?.y||0)>.43||(c.weather?.beat?.x||0)>.61)return
    if(audioClock<nextSong||!grove.length||s.active>0||s.movie)return
    let tree=null
    for(let n=0;n<8;n++){
       const test=grove[floor(rng()*grove.length)]
       tree=test
       if(panFor(test[0]-x,test[1]-z)*treeBias>.21)break
    }
    const [u,v,r]=tree
    const n=answer?lastSong:(lastSong+1+floor(rng()*(calls.length-1)))%calls.length
    const pitch=pick(.849,1.053)*(answer?.936:1)
    const vol=(n===3?.043:.031)*pick(.718,1.1)*(answer?.82:1)
    if(!spatial(calls[n],u,v,L.height(u,v)+min(8.91,2.631+6*r),pitch,vol,n===3?34:23)){
       nextSong=audioClock+.63;return
    }
    treeBias=-treeBias;lastSong=n
    answer=!answer&&rng()<.32
    nextSong=audioClock+(answer?pick(2.06,2.81):pick(4.81,9.24)+3.77*(1-cover))
 }
 function settlements(){
    if(s.active>0||s.movie)return
    if(audioClock>=nextHorse){
       for(const cart of H.carts){
          const {mare:m}=cart
          if(!m||hypot(m.x-x,m.z-z)>15)continue
          const snort=rng()<.611
          spatial(snort?'snort':'tack',m.x,m.z,L.height(m.x,m.z)+(snort?1.41:.19),pick(.847,1.047),.112,7.6)
          nextHorse=audioClock+pick(18,32);break
       }
    }
    if(c.chimes)windBells()
    else if(audioClock>=nextBell){
       for(const [kind,a,b,h] of L.places){
          if(kind!=='shrine'&&kind!=='pavilion'||hypot(x-a,z-b)>18)continue
          spatial('bell',a-1.22,b+1.84,h+3.17,pick(1.142,1.784),.033,13.85)
          nextBell=audioClock+pick(14.6,27.33);break
       }
    }
 }
 function shoreLife(){
    if(!s.riding&&audioClock>nextMoor){
       for(const d of L.docks){
          if(hypot(d.x-x,d.z-3-z)>13.22)continue
          spatial('creak',d.x-1.2,d.z-4.11,.45,pick(.734,1.016),.058,7.6)
          nextMoor=audioClock+pick(6.73,11.76);break
       }
    }
    if(audioClock>nextWake&&(fluid.shore>.21||s.riding)){
       const n=hypot(fluid.x,fluid.z)
       const az=n>.77?Math.atan2(fluid.x,fluid.z)+pick(-.35,.35):pick(-PI,PI)
       const r=pick(2.2,6.9)
       spatial('eddy',x+sin(az)*r,z+cos(az)*r,.1,pick(.794,1.087),.077*max(fluid.shore,s.riding?.65:0),8)
       nextWake=audioClock+pick(1.87,4.34)
    }
 }
 function ferry(){
    const speed=abs(H.boat.speed),running=s.riding&&H.mode===2
    const force=running?sat(speed/6.32):0
    const angle=H.boat.yaw,side=panFor(cos(angle),-sin(angle),.27)
    place('foam',.136*force,.31*side*sin(audioTime*1.632),3119+force*4988,.119)
    if(H.mode!==prevBoard){
       if(H.mode===1||H.mode===4)source('creak',.069,pick(1.04,1.241),-.29*side)
       prevBoard=H.mode
    }
    if(!running||speed<.55){prevSign=0;prevSwing=0;return}
    const delta=H.boats[H.moored]?.near.parts.oar?.rotation.y
    if(!Number.isFinite(delta))return
    const sign=Math.sign(delta-prevSwing)
    if(sign&&prevSign&&prevSign!==sign&&audioClock-lastOar>.463){
       const pan=side*(.21+.31*sign)
       const k=sign>0?'oar1':'oar0'
       source(k,.058+.089*force,pick(.894,1.167),pan)
       if(sign<0&&rng()<.476)source('creak',.03+.029*force,pick(.84,1.27),pan*.74)
       lastOar=audioClock
    }
    if(sign)prevSign=sign
    prevSwing=delta
 }
 const animals=[]
 function wildlife(){
    let may=true
    for(const a of animals){
       const {m}=a,o=m.position,d=(o.x-x)**2+(o.z-z)**2
       if(!m.visible||d>342){a.last=false;continue}
       if(a.last&&may&&audioClock>a.after){
          const dy=o.y-a.y,dr=(o.x-a.x)**2+(o.z-a.z)**2
          let key='',v=0
          if(a.k==='鱼'&&dy<-.025&&a.y>.027&&o.y<=.027){key='wet0';v=.116}
          if(a.k==='鹤'&&dy>.059&&dr>.033){key='wing';v=.103}
          if(a.k==='鹿'&&dr>.057){key='hoof';v=.084}
          if(key){
             spatial(key,o.x,o.z,o.y+.196,pick(.961,1.27),v,6.9)
             a.after=audioClock+(a.k==='鹿'?.51:.893);may=false
          }
       }
       a.last=true;a.x=o.x;a.y=o.y;a.z=o.z
    }
 }
 function hoof(b,speed,lead,pair=false){
    if(closed||broken||!ac||silent||s.paused||s.muted||s.loading)return
    const wood=L.onBridge(b.x,b.z),pan=panFor(b.x-x,b.z-z)
    const rate=(.71+.22*sat(speed/9.41))*pick(.931,1.087)
    const v=(lead?.13:.074)*(pair?1.26:1)*(.51+sat(speed/9.7)*.49)
    source('hoof',v,rate,pan)
    if(wood)source(rng()>.48?'wood0':'wood1',v*.641,rate*.89,pan)
    if(rng()<.197)source('tack',v*.426,rate*1.14,pan)
 }
 function step(wet){
    if(closed||broken||!ac)return false
    if(silent||s.muted||s.paused)return true
    if(ac.currentTime-lastStep<.109)return true
    const px=p.x,pz=p.z
    let material
    if(L.onBridge(px,pz)||L.pier(px,pz))material='wood'
    else if(wet||(c.weather?.beat?.x||0)>.57&&rng()<.39||L.freshet(px,pz)>p.h+.011)material='wet'
    else if(L.biome(px,pz)>.25&&L.path(px,pz)>2.68)material='grass'
    else if(L.camps.some(a=>(a.x-px)**2+(a.z-pz)**2<176)||L.path(px,pz)<2.24)material='stone'
    else material='earth'
    const variant=material+(rng()>.516?'0':'1')
    const level=material==='grass'?.115:material==='wet'?.134:material==='wood'?.154:.163
    const ok=source(bank.has(variant)?variant:material+'0',level*pick(.795,1.073)*(.717+sat(p.speed)*.311),
        pick(.925,1.11)+side*.027,side*.102,body)
    if(ok){lastStep=ac.currentTime;side=-side}
    return ok
 }


 function hidden(){
    if(document.hidden)bedGate(false)
 }
 function update(dt){
    if(closed||broken)return
    if(!s.unlocked||s.loading||s.paused||s.muted||document.hidden){
       bedGate(false)
       return
    }
    try{
       if(!ac){
          if(!attach())return
          c.wildlife?.root.traverse(m=>{
             if(!m.isMesh)return
             const kind=m.name.includes('锦鲤')?'鱼':m.name.includes('丹顶鹤')?'鹤':m.name.includes('梅花鹿')?'鹿':''
             if(kind)animals.push({m,k:kind,after:0,last:false})
          })
          document.addEventListener('visibilitychange',hidden)
       }
       if(ac.state==='closed'){dispose();return}
       bedGate(true)
       if(waiting.length)unpack()
       const t=audioTime=ac.currentTime
       if(last>=0&&t-last<.060)return
       audioClock+=last<0?.001:min(t-last,.197)
       last=t;visits++
       listener()
       if(audioClock>=nextMap||(x-ox)**2+(z-oz)**2>8.2)survey()
       hills();water();events();ferry();shoreLife()
       if(!s.movie&&s.active<0){birds();settlements();wildlife()}
    }catch(e){
       broken=true;dispose()
       console.warn('山林声场暂不可用',e)
    }
 }
 function dispose(){
    if(closed)return
    closed=true
    if(idle)clearTimeout(idle)
    releaseWorker()
    document.removeEventListener('visibilitychange',hidden)
    for(const k of Object.keys(beds)){cut(beds[k]);delete beds[k]}
    for(const q of ones)cut(q)
    ones.clear();bank.clear();waiting.length=0
    body?.disconnect();world?.disconnect();room?.disconnect()
    ac=body=world=room=null
 }
 function debug(){
    let bytes=0
    for(const b of bank.values())bytes+=b.length*4
    return {ready:bank.size===keys.length,count:bank.size,total:keys.length,bytes,
       workerState,bake:{...bake},silent,closed,broken,visits,sounds,collisions,history:{...history},
       active:ones.size,loops:Object.keys(beds).length,animals:animals.length,
       cover,fluid:{...fluid},time:audioClock,ear:[x,y,z],right:[rx,rz],
       mix:Object.fromEntries(Object.entries(beds).map(([key,b])=>[key,[b.val,b.lr,b.hz]]))}
 }
 return {prime,update,step,hoof,strike,dispose,debug}
}
})()
