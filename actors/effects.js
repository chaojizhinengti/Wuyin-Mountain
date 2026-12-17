function makeFX(T,scene,world){
 const {sin,cos,max,min,PI}=Math,live=[],v=new T.Vector3()
 let R=Math.random
 function tex(p,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;p(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
 const shadowTex=tex((g,w,h)=>{let k=g.createRadialGradient(64,64,0,64,64,64);[.99,.79,.36,.09,0].forEach((a,i)=>k.addColorStop(i/4,'rgba(0,0,0,'+a+')'));g.fillStyle=k;g.fillRect(0,0,w,h)},128,128)
 const brush=tex((g,w,h)=>{
   for(let i=0;i<261;i++){
     let y=(R()+R()-1)*.48,a=R()**2*.36,b=1-R()**2*.28
     g.globalAlpha=R()*.83+.17;g.lineWidth=.7+R()*4.6;g.strokeStyle=i<112?'#050813':i%13===2?'#8998b4':'#f5fbff'
     if(i>=112)y=y*.53-.105
     g.beginPath();for(let x=a;x<b;x+=.008){let yy=h*(.5+y*Math.pow(sin(x*PI),.65)+sin(x*11+y*3)*.037+sin(x*29+y*8)*.012+R()*.021);g.lineTo(w*x,yy)}g.stroke()
   }
   for(let i=0;i<440;i++){g.globalAlpha=R();g.fillStyle=R()>.5?'#c3e3ff':'#111426';g.beginPath();g.ellipse(R()*w,R()*h,R()*9,R()*2,0,0,7);g.fill()}
 },1024,192)
 const basic=p=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,...p})
 function plane(g,m){let a=new T.Mesh(g,m);scene.add(a);return a}
 function shadow(size){
  let a=plane(new T.PlaneGeometry(size*1.7,size),basic({map:shadowTex,opacity:.97}));a.rotation.x=-PI/2;return a
 }
 // Recycle only effects whose visible lifetime has ended. Each concurrently
 // visible strike retains a private material so that age/tint stay independent.
 const free=new Map()
 function take(key,create){
   let bucket=free.get(key)
   if(!bucket)free.set(key,bucket=[])
   const m=bucket.pop()||create()
   m.userData.pool=key
   m.rotation.set(0,0,0);m.scale.set(1,1,1);m.material.opacity=1
   if(m.isMesh||m.isLine)m.geometry.setDrawRange(0,Infinity)
   if(m.parent!==scene)scene.add(m)
   return m
 }
 function recycle(m){
   scene.remove(m)
   const bucket=free.get(m.userData.pool)
   if(bucket&&bucket.length<8)bucket.push(m)
   else{
     if(m.isMesh||m.isLine)m.geometry.dispose()
     m.material.dispose()
   }
 }
 function lightSpot(x,y,z,s,color,alpha){
   const m=take('glow',()=>world.glow(x,y,z,s,color,alpha))
   m.position.set(x,y,z);m.scale.setScalar(s);m.material.color.setHex(color);m.material.opacity=alpha
   return m
 }
 function life(m,d,time){live.push({m,d,time,t:0});return m}
 function ring(x,y,z,r,c,d=.62,width=.025,base=0){
  const m=take('ring'+width,()=>new T.Mesh(new T.RingGeometry(1-width,1,70),basic({color:c,blending:T.AdditiveBlending})))
  m.material.color.setHex(c);m.rotation.x=-PI/2;m.position.set(x,y+.05,z)
  life(m,d,(m,t)=>{m.scale.setScalar(base+(r-base)*Math.pow(t,.58));m.material.opacity=.88*(1-t)**1.35})
 }
 // Opaque ink core, soft glowing silk edges, independent gold contact needles.
 const hitLight=new T.PointLight(0xffba63,0,5.4);scene.add(hitLight)
 function strike(x,y,z,angle,heavy){
    x+=.59*sin(angle);z+=.59*cos(angle)
    const count=heavy?33:15
    const m=take('strike'+count,()=>{
       const geom=new T.BufferGeometry(),colors=[]
       for(let j=0;j<count;j++)colors.push(1.4,1.25,.9,.88,.27,.025)
       geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
       geom.setAttribute('position',new T.BufferAttribute(new Float32Array(count*6),3).setUsage(T.DynamicDrawUsage))
       return new T.LineSegments(geom,new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
    })
    const lines=m.geometry.attributes.position
    for(let j=0;j<count;j++){
      let r=.24+R()**2*(heavy?1.53:.88),a=R()*PI*2,u=sin(a)*r,v=cos(a)*r,w=(R()-.38)*r
      lines.setXYZ(j*2,u*.18,v*.18,w*.18);lines.setXYZ(j*2+1,u,v,w)
    }
    lines.needsUpdate=true;m.geometry.boundingSphere=null
    m.position.set(x,y,z);m.rotation.y=angle
    life(m,.24,(o,t)=>{o.scale.setScalar(.18+t*1.14);o.material.opacity=(1-t)**.74;o.position.y=y-t*t*.17})
    const spl=lightSpot(x,y,z,1.2,0xffb876,.93)
    life(spl,.168,(o,t)=>{o.scale.set((1-t)*3.2,.12+.16*(1-t),1);o.material.opacity=1-t})
    hitLight.position.set(x,y,z);hitLight.color.setHex(0xff9c41);hitLight.intensity=heavy?12:6
 }
 function wave(x,y,z,r,col){
   for(let k=0;k<2;k++){
     const m=take('wave',()=>{
       const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
        uniforms:{C:{value:new T.Color(col)},age:{value:0}},
        vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 v;uniform vec3 C;uniform float age;
        void main(){
         vec2 p=v-.5;float a=atan(p.y,p.x);float d=length(p)*2.;
         float noise=sin(a*26.+age*12.)*.3+sin(a*57.-age*21.)*.14+sin(a*11.)*.8;
         float band=d-.84-noise*.037;float core=exp(-abs(band)*95.);
         float rad=max(0.,1.-abs(band)*3.6);
         float rays=pow(.5+.5*cos(44.*a+sin(a*7.)*4.),8.);
         gl_FragColor=vec4(C*(core*2.6+rad*rad*(.41+.73*rays)),(1.-age)*(1.-age));
         #include <colorspace_fragment>
        }`})
       return new T.Mesh(new T.PlaneGeometry(2,2),mat)
     })
     m.material.uniforms.C.value.setHex(col);m.material.uniforms.age.value=0
     m.position.set(x,y+.095+k*.018,z);m.rotation.x=-PI/2
     life(m,.7+k*.26,(o,t)=>{o.material.uniforms.age.value=t;o.rotation.z=t*(.7-k);o.scale.setScalar((.17+.94*(1-(1-t)**3))*r*(1-k*.22))})
   }
   hitLight.position.set(x,y+1.36,z);hitLight.color.setHex(col);hitLight.intensity=24
 }
 // Interlocking clouds around the final seal, drawn on two opposing orbital paths.
 function twin(x,y,z,yaw){
   for(let side of [-1,1]){
     const n=164
     const o=take('twin'+side,()=>{
       const xyz=[],rgb=[],id=[]
       let C=new T.Color(side>0?0x99ffff:0xe992ff)
       for(let i=0;i<=n;i++){
         let t=i/n,a=t*PI*2.12-.83,fade=Math.pow(max(0,sin(t*PI)),.65)
         for(let j of [-1,1]){
           let r=2.48+.089*j*fade
           xyz.push(r*cos(a)+side*1.52,side*(.44*sin(a*2)+sin(a)*1.32)+j*fade*.048,1.65+1.29*sin(a))
           let f=(j>0?.24:1.64)*fade;rgb.push(C.r*f,C.g*f,C.b*f)
         }
         let u=i*2;if(i<n)id.push(u,u+1,u+2,u+1,u+3,u+2)
       }
       const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(id)
       return new T.Mesh(g,basic({vertexColors:true,blending:T.AdditiveBlending}))
     })
     const g=o.geometry
     o.position.set(x,y+1.66,z);o.rotation.y=yaw
     life(o,1.07,(o,t)=>{g.setDrawRange(0,6*Math.ceil(n*min(1,t*2.6+.16)));o.scale.setScalar(.37+.83*(1-(1-t)**4))
       o.rotation.y=yaw+side*sin(t*PI)*.34;o.rotation.z=side*(t-.5)*.45;o.material.opacity=(1-t*t)*.96;o.position.y=y+1.47+t*t*.88})
   }
 }
 function arc(x,y,z,yaw,type,range){
   let ult=type==='ult',rise=type==='rise'||type==='air',rev=type==='slash2',sweep=type==='slash3'||type==='guard'
   if(ult)twin(x,y,z,yaw)
   let rr=range||3.1,span=sweep?6.23:rise?3.4:3.98
   const key='arc-'+type+'-'+rr,n=120
   let tint=ult?0xc180ff:type==='guard'?0x6ffcff:type==='slash3'?0xffd597:0x8ccfff
   const m=take(key,()=>{
     const ps=[],uv=[],ids=[]
     let w=ult?.455:rise?.78:.56
     for(let i=0;i<=n;i++){
       let f=i/n,a=(f-.5)*span*(rev?-1:1),s=Math.pow(max(sin(f*PI),0),.58)
       for(let j of [-1,1]){
         let b=j*w*.59*(.035+.965*s),r=rr+b*.7,dx=sin(a)*r,dz=cos(a)*r,dy=1.15+b*.77+sin(a)*(rev?.48:-.32)
         if(rise){a=type==='air'?2.85-3.56*f:f*3.49-.53;dx=b*.7-.38;dz=cos(a)*r;dy=.58+sin(a)*r*.91}
         if(ult){a=f*2*PI;dx=sin(a)*r;dz=3.1+cos(a)*2.58;dy=.76+sin(2*a)*.53+b*.92}
         ps.push(dx,dy,dz);uv.push(f,j===-1?0:1)
       }
       if(i<n){let k=i*2;ids.push(k,k+1,k+2,k+1,k+3,k+2)}
     }
     let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids)
     let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{veil:{value:ult?.72:1},C:{value:new T.Color(tint)},paint:{value:brush},age:{value:0}},
      vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 v;uniform vec3 C;uniform sampler2D paint;uniform float age,veil;
       void main(){vec2 uv=v;float x=v.x;
        float noise=sin(x*32.+age*10.)*.015+sin(x*61.-age*7.)*.011+sin(x*13.)*.016;
        uv.y+=noise;vec4 p=texture2D(paint,uv);float taper=pow(max(.0,sin(x*3.14159)),.47);
        float y=(uv.y-.5)/(.42+.58*taper);
        float line=exp(-abs(y-.075)*50.)+exp(-abs(y-.178-noise)*88.)*.55;
        float flow=sin(y*154.+x*18.-age*7.)*.5+.5;
        float front=1.-smoothstep(.02,.16,x-(age*3.4));
        float fade=front*smoothstep(.01,.42,taper)*(1.-smoothstep(.27,.96,age))*(1.-smoothstep(.58,.98,age+.38*(1.-x)));
        vec3 rgb=p.rgb*mix(C,vec3(1.),flow*.33+.07)*(.58+flow*.49)+C*line*2.45;
        gl_FragColor=vec4(rgb,min(1.,p.a+line)*fade*veil);
        #include <colorspace_fragment>
       }`})
     return new T.Mesh(g,mat)
   })
   const g=m.geometry,ps=g.attributes.position.array
   m.material.uniforms.age.value=0
   hitLight.position.set(x+sin(yaw),y+1.1,z+cos(yaw));hitLight.color.setHex(tint);hitLight.intensity=ult?24:5.4
   for(let i=0;i<3;i++){
    const stroke=take(key+'-'+i,()=>{
      const verts=[]
      for(let j=0;j<=n;j++){let k=j*6,offset=.23+i*.24;verts.push(ps[k]+(ps[k+3]-ps[k])*offset,ps[k+1]+(ps[k+4]-ps[k+1])*offset,ps[k+2]+(ps[k+5]-ps[k+2])*offset)}
      let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      return new T.Line(geom,new T.LineBasicMaterial({color:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
    })
    const geom=stroke.geometry
    stroke.position.set(x,y+.12+i*.128,z)
    life(stroke,ult?1.14:.53,(o,t)=>{o.scale.setScalar(.71+.45*(1-(1-t)**3)+i*.035);o.rotation.y=yaw+(rise||ult?0:(rev?-1:1)*(t-.45)*.74);o.material.opacity=(1-t)*.74;geom.setDrawRange(0,Math.ceil((n+1)*min(1,t*3.3+.12)))})
   }
   m.position.set(x,y,z);m.renderOrder=4;m.rotation.y=yaw
   for(let i=0;i<30;i++){let a=yaw+(R()-.5)*span;burst(x+sin(a)*rr*.85,y+R()+.61,z+cos(a)*rr*.85,ult?0xc190ff:0xb5e7ff,2,.65)}
   life(m,ult?.98:rise?.49:.47,(o,t)=>{g.setDrawRange(0,6*Math.ceil(n*min(1,t*3.4+.16)));o.scale.setScalar(.67+.44*(1-(1-t)**3));o.material.uniforms.age.value=t;o.rotation.y=yaw+((rise||ult)?0:(rev?-1:1)*(t-.45)*.72);o.position.y=y+t*.12})
   flash(x,y+1.2,z,ult?0xca77ff:0x8fd6ff,ult?6:2.3)
 }
 function flash(x,y,z,c,s){const a=lightSpot(x,y,z,s,c,1);life(a,.31,(m,t)=>{m.material.opacity=(1-t)**2})}
 const cap=1350,pos=new Float32Array(cap*3),rgb=new Float32Array(cap*3),parts=Array.from({length:cap},()=>({age:-1,d:0,dx:0,dy:0,dz:0,r:0,g:0,b:0})),geom=new T.BufferGeometry()
 pos.fill(-999);geom.setAttribute('position',new T.BufferAttribute(pos,3));geom.setAttribute('color',new T.BufferAttribute(rgb,3))
 const sparks=new T.Points(geom,new T.PointsMaterial({vertexColors:true,size:.079,map:world.halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));sparks.frustumCulled=false;scene.add(sparks)
 let cursor=0,limit=0
 const tint=new T.Color()
 function burst(x,y,z,col,count=36,s=1){
  tint.setHex(col)
  for(let i=0;i<count;i++){
    const a=R()*PI*2,q=R()*4.2*s,j=cursor++%cap,k=j*3,p=parts[j]
    p.age=0;p.d=.3+R()*.61;p.dx=cos(a)*q;p.dy=(R()*4.9-.6)*s;p.dz=sin(a)*q
    p.r=tint.r;p.g=tint.g;p.b=tint.b
    pos[k]=x+R()*.28-.14;pos[k+1]=y;pos[k+2]=z+R()*.28-.14
    limit=max(limit,j+1)
  }
 }
 function update(dt){
  hitLight.intensity*=Math.exp(-dt*13)
  for(let i=live.length-1;i>=0;i--){
    const o=live[i];o.t+=dt
    if(o.t>o.d){recycle(o.m);live.splice(i,1)}
    else o.time(o.m,o.t/o.d)
  }
  if(limit===0)return
  let used=0
  for(let i=0;i<limit;i++){
   const p=parts[i];if(p.age<0)continue
   const k=i*3;p.age+=dt
   if(p.age>p.d){pos[k+1]=-999;p.age=-1;continue}
   used=i+1
   let l=(1-p.age/p.d)*2.6
   pos[k]+=dt*p.dx;pos[k+1]+=dt*p.dy;pos[k+2]+=dt*p.dz;p.dy-=dt*6.32;rgb[k]=p.r*l;rgb[k+1]=p.g*l;rgb[k+2]=p.b*l
  }
  limit=used;sparks.visible=used>0
  if(!used){cursor=0;return}
  geom.setDrawRange(0,used)
  geom.attributes.position.needsUpdate=geom.attributes.color.needsUpdate=true
 }
 // Prime materials and particle buffers without consuming game randomness.
 function prepare(){
   const source=R
   let seed=17
   R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   try{
     ring(0,0,0,1.5,0xffffff);wave(0,0,0,2,0x89fcda)
     strike(0,1,0,1,true);arc(0,0,0,0,'ult')
     update(.084)
   }finally{R=source}
   return ()=>{
     for(const {m} of live)recycle(m)
     live.length=limit=cursor=0
     for(const particle of parts)particle.age=-1
     sparks.visible=false
     pos.fill(-999);rgb.fill(0)
     geom.attributes.position.needsUpdate=geom.attributes.color.needsUpdate=true
     hitLight.intensity=0
   }
 }
 return {wave,strike,shadow,ring,burst,arc,flash,update,prepare}
}
