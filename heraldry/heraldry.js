/* Wuyin Mountain · The Hunt. Three sets of fitted collars, masks, horns and sacred chimes. */
(function (root) {
  'use strict';
  const encoded = {"small":[{"length":145921,"z":"@asset(heraldry/01.bin)","n":4183,"tri":5536},{"length":38403,"z":"@asset(heraldry/02.bin)","n":1173,"tri":1342}],"mask":[{"length":408942,"z":"@asset(heraldry/03.bin)","n":11694,"tri":15562},{"length":63838,"z":"@asset(heraldry/04.bin)","n":2014,"tri":2130}],"bell":[{"length":774179,"z":"@asset(heraldry/05.bin)","n":22349,"tri":29128},{"length":135304,"z":"@asset(heraldry/06.bin)","n":4228,"tri":4580}]};
  const textures = {"surface":"@asset(heraldry/07-surface.webp)","relief":"@asset(heraldry/08-relief.webp)","finish":"@asset(heraldry/09-finish.webp)"};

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
      if (!pair) throw Error('Invalid regalia code');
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
      } else throw Error('Invalid regalia block');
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
    if (offset!==record.length) throw Error('Regalia stream length mismatch');
    return out;
  }

  const linear = Float32Array.from({length:256}, (_,i)=>{
    const c=i/255; return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
  });


  function unroll(T,kind,lod) {
    const rec=encoded[kind][lod], data=unpack(rec);
    const header=new DataView(data.buffer);
    const n=header.getUint32(0,true), total=header.getUint32(4,true)+header.getUint32(8,true);
    if(!n||n>65535||n!==rec.n||total!==rec.tri*3||12+19*n+4*total!==data.length)throw Error('Invalid heraldry header');
    const p=new Float32Array(n*3), normal=new Int8Array(n*3), uv=new Uint16Array(n*2), rgb=new Float32Array(n*3);
    const pulse=new Uint8Array(n*2), joint=new Uint8Array(n*4), weight=new Uint8Array(n*4), idx=new Uint16Array(total);
    for(let i=0;i<n;++i){
      const j=12+i;
      for(let c=0;c<3;++c){
        const k=j+2*c*n;
        p[i*3+c]=((data[k]<<16|data[k+n]<<24)>>16)/8192;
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
      if(a<0||a>=n)throw Error('Invalid heraldry index');
      idx[i]=a;
    }
    const g=new T.BufferGeometry();
    g.name='狩云 · '+kind+' · '+(lod?'远':'近');
    for(const [name,values,size,norm] of [['position',p,3],['normal',normal,3,true],['uv',uv,2,true],
      ['color',rgb,3],['pulse',pulse,2,true],['skinIndex',joint,4],['skinWeight',weight,4,true]]){
      g.setAttribute(name,new T.BufferAttribute(values,size,!!norm));
    }
    g.setIndex(new T.BufferAttribute(idx,1));
    g.computeBoundingSphere();
    return g;
  }

  const labels={small:'伏魈 · 岩脊',mask:'白面 · 断玉',bell:'鸣铃 · 朱轮'};
  const colors={small:0xe14b14,mask:0x6bc1bc,bell:0xff761a};
  const scale={small:1,mask:1.14,bell:1.26};
  const limit=[6.2,8.8,11.9];
  const programs={
    move:[
      '#include <begin_vertex>',
      'relicBind=vec4(position, pulse.x*2.);',
      'float motion=relicAnim.x*3.8+position.z*3.26+position.x*.66;',
      'float sway=pulse.y*(1.+.72*relicAnim.z);',
      'float vertical=mix(.017,.002,smoothstep(-.31,.04,position.z));',
      'transformed.xy+=vec2(.027*sin(motion),vertical*cos(1.49*motion))*sway;'
    ].join('\n'),
    shade:[
      // Rest coordinates and noise match the coat so the same band peels both layers.
      'vec3 p=relicBind.xyz;',
      'vec2 texPt=vec2(p.x+.41*p.z+.077*sin(8.*p.y+3.*p.z),p.y*.73+.61*p.z);',
      'vec3 lay=texture2D(relicNoise,texPt*.76).rgb;',
      'vec3 fine=texture2D(relicNoise,texPt*vec2(1.47,2.02)+lay.r*.059).rgb;',
      'float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.35);',
      'float heat=clamp(1.24*lay.r+.85*fine.r-.74,0.,1.);',
      'float front=abs(p.y+.154*p.x-.117*lay.r-(1.-relicAnim.y)*2.41);',
      'float surge=relicAnim.y*(rim*.79+.088*lay.r+exp(-front*6.)*(.23+.79*heat));',
      'outgoingLight+=vec3(1.31,.337,.056)*surge+vec3(.343,.21,.126)*relicAnim.y*heat*.282;',
      'outgoingLight+=diffuseColor.rgb*relicBind.w*(1.38+relicAnim.z*1.36);',
      'outgoingLight+=relicTint*rim*(.032+.19*relicAnim.z)*(.39+lay.r);',
      'if(relicAnim.w>0.){',
      '  float ash=lay.r*.5+fine.r*.28+fine.b*.13+p.y*.157-relicAnim.w*1.21;',
      '  if(ash<0.)discard;',
      '  outgoingLight+=vec3(1.5,.124,.004)*(1.-smoothstep(.0,.074,ash));',
      '}',
      '#include <opaque_fragment>'
    ].join('\n')
  };

  root.FordHeraldry=function(T,opt={}){
    const cache=new Map(), actors=new Map(), maps={};
    function geometry(kind,lod){
      const key=kind+lod;
      if(!cache.has(key))cache.set(key,unroll(T,kind,lod));
      return cache.get(key);
    }
    function image(tag){
      if(typeof Image==='undefined')return Promise.resolve();
      return new Promise((resolve,reject)=>{
        const img=new Image();
        img.onload=()=>{
          const tex=maps[tag]=new T.Texture(img);
          tex.name='狩云 · '+tag;tex.anisotropy=4;
          if(tag==='surface')tex.colorSpace=T.SRGBColorSpace;
          tex.needsUpdate=true;
          resolve();
        };
        img.onerror=()=>reject(Error('狩云 · 无法读取 '+tag));
        img.src='data:image/webp;base64,'+textures[tag];
      });
    }
    function paint(m){
      if(!maps.surface||!maps.finish||!maps.relief)return;
      m.map=maps.surface;
      m.normalMap=maps.relief;
      m.normalScale.set(.6,.6);
      m.roughnessMap=m.metalnessMap=maps.finish;
      m.roughness=.98;m.metalness=.86;
      m.needsUpdate=true;
    }
    const ready=Promise.all(Object.keys(textures).map(image)).then(()=>{
      for(const {mesh} of actors.values())paint(mesh.material);
    });
    function attach(a,kind){
      if(!Object.hasOwn(labels,kind))return;
      if(actors.has(a))return actors.get(a).mesh;
      let body,fx;
      a.root.traverse(o=>{
        if(o.isSkinnedMesh&&o.geometry.attributes.coalHeat)body=o;
        if(o.isPoints&&o.material.uniforms?.anim&&o.material.uniforms.tile)fx=o.material.uniforms;
      });
      if(!body||!fx)throw Error('狩云 · 未找到 '+kind+' 的骨骼或火星通道');
      const m=new T.MeshStandardMaterial({
        name:labels[kind],side:T.DoubleSide,vertexColors:true,roughness:.54,metalness:.27
      });
      paint(m);
      if(opt.environment?.texture){m.envMap=opt.environment.texture;m.envMapIntensity=.96;}
      const tint=new T.Color(colors[kind]);
      m.customProgramCacheKey=()=> 'ford-heraldry-v1';
      m.onBeforeCompile=s=>{
        s.uniforms.relicAnim=fx.anim;
        s.uniforms.relicNoise=fx.tile;
        s.uniforms.relicTint={value:tint};
        const common='uniform vec4 relicAnim; varying vec4 relicBind;\n';
        s.vertexShader=common+'attribute vec2 pulse;\n'+s.vertexShader.replace('#include <begin_vertex>',programs.move);
        s.fragmentShader=common+'uniform sampler2D relicNoise; uniform vec3 relicTint;\n'+
          s.fragmentShader.replace('#include <opaque_fragment>',programs.shade);
      };
      const mesh=new T.SkinnedMesh(geometry(kind,0),m);
      mesh.name=m.name;
      mesh.userData.noShade=true;
      mesh.frustumCulled=false;
      mesh.castShadow=false;mesh.receiveShadow=true;
      // The original animation driver owns the bones and its inverse bind palette.
      mesh.bind(body.skeleton,body.bindMatrix);
      body.add(mesh);
      actors.set(a,{mesh,body,frame:fx.anim.value,kind,low:false});
      return mesh;
    }
    function update(t,dt,q,cam){
      const radius=limit[q]||limit[1];
      for(const [a,v] of actors){
        const {mesh,frame,body,kind}=v;
        mesh.visible=a.root.visible&&body.visible&&frame.w<.998;
        if(!mesh.visible||!cam)continue;
        const far=cam.position.distanceToSquared(a.root.position)>(radius*scale[kind]+(v.low?-.56:.56))**2;
        if(far!==v.low){
          mesh.geometry=geometry(kind,far?1:0);
          v.low=far;
        }
      }
    }
    function dispose(){
      for(const {mesh} of actors.values()){
        mesh.removeFromParent();
        mesh.material.dispose();
      }
      for(const tex of Object.values(maps))tex.dispose();
      for(const g of cache.values())g.dispose();
      actors.clear();cache.clear();
    }
    return {ready,attach,update,dispose};
  };
})(window);
