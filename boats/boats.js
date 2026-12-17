/* Wuyin Mountain · Boat yard, carved timber, PBR textures, articulation and local buffers. */
(function (root) {
  'use strict';
  const catalog = {"ferry":{"w":2.3,"d":6.2,"h":2.48,"waterline":0,"deckY":0.43,"draft":0.46,"driver":[0,0.43,-1.78],"passenger":[0,0.43,1.78],"boxes":[[0,0,2.26,3.32],[0,-2.12,1.75,1.1],[0,2.12,1.66,1.1],[0,-2.87,1.13,0.46],[0,2.87,0.96,0.46]],"pivots":{"canopy":[0,0.77,0],"oar":[0.7,0.94,-2.36],"lantern":[-0.66,1.64,2.01],"banner":[-0.755,1.99,-2.24]},"oarGrip":[0.34,1.39,-1.25],"oarBlade":[1.41,-0.41,-4.64]},"cart":{"w":2.34,"d":6,"h":3.17,"wheelRadius":0.69,"driver":[0,1.21,1.435],"hitch":[0,0.88,4.18],"shafts":[[-0.542,0.88,4.18],[0.542,0.88,4.18]],"boxes":[[0,0,1.78,3.52],[0,0,2.26,1.42],[-0.596,2.94,0.19,2.5],[0.596,2.94,0.19,2.5]],"pivots":{"wheelL":[-1.02,0.69,0],"wheelR":[1.02,0.69,0],"banner":[-0.838,3.02,-1.37],"lantern":[0.876,2.37,1.105]}},"dock":{"w":2.9,"d":5.8,"h":0.84,"deckY":0,"end":[0,0,5.8],"groundY":0,"waterline":-0.43,"boxes":[[-1.31,2.94,0.27,5.34],[1.31,0.38,0.28,0.28],[1.31,2.82,0.28,0.28]]},"cargo":{"w":2.1,"d":1.4,"h":1.34,"boxes":[[0,0,2.08,1.31]]},"post":{"w":0.42,"d":0.42,"h":0.95,"boxes":[[0,0,0.37,0.37]]},"basket":{"w":0.6,"d":0.57,"h":0.75,"boxes":[[0,0,0.55,0.55]]},"barrel":{"w":0.71,"d":0.71,"h":0.91,"boxes":[[0,0,0.62,0.62]]},"net":{"w":2.65,"d":0.88,"h":1.96,"boxes":[[0,0,2.36,0.51]]},"crate":{"w":0.86,"d":0.67,"h":0.65,"boxes":[[0,0,0.87,0.68]]},"coil":{"w":0.59,"d":0.59,"h":0.095,"boxes":[]},"horse":{"w":1.13,"d":2.53,"h":2.04,"cartOffset":[0,0,3.68],"hitch":[0,0.88,0.5],"boxes":[[0,-0.06,0.72,1.8],[0,0.951,0.337,0.671]],"pivots":{"neck":[0,1.329,0.481],"head":[0,1.774,0.872],"earL":[-0.069,1.864,0.883],"earR":[0.069,1.864,0.883],"tail":[0,1.286,-0.749],"legFL":[-0.156,0.855,0.459],"legFR":[0.156,0.855,0.459],"legBL":[-0.157,0.807,-0.379],"legBR":[0.157,0.807,-0.379]},"parent":{"head":"neck","earL":"head","earR":"head"}}};
  const encoded = {"ferry":[{"body":{"length":539620,"triangles":14194,"z":"@asset(boats/01.bin)"},"canopy":{"length":256172,"triangles":7740,"z":"@asset(boats/02.bin)"},"oar":{"length":12428,"triangles":352,"z":"@asset(boats/03.bin)"},"banner":{"length":9788,"triangles":268,"z":"@asset(boats/04.bin)"},"lantern":{"length":20252,"triangles":552,"z":"@asset(boats/05.bin)"}},{"body":{"length":27772,"triangles":912,"z":"@asset(boats/06.bin)"},"canopy":{"length":3308,"triangles":80,"z":"@asset(boats/07.bin)"},"oar":{"length":3444,"triangles":114,"z":"@asset(boats/08.bin)"},"banner":{"length":156,"triangles":4,"z":"jcGxDYMwEEDRjyEkRTokmhRWNmAAJLwUJYzCKtwcNCgbuIiwhSVfmnRp8l4N3PlqnmxvFAqif/A60qmcmWWh70mJEFbVdRhk30VVxDlxYC12nqZ5HH04fM6xbWLX6Q+MKStT1uZ6u/CHDw=="},"lantern":{"length":2260,"triangles":74,"z":"@asset(boats/09.bin)"}}],"cart":[{"body":{"length":350180,"triangles":9318,"z":"@asset(boats/10.bin)"},"wheelL":{"length":63732,"triangles":1530,"z":"@asset(boats/11.bin)"},"wheelR":{"length":63460,"triangles":1530,"z":"@asset(boats/12.bin)"},"banner":{"length":10604,"triangles":268,"z":"@asset(boats/13.bin)"},"lantern":{"length":20236,"triangles":552,"z":"@asset(boats/14.bin)"}},{"body":{"length":26428,"triangles":732,"z":"@asset(boats/15.bin)"},"wheelL":{"length":8220,"triangles":228,"z":"@asset(boats/16.bin)"},"wheelR":{"length":8220,"triangles":228,"z":"@asset(boats/16.bin)"},"banner":{"length":156,"triangles":4,"z":"jcExDoIwGIDRz6LogIu6SdKYuLKx0+NwAyYbbsJR2nNwDUjT0KS/i5sL75VAxc/9xbwicOBdP7mGtAlbpm3pe1IiBCfium6cptE5743xBrRG24+1w7DEuOQcH7fYNPIHpYqjKkp1vpzY4Qs="},"lantern":{"length":2260,"triangles":74,"z":"@asset(boats/17.bin)"}}],"dock":[{"body":{"length":232124,"triangles":5668,"z":"@asset(boats/18.bin)"}},{"body":{"length":16268,"triangles":496,"z":"@asset(boats/19.bin)"}}],"cargo":[{"body":{"length":247828,"triangles":6242,"z":"@asset(boats/20.bin)"}},{"body":{"length":13220,"triangles":510,"z":"@asset(boats/21.bin)"}}],"post":[{"body":{"length":22884,"triangles":622,"z":"@asset(boats/22.bin)"}},{"body":{"length":1548,"triangles":56,"z":"@asset(boats/23.bin)"}}],"basket":[{"body":{"length":74348,"triangles":2012,"z":"@asset(boats/24.bin)"}},{"body":{"length":1924,"triangles":66,"z":"@asset(boats/25.bin)"}}],"barrel":[{"body":{"length":31684,"triangles":802,"z":"@asset(boats/26.bin)"}},{"body":{"length":1900,"triangles":76,"z":"@asset(boats/27.bin)"}}],"net":[{"body":{"length":157308,"triangles":4060,"z":"@asset(boats/28.bin)"}},{"body":{"length":17436,"triangles":468,"z":"@asset(boats/29.bin)"}}],"crate":[{"body":{"length":20300,"triangles":440,"z":"@asset(boats/30.bin)"}},{"body":{"length":540,"triangles":12,"z":"vc8xCoMwFAbgR/oI4uTYKVOd6tRL9AAdXXqDHqGUXiSjN/ACWbyEQjZPIKEIfe8ZwSF27Mf7H/mNCB4B4AQLb4w3njbxzEjzQeugA20SmJYWAIpiG7Z8Kc+3YfzUkjuxPFaGm0XyIciDMtyw7rqa0zTjyFk7VhVKsCwlsbftPHOmLJsk8eDcMEj63kniIf42PMmLwI71fu+9d8KD3BKu5JJwJqDUAZX6ueGPvg=="}}],"coil":[{"body":{"length":31660,"triangles":856,"z":"@asset(boats/31.bin)"}},{"body":{"length":1380,"triangles":50,"z":"@asset(boats/32.bin)"}}],"horse":[{"body":{"length":464332,"triangles":15636,"z":"@asset(boats/33.bin)"},"traces":{"length":8252,"triangles":248,"z":"@asset(boats/34.bin)"},"neck":{"length":159068,"triangles":5116,"z":"@asset(boats/35.bin)"},"head":{"length":158564,"triangles":4766,"z":"@asset(boats/36.bin)"},"earL":{"length":7592,"triangles":233,"z":"@asset(boats/37.bin)"},"legFL":{"length":27212,"triangles":836,"z":"@asset(boats/38.bin)"},"legBL":{"length":27820,"triangles":836,"z":"@asset(boats/39.bin)"},"earR":{"length":7528,"triangles":233,"z":"@asset(boats/40.bin)"},"legFR":{"length":26252,"triangles":836,"z":"@asset(boats/41.bin)"},"legBR":{"length":27532,"triangles":836,"z":"@asset(boats/42.bin)"},"tail":{"length":74284,"triangles":2592,"z":"@asset(boats/43.bin)"}},{"body":{"length":62044,"triangles":2896,"z":"@asset(boats/44.bin)"},"traces":{"length":5804,"triangles":248,"z":"@asset(boats/45.bin)"},"neck":{"length":16020,"triangles":674,"z":"@asset(boats/46.bin)"},"head":{"length":34132,"triangles":1462,"z":"@asset(boats/47.bin)"},"earL":{"length":1436,"triangles":56,"z":"@asset(boats/48.bin)"},"legFL":{"length":5564,"triangles":228,"z":"@asset(boats/49.bin)"},"legBL":{"length":5564,"triangles":228,"z":"@asset(boats/50.bin)"},"earR":{"length":1436,"triangles":56,"z":"@asset(boats/51.bin)"},"legFR":{"length":5564,"triangles":228,"z":"@asset(boats/52.bin)"},"legBR":{"length":5564,"triangles":228,"z":"@asset(boats/53.bin)"},"tail":{"length":5292,"triangles":216,"z":"@asset(boats/54.bin)"}}]};
  const textures = {"pigment":"@asset(boats/55-pigment.webp)","relief":"@asset(boats/56-relief.webp)","surface":"@asset(boats/57-surface.webp)"};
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
      if (!pair) throw Error('Invalid boat code');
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
      } else throw Error('Invalid boat block');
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
        p[i*3+j]=((data[k] | data[k+n]<<8)<<16>>16)/4000;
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

  root.FordBoats=function FordBoats(T) {
    if(groups.has(T))return groups.get(T);
    const bank=Object.create(null);
    const paint=new T.MeshStandardMaterial({name:'Ferry / waxed ash and bronze',vertexColors:true,roughness:.7,metalness:.04,side:T.DoubleSide});
    const distant=new T.MeshStandardMaterial({name:'Ferry / distance',vertexColors:true,roughness:.74,metalness:.05,side:T.DoubleSide});
    const glow=new T.MeshBasicMaterial({name:'Ferry / silk lantern',vertexColors:true,side:T.DoubleSide});
    glow.customProgramCacheKey=()=> 'ford-boats-lamp';
    glow.onBeforeCompile=shader=>{
      const vary='varying vec3 yardN, yardEye;\n';
      shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nyardN=normalMatrix*normal;yardEye=-(modelViewMatrix*vec4(position,1.0)).xyz;');
      shader.fragmentShader=vary+shader.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(.34,.11,.08),vec3(1.32,1.22,1.12),smoothstep(0.,1.,abs(dot(normalize(yardN),normalize(yardEye)))));');
    };
    function texture(name,srgb){
      return new Promise(resolve=>{
        if(typeof Image==='undefined'){resolve(null);return;}
        const img=new Image();
        img.onload=()=>{
          const t=new T.Texture(img);
          if(srgb)t.colorSpace=T.SRGBColorSpace;
          t.name='Boat yard / '+name;
          t.anisotropy=srgb?4:2;
          t.needsUpdate=true;
          resolve(t);
        };
        img.onerror=()=>resolve(null);
        img.src='data:image/webp;base64,'+textures[name];
      });
    }
    const ready=Promise.all([texture('pigment',true),texture('relief'),texture('surface')]).then(([main,normal,orm])=>{
      if(!main)return false;
      paint.map=distant.map=glow.map=main;
      if(normal){paint.normalMap=normal;paint.normalScale.set(.76,.76);}
      if(orm){paint.roughnessMap=paint.metalnessMap=orm;paint.roughness=paint.metalness=1;}
      paint.needsUpdate=distant.needsUpdate=glow.needsUpdate=true;
      return !!normal&&!!orm;
    });
    function create(name,lod=0) {
      if(!Object.prototype.hasOwnProperty.call(encoded,name))throw RangeError('Unknown yard asset '+name);
      const key=name+(lod?':far':':near');
      const group=new T.Group();group.name='ford:'+key;
      const spec=catalog[name],pivots=spec.pivots||{},parent=spec.parent||{};
      const parts={};
      for(const [id,data] of Object.entries(encoded[name][lod?1:0])){
        const k=key+':'+id;
        const g=bank[k]||(bank[k]=geometry(T,data));
        g.name=k;
        const base=lod?distant:paint;
        const obj=new T.Mesh(g,g.groups.length===1?base:[base,glow]);
        obj.name=id;obj.castShadow=!lod;obj.receiveShadow=true;
        if(pivots[id])obj.position.fromArray(pivots[id]);
        parts[id]=obj;
      }
      for(const [id,obj] of Object.entries(parts)){
        const p=parts[parent[id]];
        if(p){obj.position.sub(new T.Vector3().fromArray(pivots[parent[id]]));p.add(obj);}
        else group.add(obj);
      }
      Object.defineProperty(group,'parts',{value:parts});
      group.userData.asset=name;
      return group;
    }
    // Seconds, normalized walk speed and optional distance-driven phase. No
    // scene clock is installed, so pausing the game pauses the animal as well.
    function poseHorse(g,t,pace=0,phase=t*5.15) {
      const p=g.parts;
      if(!p || !p.neck)return;
      const {sin,cos,exp,max,min}=Math;
      const speed=max(0,min(1,pace));
      const breath=sin(t*2.14)+.23*sin(t*4.28+.4);
      p.body.scale.x=1+.008*breath;
      p.body.scale.y=1+.0015*breath;
      p.neck.rotation.x=.009*breath+.017*sin(t*.873)+speed*.041*cos(phase*2);
      p.neck.rotation.y=.021*sin(t*.663+.85);
      p.head.rotation.x=.031*sin(t*.964+.411)+.006*breath+.019*speed*sin(phase*2);
      p.head.rotation.y=.039*sin(t*.526-.25);
      p.earL.rotation.x=.072*sin(1.61*t)+.27*exp(-21*(1+cos(2.84*t)));
      p.earR.rotation.x=.049*sin(1.03*t+2.35)+.19*exp(-36*(1+sin(2.33*t)));
      p.earL.rotation.z=.079*sin(1.514*t+.22);
      p.earR.rotation.z=.065*sin(1.17*t+1.61);
      p.tail.rotation.z=.084*sin(t*1.063)+.292*sin(t*4.12)*exp(-5*(1+cos(t*.974)));
      p.tail.rotation.x=.032*sin(t*2.02)+speed*.066;
      if(!g.userData.steps)g.userData.steps=['legFL','legBR','legFR','legBL'];
      for(let i=0;i<4;++i) {
        const l=p[g.userData.steps[i]], q=phase+i*Math.PI*.5;
        l.rotation.x=.183*speed*sin(q);
        l.position.y=catalog.horse.pivots[l.name][1]+.053*speed*max(0,-cos(q))**2;
      }
    }
    const result={catalog,create,ready,poseHorse};
    groups.set(T,result);
    return result;
  };
})(typeof window!=='undefined'?window:globalThis);
