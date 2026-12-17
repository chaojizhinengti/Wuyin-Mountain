/* Wuyin Mountain · Crossing, carved timber, PBR textures, articulation and local buffers. */
(function (root) {
  'use strict';
  const catalog = {"bridge":{"w":6.4,"d":36,"h":5.31,"origin":[0,0,52],"boxes":[[-2.669,0,0.215,36.2],[2.669,0,0.215,36.2]]},"lamp":{"w":0.974,"d":0.974,"h":2.74,"glow":[0,1.91,0],"boxes":[[0,0,0.466,0.466]]},"relic":{"w":0.814,"d":0.814,"h":0.515,"boxes":[]},"censer":{"w":0.91,"d":0.69,"h":0.968,"boxes":[]}};
  const encoded = {"bridge":[{"body":{"length":1449340,"triangles":34440,"z":"@asset(masonry/01.bin)"}},{"body":{"length":241436,"triangles":6156,"z":"@asset(masonry/02.bin)"}}],"lamp":[{"body":{"length":67796,"triangles":1694,"z":"@asset(masonry/03.bin)"}},{"body":{"length":11132,"triangles":276,"z":"@asset(masonry/04.bin)"}}],"relic":[{"body":{"length":32204,"triangles":740,"z":"@asset(masonry/05.bin)"}},{"body":{"length":6196,"triangles":214,"z":"@asset(masonry/06.bin)"}}],"censer":[{"body":{"length":86916,"triangles":2354,"z":"@asset(masonry/07.bin)"}},{"body":{"length":9828,"triangles":346,"z":"@asset(masonry/08.bin)"}}]};
  const textures = {"pigment":"@asset(masonry/09-pigment.webp)","relief":"@asset(masonry/10-relief.webp)","surface":"@asset(masonry/11-surface.webp)"};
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
      if (!pair) throw Error('Invalid stonework code');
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
      } else throw Error('Invalid stonework block');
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
    if (offset!==record.length) throw Error('Architecture stream length mismatch');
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
        p[i*3+j]=((data[k] | data[k+n]<<8)<<16>>16)/1500;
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
    const timber=new T.MeshStandardMaterial({name:'Zhaoying / lacquer, stone and bronze',vertexColors:true,roughness:.76,metalness:.046,side:T.DoubleSide});
    const proxy=new T.MeshStandardMaterial({name:'Zhaoying / distant',vertexColors:true,roughness:.79,metalness:.026,side:T.DoubleSide});
    const glow=new T.MeshBasicMaterial({name:'Zhaoying / warm paper',vertexColors:true,side:T.DoubleSide});
    function texture(key,srgb=false) {
      return new Promise(resolve=>{
        if(typeof Image==='undefined'){resolve(null);return;}
        const image=new Image();
        image.onload=()=>{
          const t=new T.Texture(image);
          t.name='Zhaoying / '+key;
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
      if(b){timber.normalMap=b;timber.normalScale.set(.73,.73);}
      if(c){timber.roughnessMap=timber.metalnessMap=c;timber.roughness=timber.metalness=1;}
      timber.needsUpdate=proxy.needsUpdate=glow.needsUpdate=true;
      return !!b&&!!c;
    });
    function create(name,lod=0){
      if(!Object.prototype.hasOwnProperty.call(encoded,name))throw RangeError('Unknown crossing asset '+name);
      const key=name+(lod?':far':':near');
      if(!cache.has(key))cache.set(key,geometry(T,encoded[name][lod?1:0].body));
      const g=cache.get(key);
      const base=lod?proxy:timber;
      const obj=new T.Mesh(g,g.groups.length===1?base:[base,glow]);
      obj.name='zhaoying:'+key;
      obj.castShadow=!lod;obj.receiveShadow=true;
      return obj;
    }
    const kit={catalog,create,ready};
    groups.set(T,kit);
    return kit;
  }

  const routes=[
    [-3,70.88,1.16],[3,70.88,1.16],[-3,33.39,1],[3,33.39,1],
    [3.62,15,.86],[-3,15,.86],[-4,-6,1],[1.88,-20,.8],[8.9,-38,1.15],
    [-1,-94,1.25],[7,-106,1.1],[-4,-129,1.41],[14,-129,1.41],[-83,-54,.82],
    [83,-41,1.18],[3.52,84,.86],[-3.62,90,.91]
  ];
  root.FordMasonry=function FordMasonry(T,scene,L,opt={}){
    const kit=library(T),root=new T.Group(),ornaments=[],map=[],extras=[];
    root.name='照影桥 · 沿途石灯';
    scene.add(root);
    const {height,deck,box}=L;
    // The original 106 plank courses span z = 34..70. Warp only if a level
    // supplies a different camber. No running height equation is replaced.
    const bridge=[kit.create('bridge'),kit.create('bridge',1)];
    for(const mesh of bridge){
      const p=mesh.geometry.attributes.position;
      let clone=null;
      for(let i=0;i<p.count;i++){
        const z=p.getZ(i)+52;
        const h=2.25+.85*Math.sin(Math.PI*Math.min(1,Math.max(0,(70-z)/36)));
        const delta=deck(z)-h;
        if(Math.abs(delta)<.0005||p.getY(i)<.74)continue;
        if(!clone)clone=mesh.geometry.clone();
        clone.attributes.position.setY(i,p.getY(i)+delta);
      }
      if(clone){mesh.geometry=clone;clone.computeBoundingBox();clone.computeBoundingSphere();}
      mesh.position.z=52;
      root.add(mesh);
    }
    for(const side of [-1,1])box(side*2.669,52,0,.215,36.2,1.16,2.25);
    function fire(x,y,z,k,a){
      if(!opt.glow)return;
      const sprite=opt.glow(x,y,z,k,0xff9c4d,a);
      if(sprite){ornaments.push(sprite);root.add(sprite);}
    }
    const pools=[];
    function instances(name,points,rangeScale=1){
      if(!points.length)return;
      const pair=[];
      for(let lod=0;lod<2;lod++){
        const proto=kit.create(name,lod);
        const draw=new T.InstancedMesh(proto.geometry,proto.material,points.length);
        draw.instanceMatrix.setUsage(T.DynamicDrawUsage);
        draw.name='zhaoying:instanced '+name+(lod?':far':':near');
        draw.count=0;draw.castShadow=!lod;draw.receiveShadow=true;
        root.add(draw);pair.push(draw);
      }
      const o=new T.Object3D();
      const placements=points.map(([x,y,z,k,angle=0])=>{
        o.position.set(x,y,z);o.rotation.y=angle;o.scale.setScalar(k);o.updateMatrix();
        return {x,z,matrix:o.matrix.clone()};
      });
      pools.push({pair,placements,rangeScale});
    }
    for(const [x,z,k] of routes){
      const y=height(x,z);
      map.push([x,y,z,k]);
      box(x,z,0,.466*k,.466*k,2.66*k,y);
      fire(x,y+1.91*k,z,1.75*k,.48);
    }
    instances('lamp',map);
    for(const side of [-1,1])for(const z of [43,61])fire(2.713*side,deck(z)+1.411,z,.866,.286);
    // Existing collectibles float above these low offerings. Keep all pickup
    // coordinates and their interaction radii completely unchanged.
    const relics=(L.relics||[]).map(([x,z])=>[x,(L.walk||height)(x,z)+.002,z,.98]);
    instances('relic',relics,.767);
    for(const [id,x,z,y,yaw,k] of L.places||[]){
      if(id!=='shrine')continue;
      const dx=k*.812,dz=k*1.593;
      const px=x+dx*Math.cos(yaw)+dz*Math.sin(yaw);
      const pz=z-dx*Math.sin(yaw)+dz*Math.cos(yaw);
      if(L.obstruct&&L.obstruct(px,pz,.342))continue;
      const ground=height(px,pz);
      if(Math.abs(ground-y)>.437)continue;
      extras.push([px,ground-.011,pz,.734*k,yaw]);
    }
    instances('censer',extras,.77);
    let lastX=1e6,lastZ=1e6,quality=-1;
    function update(x,z,t,q=1){
      const tier=q<=0?0:q>=2?2:1;
      if(Math.hypot(x-lastX,z-lastZ)<1.96&&tier===quality)return;
      quality=tier;lastX=x;lastZ=z;
      const d=Math.hypot(x,Math.max(0,Math.abs(z-52)-18));
      bridge[0].visible=d<[28,51,73][tier];
      bridge[1].visible=!bridge[0].visible&&d<[108,175,248][tier];
      for(const {pair,placements,rangeScale} of pools){
        for(const item of pair)item.count=0;
        for(const pt of placements){
          const dist=Math.hypot(pt.x-x,pt.z-z)/rangeScale;
          if(dist>[82,119,177][tier])continue;
          const target=pair[dist<[17,31,49][tier]?0:1];
          target.setMatrixAt(target.count++,pt.matrix);
        }
        for(const item of pair){
          item.visible=item.count>0;
          if(item.visible){
            item.instanceMatrix.needsUpdate=true;
            item.computeBoundingSphere();
          }
        }
      }
      for(const m of ornaments)m.visible=Math.hypot(x-m.position.x,z-m.position.z)<68;
    }
    update(0,78,0,opt.quality??1);
    return {root,ready:kit.ready,update,ornaments,create:kit.create,catalog,bridge,lamps:map,relics,censers:extras};
  };
})(typeof window!=='undefined'?window:globalThis);
