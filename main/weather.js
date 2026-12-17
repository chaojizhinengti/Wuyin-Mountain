'use strict'
// Weather is a shared continuous state. Lighting, clouds, water, material
// responses, mist and audio follow the same clock. x rain, y moon, z seconds.
function FordWeather(T,scene,opt){
 const {sin,cos,min,max,sqrt,hypot,floor,ceil,round,PI,exp}=Math
 const beat=opt.weather,choices=['晴晓','山雨','月夜']
 let mode=0,game
 const lights=[],color=(hex)=>new T.Color(hex)
 const daylight=color(0xffd79f),rainlight=color(0xcbdcea),moonlight=color(0x94beff)
 const sky=color(0xc5ddfc),blanket=color(0xb7cee1),nightSky=color(0x6591cd)
 const land=color(0xb79373),wetLand=color(0x927f74),nightLand=color(0x705f67)
 const snow=color(0xffdfc6),cold=color(0xdceafa),blue=color(0xb0dbff)
 const fog0=color(0xa9c3da),fog1=color(0x859ca7),fog2=color(0x415a76)
 const amber=color(0xfbd395)
 const cell=1.64,X=256,Z=256,Y=47
 const radiance=new T.Data3DTexture(new Uint8Array(X*Z*Y*4),X,Z,Y)
 radiance.format=T.RGBAFormat;radiance.type=T.UnsignedByteType
 radiance.minFilter=radiance.magFilter=T.LinearFilter;radiance.unpackAlignment=1
 radiance.name='挑灯 · 灯火辐照场'
 const altitude=new T.DataTexture(new Uint8Array(641*641*4),641,641,T.RGBAFormat,T.UnsignedByteType)
 altitude.minFilter=altitude.magFilter=T.LinearFilter;altitude.name='屋脊 · 接雨面'
 function to(p,a,b,c){return p.copy(a).lerp(b,beat.x).lerp(c,beat.y)}
 function set(which,snap=false,save=true){
    mode=min(2,max(0,which|0))
    if(snap){beat.x=+(mode===1);beat.y=+(mode===2)}
    if(!save)return
    opt.saved.sky=mode;opt.save()
 }
 set(opt.saved.sky,true,false)
 function lamp(x,y,z,r,k){lights.push({x,y,z,r,k})}
 function field(){
    // Warm incident energy and its first directional moment. Reconstruct a
    // cosine term from the moment instead of allocating a light per fixture.
    const density=new Map()
    for(const {x,y,z,r,k} of lights){
       const u=x/cell+X/2-.5,v=z/cell+Z/2-.5,w=(y+4)/cell-.5
       const h=ceil(r/cell)
       for(let j=max(0,floor(w-h));j<=min(Y-1,ceil(w+h));j++)for(let i=max(0,floor(v-h));i<=min(Z-1,ceil(v+h));i++)for(let m=max(0,floor(u-h));m<=min(X-1,ceil(u+h));m++){
          const dx=(u-m)*cell,dy=(w-j)*cell,dz=(v-i)*cell
          const d2=dx*dx+dy*dy+dz*dz
          if(d2>r*r)continue
          const n=m+X*(i+Z*j),s=1-d2/(r*r)
          const flux=k*s*s/(.737+d2)
          const a=density.get(n)||[0,0,0,0]
          const f=flux/sqrt(.007+d2)
          a[0]+=dx*f;a[1]+=dy*f;a[2]+=dz*f;a[3]+=flux
          density.set(n,a)
       }
    }
    const pixels=radiance.image.data
    pixels.fill(128)
    for(let k=3;k<pixels.length;k+=4)pixels[k]=0
    for(const [n,a] of density){
       const w=1/max(.003,a[3])
       for(let i=0;i<3;i++)pixels[n*4+i]=128+round(w*a[i]*127)
       pixels[n*4+3]=min(255,round(sqrt(a[3])*103))
    }
    radiance.needsUpdate=true
 }
 function receivers(){
    const L=game.land,grid=altitude.image.data
    for(let i=0;i<L.base.length;i++){
       const z=(i/L.N|0)-L.R,x=i%L.N-L.R
       const y=max(0,L.riverY[i],L.onBridge(x,z)?L.deck(z):L.base[i])
       const scaled=round((y+12)*349)
       grid[4*i]=scaled>>8;grid[4*i+1]=scaled&255
       grid[4*i+2]=max(0,min(255,round(356-L.dist[i]*74)))
       grid[4*i+3]=0
    }
    const roofs={tower:[4.79,4.79,21.2],inn:[7.42,4.85,6.84],shrine:[1.7,1.6,2.24],pavilion:[3.7,3.69,4.31],house:[4.56,3.64,5.2],gate:[5.36,1.32,5.56]}
    for(const [kind,x,z,y,yaw,k] of L.places){
       const [w,d,h]=roofs[kind],a=cos(yaw),b=sin(yaw)
       const r=ceil(hypot(w,d)*k)
       for(let i=round(z)-r;i<round(z)+r;i++)for(let j=round(x)-r;j<round(x)+r;j++){
          const dx=j-x,dz=i-z
          if(Math.abs(a*dx-b*dz)>w*k||Math.abs(b*dx+a*dz)>d*k)continue
          const t=L.at(j,i),scaled=round((y+h*k+12)*349)
          if(grid[4*t]*256+grid[4*t+1]<scaled){
             grid[t*4]=scaled>>8;grid[t*4+1]=scaled&255;grid[t*4+3]=255
          }
       }
       const glow=(u,v,alt,r,s)=>lamp(x+k*(a*u+b*v),y+k*alt,z+k*(a*v-b*u),k*r,k*s)
       if(kind==='tower'){
          for(let j=0;j<4;j++){
             const phi=j*PI/2
             glow(3.25*sin(phi),3.25*cos(phi),2.71,9,4.89)
             glow(2.95*sin(phi),2.95*cos(phi),8.76,8,4.11)
          }
       }else if(kind==='inn'){for(const u of [-5.18,-2.47,.02,2.47,5.18])glow(u,4.32,2.37,6.75,2.29)}
       else if(kind==='gate'){for(const side of [-1,1])glow(side*3.13,.64,3.64,7.7,4.83)}
       else if(kind==='house'){for(const side of [-1,1])glow(side*2.44,2.98,1.63,5.91,2.86)}
       else if(kind==='shrine')glow(0,1.28,1.78,5.1,2.27)
    }
    for(const o of game.village.ornaments)lamp(...o.position.toArray(),6.93,3.1)
    for(const s of game.street?.sites||[])for(const {point:b} of s.lamps)lamp(b.x,b.y,b.z,4.59,1.45)
    altitude.needsUpdate=true
 }
 // A camera-relative volume wraps particles continuously over world-space
 // cells. The catchment atlas stops rain on roofs, the bridge and the lake.
 const root=new T.Group();root.name='夜萤与山雨';scene.add(root)
 const fleet=[]
 function sheet(name,capacity,mode){
    const g=new T.InstancedBufferGeometry()
    const a=new Float32Array(capacity*4)
    const dice=game.land.rand(7949+mode)
    for(let i=0;i<a.length;i++)a[i]=dice()
    g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
    g.setIndex([0,1,2,2,1,3])
    g.setAttribute('seed',new T.InstancedBufferAttribute(a,4))
    g.instanceCount=capacity
    const m=new T.ShaderMaterial({name,defines:{KIND:mode},
       uniforms:{skyTick:{value:beat},hills:{value:altitude}},
       blending:T.AdditiveBlending,transparent:true,depthTest:true,depthWrite:false,toneMapped:false,
       vertexShader:`
         uniform vec4 skyTick;
         uniform sampler2D hills;
         attribute vec4 seed;
         varying vec2 p;
         varying vec4 glint;
         vec4 cover(vec2 a){return textureLod(hills,(a+320.5)/641.,0.);}
         float floorAt(vec4 a){return dot(a.rg,vec2(256.,1.))*(255./349.)-12.;}
         void main(){
            p=position.xy;
            float t=skyTick.z;
            float w=t*(.75+.44*seed.z);
            glint=vec4(0.);
            #if KIND==0
              float altitude=seed.z*19.-w*14.2;
              float phase=mod(altitude-cameraPosition.y+7.,19.)-7.;
              vec3 rain=vec3(seed.x*26.+t*1.69,phase,seed.y*26.-.53*t);
              rain.xz=mod(rain.xz-cameraPosition.xz+13.,26.)-13.;
              vec3 center=cameraPosition+rain;
              float gap=center.y-floorAt(cover(center.xz));
              float d=length(rain);
              float pulse=smoothstep(.39,1.88,d)*(1.-smoothstep(9.,13.,d))*smoothstep(0.,.24,gap);
              vec3 streak=normalize(vec3(.133+.04*sin(t),-1.,-.04));
              vec3 side=normalize(cross(streak,normalize(rain)));
              center+=streak*position.y*min(.11+seed.w*.179,max(0.,gap)) + side*position.x*(.0024+.00065*d);
              gl_Position=projectionMatrix*viewMatrix*vec4(center,1.);
              glint=vec4(.54,.72,.89,pulse*skyTick.x*(.036+.183*seed.w));
            #elif KIND==1
              float tick=w*1.62+seed.w;
              float phase=fract(tick);
              vec2 rot=fract(seed.xy+floor(tick)*vec2(.1221,.75433));
              vec2 base=mod(rot*21.-cameraPosition.xz+10.5,21.)-10.5;
              vec3 center=vec3(0.);center.xz=base+cameraPosition.xz;
              vec4 datum=cover(center.xz);
              center.y=floorAt(datum)+.0146;
              float d=length(cameraPosition-center);
              float detail=smoothstep(.83,3.6,d);
              center.xz+=position.xy*(.024+.039*seed.w)*mix(.46,1.18,detail);
              center.y+=position.y*.011*sin(3.14159*phase);
              float gain=(1.-phase)*(1.-smoothstep(6.,11.,d))*(1.-datum.a)*(.094+.906*detail);
              gl_Position=projectionMatrix*viewMatrix*vec4(center,1.);
              glint=vec4(.55,.69,.91,gain*skyTick.x*.246);
              p/=max(.15,phase);
            #else
              vec2 delta=mod(seed.xy*34.-cameraPosition.xz+17.,34.)-17.;
              vec3 center=vec3(0.);center.xz=delta+cameraPosition.xz;
              center.xz+=vec2(sin(.67*w+14.*seed.z)*.31+.21*cos(2.13*w),cos(.73*w+2.*seed.z)*.23);
              vec4 datum=cover(center.xz);
              center.y=floorAt(datum)+seed.w*1.65+.34+.226*sin(.7*t+seed.w*31.);
              vec4 view=viewMatrix*vec4(center,1.);
              float x=length(view.xyz);
              float pulse=.41+.59*sin(seed.w*23.+w*2.1);
              glint=vec4(1.,.776,.23,(1.-datum.a)*(1.-.87*datum.b)*skyTick.y*max(.027,pulse)*smoothstep(1.64,4.,x)*(1.-smoothstep(11.,17.,x)));
              view.xy+=position.xy*(.036+.049*seed.w);
              gl_Position=projectionMatrix*view;
            #endif
         }`,fragmentShader:`
         varying vec2 p;
         varying vec4 glint;
         void main(){
            #if KIND==0
               float u=(1.-abs(p.x))*(1.-p.y*p.y);
            #elif KIND==1
               float ring=length(p)-.76;
               float u=(1.-smoothstep(.016,.219,abs(ring)))*(.93-.41*p.y);
            #else
               float d=length(p);
               float u=.43*exp(-5.6*d)+4.*(1.-smoothstep(.03,.22,d));
            #endif
            gl_FragColor=vec4(glint.rgb*u,glint.a);
         }`})
    m.side=T.DoubleSide;m.forceSinglePass=true
    const mesh=new T.Mesh(g,m)
    mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=13
    root.add(mesh);fleet.push({mesh,capacity,mode})
 }
 function connect(c){
    game=c
    receivers();field()
    sheet('过林骤雨',9264,0);sheet('雨脚溅落',2304,1);sheet('夜萤',268,2)
    // The LPV is sampled in the grading pass and need not be in the scene.
    c.gfx.initTexture(radiance);c.gfx.initTexture(altitude)
    for(const lamp of lights)if(!Number.isFinite(lamp.x+lamp.y+lamp.z))throw Error('灯笼坐标异常')
 }
 function update(t,dt,quality,force=false){
    if(dt>0){
       const blend=1-exp(-2.13*dt)
       beat.x+=((mode===1?1:0)-beat.x)*blend
       beat.y+=((mode===2?1:0)-beat.y)*blend
       if(beat.x<.0007)beat.x=0
       if(beat.y<.0007)beat.y=0
    }
    beat.z=t
    beat.w=.981+.014*sin(t*6.74)+.012*sin(t*1.4)+.009*sin(t*12.66)
    const {key,hemi,bounce,frame}=game
    const m=beat.y,r=beat.x
    to(scene.fog.color,fog0,fog1,fog2)
    if(frame.focus.y>.001&&frame.focus.x<5.23){
       // Keep the eye catchlight even when the sitter is under the eaves.
       key.color.lerp(cold,r).lerp(blue,m)
       key.intensity*=1-.34*m-.15*r
       hemi.color.copy(sky).lerp(nightSky,m*.41)
       hemi.groundColor.copy(land)
       hemi.intensity*=1-.27*m-.11*r
       bounce.color.copy(snow).lerp(cold,.34*r).lerp(amber,m*.69)
       bounce.intensity*=1-.1*m
    }else{
       to(key.color,daylight,rainlight,moonlight)
       key.intensity=4.84-3.49*r-3.41*m
       to(hemi.color,sky,blanket,nightSky)
       to(hemi.groundColor,land,wetLand,nightLand)
       hemi.intensity=1.58+.337*r-.41*m
       to(bounce.color,snow,cold,blue)
       bounce.intensity=.387-.134*m-.124*r
    }
    for(const {mesh,capacity,mode} of fleet){
       mesh.visible=force||(mode===2?m:r)>.002
       mesh.geometry.instanceCount=round(capacity*[.54,.82,1][quality])
    }
 }
 return {set,connect,update,beat,altitude,radiance,lights,choices,get mode(){return mode},get label(){return choices[mode]}}
}
