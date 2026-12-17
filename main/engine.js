'use strict'
;(async function beginMountain(){
 const T=THREE,$=s=>document.getElementById(s),now=()=>performance.now()
 const {sin,cos,PI,min,max,abs,hypot,exp}=Math
 let interrupted=false
 function stopGraphics(e){
    if(interrupted)return
    interrupted=true
    const boot=document.body.classList.contains('loading')
    explain((boot?'载入时图形设备已重置。':'图形设备已重置，本次行镖暂停。')+
       '重试会从最近保存的驿点继续。'+(window.FordSafeStart?'可关闭其他图形程序后再试。':'流畅模式会降低画面负载，保留原画质设置。'))
    $('issue').dataset.graphics='lost'
    $('ui').inert=true;$('screen').inert=true
    for(const id of ['keydown','keyup','pointerdown','pointermove','pointerup','wheel','touchstart','touchmove']){
       window.addEventListener(id,event=>{
          if(!$('issue').contains(event.target))event.stopImmediatePropagation()
       },{capture:true})
    }
    $('lighter').hidden?$('restore').focus():$('lighter').focus()
 }
 function checkDevice(){
    if(interrupted)throw Error('图形设备已重置')
 }
 const time=[],log=name=>time.push([name,Math.round(now())])
 const stage=$('screen'),loader=$('wait'),hud=$('ui')
 function status(text,n){if(typeof fordAssets==="function")n=.24+.76*n;WY.put('tip',text);loader.style.setProperty('--p',n);$('stepNo').textContent=Math.round(n*100)+'%'}
 // Hand long loading phases to the main event loop. On a cold driver a
 // compositor frame can wait seconds for shader compilation. Continue CPU
 // preparation in that case, keeping the same warm-up before input.
 function yieldFrame(text,n){
    checkDevice()
    if(text)status(text,n)
    return new Promise(done=>{
       const frame=requestAnimationFrame(()=>{clearTimeout(timer);done()})
       const timer=setTimeout(()=>{cancelAnimationFrame(frame);done()},37)
    }).then(checkDevice)
 }
 log('dom')
 const saved=(()=>{
    try{return JSON.parse(localStorage.getItem('night_ford_mountain_1')||'{}')||{}}catch{return {}}
 })()
 function save(){
   try{localStorage.setItem('night_ford_mountain_1',JSON.stringify(saved))}catch{}
 }
 const prefer=window.FordSafeStart?0:Number.isInteger(saved.quality)&&saved.quality>=0&&saved.quality<=2?saved.quality:1
 const portable=matchMedia('(pointer:coarse)').matches||(navigator.deviceMemory||8)<=4
 const plates=FordPlates({portable,quality:prefer})
 plates.prime(Object.values(FORD_TEXTURES).concat(FordPlatesQueue))
 FordPlatesQueue.length=0
 const tide=window.FordTide?.(loader,{title:false})
 const loom=createLoom(),workshop=FordWorkshop(loom)
 await yieldFrame('铺开山海志',.03)
 const gfx=new T.WebGLRenderer({alpha:false,antialias:false,stencil:false,powerPreference:'high-performance'})
 gfx.domElement.addEventListener('webglcontextlost',stopGraphics,{once:true})
 if(!gfx.capabilities.isWebGL2)throw Error('雾隐山需要 WebGL 2，请开启浏览器硬件加速后刷新。')
 const gl=gfx.getContext()
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.146,1350)
 stage.appendChild(gfx.domElement)
 gfx.setPixelRatio(1);gfx.setClearColor(0xaac0ce)
 gfx.shadowMap.enabled=true;gfx.shadowMap.type=T.PCFShadowMap;gfx.shadowMap.autoUpdate=false
 gfx.info.autoReset=false
 const opt={quality:prefer,adaptive:saved.adaptive!==false,hdr:!!gl.getExtension('EXT_color_buffer_float'),stress:false,
    weather:new T.Vector4(0,0,0,1),sun:new T.Vector3(-.344,.474,-.881).normalize(),tex:{},save,saved}
 const sun=opt.sun,key=new T.DirectionalLight(0xffd79f,4.84)
 const hemi=new T.HemisphereLight(0xc5ddfc,0xb79373,1.58)
 const bounce=new T.DirectionalLight(0xffdfc6,.387)
 bounce.position.set(.48,.13,1)
 scene.add(key,key.target,hemi,bounce)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-37,right:37,bottom:-37,top:37,near:11,far:208})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.000215;key.shadow.normalBias=.052;key.shadow.radius=1.35
 scene.fog=new T.FogExp2(0xa9c3da,.001314)
 const weather=FordWeather(T,scene,opt)
 const sky=FordSky(T,scene,{sun,weather:opt.weather});opt.sky=sky
 const keepsakes=window.FordKeepsakes?.(T)
 const studio=window.FordStudio(T,opt,FORD_CAST)
 const heraldry=window.FordHeraldry(T,opt)
 const kit=new T.TextureLoader()
 const ready=Promise.all(Object.entries(FORD_TEXTURES).map(async([id,data])=>{
     const early=await plates.take(data)
     const img=early?new T.Texture(early):await kit.loadAsync(data)
     if(early)img.needsUpdate=true
     img.wrapS=img.wrapT=T.RepeatWrapping
     img.anisotropy=id==='shingle'||id==='litter'||id==='loam'||id==='stone'?4:2
     opt.tex[id]=img
 }))
 const land=FordLand(await FordRanges(T,FORD_LAND))
 const solar=opt.solar=FordSunPath(T,land,opt)
 const frame=FordLens(T,gfx,opt.hdr,weather,key,opt)
 frame.prepare()
 const cadence=FordCadence()
 let ratio=1,baseSize=1600,pending=false,shadowX=-1e4,shadowZ=-1e4
 const qAccess=()=>opt.quality
 function resize(){
    const q=qAccess()
    const base=min(devicePixelRatio,[1140,1600,2048][q]/innerWidth,[710,1024,1344][q]/innerHeight)
    baseSize=max(innerWidth,innerHeight)*base
    let w=max(320,2*Math.round(innerWidth*base*ratio/2)),h=max(196,2*Math.round(innerHeight*base*ratio/2))
    if(abs(w/gfx.domElement.width-1)>.001||abs(h/gfx.domElement.height-1)>.001){
       gfx.setSize(w,h,false);frame.resize(w,h)
    }
    cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
    pending=false;shadowX=-1e4
 }
 resize()
 window.addEventListener('resize',()=>{pending=true;ratio=1;cadence.reset(true)})
 log('webgl2')
 // Create the silent graph during the curtain. Only a real input resumes it.
 window.NightSound?.prepare()
 await yieldFrame('踏勘栖云山道',.086)
 await ready;log('land')
 const halo=(()=>{
    const c=document.createElement('canvas');c.width=c.height=128
    const g=c.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64)
    for(const [u,a] of [[0,1],[.11,.86],[.22,.44],[.44,.14],[.78,.018],[1,0]])f.addColorStop(u,'rgba(255,255,255,'+a+')')
    g.fillStyle=f;g.fillRect(0,0,128,128)
    const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;return a
 })()
 opt.halo=halo
 opt.glow=(x,y,z,s,color,opacity)=>{
    const m=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity,color,toneMapped:false}))
    m.position.set(x,y,z);m.scale.set(s,s,1);scene.add(m);return m
 }
 const stride=opt.stride=FordStride(T,scene,land,opt,FORD_SILT)
 const imprints=opt.imprints=FordImprints(T,gfx,land,opt,FORD_PRESSURE)
 const lay=FordGround(T,scene,land,opt)
 const lake=FordWater(T,scene,land,opt)
 const river=FordRiver(T,scene,land,opt,sky)
 const falls=window.FordFalls?.(T,scene,land,{sun,camera:cam})
 log('rocks')
 await yieldFrame('筑桥　·　挂灯',.182)
 const village=FordWorks(T,scene,land,opt)
 const harbor=FordHarbor(T,scene,land,opt,lake)
 const caravan=window.FordCaravan(T,harbor,{camera:cam,weather:opt.weather,land})
 await yieldFrame('落松　·　染枫',.241)
 const forest=window.FordForest?.(T,scene,land,{camera:cam,quality:prefer,x:0,z:78})
 const heartwood=window.FordHeartwood(T,scene,land,{forest,camera:cam,weather:opt.weather,quality:prefer})
 const understory=window.FordUnderstory(T,scene,land,{camera:cam,trees:forest.trees,quality:prefer})
 const litter=window.FordLitter(T,scene,land,{camera:cam,trees:forest.trees,weather:opt.weather,imprints,quality:prefer})
 const wildlife=window.FordWildlife?.(T,scene,land,{camera:cam,trees:forest?.trees,ripple:lake.step})
 const shallows=window.FordShallows(T,scene,land,{camera:cam,trees:forest.trees,weather:opt.weather})
 const flight=window.FordFlight(T,scene,land,{camera:cam,trees:forest.trees,weather:opt.weather,ripple:lake.step})
 const riders=FordRiders(T,scene,land,opt)
 const street=window.FordStreet(T,scene,land,opt)
 const chimes=window.FordChimes(T,scene,land,{camera:cam,weather:opt.weather})
 const neighbors=window.FordNeighbors(T,scene,land,opt)
 const pact=window.FordPact(T,scene,land,opt,FORD_PLUMES)
 const fx=makeFX(T,scene,opt)
 const clearEffects=fx.prepare()
 // MeshDepthMaterial ignores lights. Keep the whole light list, including
 // the effect light, in both passes to preserve the material program cache.
 scene.traverse(o=>{if(o.isLight)o.layers.enable(6)})
 log('wood')
 await yieldFrame('等候朝云漫过山口',.302)
 const flat=new T.WebGLRenderTarget(1,1)
 function submit(a){
    gfx.setRenderTarget(flat)
    try{gfx.compile(a,cam,scene)}finally{gfx.setRenderTarget(null)}
 }
 cam.position.set(.44,4.47,82.5);cam.lookAt(0,3.5,74);cam.updateMatrixWorld()
 await Promise.all([sky.ready,heartwood.ready,caravan.ready,litter.ready,solar.ready,chimes.ready,imprints.ready,shallows.ready,flight.ready,heraldry.ready,lay.ready,riders?.ready,neighbors.ready,street.ready,pact.ready,lake.waves.ready,understory.ready,keepsakes?.ready,harbor.ready,wildlife?.ready,falls?.ready,studio.ready,forest?.ready,village.masonry.ready,village.building?.ready])
 checkDevice()
 lake.swimmers(wildlife)
 log(sky.status)
 if(sky.skyTexture&&opt.hdr){
    // A PMREM integrates the same radiance as the skydome for polished trim.
    // Restrict the lookup to glossy surfaces to keep leaf and grass passes cheap.
    const pm=new T.PMREMGenerator(gfx)
    const lightMap=pm.fromEquirectangular(sky.skyTexture)
    opt.environment=lightMap
    if(keepsakes?.material){keepsakes.material.envMap=lightMap.texture;keepsakes.material.envMapIntensity=.78}
    pm.dispose()
    village.root.traverse(item=>{
        if(item.isMesh)for(const mat of Array.isArray(item.material)?item.material:[item.material]){
           if(mat.isMeshStandardMaterial&&mat.metalness>.24){
              mat.envMap=lightMap.texture;mat.envMapIntensity=.69
           }
        }
    })
 }
 const ctx={T,heartwood,caravan,stride,litter,solar,chimes,imprints,assembly:workshop.times,heraldry,flight,shallows,weather,riders,neighbors,street,pact,understory,keepsakes,harbor,wildlife,river,falls,studio,gfx,scene,cam,land,opt,sky,lake,lay,village,forest,fx,stage,screen:gfx.domElement,hud,loader,save,saved,frame,key,hemi,bounce,time,log}
 await yieldFrame('燃起山灯',.324)
 weather.connect(ctx)
 opt.rainShelter=weather.altitude
 riders.chart(forest.trees)
 studio.variants(scene)
 gfx.initTexture(solar.map)
 for(const group of [village.root,lay.root,forest?.root,heartwood.root,understory?.root,street.root]){
    group?.traverse(o=>{
       if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])solar.illuminate(m)
    })
 }
 submit(scene)
 // A relic can enter the mirror before it enters the main camera. Compile()
 // only links programs, it does not upload WebP surfaces or skin data.
 ctx.plates=plates
 const seedTextures=new Set(),knownImages=new WeakSet()
 async function preloadTextures(caption,begin,scope){
 const preflight=[]
 const keepTexture=v=>{
    if(v?.isTexture&&!v.isRenderTargetTexture&&!v.isDepthTexture&&!v.isVideoTexture&&v.image&&!knownImages.has(v)){
       knownImages.add(v);seedTextures.add(v)
       preflight.push(plates.prepare(v))
    }
 }
 for(const image of Object.values(opt.tex))keepTexture(image)
 const known=new Set()
 scene.traverse(obj=>{
   const material=obj.material
   if(!material)return
   for(const m of Array.isArray(material)?material:[material]){
      if(known.has(m))continue
      known.add(m)
      for(const [k,v] of Object.entries(m))if(k==='map'||k.endsWith('Map'))keepTexture(v)
      if(m.isShaderMaterial)for(const u of Object.values(m.uniforms||{}))keepTexture(u.value)
   }
 })
 await Promise.all(preflight)
 let batchAt=now(),warmed=0
 for(const tex of seedTextures){
    gfx.initTexture(tex);warmed++
    if(now()-batchAt>=24){
       await yieldFrame(caption+'　'+warmed+' / '+seedTextures.size,begin+scope*warmed/seedTextures.size)
       batchAt=now()
    }
 }
 known.clear();seedTextures.clear()
 }

 await preloadTextures('铺设山色',.331,.129)
 log('valley')
 await yieldFrame('绘制沈砚',.462)
 const hero=await workshop.build(false,loom)
 studio.attach(hero,'Shen');scene.add(hero.root);submit(hero.root)
 await yieldFrame('绘制月泠',.502)
 const partner=await workshop.build(true,loom)
 studio.attach(partner,'Yue');scene.add(partner.root);submit(partner.root)
 await yieldFrame('布置山中遭遇',.543)
 const beasts=['small','small','small','small','mask','bell'].map(k=>{
     const a=makeBeast(k);studio.attach(a,k);heraldry.attach(a,k);a.kind=k;scene.add(a.root);return a
 })
 const model=[hero,partner,...beasts]
 for(const a of model){
    a.root.traverse(o=>{
       if(!o.isMesh)return
       o.castShadow=false;o.receiveShadow=true
    })
 }
 log('cast')
 Object.assign(ctx,{hero,partner,beasts})
 ctx.setQuality=n=>{
    opt.quality=saved.quality=Math.max(0,Math.min(2,n|0));ratio=1;pending=true;cadence.reset(true);save()
    plates.adjust(opt.quality,gfx)
 }
 ctx.setAdaptive=flag=>{
    opt.adaptive=saved.adaptive=!!flag;cadence.reset(true);ratio=1;pending=true;save()
 }
 const tale=window.FordTale(ctx)
 neighbors.connect(ctx,tale)
 riders?.connect(ctx,tale)
 ctx.nature=window.FordNature?.(ctx,tale)
 ctx.nature?.prime()
 const cinema=ctx.cinema=window.FordCinema(ctx,tale)
 ctx.stills=FordStills(ctx)
 const ui=window.FordInterface?.(ctx,tale)
 ctx.ui=ui;ctx.tale=tale
 await loom.finish()
 await yieldFrame('磨亮水面与树影',.56)
 submit(scene)
 if(gfx.extensions.has('KHR_parallel_shader_compile')){
    const programs=gfx.info.programs.slice()
    while(!gl.isContextLost()){
       const n=programs.filter(p=>p.isReady&&!p.isReady()).length
       if(!n)break
       status('准备光影　'+(programs.length-n)+' / '+programs.length,.56+.325*(1-n/programs.length))
       await yieldFrame()
    }
 }
 flat.dispose();log('shaders')
 if(gl.isContextLost())throw Error('图形设备暂时断开，请重试。')
 await preloadTextures('烘焙色彩',.885,.008)
 plates.finish()
 log('textures')
 function relight(x,z,force){
   const k=opt.quality
   if(force||hypot(x-shadowX,z-shadowZ)>[19,15,12][k]){
      const h=land.walk(x,z)
      key.target.position.set(x,h+2,z);key.position.copy(key.target.position).addScaledVector(sun,106)
      shadowX=x;shadowZ=z;gfx.shadowMap.needsUpdate=true
   }
 }
 let t=0,lag=0,scale=.876
 const fieldView=new T.Vector3()
 const keyCool=new T.Color(0xfff0e2),keyGold=key.color.clone()
 const sunlight=new T.Vector3(.48,.13,1),portraitFill=new T.Vector3()
 const dress=model.slice(0,2).flatMap(a=>{const parts=[];a.root.traverse(m=>{if(m.isMesh)parts.push(m)});return parts})
 let prevClose=false
 function portraitSun(){
    const close=frame.focus.y>.001&&frame.focus.x<5.23
    if(close!==prevClose){
       for(const m of dress)m.receiveShadow=!close
       prevClose=close
    }
    if(close){
       // A broad reflected key models skylight on the subject even under
       // needles and roof eaves. Keep the solar direction for rim highlights.
       key.intensity=1.21;key.color.copy(keyCool)
       hemi.intensity=1.35
       bounce.intensity=1.18
       bounce.position.copy(portraitFill.set(-.712,.431,.827).applyQuaternion(cam.quaternion))
    }else{
       key.color.copy(keyGold);key.intensity=4.84
       hemi.intensity=1.58
       bounce.position.copy(sunlight);bounce.intensity=.387
    }
 }
 const debug=ctx.metrics={frames:0,gaps:[],renders:0,quality:opt.quality,ms:0,paused:false}
 // A linked shader alone cannot initialise the driver's first input layout
 // for weighted skinning and translucent wing fragments. Draw one hidden
 // pass through the real HDR target before handing over input, then restore
 // culling exactly. No simulation tick or sound is advanced.
 function primeDraws(){
    const remember=[],emptyGroups=[],emptyMeshes=[]
    for(const o of scene.children)if(o.userData.pool){
       remember.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false
    }
    for(const root of [wildlife?.root,flight.root,shallows.root,caravan.root,heartwood.root])root?.traverse(o=>{
       if(!o.isMesh)return
       if(o.isInstancedMesh&&o.count===0){
          if(!o.instanceMatrix?.count)return
          emptyMeshes.push(o);o.count=1
       }
       // A dormant multi-material mesh has not selected an LOD yet.
       // Warm its real material and layout with a single indexed triangle.
       for(const group of o.geometry.groups)if(!group.count){
          emptyGroups.push(group);group.count=3
       }
       for(let p=o;p&&p!==scene;p=p.parent){
          if(p!==o&&p.visible)continue
          remember.push([p,p.visible,p.frustumCulled])
          p.visible=true;p.frustumCulled=false
       }
    })
    return ()=>{
       for(const mesh of emptyMeshes)mesh.count=0
       for(const group of emptyGroups)group.count=0
       for(let i=remember.length-1;i>=0;i--){
          const [p,show,cull]=remember[i];p.visible=show;p.frustumCulled=cull
       }
    }
 }
 function paint(dt,force=false){
    if(interrupted)return
    gfx.info.reset()
    if(pending)resize()
    let {x,z}=tale.view()
    neighbors.update(t,dt,force)
    cam.getWorldDirection(fieldView)
    const yaw=Math.atan2(fieldView.x,-fieldView.z)
    const q=opt.quality
    cam.updateMatrixWorld(true)
    pact.update(dt)
    portraitSun()
    weather.update(t,dt,q,force)
    studio.update(cam,q,(force&&tale.state.loading)||frame.focus.y>.001,force&&(tale.state.paused||tale.state.loading))
    heraldry.update(t,dt,q,cam)
    imprints.update(x,z,t,q,dt,tale,cam.userData.inspectPoint)
    stride.update(dt)
    litter.update(x,z,t,q,dt,force)
    lay.update(x,z,yaw,q,force,cam);village.update(x,z,t,q,tale.state.bits)
    forest?.update(x,z,t,q,tale,riders?.mounts);heartwood.update(x,z,t,q,dt,force)
    understory.update(x,z,t,q);street.update(x,z,t,q)
    flight.update(x,z,t,q,dt,force)
    chimes.clock=t;chimes.update(x,z,t,q,dt,force)
    shallows.update(x,z,t,q,dt,force)
    harbor.update(x,z,t,q,dt,force);caravan.update(x,z,t,q)
    if(!force)lake.waves.update(x,z,dt,q,harbor.mode===2?harbor.boat:null)
    river.update(x,z,t,q,force);falls?.update(x,z,t,q,dt);wildlife?.update(x,z,t,q,dt,tale,riders?.mounts)
    sky.update(t,q);relight(x,z,force)
    const unprime=force&&tale.state.loading?primeDraws():null
    scene.updateMatrixWorld(true);studio.wardrobe.sync();scene.matrixWorldAutoUpdate=false
    try{
       if(!force)lake.update(gfx,cam,t,dt,q)
       frame.draw(scene,cam,sun,q,tale.state.kick,tale.state.flash,scale,hero.root.position,force,dt,force&&tale.state.loading)
       if(force)lake.update(gfx,cam,t,0,q,true)
    }finally{scene.matrixWorldAutoUpdate=true;unprime?.()}
    debug.renders++
    debug.triangles=gfx.info.render.triangles;debug.calls=gfx.info.render.calls
    debug.width=gfx.domElement.width;debug.height=gfx.domElement.height;debug.quality=q;debug.reflections=lake.draws;debug.temporal=frame.resolve.stats.active
 }
 ctx.paint=paint;ctx.expose=v=>{scale=v}
 ctx.photoSize=focus=>{const v=focus?1:cadence.factor;if(ratio!==v){ratio=v;resize()}}
 await yieldFrame('烘出第一道山影',.895)
 t=1.1
 tale.preview()
 pact.start(tale.p,tale.q);pact.update(.34)
 paint(0,true)
 await yieldFrame('点亮听潮客栈',.94)
 pact.stop();clearEffects();tale.start()
 t+=.036
 tale.animate(0)
 paint(0,true)
 await yieldFrame('风起栖云关',1)
 t+=.04;paint(.04)
 if(!saved.opening&&!saved.bits&&!saved.lastCamp&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    cinema.begin(false)
    tale.animate(.016,true);cinema.camera();paint(0)
 }
 log('ready')
 /*DEPLOY*/
 document.body.classList.remove('loading')
 setTimeout(()=>{loader.hidden=true;tide?.dispose()},860)
 let stamp=0,iterations=0
 const roll=new Float32Array(120)
 function loop(ms){
   if(interrupted)return
   const diff=stamp?ms-stamp:16.667
   stamp=ms
   const dt=Math.max(0,Math.min(.082,diff*.001))
   if(!document.hidden){
      const before=now()
      if(!tale.state.paused){
         debug.frames++
         t+=dt;lag+=dt
         // The physics clock remains independent from adaptive display resolution.
         while(lag>=1/120){tale.tick(1/120);lag-=1/120}
         if(cinema.active)cinema.step(dt)
         tale.animate(dt)
         if(cinema.active)cinema.camera()
         paint(dt)
         roll[iterations++%120]=diff
         if(iterations%60===0){
            const samples=Array.from(roll).filter(v=>v>0).sort((a,b)=>a-b)
            debug.ms=samples.reduce((s,x)=>s+x)/samples.length
            debug.p90=samples[Math.floor(samples.length*.9)]
            debug.p99=samples[Math.floor(samples.length*.99)]
            opt.stress=debug.p90>21
         }
      }else if(pending){
         // Never touch the live pose or overwrite a still camera just to
         // resize its framebuffer, even if the aspect ratio stays the same.
         if(ui?.view==='photo'){if(!ctx.stills.busy)resize()}
         else{tale.animate(0);paint(0,true)}
      }
      ctx.nature?.update(dt)
      ui?.draw(ms,dt)
      const paused=tale.state.paused
      if(paused!==debug.paused)cadence.reset()
      debug.paused=tale.state.paused;debug.cost=now()-before
      debug.ratio=ratio
      if(!paused&&!pending&&opt.adaptive){
         const next=cadence.sample(diff,debug.cost,true,baseSize,cinema.active)
         if(next!==undefined&&next!==ratio){ratio=next;pending=true;debug.retunes=(debug.retunes||0)+1}
      }
   }
   requestAnimationFrame(loop)
 }
 document.addEventListener('visibilitychange',()=>{stamp=0;lag=0;iterations=0;roll.fill(0);cadence.reset();frame.resolve.reset()})
 requestAnimationFrame(loop)
})().catch(e=>{if(document.getElementById('issue').dataset.graphics)return;console.error(e.stack||e);explain(e)})
