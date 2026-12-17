'use strict'
// Twins of the night seal. The same Blender wing shapes fly in the
// companion ability and in the closing shot, at different real-world scales.
window.FordPact=function(T,scene,land,opt,source){
 const {sin,cos,PI,pow,sqrt,hypot,atan2,min,max,abs}=Math
 const smooth=t=>t*t*(3-2*t),unit=t=>min(1,max(0,t)),ease=t=>smooth(unit(t))
 const root=new T.Group();scene.add(root);root.name='合印 · 归燕';root.visible=false
 const colors=[new T.Color(.068,.692,1.18),new T.Color(1.09,.497,.145)]
 const uniforms={age:{value:0},amount:{value:0},map0:{value:opt.tex.breeze},motif:{value:null},scale:{value:1}}
 function shade(opts){
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,blending:T.AdditiveBlending,...opts})
    m.forceSinglePass=true
    return m
 }
 function strokeMap(){
    const pad=document.createElement('canvas')
    pad.width=pad.height=1024
    const g=pad.getContext('2d')
    g.translate(512,512);g.strokeStyle='#ffffff';g.fillStyle='#ffffff';g.lineJoin='round';g.lineCap='round'
    function arc(x,y,r,a=0,b=2*PI,w=2.43){
       g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()
    }
    function point(x,y,h,v){
       g.beginPath();g.moveTo(x,y-v);g.lineTo(x+h,y);g.lineTo(x,y+v);g.lineTo(x-h,y);g.closePath();g.fill()
    }
    arc(0,0,458,0,PI*2,3.57)
    arc(0,0,433,0,PI*2,1.69)
    for(let i=0;i<32;i++){
       g.save();g.rotate(i*PI/16)
       point(0,446,i%4===0?10:4.7,i%4===0?18:9)
       if(i%4===0){
         g.lineWidth=2.12
         for(let sign of [-1,1]){
           g.save();g.scale(sign,1)
           g.beginPath();g.moveTo(2,428);g.bezierCurveTo(39,377,105,411,135,391)
           g.bezierCurveTo(121,383,113,384,93,388)
           g.bezierCurveTo(101,356,59,361,48,383)
           g.bezierCurveTo(62,367,83,374,75,386)
           g.bezierCurveTo(64,399,24,392,2,428);g.stroke()
           g.restore()
         }
         g.beginPath();g.moveTo(-23,422);g.lineTo(0,392);g.lineTo(23,422);g.stroke()
         g.beginPath();g.moveTo(-11,421);g.lineTo(0,406);g.lineTo(11,421);g.stroke()
       }
       g.restore()
    }
    // The negative space between two ink swallows forms the seal.
    for(let h=0;h<2;h++){
       g.save();g.rotate(h*PI)
       arc(0,0,328,-1.04,.827,2.13);arc(0,0,317,-.99,.324,1.66)
       g.beginPath();g.moveTo(116,-208);g.bezierCurveTo(212,-189,265,-108,259,-18)
       g.bezierCurveTo(270,8,283,40,263,92);g.lineTo(246,140)
       g.lineTo(234,118);g.bezierCurveTo(177,182,45,141,25,43)
       g.bezierCurveTo(79,110,132,82,174,51);g.lineTo(113,-4)
       g.lineTo(193,28);g.lineTo(197,-63);g.lineTo(221,-12)
       g.bezierCurveTo(228,-88,183,-159,116,-208);g.closePath()
       g.lineWidth=4.3;g.stroke();g.save()
       g.globalAlpha=.13;g.fill();g.clip()
       for(let j=0;j<9;j++){
          const f=j/8
          g.globalAlpha=.81-.49*f
          g.lineWidth=1.81+.71*f
          g.beginPath();g.moveTo(251-24*f,89-18*f)
          g.bezierCurveTo(283-76*f,-48,201+71*f,-205,59+206*f,-215);g.stroke()
          g.beginPath();g.moveTo(259,93-7*f)
          g.bezierCurveTo(191,131-46*f,122,147-69*f,2,26-12*f);g.stroke()
       }
       g.restore();point(254,82,4,6)
       for(let j=0;j<3;j++)arc(11,34,102+27*j,-2.7,-1.34,.95+j*.72)
       g.restore()
    }
    point(0,0,13,41);point(0,0,44,9)
    const map=new T.CanvasTexture(pad)
    map.anisotropy=2;return map
 }
 uniforms.motif.value=strokeMap()
 const grid=32
 const disk=new T.Mesh(new T.PlaneGeometry(1,1,grid,grid),shade({
    name:'澄金 · 返照',polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
       uniform float age,amount;uniform sampler2D motif,map0;
       varying vec2 v;
       void main(){
          vec2 p=v*2.-1.;
          float r=length(p);
          if(r>1.)discard;
          float z=age*.68-.24;
          mat2 spin=mat2(cos(z),-sin(z),sin(z),cos(z));
          float q=smoothstep(.0,.41,age);
          float path=smoothstep(.23,.8,age);
          float noise=texture2D(map0,v*3.722+vec2(age*.167,-age*.18)).b;
          vec2 f=spin*p;
          float ink=texture2D(motif,f*.5+.5).a;
          float glow=exp(-abs(r-.876)*10.)*.27+exp(-abs(r-.633)*24.)*.103;
          float seek=1.-smoothstep(.0,.21,r-q*1.38);
          float core=exp(-abs(r-.867*q)*38.)*(1.-q*.39);
          float border=1.-smoothstep(.919,1.,r);
          vec3 a=mix(vec3(.09,.42,1.),vec3(.83,.238,.827),p.x*.58+.57);
          vec3 tint=mix(vec3(1.,.662,.21),vec3(1.21,1.39,1.54),path);
          vec3 light=(a*(glow+core*(.32+.8*noise)) + tint*ink*seek*(.247+noise*.294));
          gl_FragColor=vec4(light*1.33,amount*border);
          #include <colorspace_fragment>
       }
    `}))
 disk.frustumCulled=false;disk.renderOrder=2;root.add(disk)
 function footprint(p,r){
    const pos=disk.geometry.attributes.position
    for(let j=0,k=0;j<=grid;j++)for(let i=0;i<=grid;i++,k++){
       const x=p.x+(i/grid*2-1)*r,z=p.z+(j/grid*2-1)*r
       pos.setXYZ(k,x,land.walk(x,z)+.06,z)
    }
    pos.needsUpdate=true
 }
 const marks=[],plume=new T.BufferGeometry()
 const ready=(async()=>{
    const raw=atob(source.stream)
    const bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
    const body=await new Response(stream).arrayBuffer()
    const {n,t}=source
    if(body.byteLength!==n*22+t*2)throw Error('燕羽数据不全')
    let k=0
    for(const attr of ['position','skyward','earthward']){
       const positions=new Int16Array(body,k,n*3);k+=n*6
       const p=new Float32Array(positions.length)
       for(let i=0;i<p.length;i++)p[i]=positions[i]/31000
       plume.setAttribute(attr,new T.BufferAttribute(p,3))
    }
    plume.setAttribute('plumage',new T.BufferAttribute(new Uint8Array(body,k,4*n),4,true));k+=4*n
    plume.setIndex(new T.BufferAttribute(new Uint16Array(body,k,t),1))
    plume.computeVertexNormals();plume.computeBoundingSphere()
 })()
 for(let j=0;j<2;j++){
    const bird=new T.Mesh(plume,shade({
      name:'归燕 · 点翠',blending:T.NormalBlending,uniforms:{color:{value:colors[j]},wing:{value:0},power:{value:0},fade:{value:0}},
      vertexShader:`
        attribute vec4 plumage;attribute vec3 skyward,earthward;
        uniform float wing;varying vec3 pigment,vNormal,eyePosition;
        void main(){
           vec3 p=mix(position,wing>0.?skyward:earthward,abs(wing));
           vec4 q=modelViewMatrix*vec4(p,1.);
           vNormal=normalMatrix*normal;
           pigment=plumage.rgb;
           eyePosition=-q.xyz;
           gl_Position=projectionMatrix*q;
        }`,
      fragmentShader:`
        varying vec3 pigment,vNormal,eyePosition;
        uniform vec3 color;uniform float power,fade;
        void main(){
          vec3 n=normalize(vNormal+vec3(.00001));
          float edge=1.-abs(dot(n,normalize(eyePosition)));
          vec3 coat=mix(pigment,color*(pigment.b*1.08+.126)+pigment*.31,power);
          vec3 spec=color*(.32+.89*edge*edge)*power+.32*pigment*max(0.,n.y);
          gl_FragColor=vec4(coat+spec,fade);
          #include <colorspace_fragment>
        }`}))
    bird.frustumCulled=false;bird.renderOrder=6;bird.name=j?'月泠 · 归燕':'沈砚 · 归燕'
    root.add(bird);marks.push(bird)
 }
 const segments=57,cross=4,plaits=6,xyz=new Float32Array((segments+1)*cross*3*plaits),uv=[],idx=[],tone=[]
 for(let j=0;j<plaits;j++)for(let n=0;n<=segments;n++)for(let k=0;k<cross;k++){
    const a=j*(segments+1)*cross+n*cross+k
    uv.push(n/segments,k/(cross-1))
    tone.push(j%2,j>>1)
    if(n<segments&&k<cross-1)idx.push(a,a+1,a+cross,a+1,a+cross+1,a+cross)
 }
 const cloth=new T.BufferGeometry()
 cloth.setIndex(idx);cloth.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage))
 cloth.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cloth.setAttribute('dye',new T.Float32BufferAttribute(tone,2))
 const ribbons=new T.Mesh(cloth,shade({
   name:'云丝 · 残影',
   vertexShader:`attribute vec2 dye;varying vec4 v;void main(){v=vec4(uv,dye);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
      uniform float age,amount,scale;
      uniform sampler2D map0;
      varying vec4 v;
      void main(){
         float y=(v.y-.5)*2.;
         vec2 flow=texture2D(map0,vec2(v.x*.86-age*.53,.075*v.y+v.z*.37)).rb;
         float wide=flow.y*.35+.89;
         float middle=1.-smoothstep(.01,wide,abs(y));
         float fine=exp(-abs(y+flow.x*.184-.1)*32.);
         float brush=smoothstep(.17,.69,flow.r+.33*middle);
         float head=1.-smoothstep(.82,1.,v.x);
         vec3 dye=mix(vec3(.07,.503,1.26),vec3(1.23,.49,.103),v.z);
         vec3 light=dye*(.16*middle+fine*1.51+middle*middle*.71*brush)+vec3(.73,.917,1.)*fine*1.03;
         gl_FragColor=vec4(light,(1.-v.x)*head*amount*scale/(1.+v.w*.63));
         #include <colorspace_fragment>
      }`}))
 ribbons.frustumCulled=false;ribbons.renderOrder=4;ribbons.name='随影';root.add(ribbons)
 const A=new T.Vector3(),B=new T.Vector3(),P=new T.Vector3(),Q=new T.Vector3(),R=new T.Vector3()
 const origin=new T.Vector3(),offset=new T.Vector3()
 let age=0,span=1,effect='',facing=0
 function start(p,q,what='union'){
    effect=what;age=0;span=what==='return'?4.44:what==='guard'?1.097:1.57
    A.set(p.x,p.h+1.08,p.z);B.set(q.x,q.h+1.14,q.z)
    facing=p.target??p.yaw
    root.visible=true
    disk.visible=what==='union'
    if(disk.visible)footprint(p,6.58)
    uniforms.scale.value=what==='return'?.32:what==='guard'?.85:1.
 }
 function stop(){root.visible=false;effect='';age=0}
 function locate(u,j,dst){
    const side=j?-1:1
    if(effect==='return'){
       dst.lerpVectors(j?B:A,origin.set(1.4+side*2.75,41.6+side*.36,-124.2),u)
       dst.y+=.84*(1.-u)+sin(PI*u)*.309+.239*sin(8.3*u+j)
       dst.x+=side*1.26*(1.-u)+sin(PI*u)*side*1.323+.57*sin(9.1*u+j)
       return dst
    }
    if(effect==='guard'){
       dst.lerpVectors(j?B:A,j?A:B,ease(u))
       const k=sin(PI*u)
       dst.x+=side*k*1.076;dst.z+=side*.42*k*cos(7.71*u);dst.y+=k*(1.022+.42*side)
       return dst
    }
    const a=facing+side*(-1.88+u*7.52),r=1.21+ease(u*3.33)*1.68+.954*sin(PI*u)+2.41*ease((u-.64)*3.)
    const rise=1.2+.71*sin(u*PI*2)+1.51*ease((u-.73)*4.)+.26*side
    offset.set(sin(a)*r,rise,cos(a)*r)
    offset.x+=sin(facing-.016)*1.98
    offset.z+=cos(facing-.016)*1.98
    dst.copy(A).add(offset)
    dst.lerp(j?B:A,1.-ease(u*4.58))
    return dst
 }
 function update(dt){
    if(!effect)return
    age+=dt
    const u=unit(age/span)
    if(u>=1){stop();return}
    const home=effect==='return',guard=effect==='guard'
    const weight=ease(u*9.5)*ease((1.-u)*3.74)
    uniforms.age.value=u;uniforms.amount.value=weight
    for(let j=0;j<2;j++){
       const b=marks[j]
       locate(u,j,b.position);locate(min(.9999,u+.022),j,Q);b.lookAt(Q)
       b.rotateZ((j?-1:1)*(home?.162*sin(age*2.95):.319+.46*sin(12.26*u)))
       b.scale.setScalar((home?.381:guard?.50:.80)*(.41+.59*weight))
       const uni=b.material.uniforms
       uni.power.value=home?.38:.95
       uni.fade.value=min(1,weight*1.87)
       uni.wing.value=sin(age*(home?28.4:22.26)+j*1.49)*.958
    }
    const length=home?.062:guard?.324:.343
    for(let j=0,k=0;j<plaits;j++){
       const apart=j>>1,half=j%2
       const w=(home?.041:guard?.136:.253)/(1.+apart*.92)
       for(let i=0;i<=segments;i++){
          const r=i/segments,v=max(0,u-length*r),turn=1.13*age+v*5.18+half*PI+apart*.74
          locate(v,half,P)
          const gap=apart===0?0:(apart===1?-1:1)*(w*3.07*(1-.88*r))
          for(let a=0;a<cross;a++){
             const off=gap+(a/(cross-1)*2-1)*w*(1.-.86*r)
             xyz[k++]=P.x+off*sin(turn)
             xyz[k++]=P.y+off*cos(1.41*turn)
             xyz[k++]=P.z+off*.93*cos(turn)
          }
       }
    }
    cloth.attributes.position.needsUpdate=true
 }
 return {root,ready,start,stop,update,get active(){return effect}}
}
