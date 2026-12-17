'use strict'
// Nine objects authored at their real size. The shared
// buffer holds the transformed points of all visible fragments. One draw
// for solids, one for expanding plumes. Nothing is allocated per contact.
function FordStride(T,scene,L,opt,templates){
 const {min,max,sin,cos,hypot,sqrt,abs,exp,PI}=Math
 const dice=L.rand(17623978),tau=PI*2,sat=x=>min(1,max(0,x))
 const budget=144,count=38
 const parts=Array.from({length:budget},()=>({alive:false}))
 const clouds=Array.from({length:count},()=>({alive:false}))
 const palette=templates.map((a,i)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(a.p.map(t=>t*.000001),3))
    g.setIndex(a.f);g.computeVertexNormals()
    const p=g.attributes.position.array,n=g.attributes.normal.array
    const c=Float32Array.from(a.c,t=>t/255)
    const leaf=i>=4&&i<8,water=i===8
    let radius=0
    for(let j=0;j<p.length;j+=3)radius=max(radius,hypot(p[j],p[j+1],p[j+2]))
    return {id:i,p,n,c,f:g.index.array,radius,leaf,water,
       h:leaf?.0031:water?.003:radius*.62,
       drag:leaf?2.86:water?.98:.27,gravity:leaf?6.5:9.807,
       bounce:leaf?.014:water?0:i<2?.287:.105}
 })
 const maxP=budget*max(...palette.map(a=>a.p.length/3)),maxF=budget*max(...palette.map(a=>a.f.length))
 const stats={impacts:0,steps:[0,0,0],born:Array(9).fill(0),dust:0,alive:0,clouds:0,bounces:0,settled:0,absorbed:0,high:0,draws:0}
 const body=new T.BufferGeometry(),vapor=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
 function vertex(key,size){
    const a=new T.BufferAttribute(new Float32Array(maxP*size),size)
    a.setUsage(T.DynamicDrawUsage);body.setAttribute(key,a);return a.array
 }
 function plume(key){
    const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4)
    a.setUsage(T.DynamicDrawUsage);vapor.setAttribute(key,a);return a
 }
 const pos=vertex('position',3),norm=vertex('normal',3),tone=vertex('chroma',4)
 const faces=new Uint16Array(maxF)
 body.setIndex(new T.BufferAttribute(faces,1).setUsage(T.DynamicDrawUsage))
 const location=plume('locationDust'),tint=plume('phaseDust')
 const uniforms={ridgeMap:opt.solar.uniform(),sunDir:{value:opt.sun},climate:{value:opt.weather},grain:{value:opt.tex.vary}}
 const material=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`
       attribute vec4 chroma;
       varying vec3 worldPt,worldN;
       varying vec4 fragmentTint;
       void main(){
          worldPt=position;worldN=normal;
          fragmentTint=chroma;
          gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
       }`,
    fragmentShader:opt.solar.shader+`
       uniform vec3 sunDir;
       uniform vec4 climate;
       varying vec3 worldPt,worldN;
       varying vec4 fragmentTint;
       void main(){
          vec3 n=normalize(worldN)*(gl_FrontFacing?1.:-1.);
          vec3 v=normalize(cameraPosition-worldPt);
          vec3 h=normalize(v+sunDir);
          vec2 light=ridgeVisibility(worldPt);
          float direct=light.x*(1.-.86*climate.x)*(1.-.92*climate.y);
          float sky=light.y*(1.-.46*climate.x)*(1.-.67*climate.y);
          float ndl=dot(n,sunDir);
          vec3 diff=mix(vec3(.31,.227,.16),vec3(.625,.745,.923),.5*n.y+.5)*(.48+.63*sky)
                   +vec3(1.61,1.13,.672)*direct*max(0.,ndl);
          float spec=max(0.,dot(n,h));
          vec3 albedo=fragmentTint.rgb;
          float fresnel=pow(1.-max(0.,dot(n,v)),5.);
          if(fragmentTint.w>.95){
             vec3 refl=reflect(-v,n);
             vec3 environment=mix(vec3(.143,.129,.118),vec3(.815,1.21,1.64),smoothstep(-.24,.38,refl.y));
             vec3 drop=mix(albedo*diff*.45,environment*(.358+sky),.22+.78*fresnel);
             gl_FragColor=vec4(drop+vec3(6.,5.7,5.2)*pow(spec,96.)*(.17+direct),1.);
          }else{
             float wet=fragmentTint.w;
             vec3 col=albedo*diff;
             col+=(.018+wet*.073+fresnel*.18)*pow(spec,18.+wet*84.)*direct;
             col+=vec3(.215,.297,.368)*fresnel*wet*sky*max(0.,n.y);
             gl_FragColor=vec4(col,1.);
          }
       }`
 })
 const smoke=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:opt.solar.shader+`
       uniform vec3 sunDir;
       uniform vec4 climate;
       attribute vec4 locationDust,phaseDust;
       varying vec2 delta;
       varying vec3 shape;
       varying vec4 envDust;
       void main(){
          vec3 center=locationDust.xyz;
          vec3 eye=cameraPosition-center;
          float len=length(eye);
          float forward=pow(max(0.,dot(-sunDir,eye/max(.0001,len))),5.);
          vec2 light=ridgeVisibility(center);
          float sun=(1.-climate.x)*(1.-climate.y)*light.x;
          vec3 warm=vec3(1.47,1.043,.657)*(.52+.74*forward)*sun;
          vec3 fill=vec3(.363,.325,.286)*(.639+.361*light.y)*(1.-.68*climate.y);
          envDust=vec4(warm+fill,phaseDust.w*smoothstep(.14,.59,len));
          vec4 box=viewMatrix*vec4(center,1.);
          vec2 offset=position.xy*locationDust.w;
          box.xy+=vec2(offset.x,offset.y*(.612+.307*abs(eye.y)/max(.001,len)));
          gl_Position=projectionMatrix*box;
          delta=position.xy;shape=phaseDust.xyz;
       }`,
    fragmentShader:`
       uniform sampler2D grain;
       varying vec2 delta;
       varying vec3 shape;
       varying vec4 envDust;
       void main(){
          float d=dot(delta,delta);
          vec2 p=.14*delta+shape.xy+.062*shape.z;
          vec2 a=texture2D(grain,p).rg;
          vec2 b=texture2D(grain,3.21*p+vec2(.021,.009)*shape.z).gb;
          float v=dot(a+b,vec2(.5))-.93;
          float edge=max(0.,1.-d+.42*v);
          float thickness=edge*edge*(.59+.48*v);
          float alpha=1.-exp(-max(0.,thickness*envDust.w));
          gl_FragColor=vec4(envDust.rgb*(.98+.12*v),alpha);
       }`
 })
 const flakes=new T.Mesh(body,material),mist=new T.Mesh(vapor,smoke)
 flakes.name='旅尘 · 砂砾、枫叶、湿泥和水珠'
 mist.name='旅尘 · 路上浮尘'
 for(const m of [flakes,mist]){
    m.frustumCulled=false;m.visible=false
    m.userData.pool=true
    scene.add(m)
 }
 // Seed a hidden triangle and a plume so program and buffer creation are
 // paid for by the engine's warm-up, never by the first running animation.
 body.setDrawRange(0,3);vapor.instanceCount=1
 let cursor=0,plumes=0,pending=false
 function chip(type,x,z,y,angle,energy,jump,wet){
    const o=parts[cursor++%budget],s=palette[type]
    const r=.706+dice()*.746
    o.alive=true;o.rest=false;o.source=s;o.r=r;o.age=0
    o.wet=wet;o.bounces=0;o.h=s.h*r
    o.tone=.69+.534*dice()
    const horizontal=energy*(.481+1.17*dice())
    o.x=x;o.y=y+o.h+.0045;o.z=z
    o.u=sin(angle)*horizontal;o.v=jump*(.57+.878*dice())*(s.leaf?1.22:1.);o.w=cos(angle)*horizontal
    o.pitch=dice()*.22-.11;o.yaw=dice()*tau;o.roll=dice()*.19
    const rate=s.water?1.28:s.leaf?7.8:18.5
    o.spin=rate*(dice()*2.-1.);o.twist=rate*(dice()*2.-1.)
    o.life=s.water?.83:s.leaf?1.46+dice()*.615:1.17+dice()*.52
    stats.born[type]++;pending=true
 }
 function dust(x,z,y,dir,strength,amount){
    if(amount<.018)return
    const puff=clouds[plumes++%count]
    const v=(.114+dice()*.322)*strength
    puff.x=x;puff.z=z;puff.y=y+.053
    puff.u=sin(dir)*v;puff.w=cos(dir)*v
    puff.a=dice();puff.b=dice()
    puff.r=(.176+.166*dice())*strength
    puff.density=amount*(.75+dice()*.484)
    puff.span=.617+dice()*.527;puff.age=0;puff.alive=true
    stats.dust++;pending=true
 }
 const hard=(x,z)=>L.onBridge(x,z)||L.pier(x,z)
 function land(x,z,yaw,id,load,y,wet){
    const hoof=id===2,stamp=load>1.3
    const density=[.627,1,1.224][opt.quality]*(opt.stress?.642:1.)
    const nearTrail=sat(1.31-.457*L.path(x,z)),green=L.biome(x,z)
    const amount=(hoof?4.62:stamp?6.9:id===1?2.31:3.12)*(1.+wet*.734)*density
    const energy=hoof?max(.63,.47+(load-.89)*2.32):stamp?1.09:id?.518:.631
    const force=stamp?1.35:hoof?.961:.731
    const n=(amount+dice())|0
    for(let i=0;i<n;i++){
       const dir=yaw+PI+(dice()-.5)*(stamp?tau:3.37)
       const type=wet>.36&&dice()<.627*wet?8:dice()<.076+green*.29?4+(4*dice()|0):dice()<wet*.86?2+(dice()>.574?1:0):(dice()>.569?1:0)
       const r=hoof?.07:.105,dx=sin(dir)*r,dz=cos(dir)*r
       chip(type,x+dx,z+dz,L.height(x+dx,z+dz),dir,energy,force,wet)
    }
    const dry=(1.-wet)*(1.-wet)*(.331+nearTrail*.671)
    dust(x,z,y,yaw+PI,hoof?1.176:stamp?1.38:.876,dry*(hoof?.371:stamp?.442:.271))
    stats.steps[id]++
 }
 function impact(x,z,energy,heading=null){
    const sliding=heading!=null
    if(hard(x,z)||L.height(x,z)<.024)return
    const count=sliding?11:opt.quality===0||opt.stress?22:33
    const base=dice()*tau
    for(let i=0;i<count;i++){
       const dir=sliding?heading+PI+(dice()-.5)*2.54:base+tau*(i+dice())/count
       const r=sliding?.144:.184+.91*dice()
       const u=x+sin(dir)*r,w=z+cos(dir)*r
       const y=L.height(u,w)
       if(y<.024||hard(u,w))continue
       const wet=max(opt.weather.x,max(0,1-y*1.69))
       const id=dice()<.494*wet?8:dice()<.31?4+(4*dice()|0):dice()<wet*.87?2+(dice()>.6?1:0):(dice()>.334?1:0)
       chip(id,u,w,y,dir,energy*1.817,energy*1.93,wet)
       if(i%3===0)dust(u,w,y,dir,1.482*energy,(1.-wet)*.529)
    }
    stats.impacts++
 }
 function step(a,dt){
    a.age+=dt
    if(a.age>a.life){a.alive=false;return}
    if(a.rest||dt===0)return
    const s=a.source,air=1/(1+s.drag*dt)
    const gust=s.leaf?.34+.267*sin(a.age*7.35+a.yaw):0
    a.u=a.u*air+(1-air)*gust;a.w=a.w*air
    a.v=(a.v-s.gravity*dt)*air
    a.x+=a.u*dt;a.y+=a.v*dt;a.z+=a.w*dt
    a.pitch+=a.spin*dt;a.yaw+=a.twist*dt
    if(s.leaf)a.roll=.634*sin(9.18*a.age+a.yaw)
    if(hard(a.x,a.z)){a.alive=false;return}
    const y=L.height(a.x,a.z)
    if(a.y>max(0,y)+a.h)return
    if(y<0||s.water){
       a.alive=false;stats.absorbed++;return
    }
    // Reflect the incoming velocity about the actual support triangle.
    const e=.019
    const dx=(y-L.height(a.x+e,a.z))/e,dz=(y-L.height(a.x,a.z+e))/e
    const lambda=1/(dx*dx+1.+dz*dz)
    const incoming=min(0,(a.u*dx+a.v+a.w*dz)*lambda)
    a.y=y+a.h
    if(s.bounce>.03&&a.bounces<2&&incoming<-.55){
       const k=s.bounce*(1.-.382*a.wet),tangent=s.bounce>.2?.622:.279
       a.u=(a.u-incoming*dx)*tangent-k*incoming*dx
       a.v=(a.v-incoming)*tangent-k*incoming
       a.w=(a.w-incoming*dz)*tangent-k*incoming*dz
       a.spin*=.47;a.twist*=.47;a.bounces++
       stats.bounces++;return
    }
    if(s.leaf){
       // Orient the curled blade in the plane of support after the fall.
       const nx=dx*cos(a.yaw)-dz*sin(a.yaw),nz=dx*sin(a.yaw)+dz*cos(a.yaw)
       a.pitch=Math.atan(nz)
       a.roll=-Math.atan(nx/sqrt(1+nz*nz))
    }
    a.rest=true;stats.settled++
 }
 const rotation=new T.Matrix4(),axis=new T.Euler(0,0,0,'YXZ')
 function reset(){
    for(const o of parts)o.alive=false
    for(const a of clouds)a.alive=false
    flakes.visible=mist.visible=pending=false
    stats.draws=stats.clouds=stats.alive=0
 }
 function update(dt){
    if(!pending||dt<=0)return
    let nv=0,nf=0,plumeN=0,live=0
    const steps=min(12,max(1,Math.ceil(dt*120-.00001))),delta=dt/steps
    for(const a of parts){
       if(!a.alive)continue
       for(let k=0;k<steps&&a.alive;k++)step(a,delta)
       if(!a.alive)continue
       live++
       const s=a.source,{p,n,c,f}=s
       const m=rotation.makeRotationFromEuler(axis.set(a.pitch,a.yaw,a.roll)).elements
       const fade=sat((a.life-a.age)/.297)
       const r=a.r*fade*fade*(3.-2.*fade)
       const toneK=a.tone*(1.-.398*a.wet)*(a.rest?.728:1.)
       for(let j=0;j<f.length;j++)faces[nf++]=nv+f[j]
       for(let k=0;k<p.length;k+=3){
          const o=nv*3,v=nv*4
          const x=p[k],y=p[k+1],z=p[k+2],u=n[k],b=n[k+1],w=n[k+2]
          pos[o]=a.x+(m[0]*x+m[4]*y+m[8]*z)*r
          pos[o+1]=a.y+(m[1]*x+m[5]*y+m[9]*z)*r
          pos[o+2]=a.z+(m[2]*x+m[6]*y+m[10]*z)*r
          norm[o]=m[0]*u+m[4]*b+m[8]*w
          norm[o+1]=m[1]*u+m[5]*b+m[9]*w
          norm[o+2]=m[2]*u+m[6]*b+m[10]*w
          tone[v]=c[k]*toneK;tone[v+1]=c[k+1]*toneK;tone[v+2]=c[k+2]*toneK
          tone[v+3]=s.water?1:a.wet*.892
          nv++
       }
    }
    for(const a of clouds){
       if(!a.alive)continue
       const t=(a.age+=dt)/a.span
       if(t>=1){a.alive=false;continue}
       const u=a.x+a.u*t+.181*t*t,w=a.z+a.w*t
       const y=max(a.y,L.height(u,w)+.02)+a.r*(.127+.47*t)
       const k=1.-t
       location.setXYZW(plumeN,u,y,w,a.r*(.368+1.3*(1-k*k*k)))
       tint.setXYZW(plumeN,a.a,a.b,t,a.density*min(1,t*17)*k*k)
       plumeN++
    }
    flakes.visible=nv>0;mist.visible=plumeN>0
    if(nv){
       for(const attr of [body.attributes.position,body.attributes.normal,body.attributes.chroma,body.index]){
          attr.clearUpdateRanges()
          attr.addUpdateRange(0,attr===body.index?nf:nv*attr.itemSize);attr.needsUpdate=true
       }
       body.setDrawRange(0,nf)
    }
    if(plumeN){
       vapor.instanceCount=plumeN
       location.needsUpdate=tint.needsUpdate=true
    }
    stats.alive=live;stats.clouds=plumeN;stats.high=max(stats.high,live)
    stats.draws=+flakes.visible+ +mist.visible
    pending=!!(nv||plumeN)
 }
 return {land,impact,reset,update,stats,parts,flakes,mist}
}
