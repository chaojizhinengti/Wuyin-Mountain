/* 雾隐山 — original procedural score and foley.
   All instruments and effects are generated locally. Web Audio only. */
(function () {
  'use strict';
  const SR = 32000, E = Math.exp;
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const rand = (a,b) => a+(b-a)*Math.random();
  const pitch = n => Math.pow(2,n/12);
  const scenes = {menu:68,travel:74,fight:98,boss:112,win:78,defeat:57};
  let ac, main, fx, strikes, field, wet, score, duck, timer, next, tick, nextBird, nextDrop, nextStorm;
  let zone='menu', muted=false, paused=false, last={}, voices=0, bank=Object.create(null);
  let seed=0xa5fe3d1;
  function noise() {
    seed ^= seed<<13; seed ^= seed>>>17; seed ^= seed<<5;
    return seed/2147483648;
  }

  // Build the sample library in an isolated local worker while the menu is visible.
  // The same synthesis runs directly when a browser disallows blob workers.
  function synthesizer(SR) {
    const TAU = 2 * Math.PI, S = Math.sin, E = Math.exp;
    let s = 0x2341592;
    function noise() {
      s ^= s<<13; s ^= s>>>17; s ^= s<<5;
      return s/2147483648;
    }
    // Damped resonators. Pitch envelopes are in Hz, decaying to the written note.
    function ring(x,f,a,tau,start=0,bend=0,slide=.045) {
      let first=Math.round(SR*start), end=Math.min(x.length,first+Math.ceil(SR*tau*8));
      const gain=E(-1/(SR*tau)), mult=E(-1/(SR*slide));
      let phi=0, dp=TAU*f/SR, df=TAU*bend/SR;
      for(let i=first;i<end;i++){
        x[i]+=a*S(phi); phi+=dp+df; df*=mult; a*=gain;
      }
    }
    // Moving resonant band. Its excitation can also be a glottal pulse train.
    function air(x,lo,hi,a,delay,duration,peak=.05,q=.55,excite) {
      const start=Math.floor(delay*SR), n=Math.min(x.length-start,Math.ceil(duration*SR));
      let low=0,bp=0, k=2*S(Math.PI*lo/SR), step=Math.pow(hi/lo,1/n);
      for(let i=0;i<n;i++) {
        const t=i/n, s=excite ? excite[i] : noise();
        low += k*bp; bp += k*(s-low-q*bp); k*=step;
        const env=t<peak?t/peak:Math.pow((1-t)/(1-peak),2.5);
        x[i+start]+=bp*env*a;
      }
    }

    // Three registers: different bodies and partials, not one sample shifted five octaves.
    function silk(x,f) {
      const p=[1,.66,.24,.18,.33,.147,.056,.118,.063,.043,.018,.052,.014,.016,.008];
      for(let j=1;j<=p.length;j++) {
        const hz=f*j*(1+.000065*j*j), tau=2.1/(1+.37*j);
        ring(x,hz,p[j-1],tau,0,hz*.004,.024);
        ring(x,hz*1.0026,p[j-1]*.38,tau*.85,.004);
      }
      ring(x,f*2.001,.075,1.35,.036);
      ring(x,191,.28,.035); ring(x,415,.15,.019);
      air(x,1670,550,.77,0,.036,.035,.86);
      air(x,3360,4100,.11,0,.085,.032,.6);
    }

    function breath(x,f) {
      let phase=0, low=0, band=0;
      for(let i=0;i<x.length;i++) {
        const t=i/SR, flutter=S(30*t+1.1*S(3*t)), swell=1-E(-4*t);
        phase+=TAU*f*(1-.044*E(-19*t)+.0034*flutter*swell+.001*S(9*t))/SR;
        low+=.32*band;band+=.32*(noise()-low-.34*band);
        const level=(1-E(-27*t))*(.91+.046*flutter+.05*S(9*t));
        x[i]=level*(S(phase)+.285*S(2*phase+.44)+.117*S(3*phase)+.036*S(4*phase))
          +band*(.063+.28*E(-21*t));
      }
    }

    function bowed(x) {
      // Small ensemble, offsets in tuning and bow speed keep the drone moving.
      for(const d of [-.009,-.002,.003,.012]){
        let phi=0;
        for(let i=0;i<x.length;i++) {
          const t=i/SR;
          phi+=TAU*146.8324/SR*(1+d+.0034*S(24*t+270*d)+.001*S(5*t));
          x[i]+=(.65+.28*S(2.2*t+400*d))*(S(phi)+.44*S(2*phi+.44)
            +.34*S(3*phi+.21)+.14*S(4*phi)+.088*S(6*phi)+.054*S(7*phi));
        }
      }
      air(x,925,1360,.1,0,x.length/SR,.29,.68);
    }

    function roar(x) {
      let glottis=new Float32Array(x.length), phase=0, jitter=0, throat=0;
      for(let i=0;i<x.length;i++) {
        const t=i/SR;
        phase+=(85+33*S(t*6.6)-18*t+7*S(t*46)+jitter)/SR;
        if(phase>1){phase-=1;jitter=10*noise()}
        throat+=.13*(noise()-throat);
        glottis[i]=(Math.pow(1-phase,6)-.15)*(.78+.41*S(t*133)+throat)+.18*throat;
      }
      air(x,430,241,1.1,0,1.43,.19,.37,glottis);
      air(x,1380,610,.56,0,1.23,.25,.21,glottis);
      air(x,168,50,1.36,0,1.46,.23,.46);
      air(x,2540,750,.088,0,1.32,.14,.75);
      for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]*1.53);
    }

    // All waveforms are peak-normalized, with a short edge taper.
    const instruments={
      qinL:[4,x=>silk(x,146.8324)], qinM:[3.45,x=>silk(x,293.665)], qinH:[2.6,x=>silk(x,587.33)],
      xiao:[4.3,x=>breath(x,523.251)], strings:[6.2,bowed],
      bell:[4,x=>{
        for(const [f,g,t] of [[1,.72,1.12],[1.0026,.37,1.04],[1.496,.16,.31],[2.01,.14,.68],[2.826,.28,.36],[4.152,.13,.21],[6.08,.12,.074],[7.66,.06,.026]])
          ring(x,587.33*f,g,t);
        air(x,3330,1600,.2,0,.038);
      }],
      low:[2.4,x=>{
        ring(x,46,.81,.53,0,66,.084); ring(x,72,.52,.31,0,33);
        ring(x,127,.22,.24); air(x,245,51,.91,0,2.3,.06,.42);
      }],
      drum:[1,x=>{
        ring(x,78,1,.22,0,85,.019); ring(x,119,.62,.147,0,32);
        ring(x,212,.26,.067); ring(x,306,.23,.056);
        air(x,1640,410,.41,0,.089,.017); air(x,800,145,.6,0,.22,.04,.81);
      }],
      wood:[.23,x=>{
        ring(x,559,.37,.036,0,193,.002); ring(x,829,.43,.018);
        ring(x,122,.45,.041,0,180);air(x,2750,618,.52,0,.063);
      }],
      coin:[.62,x=>{
        for(const t of [0,.059,.093]) {
          ring(x,1723,.26,.058,t);ring(x,2750,.24,.118,t); ring(x,4151,.068,.04,t);
          air(x,2920,3100,.33,t,.021);
        }
      }],
      step:[.32,x=>{
        air(x,292,95,2.36,0,.164,.05,.66); air(x,3940,460,.12,.008,.221,.036);
        ring(x,80,.24,.036,.023,87);
        for(let i=0;i<9;i++)air(x,1090+85*i,658,.28,.008+i*.009,.017);
      }],
      splash:[.64,x=>{
        air(x,530,145,.93,0,.49,.067);air(x,2990,1540,.19,.012,.59,.138,.86);
        for(let i=0;i<42;i++) {
          const t=Math.abs(noise())*.39, f=860+1130*noise()*.5;
          ring(x,f,.063*(1-t*2),.008,t,-f*.53,.005);
        }
      }],
      drop:[.29,x=>{ring(x,1350,.65,.014,0,-690,.006);ring(x,823,.25,.022,.017,-420,.009)}],
      cicada:[.59,x=>{
        for(let i=0;i<10;i++) {
          const t=i*.044, k=Math.sin((i+1)*Math.PI/11);
          ring(x,3517+19*i,.26*k,.01,t,-186,.004);air(x,3410,3890,.068*k,t,.039,.19,.12);
        }
      }],
      storm:[4.7,x=>{
        air(x,104,48,2.63,0,4.68,.18,.51);air(x,198,77,1.4,.44,4.2,.12,.58);
        air(x,442,62,.68,.23,1.67,.094,.69);
        for(let i=0;i<10;i++)ring(x,36+i*3.5,.068,.27,.15+i*.204);
      }],
      cut:[.54,x=>{
        air(x,338,91,1.8,0,.5,.21,.48);air(x,3150,326,.31,.034,.42,.17,.52);
        air(x,278,3590,.21,0,.14,.68,.32); ring(x,91,.37,.054,.096,184);
      }],
      hiss:[.8,x=>{
        air(x,127,667,1.42,0,.8,.38,.49);air(x,880,2930,.33,.012,.73,.5,.37);
      }],
      metal:[1.8,x=>{
        for(const [f,g,t] of [[380,.62,.39],[614,.54,.19],[1290,.22,.43],[2190,.19,.2],[2899,.11,.1],[4190,.063,.065]])
          ring(x,f,g,t,0,17,.023);
        air(x,2140,3980,.61,0,.053);
      }],
      hit:[.61,x=>{
        ring(x,53,1,.109,0,149,.018); ring(x,118,.8,.083,0,86,.017);
        air(x,440,116,1.66,0,.2,.06,.81);air(x,3180,860,.54,0,.12,.04,.74);
        air(x,711,125,.71,.019,.47,.14,.53);
      }],
      // A fast pressure pulse, followed by the lower, heavier body of the stroke.
      // Saturate before normalization to retain harmonics on smaller speakers.
      weight:[.73,x=>{
        ring(x,64,.88,.119,0,178,.012); ring(x,123,.42,.072,0,168,.009);
        ring(x,49,.55,.149,.023,34,.034);
        air(x,470,125,.94,0,.11,.032,.68);
        for(let j=0;j<x.length;j++)x[j]=Math.tanh(1.77*x[j]);
      }],
      // Contact surfaces: thick hide, charred shell and rings of old bronze.
      hide:[.33,x=>{
        air(x,1100,214,1.28,0,.126,.04,.74);air(x,3120,655,.68,.007,.091,.056);
        ring(x,191,.89,.059,.01,141,.006);ring(x,367,.36,.031,.014,67);
        air(x,763,217,.91,.033,.234,.075,.91);
      }],
      shell:[.43,x=>{
        air(x,2900,530,.84,0,.081,.023,.6);ring(x,378,.57,.064,0,73,.02);
        for(let i=0;i<16;i++) {
          const k=i/16,t=k*k*.215;
          ring(x,650+noise()*181,(1-k)*.51,.014,t,300,.002);
          air(x,2570+noise()*811,918,.32*(1-k),t,.034,.066,.41);
        }
      }],
      bronze:[.76,x=>{
        air(x,2240,1130,.92,0,.066,.05,.73);
        for(const [f,g,t] of [[331,.58,.13],[533,.46,.11],[912,.39,.17],[1417,.2,.12],[2610,.11,.078]])
          ring(x,f,g,t,.002,73,.002);
      }],
      gust:[.52,x=>{
        air(x,245,900,.92,0,.46,.22,.71);air(x,944,3220,.174,.008,.46,.36,.47);
        air(x,1077,285,.58,.062,.23,.21,.61);air(x,315,177,.91,.152,.35,.25,.67);
      }],
      rubble:[1.43,x=>{
        air(x,287,53,1.49,0,1.43,.053,.63);air(x,1542,212,.71,0,.72,.058,.64);
        for(let j=0;j<38;j++){
          const k=j/38,t=k*k*1.04, f=480+noise()*234;
          ring(x,f,.44*(1-k),.025,t,188,.017);
          air(x,1800+noise()*730,475,.48*(1-k),t,.047,.04,.73);
        }
      }],
      shards:[.91,x=>{
        for(let i=0;i<28;i++) {
          const f=960+Math.abs(noise())*3500, t=Math.pow(i/35,1.8);
          ring(x,f,.3*(1-t),.024,t);air(x,2092,1250,.17,t,.03);
        }
      }],
      roar:[1.5,roar]
    };
    function render(name) {
      const [sec,fill]=instruments[name], x=new Float32Array(Math.ceil(sec*SR));
      fill(x);
      let peak=.001;
      for(let i=0;i<x.length;i++){
        x[i]*=Math.min(1,i/36,(x.length-1-i)/490);
        peak=Math.max(peak,Math.abs(x[i]));
      }
      for(let i=0;i<x.length;i++)x[i]/=peak;
      return x;
    }
    return {render,names:Object.keys(instruments)};
  }
  const synth=synthesizer(SR), prepared=Object.create(null);
  let rendering=false;
  function sample(name) {
    if(bank[name])return bank[name];
    const x=prepared[name]||synth.render(name);
    const b=ac.createBuffer(1,x.length,SR);
    b.getChannelData(0).set(x);delete prepared[name];
    return (bank[name]=b);
  }
  function precompute() {
    if(!window.Worker||!window.Blob||!window.URL)return;
    let url, worker;
    function finish() {
      rendering=false;
      if(worker)worker.terminate();
      if(url)URL.revokeObjectURL(url);
    }
    try {
      const code='const lib=('+synthesizer.toString()+')('+SR+');'+
        'for(const name of lib.names){const x=lib.render(name);postMessage([name,x],[x.buffer])}postMessage(null)';
      url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
      worker=new Worker(url);
      rendering=true;
      worker.onmessage=e=>{
        if(!e.data){finish();return}
        const [name,x]=e.data;
        if(!bank[name])prepared[name]=x;
      };
      worker.onerror=finish;
    } catch(_) {finish()}
  }

  function gain(target,level=1) {
    const n=ac.createGain();n.gain.value=level;if(target)n.connect(target);return n;
  }
  function send(node,target,amount){node.connect(gain(target,amount))}
  function value(p,v,time=.06) {p.setTargetAtTime(v,ac.currentTime,time)}
  function reverb() {
    // Mono sources spread over two different stone-wall reflection patterns.
    const count=Math.floor(ac.sampleRate*2.6), impulse=ac.createBuffer(2,count,ac.sampleRate);
    for(let c=0;c<2;c++){
      const data=impulse.getChannelData(c);
      let damp=0, decay=1;
      const rolloff=E(-2.62/ac.sampleRate);
      for(let i=0;i<count;i++){
        let t=i/ac.sampleRate;
        damp+=.29*(noise()-damp);
        data[i]=damp*decay*Math.min(1,Math.max(0,(t-.018)*38));decay*=rolloff;
      }
      for(const ms of [37,53,82,96,137,161])
        data[Math.round((ms+c*7)*ac.sampleRate/1000)]+=1.22*E(-.006*ms);
    }
    const room=ac.createConvolver();room.buffer=impulse;
    room.connect(gain(main,1.27));return room;
  }
  function ambience() {
    const length=SR*4, b=ac.createBuffer(1,length,SR),data=b.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=noise();
    for(const [rate,hz,width,at,vol,pan] of [
      [.34,235,111,.057,.079,-.56],[.57,403,166,.044,.048,.45],
      [.78,1380,464,.144,.012,-.35],[1,3370,810,.077,.006,.82]]){
      const source=ac.createBufferSource(), filter=ac.createBiquadFilter(), shift=ac.createOscillator(), left=ac.createStereoPanner();
      source.buffer=b;source.loop=true;source.playbackRate.value=rate;
      filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.76;
      left.pan.value=pan; shift.frequency.value=at;
      shift.connect(gain(filter.frequency,width));
      source.connect(filter);filter.connect(left);left.connect(gain(field,vol));ambienceStarts.push(()=>{shift.start();source.start(0,rand(0,3))});
    }
  }
  function audioGraph() {
    const out=ac.createGain(), limiter=ac.createDynamicsCompressor(), hp=ac.createBiquadFilter();
    hp.type='highpass';hp.frequency.value=30;hp.Q.value=.59;
    limiter.threshold.value=-8;limiter.knee.value=8;limiter.ratio.value=6;
    limiter.attack.value=.003;limiter.release.value=.22;
    out.connect(hp);hp.connect(limiter);limiter.connect(ac.destination);
    main=gain(out,muted?0:.82);wet=reverb();fx=gain(main);field=gain(main,0);duck=gain(main);
    send(fx,wet,.16);send(field,wet,.25);send(duck,wet,.51);
    // Reflect the transients off the cliff, but keep the pressure wave dry and centered.
    strikes=gain(main);
    const early=ac.createBiquadFilter();
    early.type='highpass';early.frequency.value=205;early.Q.value=.57;
    strikes.connect(early);send(early,wet,.56);
    if(!window.FordNature)ambience();
  }

  // Every voice owns its envelopes. The scheduled stop also reclaims the panner.
  function voice(target,name,when,level,rate=1,pan=0,length=0,attack=.002,bend=0) {
    if(voices>78||!target||level<=0)return;
    const b=sample(name), src=ac.createBufferSource(), env=gain(target,0);
    const t=Math.max(when,ac.currentTime), full=b.duration/rate, len=length?Math.min(full,length):full;
    src.buffer=b;
    src.playbackRate.setValueAtTime(rate*pitch(bend),t);
    if(bend)src.playbackRate.exponentialRampToValueAtTime(rate,t+Math.min(.26,len*.57));
    let panner;
    if(Math.abs(pan)>.012) {
      panner=ac.createStereoPanner();panner.pan.value=clamp(pan,-1,1);
      src.connect(panner);panner.connect(env);
    } else src.connect(env);
    let fade=length?Math.min(.41,len*.31):.016;
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(level,t+Math.min(attack,len*.32));
    env.gain.setValueAtTime(level,t+len-fade);
    env.gain.linearRampToValueAtTime(0,t+len);
    voices++;
    src.onended=()=>{src.disconnect();if(panner)panner.disconnect();env.disconnect();voices--};
    src.start(t);src.stop(t+len+.006);
  }
  function dip(depth,hold) {
    const g=duck.gain, now=ac.currentTime;
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else g.cancelScheduledValues(now);
    g.linearRampToValueAtTime(depth,now+.027); g.setTargetAtTime(1,now+hold,.24);
  }
  function qin(bus,t,n,v,p,bend=0,cut=0){
    const key=n>=68?74:n>=56?62:50;
    voice(bus,key===74?'qinH':key===62?'qinM':'qinL',t,v,pitch(n-key),p,cut,.001,bend);
  }
  function bell(bus,t,n,v,p) {voice(bus,'bell',t,v,pitch(n-74),p)}
  function flute(t,n,d,v=.107,bend=0) {
    voice(score,'xiao',t,v,pitch(n-72),.21,d,.138,bend);
  }
  function string(t,n,d,v=.101,short=false) {
    voice(score,'strings',t,v,pitch(n-50),-.14,d,short ? .027:.69);
    if(!short)voice(score,'strings',t+.077,v*.54,pitch(n-49.94),.43,d,.89);
  }

  // D yu pentatonic. Entries contain the eighth-note offset, MIDI pitch,
  // duration in eighth notes (zero selects plucked silk), and opening slide.
  const ford=[
    [[0,50,0],[.88,57,0],[2,62,0],[4,65,0,-1.2],[5,62,0],[7,57,0]],
    [[1,60,0],[2,62,0],[4,69,3,-.9],[7,67,1]],
    [[0,45,0],[.36,52,0],[.69,57,0],[0,65,4],[4.5,62,2],[7,60,0]],
    [[0,53,0],[2.5,57,0],[3.1,60,0],[4,62,0,-.7]],
    [[0,43,0],[.6,50,0],[1.15,55,0],[1,72,2.5],[4,74,4.8,-1.25]],
    [[1,57,0],[2,69,2],[4.5,67,1.7],[6.1,65,2.1]],
    [[0,50,0],[1,57,0],[2,62,4.55,-.8],[4,69,0],[6.5,65,0]],
    [[0,62,0],[.47,57,0],[1.08,50,0]],
    [[0,48,0],[1.5,55,0],[3,60,0],[4,67,2,-1],[6,69,2]],
    [[0,72,3.6],[0,53,0],[2,60,0],[3,65,0],[4,69,1.5],[6,67,1.5]],
    [[0,45,0],[1,52,0],[1.44,57,0],[1,65,4.2],[6,60,0]],
    [[0,57,0],[2.5,62,0,-.6],[3.1,65,0],[6,67,0],[7,69,0]],
    [[0,43,0],[1,55,0],[2,74,2.2],[4,77,3.5,-1]],
    [[0,45,0],[.42,52,0],[1,74,2.4],[4,72,2],[6,69,2]],
    [[0,50,0],[.52,57,0],[1.2,62,0],[0,74,5.6,-1.3],[6,65,0]],
    [[0,62,0,-.5],[1,57,0],[2.25,50,0]]
  ];
  const relief=[
    [[0,50,0],[.32,57,0],[.63,62,0],[1,66,0],[2,69,2],[4,74,4.3,-.8]],
    [[0,43,0],[1,50,0],[2,55,0],[3,76,1.6],[5,74,1],[6,71,2]],
    [[0,45,0],[.44,52,0],[1,57,0],[0,69,3.7],[4,66,2],[6,64,2]],
    [[0,50,0],[.45,57,0],[.91,62,0],[0,62,4.9],[3,69,0],[4,74,0]]
  ];
  function peaceful(t,i,bar,eighth) {
    const win=zone==='win',defeat=zone==='defeat', menu=zone==='menu';
    if(defeat) {
      if(bar>2)return;
      if(i===0)string(t,[38,36,33][bar],eighth*8,.128);
      if(!bar&&i%2===0)qin(score,t,[62,60,57,50][i/2],.21,-.16,-.34);
      return;
    }
    if(win&&bar>=4)return;
    const line=win?bar:(bar+(menu?0:6))%16;
    if(i===0) {
      const tonic=(win?[38,43,45,38]:[38,41,33,41,43,45,38,38,36,41,33,38,43,45,38,38])[line];
      string(t,tonic,eighth*8.9,menu||win ? .111:.089);
      if(line%4!==3)string(t+.08,tonic+7,eighth*7.6,.06);
      if(line%4===0)bell(score,t+.12,win?86:74,.056,.53);
    }
    for(const [offset,n,d,bend] of (win?relief:ford)[line]){
      if(Math.floor(offset)!==i)continue;
      const when=t+(offset-i)*eighth+rand(0,.019);
      if(d)flute(when,n,d*eighth+.07,win ? .127:menu ? .095:.081,bend);
      else qin(score,when,n,(n<56 ? .236:.165)*rand(.81,1.06),-.32,bend);
    }
  }

  const ost=[[0,7,12,7,15,12,7,12],[0,12,7,10,12,7,10,12],[0,7,12,15,10,7,12,7],[0,12,7,12,19,15,12,7]];
  function battle(t,i,bar,eighth) {
    const boss=zone==='boss', line=bar%8;
    const root=(boss?[38,36,34,33,38,41,36,33]:[38,41,36,38,43,41,36,33])[line];
    const k=boss?1.1:.94, heavy=i===0||(i===5&&line%2===1);
    if(i===0){
      string(t,root,eighth*8.5,.153);
      string(t+.11,root+7,eighth*7.6,.092);
      if(line===0||line===4)voice(score,'low',t,.34,boss ? .82:1);
      if(line%4===1)bell(score,t,root+24,.083,-.4);
    }
    if(heavy||i===4||(i===3&&bar%2===0)||(boss&&i===6)){
      voice(score,'drum',t,(heavy ? .31:.19)*k,rand(.83,.96),-.12);
      if(heavy)voice(score,'drum',t+.034,.13,1.48,.32);
    }
    if((boss&&i===2)||i===6||i===7&&line%2){
      voice(score,'wood',t,.083,rand(.68,.85),.39);
    }
    if(line%4===3&&i>5)for(let j=0;j<2;j++)
      voice(score,'drum',t+j*eighth/2,.12+.03*(i-6),rand(1.23,1.57),.18);
    if((boss||i%2===0||i===3)&&!(line===7&&i>4)){
      const n=root+ost[line%4][i];
      qin(score,t+rand(.003,.021),n+12,i%2 ? .112:.19,-.34,0,eighth*1.25);
      string(t,n,eighth*1.1,i%2 ? .098:.142,true);
    }
    if(bar%16>=4&&bar%16<12){
      const m=[[74,72],[69,65],[67,72],[69,62],[67,69],[72,77],[74,72],[69,0]][line];
      if(i===0||i===5&&m[1])flute(t,m[i===0?0:1],eighth*(i?2.72:4.2),.103,i?-.47:-1.13);
    }
  }

  function pump() {
    if(!playing||!ac||paused||rendering||ac.state!=='running')return;
    const now=ac.currentTime, busy=zone==='fight'||zone==='boss';
    const eighth=30/scenes[zone];
    if(next<now-.085)next=now+.025;
    while(next<now+.235) {
      if(!muted)(busy?battle:peaceful)(next,tick%8,Math.floor(tick/8),eighth);
      next+=eighth; tick++;
    }
    if(busy||muted||window.FordNature)return;
    if(now>=nextBird) {
      const p=rand(-.91,.91),r=rand(.72,1);
      for(let i=0;i<3;i++)voice(field,'cicada',now+.64*i,.008-i*.001,r,p);
      nextBird=now+rand(6,14);
    }
    if(now>=nextDrop){
      voice(field,'drop',now,.018,rand(.56,1.1),rand(-.85,.85));nextDrop=now+rand(2.6,8);
    }
    if(now>=nextStorm){
      voice(field,'storm',now,.13,.86,rand(-.5,.5));nextStorm=now+rand(37,64);
    }
  }
  function transition() {
    const busy=zone==='boss'||zone==='fight', now=ac.currentTime;
    if(score){
      const old=score;
      value(old.gain,0,.097);
      setTimeout(()=>old.disconnect(),1300);
    }
    score=gain(duck,0);value(score.gain,busy ? .94:1,.074);
    value(field.gain,busy ? .45:1,.56);
    tick=0;next=now+.03;nextBird=now+rand(1,4);nextDrop=now+1;
    if(zone==='win'){
      bell(fx,now,74,.18,.26);bell(fx,now+.27,81,.095,-.25);
    }
    if(zone==='defeat')voice(fx,'low',now,.44,.63);
    pump();
  }
  function scene(name) {
    if(!Object.hasOwn(scenes,name)||zone===name)return;
    zone=name;if(ac)transition();
  }
  const retrigger={click:.038,step:.112,splash:.085,impact:.078,hurt:.126,windup:.155,roar:.68,bell:.085,
    jump:.18,land:.156,air:.17,smash:.26,parry:.235,heavy:.17,shatter:1.35,break:.112,ult:.81};
  const surfaces=['hide','shell','bronze'];
  let previousSurface=2, lastContact=-1, lastBoom=-1;
  function play(name,pan=0) {
    if(!playing||!ac||muted||paused)return;
    const t=ac.currentTime, p=clamp(Number(pan)||0,-1,1), r=rand(.94,1.06);
    if(t-last[name]<(retrigger[name]||.055))return;
    if((name==='impact'||name==='land')&&t-lastBoom<.095)return;
    if((name==='step'||name==='splash')&&(t-last.land<.102||t-last.smash<.18))return;
    if(name==='impact'&&t-lastContact<.068)return;
    last[name]=t;
    function hit(note,v,rate=1,lag=0,pos=p,dur=0,bend=0){
      voice(fx,note,t+lag,v,rate,pos,dur,.001,bend);
    }
    function strike(note,v,rate=1,lag=0,pos=p,dur=0,bend=0) {
      voice(strikes,note,t+lag,v,rate,pos,dur,.001,bend);
    }
    function contact(level,rate,big=false,surface) {
      const age=t-lastContact;
      const body=age<.072 ? .23:age<.18 ? .56:1;
      const edge=age<.12 ? .68:1;
      lastContact=t;if(big)lastBoom=t;
      if(!surface){
        previousSurface=(previousSurface+1+Math.floor(Math.random()*2))%surfaces.length;
        surface=surfaces[previousSurface];
      }
      hit('weight',level*.55*body,rate*r,.005,p*.24,big ? .63:.37);
      strike(surface,level*.355*edge,rate*rand(.91,1.15),0,p);
      strike('hit',level*.329*edge,rate*rand(.88,1.13),.013,p,.33);
      if(big||age>.22)strike('shell',level*.109*edge,rand(.59,.82),rand(.069,.102),-.5*p,.25);
    }
    switch(name) {
      case 'click': hit('wood',.133,1.47);qin(fx,t+.013,74,.07,p,0,.38);break;
      case 'coin': hit('coin',.167,r);bell(fx,t+.092,81,.073,p);break;
      case 'step': hit('step',rand(.129,.183),r);break;
      case 'splash':hit('splash',.162,r);hit('step',.109,r*.98);break;
      case 'dash':hit('cut',.29,r*1.23);hit('splash',.163,r,.081);break;
      case 'jump':
        hit('step',.215,r*.86);hit('gust',.231,1.12*r,.018,p,.42,-4);
        hit('hiss',.116,1.66*r,.043,p+.1,.39,-7);break;
      case 'land':
        hit('step',.193,r*.78);hit('weight',.217,r*1.27,.007,p,.193);
        hit('gust',.089,.97,.023,p-.15,.31);hit('step',.112,r*1.05,.059,p+.16);break;
      case 'air':
        hit('gust',.242,1.27*r,0,p-.4,.34,3);
        hit('cut',.371,.87*r,.088,p+.42,.419,8);
        strike('metal',.124,1.12,.123,p-.19,.364,7);
        hit('hiss',.138,1.31,.136,p+.13,.283,4);break;
      case 'smash':
        contact(1.06,.844,true,'shell');dip(.49,.165);
        strike('rubble',.349,.94*r,.035,p*.7);
        hit('splash',.211,.86*r,.063,p+.35);
        strike('shards',.116,.73*r,.091,p-.36);break;
      case 'parry':
        contact(.79,1.22,true,'bronze');dip(.61,.098);
        strike('metal',.179,1.27,.009,p-.14,.686);
        bell(strikes,t+.036,74,.189,p+.12);
        bell(strikes,t+.126,81,.094,p-.24);
        hit('gust',.15,1.8,.047,p,.207,-3);break;
      case 'heavy':
        contact(1,.82,true);strike('rubble',.205,1.21,.019,p,.57);
        strike('bronze',.09,.68*r,.078,p-.21,.45);
        if(!(t-last.ult<1.18))dip(.69,.085);
        break;
      case 'shatter': {
        // The two arcs split apart, followed by a falling veil of fragments.
        const k=t-last.ult<.86 ? .72:1;
        contact(1.07*k,.93,true,'bronze');dip(.24,.83);
        strike('shards',.241*k,.91,.033,-.64);
        strike('shards',.211*k,1.39,.092,.72);
        strike('rubble',.338*k,.697,.098,-.26);
        if(k===1)hit('low',.292,.87,.109,0);
        hit('splash',.172,.67,.255,.39);
        bell(strikes,t+.308,74,.18,-.41);bell(strikes,t+.472,81,.155,.37);
        bell(strikes,t+.725,86,.092,.08);break;
      }
      case 'slash1':case 'slash2':case 'slash3':case 'rise': {
        const idx=['slash1','slash2','slash3','rise'].indexOf(name), k=[1.21,1.04,.78,.9][idx];
        const dir=idx===1?-1:1;
        hit('cut',idx===2 ? .47:.394,r*k,0,p-.23*dir);
        hit('hiss',.101,r*1.88,.005,p+.27*dir,.31,idx===3?-8:0);
        hit('metal',idx===3 ? .121:.074,k*r*1.35,.098,p+.17*dir,.43,idx===3?-5:0);
        if(idx===2){hit('low',.264,1.41,.091);hit('splash',.199,.89,.12)}
        if(idx===3)qin(fx,t+.065,69,.169,p,-6,.89);
        break;
      }
      case 'impact':contact(.798,1);break;
      case 'hurt':hit('hit',.462,.71*r);hit('low',.295,.93);dip(.6,.166);break;
      case 'guard':
        hit('metal',.249,1.03*r);hit('hit',.352,1.17*r);hit('cut',.23,.85,.023);
        bell(fx,t+.044,74,.149,p);break;
      case 'break':
        strike('shards',.183,r);strike('metal',.112,.69,.019,p,.72);
        if(t-lastContact>.142)hit('hit',.213,.76,.014,p,.38);break;
      case 'bell':bell(fx,t,62,.23,p);hit('coin',.117,.57);break;
      case 'roar':
        hit('roar',.356,r*.87);hit('low',.296,r,.132);hit('storm',.201,1.49,.12);dip(.68,.46);break;
      case 'windup':
        hit('hiss',.241,.82*r);hit('roar',.117,1.34*r,0,p,.62);break;
      case 'chime':
        bell(fx,t,79,.106,p);bell(fx,t+.174,86,.069,p+.17);break;
      case 'seal':
        hit('hiss',.166,1.14);for(let j=0;j<4;j++)qin(fx,t+.11*j,[62,69,74,77][j],.167,p-.3+j*.16,.6);
        bell(fx,t+.41,81,.098,p);break;
      case 'ult':
        dip(.28,1.12);hit('low',.53,.78);hit('hiss',.27,.94,0,-.26);
        for(let j=0;j<6;j++)qin(fx,t+.055*j,[50,57,62,65,69,74][j],.207,-.63+j*.24,1.3);
        hit('cut',.459,.74,.188,-.61);hit('cut',.459,1.06,.27,.64);
        hit('hit',.566,.8,.433);hit('storm',.346,1.15,.433);
        hit('shards',.142,.81,.471);bell(fx,t+.531,74,.254,.16);bell(fx,t+.662,81,.141,-.19);
        break;
    }
  }

  function resume() {
    if(!playing||!ac||paused)return;
    if(ac.state==='running'){pump();return}
    ac.resume().then(pump).catch(()=>{});
  }
  const ambienceStarts=[];
  let playing=false;
  // Create the device, convolution and ambience before the first playable frame.
  // The graph stays suspended until a game gesture.
  function prepare() {
    if(!ac) {
      const Device=window.AudioContext||window.webkitAudioContext;
      if(!Device)return;
      try{
        ac=new Device({latencyHint:'interactive'});
        if(!playing&&ac.state==='running')ac.suspend().catch(()=>{});
        audioGraph();
        nextStorm=ac.currentTime+rand(12,25);
        transition();
      }catch(e){
        if(ac)ac.close().catch(()=>{});
        ac=null;ambienceStarts.length=0;clearInterval(timer);console.warn('音频设备暂不可用',e);return;
      }
      // Warm infrequent voices between frames, keeping the gesture handler short.
      const queue=synth.names.slice();
      const warm=()=>{if(ac&&queue.length){if(!rendering)sample(queue.shift());setTimeout(warm,67)}};
      setTimeout(warm,105);
    }
  }
  function start() {
    playing=true;prepare();
    if(!ac)return;
    if(!timer){for(const start of ambienceStarts)start();ambienceStarts.length=0;timer=setInterval(pump,61)}
    if(paused)ac.suspend().catch(()=>{});else resume();
  }
  function mute(flag) {
    muted=!!flag;
    if(main)value(main.gain,muted?0:.82,.016);
  }
  function pause(flag) {
    if(paused===!!flag)return;
    paused=!!flag;
    if(!ac)return;
    if(paused)ac.suspend().catch(()=>{});else resume();
  }
  precompute();
  window.NightSound={prepare,start,scene,play,mute,pause,nature:()=>playing&&ac&&main?{ac,main,field,wet}:null};
})();
