/* Wuyin Mountain · Street life at Tidewatch Inn. Local models, glaze, lanterns and tea steam. */
(function (root) {
  'use strict';
  const catalog = {"inn":{"anchors":[[13.5,75.5]],"near":24,"range":64,"merchant":[-2.1,0.449,3.933],"visit":[-2.1,0,5.78],"mist":[[1.725,1.555,3.911,0.46],[4.214,1.34,3.928,0.22]],"lights":[[-3.046,2.235,3.971,0.894,0.229]]},"house":{"anchors":[[-14,80],[19.6,23]],"near":16,"range":42,"mist":[[-2.672,0.929,2.672,0.268]],"lights":[[-2.977,2.197,2.692,0.783,0.189]]},"pavilion":{"anchors":[[-21.35,71.65],[24,12]],"near":16,"range":55,"lights":[[2.332,1.921,-2.047,0.682,0.154]]},"gate":{"anchors":[[0,28]],"near":19,"range":48}};
  const encoded = {"inn":[{"body":{"length":703604,"triangles":17142,"z":"@asset(street/01.bin)"}},{"body":{"length":71128,"triangles":2381,"z":"@asset(street/02.bin)"}}],"house":[{"body":{"length":264116,"triangles":6594,"z":"@asset(street/03.bin)"}},{"body":{"length":33844,"triangles":1150,"z":"@asset(street/04.bin)"}}],"pavilion":[{"body":{"length":154252,"triangles":3920,"z":"@asset(street/05.bin)"}},{"body":{"length":20804,"triangles":714,"z":"@asset(street/06.bin)"}}],"gate":[{"body":{"length":93572,"triangles":2306,"z":"@asset(street/07.bin)"}},{"body":{"length":30220,"triangles":1096,"z":"@asset(street/08.bin)"}}]};
  const textures = {"pigment":"@asset(street/09-pigment.webp)","relief":"@asset(street/10-relief.webp)","surface":"@asset(street/11-surface.webp)"};
  const groups = new WeakMap();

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
      if (!pair) throw Error('Invalid street code');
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
      } else throw Error('Invalid street block');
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
    if (offset!==record.length) throw Error('Street stream length mismatch');
    return out;
  }

  const linear = Float32Array.from({length:256}, (_,i)=>{
    const c=i/255; return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
  });
  function geometry(T,record) {
    const data=unpack(record);
    const view=new DataView(data.buffer);
    const n=view.getUint32(0,true), base=view.getUint32(4,true), lit=view.getUint32(8,true);
    const total=base+lit;
    const p=new Float32Array(3*n), uv=new Float32Array(2*n);
    const normal=new Int8Array(3*n), color=new Float32Array(3*n);
    const ids=n>65535?new Uint32Array(total):new Uint16Array(total);
    for(let i=0; i<n; ++i) {
      const at=12+i;
      for(let j=0; j<3; ++j) {
        const k=at+2*j*n;
        p[i*3+j]=((data[k] | data[k+n]<<8)<<16>>16)/4096;
        normal[i*3+j]=data[at+(10+j)*n];
        color[i*3+j]=linear[data[at+(13+j)*n]];
      }
      uv[i*2]=(data[at+n*6] | data[at+n*7]<<8)/65535;
      uv[i*2+1]=(data[at+n*8] | data[at+n*9]<<8)/65535;
    }
    for(let i=0, a=0; i<total; ++i) {
      const k=12+16*n+i;
      const v=data[k] | data[k+total]<<8 | data[k+total*2]<<16 | data[k+total*3]<<24;
      a+=(v>>>1)^-(v&1);
      ids[i]=a;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(p,3));
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
    g.setAttribute('color',new T.BufferAttribute(color,3));
    g.setIndex(new T.BufferAttribute(ids,1));
    g.addGroup(0,base,0);
    if(lit)g.addGroup(base,lit,1);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }

  function library(T) {
    if(groups.has(T))return groups.get(T);
    const cache=new Map();
    const timber=new T.MeshStandardMaterial({name:'Tingchao / ceramics, fabric and lacquer',vertexColors:true,roughness:.76,metalness:.046,side:T.DoubleSide});
    const proxy=new T.MeshStandardMaterial({name:'Tingchao / distant',vertexColors:true,roughness:.79,metalness:.026,side:T.DoubleSide});
    const glow=new T.MeshBasicMaterial({name:'Tingchao / warm paper',vertexColors:true,side:T.DoubleSide});
    function texture(key,srgb=false) {
      return new Promise(resolve=>{
        if(typeof Image==='undefined'){resolve(null);return;}
        const image=new Image();
        image.onload=()=>{
          const t=new T.Texture(image);
          t.name='Tingchao / '+key;
          t.anisotropy=srgb?4:2;
          if(srgb)t.colorSpace=T.SRGBColorSpace;
          t.needsUpdate=true;
          resolve(t);
        };
        image.onerror=()=>resolve(null);
        image.src='data:image/webp;base64,'+textures[key];
      });
    }
    const ready=Promise.all([texture('pigment',true),texture('relief'),texture('surface')]).then(([a,b,c])=>{
      if(!a)return false;
      timber.map=glow.map=proxy.map=a;
      if(b){timber.normalMap=b;timber.normalScale.set(.617,.617);}
      if(c){timber.roughnessMap=timber.metalnessMap=c;timber.roughness=timber.metalness=1;}
      timber.needsUpdate=proxy.needsUpdate=glow.needsUpdate=true;
      return !!b&&!!c;
    });
    function create(name,lod=0){
      if(!Object.prototype.hasOwnProperty.call(encoded,name))throw RangeError('Unknown street furnishing '+name);
      const key=name+(lod?':far':':near');
      if(!cache.has(key))cache.set(key,geometry(T,encoded[name][lod?1:0].body));
      const g=cache.get(key);
      const base=lod?proxy:timber;
      const obj=new T.Mesh(g,g.groups.length===1?base:[base,glow]);
      obj.name='street:'+key;
      obj.castShadow=!lod;obj.receiveShadow=true;
      return obj;
    }
    const kit={catalog,create,ready};
    groups.set(T,kit);
    return kit;
  }

  // A single fading point cloud for all active tea and steamer plumes.
  // The smaller paper lamps share a second cloud of additive halos.
  function haze(T,root,capacity,light){
    const n=64,rgba=new Uint8Array(n*n*4);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const d=Math.hypot(i+.5-n*.5,j+.5-n*.5)/(n*.5);
      const k=4*(i+j*n),f=light?Math.pow(Math.max(0,1-d),2.84):Math.exp(-6*d*d)*Math.max(0,1-d*d);
      rgba[k]=rgba[k+1]=rgba[k+2]=255;rgba[k+3]=Math.round(f*255);
    }
    const tex=new T.DataTexture(rgba,n,n,T.RGBAFormat,T.UnsignedByteType);
    tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
    const mat=new T.PointsMaterial({size:light?1.617:.243,map:tex,vertexColors:true,
      transparent:true,depthWrite:false,blending:light?T.AdditiveBlending:T.NormalBlending,toneMapped:false});
    const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(3*capacity),3);
    const c=new T.BufferAttribute(new Float32Array(4*capacity),4);
    p.setUsage(T.DynamicDrawUsage);c.setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',p);g.setAttribute('color',c);
    const points=new T.Points(g,mat);
    points.name=light?'灯影':'茶烟';points.frustumCulled=false;points.visible=false;
    root.add(points);
    return {p,c,finish(k){
      points.visible=k>0;g.setDrawRange(0,k);
      if(k){p.needsUpdate=true;c.needsUpdate=true;}
    }};
  }

  root.FordStreet=function FordStreet(T,scene,land,opt={}){
    const kit=library(T),root=new T.Group(),sites=[];
    root.name='听潮街巷 · 茶肆与驿亭';
    scene.add(root);
    let keeper=null;
    for(const [name,x,z,y,yaw,k] of land.places||[]){
      const def=catalog[name];
      if(!def||!def.anchors.some(([px,pz])=>Math.hypot(x-px,z-pz)<.1))continue;
      // FordWorks places all buildings 25 mm below the terrain datum.
      const group=new T.Group();group.name='街巷 / '+name;
      group.position.set(x,y-.025,z);group.rotation.y=yaw;group.scale.setScalar(k);
      root.add(group);group.updateMatrix();
      const pair=[kit.create(name),kit.create(name,1)];
      group.add(...pair);
      const world=([u,h,v])=>new T.Vector3(u,h,v).applyMatrix4(group.matrix);
      const lamps=(def.lights||[]).map(v=>({point:world(v),size:v[3]*k,alpha:v[4]}));
      const mist=(def.mist||[]).map(v=>({point:world(v),rise:v[3]*k,phase:v[0]+x*.87}));
      if(def.merchant){
        const player=world(def.visit);
        if(land.walk)player.y=land.walk(player.x,player.z);
        keeper={position:world(def.merchant),yaw,player};
      }
      sites.push({name,group,pair,x,z,def,lamps,mist});
    }
    const count=sites.reduce((n,a)=>n+a.mist.length,0);
    const steam=haze(T,root,Math.max(1,count*20),false);
    const aura=haze(T,root,Math.max(1,sites.reduce((n,a)=>n+a.lamps.length,0)),true);
    function update(x,z,t=0,q=opt.quality??1){
      q=q<1?0:q>=2?2:1;
      const factor=q===0?.723:q===2?1.286:1;
      let vapor=0,lights=0;
      for(const site of sites){
        const {def,pair,group,lamps,mist}=site;
        const d=Math.hypot(x-site.x,z-site.z);
        // The coarse buildings omit the original benches. Drop decorative
        // pieces first so they never outlive the plinths that carry them.
        const visible=group.visible=d<Math.min(def.range*factor,[33,54,83][q]);
        pair[0].visible=visible&&d<def.near*factor;
        pair[1].visible=visible&&!pair[0].visible;
        if(!visible)continue;
        if(d<29*factor)for(const {point:b,size,alpha} of lamps){
          const mult=(.962+.038*Math.sin(t*3.662+b.z)+.023*Math.cos(t*4.311+b.x))*Math.min(1,(29*factor-d)/4);
          aura.p.setXYZ(lights,b.x,b.y,b.z);
          aura.c.setXYZW(lights,1,.423,.137,alpha*mult*size);
          lights++;
        }
        if(d>21*factor)continue;
        for(const {point:b,rise,phase} of mist){
          const n=q<1?10:20,k=Math.min(1,Math.max(0,(21*factor-d)/5));
          for(let j=0;j<n;j++){
            const v=(t*.558+j/n+.27*Math.sin(phase)+.3)%1;
            const a=v*6.63+t*1.47+phase;
            const offset=(j%2===0?-1:1)*(.017+.016*Math.sin(a*1.215));
            const u=offset+Math.sin(a)*(.007+.027*v)+v*v*.077;
            const w=.015*Math.cos(a+offset*41)+.027*v*Math.cos(a*1.427);
            const alpha=k*Math.sin(v*Math.PI)*(.029+.019*(1-v))*(q<1?1.6:1)*(rise>.4?1.47:1);
            steam.p.setXYZ(vapor,b.x+u,b.y+rise*v,b.z+w);
            steam.c.setXYZW(vapor,.973,.891,.78,alpha);
            vapor++;
          }
        }
      }
      aura.finish(lights);steam.finish(vapor);
    }
    update(0,78);
    return {root,ready:kit.ready,update,sites,keeper};
  };
})(typeof window!=='undefined'?window:globalThis);
