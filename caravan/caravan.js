/* 山路货行 · Fitted baggage, running gear and chestnut tack. Original local data, no network use. */
(function (root) {
  'use strict';
  const encoded = {"cart":[{"length":1115849,"z":"@asset(caravan/01.bin)","n":36275,"tri":35551,"mid":23579}],"horse":[{"length":346655,"z":"@asset(caravan/02.bin)","n":11537,"tri":10620,"mid":5896}]};
  const textures = {"surface":"@asset(caravan/03-surface.webp)","relief":"@asset(caravan/04-relief.webp)","finish":"@asset(caravan/05-finish.webp)"};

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
      if (!pair) throw Error('Invalid caravan code');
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
      } else throw Error('Invalid caravan block');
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
    if (offset!==record.length) throw Error('Caravan stream length mismatch');
    return out;
  }

  const linear = Float32Array.from({length:256}, (_,i)=>{
    const c=i/255; return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
  });


  const rig={"cart":{"title":"厢车细作","joints":[["body",-1,0,0,0],["wheelL",-1,-1.02,0.69,0],["wheelR",-1,1.02,0.69,0],["hitch",-1,0,0,3.68]]},"horse":{"title":"驮挽细作","joints":[["body",-1,0,0,0],["neck",-1,0,1.329,0.481],["head",1,0,1.774,0.872],["tail",-1,0,1.286,-0.749],["legFL",-1,-0.156,0.855,0.459],["legFR",-1,0.156,0.855,0.459],["legBL",-1,-0.157,0.807,-0.379],["legBR",-1,0.157,0.807,-0.379]]}};
  function unroll(T,kind) {
    const rec=encoded[kind][0], data=unpack(rec);
    const header=new DataView(data.buffer);
    const scale=kind==='cart'?6144:16384;
    const n=header.getUint32(0,true), total=header.getUint32(4,true)+header.getUint32(8,true);
    if(!n||n>65535||n!==rec.n||total!==rec.tri*3||12+19*n+4*total!==data.length)throw Error('Invalid caravan header');
    const p=new Float32Array(n*3), normal=new Int8Array(n*3), uv=new Uint16Array(n*2), rgb=new Float32Array(n*3);
    const dyes=new Uint8Array(n*2), joint=new Uint8Array(n*4), weight=new Uint8Array(n*4), idx=new Uint16Array(total);
    for(let i=0;i<n;++i){
      const j=12+i;
      for(let c=0;c<3;++c){
        const k=j+2*c*n;
        p[i*3+c]=((data[k]<<16|data[k+n]<<24)>>16)/scale;
        normal[i*3+c]=data[j+(10+c)*n];
        rgb[i*3+c]=linear[data[j+(13+c)*n]];
      }
      uv[i*2]=data[j+6*n]|data[j+7*n]<<8;
      uv[i*2+1]=data[j+8*n]|data[j+9*n]<<8;
      dyes[i*2]=data[j+16*n];dyes[i*2+1]=data[j+17*n];
      joint[i*4]=data[j+18*n];weight[i*4]=255;
    }
    for(let i=0,a=0;i<total;++i){
      const k=12+19*n+i;
      const zig=data[k]|data[k+total]<<8|data[k+total*2]<<16|data[k+total*3]<<24;
      a+=(zig>>>1)^-(zig&1);
      if(a<0||a>=n)throw Error('Invalid caravan index');
      idx[i]=a;
    }
    const g=new T.BufferGeometry();
    g.name='山路货行 · '+rig[kind].title;
    for(const [name,values,size,norm] of [['position',p,3],['normal',normal,3,true],['uv',uv,2,true],
      ['color',rgb,3],['dyes',dyes,2,true],['skinIndex',joint,4],['skinWeight',weight,4,true]]){
      g.setAttribute(name,new T.BufferAttribute(values,size,!!norm));
    }
    g.setIndex(new T.BufferAttribute(idx,1));g.userData.mid=header.getUint32(4,true);
    g.computeBoundingSphere();
    return g;
  }


  function surface(T,weather,fade,cloth){
    const m=new T.MeshStandardMaterial({name:'山路货行 · 锻铁、织锦与铜饰',vertexColors:true,roughness:.75,metalness:.087,side:T.DoubleSide});
    m.customProgramCacheKey=()=>'ford-caravan-porter-2';
    m.onBeforeCompile=s=>{
      s.uniforms.packWeather={value:weather};s.uniforms.packDye={value:cloth};s.uniforms.packFade=fade;
      s.vertexShader='attribute vec2 dyes;\nuniform vec3 packDye;\nuniform vec2 packFade;\nvarying float packCoat;\nvarying float packOpacity;\n'+s.vertexShader
        .replace('#include <color_vertex>',[
          '#include <color_vertex>',
          'vColor.rgb*=mix(vec3(1.),packDye,dyes.x);packCoat=dyes.y;packOpacity=mix(packFade.x,packFade.y,step(2.5,skinIndex.x));'
        ].join('\n'));
      s.fragmentShader='uniform vec4 packWeather;\nvarying float packOpacity;\nvarying float packCoat;\n'+s.fragmentShader
        .replace('#include <clipping_planes_fragment>',[
          '#include <clipping_planes_fragment>',
          'if(packOpacity<.999 && fract(52.982*(fract(dot(gl_FragCoord.xy,vec2(.06711,.005838)))))>packOpacity)discard;'
        ].join('\n'))
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=1.-.329*clamp(packWeather.x,0.,1.);roughnessFactor=mix(roughnessFactor,.135,packCoat);')
        .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=1.-.129*clamp(packWeather.x,0.,1.);')
        .replace('#include <opaque_fragment>',[
          'float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.21);',
          'outgoingLight+=diffuseColor.rgb*(.039+.028*packWeather.y);',
          'outgoingLight+=vec3(.032,.064,.108)*rim*(.092+.219*packWeather.y+.173*packWeather.x);',
          '#include <opaque_fragment>'
        ].join('\n'));
    };
    return m;
  }
  // One combined skin. The last cart joint, "hitch", and the first horse
  // joint are the same transform. Adjacent index ranges keep both LODs in one draw.
  const span=3.68,split=rig.cart.joints.length-1;
  function assemble(T){
    const a=unroll(T,'cart'),b=unroll(T,'horse'),na=a.attributes.position.count,nb=b.attributes.position.count;
    if(na+nb>=65536)throw Error('Caravan triangle index overflow');
    const out=new T.BufferGeometry();
    for(const [k,attr] of Object.entries(a.attributes)){
      const arr=new attr.array.constructor((na+nb)*attr.itemSize);
      arr.set(attr.array);arr.set(b.attributes[k].array,attr.array.length);
      out.setAttribute(k,new T.BufferAttribute(arr,attr.itemSize,attr.normalized));
    }
    const {position:p,skinIndex:j,skinWeight:w,dyes:d}=out.attributes;
    for(let i=0;i<na;i++){
      const weight=d.array[2*i+1];
      if(weight){
        // Stored Blender vertex-group weights. The cart is rigid at the
        // shaft, but the other end follows the original breathing girth.
        j.array[i*4+1]=split;
        w.array[i*4]=255-weight;w.array[i*4+1]=weight;d.array[i*2+1]=0;
      }
    }
    for(let i=na;i<na+nb;i++){
      p.array[i*3+2]+=span;j.array[i*4]+=split;
    }
    const n=a.index.count+b.index.count,cut=a.index.count-a.userData.mid;
    const idx=new Uint16Array(n);
    idx.set(a.index.array.subarray(a.userData.mid));idx.set(a.index.array.subarray(0,a.userData.mid),cut);
    for(let i=0;i<b.index.count;i++)idx[a.index.count+i]=b.index.array[i]+na;
    out.setIndex(new T.BufferAttribute(idx,1));
    out.userData={boundaries:[0,cut,a.index.count,a.index.count+b.userData.mid,n],firstHorse:na};
    out.boundingSphere=new T.Sphere(new T.Vector3(0,1.25,0),5.49);
    return out;
  }
  function mount(T,entry,geometry,material){
    const local=new T.BufferGeometry();
    for(const [k,a] of Object.entries(geometry.attributes))local.setAttribute(k,a);
    local.setIndex(geometry.index);local.boundingSphere=geometry.boundingSphere;local.userData=geometry.userData;
    const holder=new T.Group(),mesh=new T.SkinnedMesh(local,material),bones=[],pieces=[];
    for(const [kind,source] of [['cart',entry.cart],['horse',entry.mare]]){
      const origin=new T.Group(),near=new T.Group(),joints=rig[kind].joints,links=[];
      origin.position.z=kind==='horse'?span:0;mesh.add(origin);origin.add(near);
      for(const [name,parent,x,y,z] of joints){
        if(name==='hitch')continue;
        const b=new T.Bone();b.name=name;b.position.set(x,y,z);
        if(parent<0)near.add(b);
        else{
          const p=joints[parent];b.position.x-=p[2];b.position.y-=p[3];b.position.z-=p[4];
          links[parent].add(b);
        }
        if(!source.near.parts[name])throw Error('Missing Boatyard joint '+kind+'.'+name);
        bones.push(b);links.push(b);
      }
      pieces.push({origin,near,links,source,fine:true,amount:0});
    }
    mesh.name='山路货行 · 载具与牵带';mesh.updateMatrixWorld(true);
    mesh.bind(new T.Skeleton(bones));mesh.boundingSphere=local.boundingSphere;
    mesh.receiveShadow=true;mesh.castShadow=false;mesh.userData.noShade=true;
    holder.visible=false;holder.add(mesh);holder.name='车马与软挽具';
    return {mesh,holder,pieces};
  }
  function copyPose(dst,src){
    dst.position.copy(src.position);dst.quaternion.copy(src.quaternion);dst.scale.copy(src.scale);
  }
  // A shared near-contact field. Each wheel has a compact dark imprint at
  // the chock, a wider contact lobe, and a diffuse falloff below the chassis.
  const left=-2.04,bottom=-2.704,wide=4.08,long=8.54;
  function contactField(T){
    const w=144,h=300,data=new Uint8Array(w*h*4);
    const {abs,max,min,exp}=Math;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=left+wide*(i+.5)/w,z=bottom+long*(j+.5)/h;
      const soft=(dx,dz,a,b,m=0,n=0)=>exp(-((max(0,abs(dx)-m)/a)**2+(max(0,abs(dz)-n)/b)**2));
      const rim=abs(x)-1.015;
      let v=.275*soft(x,z,.721,.869,.51,1.066);
      v+=.254*soft(rim,z,.288,.441,.083,.143)+.432*soft(rim,z,.075,.085,.105,.232);
      v+=.207*soft(x,z+1.404,.377,.388,.484,.195);
      v+=.131*soft(abs(x)-.696,z-1.172,.306,.332,.124,.162);
      v+=.233*soft(x,z-3.642,.535,.765,.073,.294);
      v+=.047*soft(abs(x)-.528,z-2.841,.209,.861,0,.289);
      for(const s of [-1,1])for(const fore of [false,true]){
        const dx=x-(fore ? .156:.157)*s;
        const dz=z-(span+(fore ? .521+.044*s:-.582-.043*s)+.031);
        v+=.287*soft(dx,dz,.102,.138)+.409*soft(dx,dz,.052,.064,.052,.069);
      }
      const edge=min(1,i/10,(w-1-i)/10,j/10,(h-1-j)/10);
      const n=4*(j*w+i);
      data[n+1]=Math.round(255*min(.914,v)*edge);data[n+3]=255;
    }
    const t=new T.DataTexture(data,w,h);
    t.name='止轮木、货架与马蹄 · 接触暗部';t.minFilter=T.LinearMipmapLinearFilter;
    t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
    return t;
  }
  function blanket(T,entry,land,map){
    if(!land?.height)return null;
    const {x,z,yaw}=entry,c=Math.cos(yaw),s=Math.sin(yaw),v=[],uv=[],idx=[];
    const bound=[];
    for(const a of [left,left+wide])for(const b of [bottom,bottom+long])bound.push([x+a*c+b*s,z-a*s+b*c]);
    const hx=bound.map(k=>k[0]),hz=bound.map(k=>k[1]);
    const loX=Math.floor(Math.min(...hx)),hiX=Math.ceil(Math.max(...hx)),loZ=Math.floor(Math.min(...hz)),hiZ=Math.ceil(Math.max(...hz));
    const stride=hiX-loX+1;
    for(let y=loZ;y<=hiZ;y++)for(let u=loX;u<=hiX;u++){
      const dx=u-x,dz=y-z;
      v.push(u,land.height(u,y)+.0013,y);
      uv.push((c*dx-s*dz-left)/wide,(s*dx+c*dz-bottom)/long);
      if(u<hiX&&y<hiZ){
        const k=v.length/3-1;
        // Same world-metres grid and exact triangulation as FordGround.
        idx.push(k,k+stride,k+1,k+stride,k+1+stride,k+1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const m=new T.MeshBasicMaterial({color:0x0e1016,alphaMap:map,transparent:true,opacity:.945,
      depthTest:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const mesh=new T.Mesh(g,m);
    mesh.name='止轮木与蹄底暗部';mesh.userData.noShade=true;mesh.visible=false;
    mesh.renderOrder=-3;
    return mesh;
  }
  root.FordCaravan=function FordCaravan(T,harbor,opt={}){
    const weather=opt.weather||new T.Vector4(),camera=opt.camera;
    const root=new T.Group(),stats={carts:0,active:0,draws:0,triangles:0,modelTriangles:0,shadeTriangles:0};
    const crews=[],images={},geometry=assemble(T);
    const contacts=opt.land?.height?contactField(T):null;
    const colours=[[1.,1.,1.],[1.38,.961,.517],[2.93,.319,.168]];
    root.name='山路货行';harbor.root.add(root);
    for(const [i,entry] of harbor.carts.entries()){
      const cloth=new T.Vector3(...colours[i%3]),fade={value:new T.Vector2(1,1)};
      const crew=mount(T,entry,geometry,surface(T,weather,fade,cloth));
      crew.shade=blanket(T,entry,opt.land,contacts);
      crew.fade=fade;crews.push(crew);root.add(crew.holder);
      if(crew.shade)root.add(crew.shade);
    }
    stats.carts=crews.length;
    function texture(key){
      if(typeof Image==='undefined')return Promise.resolve();
      return new Promise((resolve,reject)=>{
        const image=new Image();
        image.onload=()=>{
          const tex=new T.Texture(image);tex.name='山路货行 · '+key;tex.anisotropy=key==='surface'?4:2;
          if(key==='surface')tex.colorSpace=T.SRGBColorSpace;
          tex.needsUpdate=true;images[key]=tex;resolve();
        };
        image.onerror=()=>reject(Error('车马材质读取失败 '+key));
        image.src='data:image/webp;base64,'+textures[key];
      });
    }
    let disposed=false;
    const ready=Promise.all(Object.keys(textures).map(texture)).then(()=>{
      if(disposed){for(const tex of Object.values(images))tex.dispose();return;}
      if(!images.surface)return;
      for(const {mesh} of crews){
        const m=mesh.material;
        m.map=images.surface;m.normalMap=images.relief;m.normalScale.set(.687,.687);
        m.roughnessMap=m.metalnessMap=images.finish;m.roughness=.989;m.metalness=.846;
        m.needsUpdate=true;
      }
    });
    const distances=[12,17,22],fidelity=[6.6,9.4,12.8];
    const curve=k=>k>=1?1:k<=0?0:k*k*(3.-2.*k);
    function update(x,z,t=0,q=1){
      q=q<1?0:q>=2?2:1;
      const limit=distances[q],edges=geometry.userData.boundaries;
      stats.draws=stats.active=stats.triangles=stats.modelTriangles=stats.shadeTriangles=0;
      for(const {pieces,holder,mesh,shade,fade} of crews){
        const center=pieces[0].source.seg.position;
        const d0=Math.hypot(x-center.x,z-center.z);
        for(const p of pieces){
          const {source}=p,pt=source.seg.position;
          const d1=Math.hypot(x-pt.x,z-pt.z);
          const d2=camera?Math.hypot(camera.position.x-pt.x,camera.position.z-pt.z):d1;
          const d=Math.max(d0,d1,d2-5.5);
          p.amount=source.seg.visible&&source.near.visible?curve((limit-d)/Math.min(3.38,limit*.187)):0;
          p.fine=d2<fidelity[q]+(p.fine ? .36 : -.36);
        }
        const [c,h]=pieces;
        const begin=!c.amount?edges[2]:c.fine?edges[0]:edges[1];
        const end=!h.amount?edges[2]:h.fine?edges[4]:edges[3];
        holder.visible=end>begin;
        if(shade){
          shade.visible=holder.visible;
          shade.material.opacity=.962*Math.max(c.amount,h.amount);
          if(shade.visible){++stats.draws;stats.shadeTriangles+=shade.geometry.index.count/3;}
        }
        if(!holder.visible)continue;
        mesh.geometry.setDrawRange(begin,end-begin);fade.value.set(c.amount,h.amount);
        holder.position.copy(center);
        for(const {source,origin,near,links} of pieces){
          const src=source.near.visible?source.near:source.far;
          copyPose(origin,source.seg);origin.position.sub(center);
          copyPose(near,src);
          for(const b of links)copyPose(b,src.parts[b.name]||source.near.parts[b.name]);
        }
        ++stats.active;++stats.draws;stats.modelTriangles+=(end-begin)/3;
      }
      stats.triangles=stats.modelTriangles+stats.shadeTriangles;
      root.visible=!!stats.draws;
    }
    function dispose(){
      if(disposed)return;
      disposed=true;
      root.removeFromParent();
      for(const {mesh,shade} of crews){
        mesh.skeleton.dispose();mesh.material.dispose();mesh.geometry.dispose();
        if(shade){shade.geometry.dispose();shade.material.dispose();}
      }
      geometry.dispose();if(contacts)contacts.dispose();
      for(const tex of Object.values(images))tex.dispose();
      crews.length=0;
    }
    return {root,ready,update,stats,dispose};
  };
})(window);
