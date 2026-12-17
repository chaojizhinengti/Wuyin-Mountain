/* Wuyin Mountain · Tidewatch Inn. Local Blender geometry and a shared painted trim sheet.
   No requests, module imports or external decoder. */
(function (root) {
  'use strict';
  const catalog = {"inn":{"w":15.6,"d":10.8,"h":10.9,"boxes":[[0,0,12.55,8.35],[0,4.55,4.21,0.77]]},"gate":{"w":13.4,"d":4.4,"h":8.5,"boxes":[[-5.53,0,0.76,1.66],[-3,0,0.8,1.8],[3,0,0.8,1.8],[5.53,0,0.76,1.66]]},"tower":{"w":10,"d":10,"h":20.5,"boxes":[[0,0,7.4,7.4],[0,4.22,3.6,1.04]]},"house":{"w":9.6,"d":7.1,"h":5.7,"boxes":[[0,0,7.6,5.1],[0,2.81,3.03,0.65],[-2.36,2.72,1.68,0.38],[2.84,2.78,1.16,0.46]]},"pavilion":{"w":7.6,"d":7.6,"h":6.1,"boxes":[[-2.35,-2.35,0.62,0.62],[2.35,-2.35,0.62,0.62],[-2.35,2.35,0.62,0.62],[2.35,2.35,0.62,0.62]]},"shrine":{"w":2.8,"d":2.3,"h":3.2,"boxes":[[0,0,2.26,1.82]]}};
  const plaques = {"gate":[1605,837,2043,1019],"altar":[1061,1669,1499,1851],"ridges":[1061,1861,1499,2043]};
  const encoded = {"inn":[{"length":1452052,"triangles":36202,"z":"@asset(architecture/01.bin)"},{"length":54636,"triangles":1344,"z":"@asset(architecture/02.bin)"}],"gate":[{"length":929780,"triangles":23714,"z":"@asset(architecture/03.bin)"},{"length":44140,"triangles":1168,"z":"@asset(architecture/04.bin)"}],"tower":[{"length":1358500,"triangles":32942,"z":"@asset(architecture/05.bin)"},{"length":87676,"triangles":2092,"z":"@asset(architecture/06.bin)"}],"house":[{"length":276092,"triangles":7180,"z":"@asset(architecture/07.bin)"},{"length":14340,"triangles":370,"z":"@asset(architecture/08.bin)"}],"pavilion":[{"length":429860,"triangles":10870,"z":"@asset(architecture/09.bin)"},{"length":16796,"triangles":452,"z":"@asset(architecture/10.bin)"}],"shrine":[{"length":234932,"triangles":6138,"z":"@asset(architecture/11.bin)"},{"length":11260,"triangles":300,"z":"@asset(architecture/12.bin)"}]};
  const pigment = 'data:image/jpeg;base64,@asset(architecture/13-pigment.jpg)';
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
      if (!pair) throw Error('Invalid architecture code');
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
      } else throw Error('Invalid architecture block');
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

  root.FordArchitecture=function FordArchitecture(T) {
    if(groups.has(T))return groups.get(T);
    const bank=Object.create(null);
    const paint=new T.MeshStandardMaterial({name:'Ford / timber and tiled roofs',vertexColors:true,roughness:.84,metalness:.012,side:T.DoubleSide});
    const glow=new T.MeshBasicMaterial({name:'Ford / candlelit paper',vertexColors:true,side:T.DoubleSide});
    // The sides of a round paper shade transmit less light at grazing angles.
    // Limit this treatment to the two lantern swatches in the shared atlas.
    glow.customProgramCacheKey=()=> 'ford-paper-v2';
    glow.onBeforeCompile=shader=>{
      const vary='varying vec3 fordPaperNormal; varying vec3 fordToEye;\n';
      shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nfordPaperNormal=normalMatrix*normal; fordToEye=-(modelViewMatrix*vec4(position,1.0)).xyz;');
      shader.fragmentShader=vary+shader.fragmentShader.replace('#include <map_fragment>',[
        '#include <map_fragment>',
        '#ifdef USE_MAP',
        'if(vMapUv.x<0.25 && vMapUv.y>0.125 && vMapUv.y<0.25){',
        '  float facing=abs(dot(normalize(fordPaperNormal),normalize(fordToEye)));',
        '  diffuseColor.rgb*=mix(vec3(0.36,0.16,0.12),vec3(1.26,1.25,1.11),smoothstep(0.0,1.0,facing));',
        '}',
        '#endif'
      ].join('\n'));
    };
    paint.shadowSide=glow.shadowSide=T.DoubleSide;
    const ready=new Promise(resolve=>{
      if(typeof Image==='undefined'){resolve(false);return;}
      const img=new Image();
      img.onload=()=>{
        const tex=new T.Texture(img);
        tex.name='Tingchao / painted atlas';
        tex.colorSpace=T.SRGBColorSpace;
        tex.anisotropy=4;
        tex.needsUpdate=true;
        paint.map=glow.map=tex;
        paint.needsUpdate=glow.needsUpdate=true;
        resolve(true);
      };
      img.onerror=()=>resolve(false);
      img.src=pigment;
    });
    // The placement system adds each group after setting local coordinates.
    // Keep the two named passes distinct in front and reverse shots, and use
    // landscape paintings on the two smaller, unnamed roadside arches.
    function plaqueAt(x,z){
      if(Math.hypot(x-5,z+123)<8)return 'altar';
      if(Math.hypot(x,z-28)<8||(!x&&!z))return 'gate';
      return 'ridges';
    }
    function withPlaque(g,id){
      if(id==='gate')return g;
      if(!Object.prototype.hasOwnProperty.call(plaques,id))throw RangeError('Unknown gate plaque '+id);
      const key=g.name+':'+id;
      if(bank[key])return bank[key];
      const out=new T.BufferGeometry(),uv=g.attributes.uv.clone();
      const [x,y,r,b]=plaques.gate,[u,v]=plaques[id];
      let corners=0;
      for(let i=0;i<uv.count;i++){
        const a=Math.round(uv.getX(i)*2048),d=Math.round((1-uv.getY(i))*2048);
        if(a<x||a>r||d<y||d>b)continue;
        uv.setXY(i,(a+u-x)/2048,1-(d+v-y)/2048);
        ++corners;
      }
      if(corners!==8)throw Error('Expected both faces of the gateway plaque');
      out.name=key;
      out.setIndex(g.index);
      for(const attr in g.attributes)out.setAttribute(attr,attr==='uv'?uv:g.attributes[attr]);
      for(const part of g.groups)out.addGroup(part.start,part.count,part.materialIndex);
      out.boundingBox=g.boundingBox.clone();
      out.boundingSphere=g.boundingSphere.clone();
      return bank[key]=out;
    }
    function create(name,lod=0,inscription) {
      if (!Object.prototype.hasOwnProperty.call(encoded,name))throw RangeError('Unknown Ford building '+name);
      const key=name+(lod?':far':':near');
      const g=bank[key] || (bank[key]=geometry(T,encoded[name][lod?1:0]));
      g.name=key;
      const group=new T.Group();
      group.name='ford:'+key;
      const mesh=new T.Mesh(g,[paint,glow]);
      mesh.name=key;
      mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);
      if(name==='gate'){
        const setPlaque=id=>{
          mesh.geometry=withPlaque(g,id);
          group.userData.plaque=id;
        };
        setPlaque(inscription??'gate');
        if(inscription==null)group.addEventListener('added',()=>{
          setPlaque(plaqueAt(group.position.x,group.position.z));
        });
      }
      return group;
    }
    const result={catalog,create,ready,plaqueAt};
    groups.set(T,result);
    return result;
  };
})(typeof window!=='undefined'?window:globalThis);
