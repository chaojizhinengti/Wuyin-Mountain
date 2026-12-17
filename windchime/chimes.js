/* Wuyin Mountain · Wind chimes, cast bells and celadon under the original eaves. */
(function (root) {
  'use strict';
  const encoded = {"fish":[{"length":125757,"z":"@asset(chimes/01.bin)","n":3795,"tri":4470},{"length":29529,"z":"@asset(chimes/02.bin)","n":951,"tri":954}],"lotus":[{"length":129966,"z":"@asset(chimes/03.bin)","n":4110,"tri":4322},{"length":27256,"z":"@asset(chimes/04.bin)","n":892,"tri":858}],"lace":[{"length":167348,"z":"@asset(chimes/05.bin)","n":4952,"tri":6104},{"length":46748,"z":"@asset(chimes/06.bin)","n":1472,"tri":1564}],"thunder":[{"length":170501,"z":"@asset(chimes/07.bin)","n":5171,"tri":6020},{"length":34934,"z":"@asset(chimes/08.bin)","n":1142,"tri":1102}]};
  const textures = {"surface":"@asset(chimes/09-surface.webp)","relief":"@asset(chimes/10-relief.webp)","finish":"@asset(chimes/11-finish.webp)"};

  // RFC 1951 reader for the little-endian attribute streams.
  function unpack(record) {
    const data = atob(record.z);
    const bytes = new Uint8Array(data.length);
    for (let i = 0; i < data.length; ++i) bytes[i] = data.charCodeAt(i);
    const out = new Uint8Array(record.length);
    let pos = 0, offset = 0;
    function look(mask) {
      const i = pos >>> 3;
      return ((bytes[i] | bytes[i+1] << 8 | bytes[i+2] << 16) >>> (pos & 7)) & mask;
    }
    function pop(n) { const v = look((1 << n)-1); pos += n; return v; }
    function table(lengths) {
      const counts = new Uint16Array(16), first = new Uint16Array(16);
      let max = 1;
      for (const n of lengths) if (n) { ++counts[n]; if (n > max) max=n; }
      for (let i=2; i<=max; ++i) first[i]=(first[i-1]+counts[i-1])<<1;
      const dst = new Uint16Array(1<<max);
      for (let symbol=0; symbol<lengths.length; ++symbol) {
        const n=lengths[symbol]; if (!n) continue;
        let canonical=first[n]++, reverse=0;
        for(let j=0; j<n; ++j) { reverse=(reverse<<1)|(canonical&1); canonical>>>=1; }
        for(let k=reverse; k<dst.length; k+=1<<n) dst[k]=(symbol<<4)|n;
      }
      return dst;
    }
    function symbol(tree) {
      const pair = tree[look(tree.length-1)];
      if (!pair) throw Error('Invalid chime code');
      pos += pair & 15;
      return pair >>> 4;
    }
    const runs = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
    const order = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
    let last;
    do {
      last=pop(1);
      const kind=pop(2);
      let lit,dist;
      if (kind===0) {
        pos=(pos+7)&~7;
        const n=pop(16); pop(16);
        out.set(bytes.subarray(pos>>3,(pos>>3)+n),offset);
        offset+=n; pos+=n*8;
        continue;
      } else if (kind===1) {
        lit=table(Array.from({length:288},(_,k)=>k<144?8:k<256?9:k<280?7:8));
        dist=table(new Array(32).fill(5));
      } else if (kind===2) {
        const a=pop(5)+257, b=pop(5)+1, c=pop(4)+4;
        const widths=new Array(19).fill(0), lengths=[];
        for (let j=0; j<c; ++j) widths[order[j]]=pop(3);
        const ht=table(widths);
        while (lengths.length<a+b) {
          const t=symbol(ht);
          if (t<16) lengths.push(t);
          else {
            let n=t===16?pop(2)+3:t===17?pop(3)+3:pop(7)+11;
            const w=t===16?lengths[lengths.length-1]:0;
            while (n--) lengths.push(w);
          }
        }
        lit=table(lengths.slice(0,a)); dist=table(lengths.slice(a));
      } else throw Error('Invalid chime block');
      for (;;) {
        const v=symbol(lit);
        if (v<256) out[offset++]=v;
        else if (v===256) break;
        else {
          const i=v-257, n=i<8||i===28?0:(i>>>2)-1;
          const count=runs[i]+pop(n);
          const d=symbol(dist), bits=(d>>>1)-1;
          const back=d<4?d+1:(((d&1)+2)<<bits)+1+pop(bits);
          for(let j=0; j<count; ++j) {out[offset]=out[offset-back]; ++offset;}
        }
      }
    } while(!last);
    if (offset!==record.length) throw Error('Chime stream length mismatch');
    return out;
  }

  const linear = Float32Array.from({length:256}, (_,i)=>{
    const c=i/255; return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
  });


  const rig={"fish":{"title":"听潮悬鱼","hue":"#fe9350","pitch":932.33,"stop":0.268,"bob":0.348,"hammer":0.121,"vane":0.184,"joints":[["檐钉",-1,0,0,0],["鲤身",0,0,-0.069,0],["铃舌",1,-0.036,-0.529,0],["流苏",2,-0.036,-0.698,0],["分尾",1,0.148,-0.356,0]]},"lotus":{"title":"青釉莲铎","hue":"#7fdace","pitch":1174.66,"stop":0.244,"bob":0.318,"hammer":0.207,"vane":0.232,"joints":[["檐钉",-1,0,0,0],["莲盖",0,0,-0.069,0],["玉舌",1,0,-0.251,0],["荷叶",2,0,-0.544,0],["缨络",3,0,-0.778,0]]},"lace":{"title":"如意团花","hue":"#ffb260","pitch":1396.91,"stop":0.229,"bob":0.402,"hammer":0.122,"vane":0.128,"joints":[["檐钉",-1,0,0,0],["团花",0,0,-0.069,0],["铃舌",1,0,-0.59,0],["双穗",2,0,-0.766,0],["左铃",1,-0.155,-0.461,0],["右铃",1,0.155,-0.461,0]]},"thunder":{"title":"云雷塔铃","hue":"#ffa054","pitch":698.46,"stop":0.202,"bob":0.416,"hammer":0.318,"vane":0.221,"drop":0.142,"joints":[["檐钉",-1,0,0,0],["飞檐",0,0,-0.211,0],["铜舌",1,0,-0.434,0],["风板",2,0,-0.852,0],["山穗",3,0,-1.104,0]]}}, layout={"inn":[{"kind":"fish","x":-3.030921,"y":3.306007,"z":5.1269,"yaw":0,"scale":1.04},{"kind":"lace","x":3.030921,"y":3.306011,"z":5.1269,"yaw":0,"scale":1},{"kind":"lotus","x":-6.49483,"y":3.549055,"z":5.1269,"yaw":0,"scale":0.954},{"kind":"lotus","x":6.49483,"y":3.549054,"z":5.1269,"yaw":0,"scale":0.954}],"pavilion":[{"kind":"lotus","x":1.347261,"y":3.204171,"z":3.53323,"yaw":0,"scale":0.91},{"kind":"lace","x":3.53323,"y":3.204171,"z":-1.347261,"yaw":1.570796,"scale":0.88},{"kind":"lotus","x":-1.347261,"y":3.204171,"z":-3.53323,"yaw":3.141593,"scale":0.91}],"tower":[{"kind":"thunder","x":-4.23087,"y":4.226117,"z":4.73674,"yaw":0,"scale":1.12},{"kind":"thunder","x":4.23087,"y":4.221481,"z":4.73674,"yaw":0,"scale":1.12},{"kind":"thunder","x":4.23087,"y":4.226117,"z":-4.73674,"yaw":3.141593,"scale":1.12},{"kind":"thunder","x":-4.23087,"y":4.221481,"z":-4.73674,"yaw":3.141593,"scale":1.12}]};
  // The same fixed-step pendulum solver drives the game and Blender key samples.
function makeChimeMotion(spec,point,scale,yaw){
  const {sin,cos,sqrt,exp}=Math;
  const sat=x=>x<0?0:x>1?1:x;
  const C=cos(yaw),S=sin(yaw),seed=point.x*1.787+point.z*1.125+point.y*.114;
  const shift=point.x*.147+point.z*.083;
  const fish=point.kind==='fish',lace=point.kind==='lace',lotus=point.kind==='lotus';
  const drag=fish?1.14:lace?.964:lotus?1.082:.938;
  const drive=fish?.462:lace?.561:lotus?.4:.684;
  const exposure=1+.135*sin(seed*.851);
  const L=spec.bob*scale,H=spec.hammer*scale,F=spec.vane*scale;
  const kb=9.81/L,kh=9.81/H,kf=9.81/F,limit=spec.stop;
  const lever=(spec.joints[1][3]-spec.joints[2][3])/spec.hammer;
  const step=1/120,rot=new Float32Array(3*spec.joints.length);
  // Body pitch/roll, internal clapper relative to the shell and the vane below.
  let a=0,b=0,va=0,vb=0,u=0,v=0,du=0,dv=0,m=0,n=0,dm=0,dn=0;
  let twist=0,spin=0,armed=true,time=NaN,impact=0,hit=-Infinity;
  function solve(t,rain,night,audible){
    const gust=Math.max(0,sin(.833*t+shift)+.56*sin(1.811*t+seed))**2;
    const wave=.43+.264*sin(1.116*t+shift)+.117*sin(3.12*t+seed)+.172*sin(4.9*t+1.96*shift)+.582*gust;
    const strength=drag*exposure*(1+.67*rain-.21*night);
    // Coherent wind in world space. A small high-frequency term agitates
    // the thin vane but the heavier casting filters it out.
    const wx=strength*(wave*.92+.214*cos(2.272*t+.085*seed)+.092*sin(6.117*t+seed));
    const wz=strength*(.491*wave+.368*sin(1.604*t+shift)+.156*cos(4.59*t+seed));
    const x=-(S*wx+C*wz),z=C*wx-S*wz;
    const ax=kb*(.084*x-sin(a))-(1.87+.52*rain)*va;
    const az=kb*(.084*z-sin(b))-(1.87+.52*rain)*vb;
    va+=ax*step;vb+=az*step;a+=va*step;b+=vb*step;
    // The upper eye meets its eyelet at about 25 degrees.
    const tilt=a*a+b*b;
    if(tilt>.437*.437){
      const ratio=.437/sqrt(tilt);
      a*=ratio;b*=ratio;
      const outward=Math.max(0,(va*a+vb*b)/(.437*.437));
      va-=1.14*a*outward;vb-=1.14*b*outward;
    }
    const vaneX=.183*x+.063*sin(t*7.74+seed)*strength;
    const vaneZ=.197*z+.072*cos(t*6.46+seed)*strength;
    const d=1.31+.375*rain;
    // Wet fibres weigh down the vane. The lighter, drier silk moves freely at night.
    const sail=drive*(1+.096*night)/(1+.318*rain);
    // Tangential acceleration of the moving clapper pin enters the second
    // pendulum. Use relative angles since it is a child of the bell shell.
    du+=step*(kh*(sail*vaneX-sin(a+u))+1.71*m-d*du-(1+lever*cos(u))*ax-lever*va*va*sin(u));
    dv+=step*(kh*(sail*vaneZ-sin(b+v))+1.71*n-d*dv-(1+lever*cos(v))*az-lever*vb*vb*sin(v));
    u+=du*step;v+=dv*step;
    const r2=u*u+v*v;
    if(r2>limit*limit){
      const r=sqrt(r2),nx=u/r,nz=v/r;
      const along=du*nx+dv*nz;
      u=nx*limit;v=nz*limit;
      if(along>0){
        const impulse=along*(1.36-.12*rain);
        du-=impulse*nx;dv-=impulse*nz;
        va+=impulse*nx*.037;vb+=impulse*nz*.037;
        if(armed&&along>.29&&t-hit>1.04){
          impact=sat((along-.12)*.63);
          hit=t;
          if(audible){
            point.serial++;point.time=t;
            point.strength=Math.min(1,.12+.86*impact);
          }
        }
      }
      armed=false;
    } else if(r2<.68*limit*limit)armed=true;
    impact*=exp(-10.2*step);
    dm+=step*(kf*(vaneX-sin(a+u+m))-3.54*dm-.73*du);
    dn+=step*(kf*(vaneZ-sin(b+v+n))-3.54*dn-.73*dv);
    m+=dm*step;n+=dn*step;
    const r=m*m+n*n;
    if(r>.501*.501){const s=.501/sqrt(r);m*=s;n*=s;dm*=.85;dn*=.85;}
    spin+=step*((.193*z+.227*sin(.817*t+shift)-twist)*9.4-2.49*spin);
    twist+=spin*step;
  }
  function update(t,dt,rain,night,audible=true){
    // Do not replay off-screen strikes or create an audio burst on a camera cut.
    if(!Number.isFinite(time)||t<time-step||t-time>.34){
      a=b=va=vb=u=v=du=dv=m=n=dm=dn=twist=spin=impact=0;armed=true;hit=-Infinity;
      time=t-1.4;
      for(let i=0;i<168;i++)solve(time+=step,rain,night,false);
      time=t;
    }
    while(time+step<=t+1e-7)solve(time+=step,rain,night,audible);
    rot[3]=a;rot[4]=twist;rot[5]=b;
    rot[6]=u;rot[8]=v;
    rot[9]=m;rot[10]=twist*.735+.102*sin(2.18*t+seed);rot[11]=n;
    if(fish){rot[12]=.092*m;rot[13]=-.41*m+.088*sin(t*2.73+shift);rot[14]=.073*n;}
    else if(lace){
      rot[12]=.431*u+.042*sin(t*4.81+seed);rot[14]=.522*v-.064*cos(t*4.06+seed);
      rot[15]=.516*u-.049*cos(t*4.74+seed);rot[17]=.397*v+.069*sin(t*4.91+seed);
    }else{
      rot[12]=-.368*m+.067*sin(t*5.11+seed);
      rot[14]=-.413*n+.064*sin(t*4.71+shift);
    }
    return impact;
  }
  return {update,rot};
}

  function unroll(T,kind,lod) {
    const rec=encoded[kind][lod], data=unpack(rec);
    const header=new DataView(data.buffer);
    const n=header.getUint32(0,true), total=header.getUint32(4,true)+header.getUint32(8,true);
    if(!n||n>65535||n!==rec.n||total!==rec.tri*3||12+19*n+4*total!==data.length)throw Error('Invalid chime header');
    const p=new Float32Array(n*3), normal=new Int8Array(n*3), uv=new Uint16Array(n*2), rgb=new Float32Array(n*3);
    const pulse=new Uint8Array(n*2), joint=new Uint8Array(n*4), weight=new Uint8Array(n*4), idx=new Uint16Array(total);
    for(let i=0;i<n;++i){
      const j=12+i;
      for(let c=0;c<3;++c){
        const k=j+2*c*n;
        p[i*3+c]=((data[k]<<16|data[k+n]<<24)>>16)/24576;
        normal[i*3+c]=data[j+(10+c)*n];
        rgb[i*3+c]=linear[data[j+(13+c)*n]];
      }
      uv[i*2]=data[j+6*n]|data[j+7*n]<<8;
      uv[i*2+1]=data[j+8*n]|data[j+9*n]<<8;
      pulse[i*2]=data[j+16*n];pulse[i*2+1]=data[j+17*n];
      joint[i*4]=data[j+18*n];weight[i*4]=255;
    }
    for(let i=0,a=0;i<total;++i){
      const k=12+19*n+i;
      const zig=data[k]|data[k+total]<<8|data[k+total*2]<<16|data[k+total*3]<<24;
      a+=(zig>>>1)^-(zig&1);
      if(a<0||a>=n)throw Error('Invalid chime index');
      idx[i]=a;
    }
    const g=new T.BufferGeometry();
    g.name='鸣檐 · '+kind+' · '+(lod?'远':'近');
    for(const [name,values,size,norm] of [['position',p,3],['normal',normal,3,true],['uv',uv,2,true],
      ['color',rgb,3],['pulse',pulse,2,true],['skinIndex',joint,4],['skinWeight',weight,4,true]]){
      g.setAttribute(name,new T.BufferAttribute(values,size,!!norm));
    }
    g.setIndex(new T.BufferAttribute(idx,1));
    g.computeBoundingSphere();
    return g;
  }


  function assemble(T,name,lod,source){
    const parts=layout[name],batches=[];
    let total=0,n=0,offset=0;
    for(const part of parts){
      const g=source(part.kind,lod);
      batches.push({part,g,first:n,offset});
      n+=g.attributes.position.count;
      total+=g.index.count;
      offset+=rig[part.kind].joints.length;
    }
    if(n>=65536)throw Error('Too many corners for 16-bit index buffer');
    const out=new T.BufferGeometry(),idx=new Uint16Array(total);
    out.name='鸣檐 · '+name+' · '+(lod?'远':'近');
    for(const [key,sample] of Object.entries(batches[0].g.attributes))
      out.setAttribute(key,new T.BufferAttribute(new sample.array.constructor(n*sample.itemSize),sample.itemSize,sample.normalized));
    const attrs=out.attributes;
    let dst=0;
    for(let k=0;k<batches.length;k++){
      const {g,part,first,offset}=batches[k],data=g.attributes;
      const {x,y,z,scale:s,yaw}=part,C=Math.cos(yaw),S=Math.sin(yaw);
      for(const name of ['uv','color','skinWeight'])attrs[name].array.set(data[name].array,first*data[name].itemSize);
      for(let j=0;j<data.position.count;j++){
        const i=first+j,px=data.position.getX(j),py=data.position.getY(j),pz=data.position.getZ(j);
        attrs.position.setXYZ(i,x+s*(C*px+S*pz),y+s*py,z+s*(-S*px+C*pz));
        const nx=data.normal.getX(j),ny=data.normal.getY(j),nz=data.normal.getZ(j);
        attrs.normal.setXYZ(i,C*nx+S*nz,ny,-S*nx+C*nz);
        attrs.skinIndex.setX(i,offset+data.skinIndex.getX(j));
        attrs.pulse.setXY(i,data.pulse.getX(j),k/3);
      }
      for(let j=0;j<g.index.count;j++)idx[dst++]=first+g.index.array[j];
    }
    out.setIndex(new T.BufferAttribute(idx,1));out.computeBoundingSphere();
    return out;
  }
  function metal(T,weather,shader){
    const m=new T.MeshStandardMaterial({name:'鸣檐 · 錾铜与青釉',vertexColors:true,roughness:.48,metalness:.38,side:T.DoubleSide});
    m.customProgramCacheKey=()=> 'ford-eave-chime-1';
    m.onBeforeCompile=s=>{
      s.uniforms.eaveWeather={value:weather};
      s.uniforms.eaveFade=shader.fade;
      s.uniforms.eaveStrike=shader.strike;
      const common='varying vec2 chimeState;\n';
      s.vertexShader=common+'attribute vec2 pulse;uniform vec4 eaveStrike;\n'+s.vertexShader.replace('#include <begin_vertex>',[
        '#include <begin_vertex>',
        'float ripple=pulse.y<.16?eaveStrike.x:(pulse.y<.5?eaveStrike.y:(pulse.y<.84?eaveStrike.z:eaveStrike.w));',
        'chimeState=vec2(pulse.x*2.,ripple);'
      ].join('\n'));
      s.fragmentShader=common+'uniform vec4 eaveWeather;uniform float eaveFade;\n'+s.fragmentShader
        .replace('#include <clipping_planes_fragment>',[
          '#include <clipping_planes_fragment>',
          'if(eaveFade<.999 && fract(52.982*(fract(dot(gl_FragCoord.xy,vec2(.06711,.005838)))))>eaveFade)discard;'
        ].join('\n'))
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=1.-.353*eaveWeather.x;')
        .replace('#include <opaque_fragment>',[
          'float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.54);',
          'float bellGlow=.713+eaveWeather.y*1.17+.34*chimeState.y;',
          'outgoingLight+=diffuseColor.rgb*(chimeState.x*bellGlow+.043+.036*eaveWeather.y);',
          'outgoingLight+=vec3(.046,.101,.153)*rim*(.137+.51*eaveWeather.y+.26*eaveWeather.x);',
          'outgoingLight+=vec3(.157,.083,.026)*rim*chimeState.y;',
          '#include <opaque_fragment>'
        ].join('\n'));
    };
    return m;
  }
  root.FordChimes=function FordChimes(T,scene,land,opt={}){
    const weather=opt.weather||new T.Vector4(),cam=opt.camera;
    const root=new T.Group(),points=[],sites=[],buffers=new Map(),raw=new Map(),images={};
    const stats={sites:0,count:0,draws:0,near:0,triangles:0,rings:0};
    root.name='鸣檐 · 悬鱼、莲铎与塔铃';
    scene.add(root);
    function source(kind,lod){
      const tag=kind+lod;
      if(!raw.has(tag))raw.set(tag,unroll(T,kind,lod));
      return raw.get(tag);
    }
    function geometry(name,lod){
      const tag=name+lod;
      if(!buffers.has(tag))buffers.set(tag,assemble(T,name,lod,source));
      return buffers.get(tag);
    }
    for(const [site,x,z,y,yaw,k] of land.places||[]){
      if(!Object.prototype.hasOwnProperty.call(layout,site))continue;
      const list=[],palette=[],parent=new T.Group();
      const controls={fade:{value:1},strike:{value:new T.Vector4(0,0,0,0)}};
      const mesh=new T.SkinnedMesh(geometry(site,1),metal(T,weather,controls));
      mesh.name='檐下 · '+site;
      mesh.userData.noShade=true;
      mesh.castShadow=false;mesh.receiveShadow=true;
      mesh.boundingSphere=mesh.geometry.boundingSphere.clone();
      mesh.boundingSphere.radius+=.903;
      for(const part of layout[site]){
        const kind=part.kind,def=rig[kind],scale=k*part.scale;
        const pivot=new T.Group(),bones=[];
        pivot.position.set(part.x,part.y,part.z);pivot.rotation.y=part.yaw;
        pivot.scale.setScalar(part.scale);
        mesh.add(pivot);
        for(const [name,j,px,py,pz] of def.joints){
          const bone=new T.Bone();bone.name=kind+' · '+name;
          const p=j>=0?def.joints[j]:null;
          bone.position.set(px-(p?p[2]:0),py-(p?p[3]:0),pz-(p?p[4]:0));
          (j>=0?bones[j]:pivot).add(bone);
          bones.push(bone);palette.push(bone);
        }
        const c=Math.cos(yaw),s=Math.sin(yaw),A=yaw+part.yaw;
        const ax=x+k*(part.x*c+part.z*s),az=z+k*(part.z*c-part.x*s),ay=y-.025+part.y*k;
        const point={id:points.length,site,kind,x:ax+scale*def.joints[2][2]*Math.cos(A),
          y:ay+scale*(def.joints[2][3]-def.hammer),z:az-scale*def.joints[2][2]*Math.sin(A),
          anchor:new T.Vector3(ax,ay,az),pitch:def.pitch/Math.sqrt(scale),serial:0,time:-1,strength:0};
        points.push(point);
        list.push({point,bones,sim:makeChimeMotion(def,point,scale,A)});
      }
      // Rest pose lives in one local building space. All four castings can use one draw.
      mesh.updateMatrixWorld(true);
      mesh.bind(new T.Skeleton(palette));
      parent.name='鸣檐 / '+site;parent.position.set(x,y-.025,z);parent.rotation.y=yaw;parent.scale.setScalar(k);
      parent.add(mesh);root.add(parent);parent.visible=false;
      sites.push({site,x,z,list,parent,mesh,controls,near:false,d:Infinity,quality:0});
    }
    stats.sites=sites.length;stats.count=points.length;
    function texture(key){
      if(typeof Image==='undefined')return Promise.resolve();
      return new Promise((resolve,reject)=>{
        const image=new Image();
        image.onload=()=>{
          const tex=new T.Texture(image);tex.name='鸣檐 · '+key;tex.anisotropy=4;
          if(key==='surface')tex.colorSpace=T.SRGBColorSpace;
          tex.needsUpdate=true;images[key]=tex;resolve();
        };
        image.onerror=()=>reject(Error('檐铃材质读取失败 '+key));
        image.src='data:image/webp;base64,'+textures[key];
      });
    }
    const ready=Promise.all(Object.keys(textures).map(texture)).then(()=>{
      if(!images.surface)return;
      for(const {mesh} of sites){
        const m=mesh.material;
        m.map=images.surface;m.normalMap=images.relief;m.normalScale.set(.621,.621);
        m.roughnessMap=m.metalnessMap=images.finish;m.roughness=.965;m.metalness=.813;
        m.needsUpdate=true;
      }
    });
    const nearRadius=[6.7,9.9,13.2],farRadius=[15.8,20.6,25.7],candidates=[];
    function update(x,z,t=0,q=1,dt=1/60,force=false){
      q=q<1?0:q>=2?2:1;
      const limit=farRadius[q],rain=weather.x,night=weather.y;
      const px=cam?.position.x??x,pz=cam?.position.z??z,py=cam?.position.y;
      candidates.length=0;stats.draws=stats.near=stats.triangles=0;
      for(const g of sites){
        let min=Infinity;
        for(const {point:p} of g.list){
          const dy=py===undefined?0:py-p.y;
          min=Math.min(min,(px-p.x)**2+dy*dy+(pz-p.z)**2);
        }
        g.d=Math.sqrt(min);
        g.parent.visible=false;
        if(g.d<limit&&Math.hypot(x-g.x,z-g.z)<(g.site==='tower'?1.37:1)*[36.5,57.4,90][q])candidates.push(g);
      }
      candidates.sort((a,b)=>a.d-b.d);
      for(const g of candidates){
        if(stats.draws>=3)break;
        const {mesh,list,controls,site,d}=g;
        let near=d<nearRadius[q]+(g.near?.419:-.419);
        let geo=geometry(site,near?0:1);
        if(near&&stats.triangles+geo.index.count/3>30000){near=false;geo=geometry(site,1);}
        if(stats.triangles+geo.index.count/3>30000)continue;
        g.near=near;g.parent.visible=true;
        if(mesh.geometry!==geo)mesh.geometry=geo;
        ++stats.draws;stats.near+=+near;stats.triangles+=geo.index.count/3;
        const f=Math.min(1,(limit-d)/4.7);
        controls.fade.value=f*f*(3.-2.*f);
        for(let i=0;i<list.length;i++){
          const {point,bones,sim}=list[i],serial=point.serial;
          const audible=(point.x-x)**2+(point.z-z)**2<17*17;
          controls.strike.value.setComponent(i,sim.update(t,dt,rain,night,audible));
          if(point.serial!==serial)++stats.rings;
          const r=sim.rot;
          for(let j=1;j<bones.length;j++)bones[j].rotation.set(r[3*j],r[3*j+1],r[3*j+2],'ZYX');
        }
      }
    }
    function dispose(){
      root.removeFromParent();
      for(const g of sites){g.mesh.skeleton.dispose();g.mesh.material.dispose();}
      for(const data of [buffers,raw])for(const geometry of data.values())geometry.dispose();
      for(const tex of Object.values(images))tex.dispose();
      sites.length=points.length=0;buffers.clear();raw.clear();
    }
    return {root,ready,update,points,stats,dispose};
  };
})(window);
