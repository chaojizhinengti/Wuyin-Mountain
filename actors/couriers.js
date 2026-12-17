function FordActorsSource(){
/* 雾隐山 • actors. All joints in metres, right handed, +Z forward. */
(function(){
'use strict';
const T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), P=Math.PI, s=Math.sin,c=Math.cos,
  mix=(a,b,u)=>a+(b-a)*u, sat=x=>Math.max(0,Math.min(1,x)), smooth=x=>(x=sat(x),x*x*(3-2*x));
let salt=264222, tex;
const rand=()=>((salt=Math.imul(1664525,salt)+1013904223|0)>>>0)/4294967296;
function atlas(){
  if(tex)return tex;
  const canvas=document.createElement("canvas"); canvas.width=canvas.height=1024;
  const d=canvas.getContext("2d"); d.fillStyle="#fff"; d.fillRect(0,0,1024,1024);
  const line=(pts,col,width=1)=>{d.strokeStyle=col;d.lineWidth=width;d.beginPath();d.moveTo(...pts[0]);for(let p of pts.slice(1))p.length==2?d.lineTo(...p):d.bezierCurveTo(...p);d.stroke()};
  function tile(i,f){d.save();d.translate(i%4*256+4,Math.floor(i/4)*256+4);d.beginPath();d.rect(0,0,248,248);d.clip();f();d.restore()}
  // Hand-drawn ink bamboo, dry brush grain and broken edges.
  tile(1,()=>{
    for(let i=0;i<3;i++){
      let x=22+i*105;
      line([[x-22,256],[x-25,132,x+16,75,x+78,-26]],'#394253b0',5-i);
      for(let y=30+i*22;y<247;y+=67){
        const X=x+42-0.29*y;
        for(let k=0;k<2;k++){
          let side=k?1:-1;line([[X,y],[X+36*side,y-23],[X+77*side,y-28]],'#2f353eaa',2);
          for(let j=0;j<7;j++){
            const a=X+side*(7+rand()*67),b=y-0.35*Math.abs(X-a),e=a+side*(rand()*46+12),f=b+rand()*54-31;
            d.beginPath();d.moveTo(a,b);d.quadraticCurveTo(a+3*side,b-6,e,f);
            d.quadraticCurveTo(a,b+6,a,b);d.fillStyle=rand()<.5?'#212934bd':'#53505977';d.fill()
          }
        }
      }
    }
    for(let j=0;j<115;j++){let a=rand()*248,b=rand()*248;d.fillStyle='#4c516777'; d.fillRect(a,b,2,rand()*4)}
    line([[4,0],[4,248]],'#56637777',3);line([[244,0],[244,248]],'#56637777',3)
  });
  // Feather barb and a bright ridge; also used as the directional hair grain.
  tile(2,()=>{for(const side of [-1,1])for(let j=-90;j<296;j+=3){
    let z=j+rand()*3;line([[124,z],[124+side*64,z+32,124+side*98,z+58,124+side*140,z+106]],rand()<.7?'#0d182570':'#0d182527',1+rand()*3)
  }line([[124,0],[124,248]],'#ececee7f',5)});
  tile(3,()=>{for(let i=0;i<240;i++){let x=rand()*248;line([[x,0],[x+rand()*13,113,x-14,88,x-2,248]],rand()<.5?'#06122939':'#0d102619',1+rand()*4)}});
  tile(4,()=>{for(let y=0;y<256;y+=8){for(let x=0;x<256;x+=8){d.fillStyle=(x+y)%16?'#16223933':'#16223988';d.fillRect(x,y,7,7)}} 
    for(let y=0;y<248;y+=37) line([[0,y],[145,y]],'#171d2489',2);
  });
  // Brocade repeated waves and a weathered hem.
  tile(5,()=>{for(let y=-12;y<280;y+=25)for(let x=0;x<316;x+=58)for(let r=4;r<29;r+=6){d.strokeStyle='#836e6670';d.lineWidth=2;d.beginPath();d.arc(x-(y%2?29:0),y,r,P,2*P);d.stroke()}
    line([[0,231],[248,231]],'#63553d99',3);line([[0,240],[248,240]],'#63553d99',5)
  });
  for(let ti=6;ti<=7;ti++)tile(ti,()=>{
    const floral=ti===6;
    d.fillStyle=floral?'#f5effc':'#718294';d.fillRect(0,0,248,248);
    for(let i=0;i<115;i++){
      let x=rand()*249;line([[x,0],[x-9,61,x+5,132,x-9,248]],i%2?'#392f5015':'#ffffff24',rand()*2)
    }
    for(let k=0;k<4;k++){
      const y=k*77-12;
      if(floral){
        for(let i=0;i<24;i++){
          const a=i*.32+k,b=130+100*c(a),p=y+39*s(a);
          line([[b,p],[b+10,p+4,b+20,p-8,b+31,p+8]],'#877baf5d',1.4);
          for(let j=0;j<5;j++){
            let t=j*2*P/5;
            line([[b,p],[b+9*c(t-.67),p+9*s(t-.67),b+9*c(t+.67),p+9*s(t+.67),b,p]],i%3?'#c0a3d25b':'#fff8ffca',1.8)
          }
        }
      }else for(let j=0;j<5;j++){
        const a=y+j*4;
        line([[4,a],[106,a-55,177,a+64,198,a-8],[209,a-59,132,a+6,186,a-13]],j%2?'#3e485b8c':'#fae0a4ae',j%2?5:2.6)
      }
    }
    for(let x of [4,10,239,244])line([[x,0],[x,248]],floral?'#aba3b272':'#ffe1a597',2)
  });
  tex=new T.CanvasTexture(canvas); tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex
}
function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function smoothSeams(g){
  const a=g.attributes.position,n=g.attributes.normal,lookup=new Map(),tmp=new THREE.Vector3(),other=new THREE.Vector3()
  for(let i=0;i<a.count;i++){
    let x=Math.round(a.getX(i)*1e6),y=Math.round(a.getY(i)*1e6),z=Math.round(a.getZ(i)*1e6)
    const key=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0
    const j=lookup.get(key)
    if(j===undefined){lookup.set(key,i);continue}
    if(Math.abs(a.getX(j)-a.getX(i))>.000002||Math.abs(a.getY(j)-a.getY(i))>.000002||Math.abs(a.getZ(j)-a.getZ(i))>.000002)continue
    tmp.fromBufferAttribute(n,j);other.fromBufferAttribute(n,i);
    if(tmp.dot(other)>.1){tmp.add(other).normalize();n.setXYZ(i,tmp.x,tmp.y,tmp.z);n.setXYZ(j,tmp.x,tmp.y,tmp.z)}
  }
}
function attributes(g,p,k,u,ind){
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ind);g.computeVertexNormals();smoothSeams(g);return g;
}
window.makeCourier=function(female=false,options={}){
  const loaded=!!options.restore
  const rich=options.detail!==false, focus=options.focus||false;
  salt=female?435:583;atlas();salt=female?435:583;
  const F=female, root=new T.Group(), base=group(root),pelvis=group(base,0,.96), chest=group(pelvis),head=group(chest,0,F?.587:.59,.005),
    headHair=F?0xebe5f6:0x343649, hairSh=F?0xb9accc:0x191825, gold=0xdba968, ice=0xdaf8ff, brass=F?0xf0e8f8:gold,
    face=F?0xf8d1c6:0xe5ab91, pink=F?0xde607d:0xaa3930, robes=F?0xe1defa:0x234458, edge=F?0x997ed7:0x24374b, collar=F?0xececff:0xbbc4bf, boots=F?0xd5c8e4:0x1c1b25;
  base.scale.set(F?.871:1,F?.928:1,F?.9:1);
  const fabric=new T.MeshPhongMaterial({map:atlas(),side:T.DoubleSide,vertexColors:true,specular:0x181d25,shininess:19}),
    glow=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false}),
    silk=new T.MeshPhongMaterial({map:tex,side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.6,depthWrite:false,specular:0x6f6680,shininess:19});
  const buckets=new Map();
  function batch(o,mat=fabric){
    let sets=buckets.get(o)||new Map();buckets.set(o,sets);
    if(!sets.has(mat))sets.set(mat,{p:[],k:[],u:[],ind:[]});return sets.get(mat)
  }
  // Parametric rings/cross sections are compiled to one draw per bone.
  function surface(o,n,m,shade,fn,pattern=0,mat){
    if(loaded){batch(o,mat);return}
    let b=batch(o,mat),idx=b.p.length/3, tint=new T.Color(), a=pattern%4*256+5, q=(pattern>>2)*256+5;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      let u=i/n,v=j/m,r=fn(u,v,i,j),rgb=typeof shade==='function'?shade(u,v,i,j):shade;
      b.p.push(r[0],r[1],r[2]); tint.set(rgb).multiplyScalar(r[3]??1);b.k.push(tint.r,tint.g,tint.b);
      b.u.push((a+246*u)/1024,1-(q+246*v)/1024);
      if(i&&j){let d=idx+j*(n+1)+i;b.ind.push(d-n-2,d-n-1,d,d-n-2,d,d-1)}
    }
  }
  // Sections top to bottom: height, half-width, half-depth, longitudinal offset, x offset, shade.
  function ring(o,r,col,pat=0,fold=0,n=22,mat){
    surface(o,n,r.length-1,col,(u,v,i,j)=>{
      const [y,w,h,z=0,x=0,k=1]=r[j],a=u*2*P+P,b=s(a*11+v)+.34*c(a*16-v*4);
      return [x+s(a)*w*(1+fold*b),y,z+c(a)*h*(1+fold*b),k*(1+Math.min(2.5*fold,.18)*b)]
    },pat,mat)
  }
  function orb(o,x,y,z,w,h,l,col,ns=10,mat){
    surface(o,ns,Math.max(4,ns>>1),col,(u,v)=>[x+w*s(u*P*2)*s(v*P),y+h*c(v*P),z+l*c(u*P*2)*s(v*P),.8+.28*(1-v)],0,mat)
  }
  // Tapered cable. Each control point supplies its own radius.
  function rope(o,pts,col,n=5,mat){
    if(loaded){batch(o,mat);return}
    const vs=pts.map(p=>V(...p)),vectors=vs.map((p,i)=>vs[Math.min(vs.length-1,i+1)].clone().sub(vs[Math.max(0,i-1)]).normalize());
    let x=V(0,0,1);if(Math.abs(vectors[0].z)>.92)x=V(1,0,0);
    const axes=vectors.map(t=>{x=x.clone().addScaledVector(t,-x.dot(t)).normalize();return[x,t.clone().cross(x)]});
    surface(o,n,pts.length-1,col,(u,v,i,j)=>{
      const a=u*2*P, r=pts[j][3],p=vs[j].clone().addScaledVector(axes[j][0],c(a)*r).addScaledVector(axes[j][1],s(a)*r);
      return p.toArray()
    },0,mat)
  }
  const cable=(o,p,r,col,n=5,mat)=>rope(o,p.map(a=>[...a,r]),col,n,mat);
  function loop(o,x,y,z,w,h,r,col,plane='xz',mat){
    let pts=[];for(let i=0;i<=32;i++){let a=i*P/16;pts.push([x+w*s(a),y+(plane==='xy'?h*c(a):0),z+(plane==='xy'?0:h*c(a))])}cable(o,pts,r,col,5,mat)
  }
  function plume(o,a,b,end,w,col,pat=2,curl=0){
    const curve=new T.QuadraticBezierCurve3(V(...a),V(...b),V(...end)),vec=V(...end).sub(V(...a)).normalize(),axis=V(c(curl),0,s(curl));
    const dir=axis.clone().addScaledVector(vec,-vec.dot(axis)).normalize(),normal=vec.clone().cross(dir);
    surface(o,4,7,col,(u,v)=>{
      let f=w*Math.pow(Math.max(0,s(P*v)),.68),p=curve.getPoint(v).addScaledVector(dir,f*(u*2-1)).addScaledVector(normal,.38*f*(1-Math.abs(2*u-1)));
      return [...p.toArray(),.54+.61*v+.22*s(P*u)]
    },pat)
  }
  // Shared clothing library. All atlases are generated in the local runtime and can be exported as glTF textures.
  const wovenEvents=[];
  function wovenTick(t,dt,speed,drift,kneel,w,slide,soar,land){
    for(let i=0;i<wovenEvents.length;i++)wovenEvents[i](t,dt,speed,drift,kneel,w,slide,soar,land)
  }
  function wovenTag(mt,label){
    mt.name=(F?'月泠 · ':'沈砚 · ')+label;return mt
  }
  // Normal, roughness and metallic channels follow the dyed motifs. Warp/weft and twill repeat in 24 texels.
  function wovenMaterial(base,silver){
    if(options.patterns){
      const [dye,ormMap,normalMap]=options.patterns.shift(),k=rich?.73:.47;base=dye
    base.name=silver?'藤萝织色':'玄青锦地';ormMap.name=base.name+'·粗糙金属';normalMap.name=base.name+'·织纹';
    base.anisotropy=rich?8:4;ormMap.anisotropy=normalMap.anisotropy=rich?4:2;base.needsUpdate=true;
    const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:base,normalMap,normalScale:new T.Vector2(k,k),
      roughnessMap:ormMap,metalnessMap:ormMap,metalness:1,roughness:1});
    return wovenTag(mat,silver?'藤萝纹缎':'云海锦袍')
  }

    const src=base.image, W=src.width,H=src.height,ctx=src.getContext('2d'),original=ctx.getImageData(0,0,W,H);
    const w=W,h=H;
    const packed=document.createElement('canvas'),normals=document.createElement('canvas');
    packed.width=normals.width=w;packed.height=normals.height=h;
    function processWeave(rgb,w,h,silver){
      const n=w*h,s=Math.sin,c=Math.cos,P=Math.PI;
      const hmap=new Uint8Array(n),satin=new Uint8Array(24*24),brocade=new Uint8Array(24*24);
      const orm=new Uint8ClampedArray(n*4),nm=new Uint8ClampedArray(n*4);
    for(let y=0;y<24;y++)for(let x=0;x<24;x++){
      const i=x+24*y,bias=((x>>2)+(y>>2))&1;
      let h=bias?x:y,l=bias?y:x;
      satin[i]=128+Math.round(12*c(P*.5*h)+6*s(P*.5*l)+5*c(.25*P*(x-y)));
      brocade[i]=128+Math.round(15*c((x+2*y)*P/3)+6*s((x-y)*P/4)+8*c(P*x/2));
    }
    for(let y=0,k=0;y<h;y++){
      const row=y/h>.5,iy=(y%24)*24;
      for(let x=0;x<w;x++,k++){
        let off=k*4,r=rgb[off],g=rgb[off+1],b=rgb[off+2],a=rgb[off+3],l=(r+2*g+b)>>2;
        const cell=(x*4/w|0)+(row?4:0),dry=!silver&&(cell===4||cell===6),feather=!silver&&cell===3,plain=!silver&&cell===0;
        const p=iy+x%24,thread=(silver?satin[p]:brocade[p])-128;
        let ridge,metal,rough,shade;
        const grain=(((Math.imul((x&63)+281*(y&63),73939133)>>>22)&63)-31)*.14;
        if(silver){
          const veil=a<205;
          const gilt=Math.min(1,Math.max(0,(r-b+19)*.016))*Math.min(1,l/178);
          const motif=Math.min(1,Math.max(0,(b-g-21)*.022));
          let silk=veil?.5:1;
          ridge=(l-178)*.23+47*gilt+thread*.67*silk+2*grain+10*motif;
          rough=(veil?147:169)-71*gilt-18*motif+thread*.62;
          metal=1+88*gilt+6*motif;
          shade=1+(thread*.00175+grain*.004)*silk
        }else if(feather){
          ridge=(l-44)*.69+grain;
          rough=184-57*Math.min(1,l/106)+grain*4;
          metal=5;shade=1+grain*.007
        }else if(dry){
          const gilt=Math.min(1,Math.max(0,(l-50)*.017));
          ridge=(l-43)*.35+grain*3+gilt*45;
          rough=147+grain*4-gilt*49;metal=1+119*gilt;shade=1+grain*.013
        }else{
          const gilt=plain?0:Math.min(1,Math.max(0,(l-55)*.012))*Math.min(1,Math.max(0,(r-b+32)*.017));
          ridge=(plain?(l-232)*.21:(l-35)*.13)+gilt*27+grain+thread*.67;
          metal=1+91*gilt;rough=(cell===5?169:178)+thread*.79-82*gilt;shade=1+thread*(cell===5?.0045:.0022)+grain*(cell===5?.018:.008)
        }
        hmap[k]=Math.min(235,Math.max(12,128+ridge))|0;
        orm[off]=255;orm[off+1]=Math.round(rough/4)*4;orm[off+2]=Math.round(metal/4)*4;orm[off+3]=255;
        rgb[off]=r*shade;rgb[off+1]=g*shade;rgb[off+2]=b*shade
      }
    }
    for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
      const l=x===0?k:k-1,r=x===w-1?k:k+1,u=y===0?k:k-w,d=y===h-1?k:k+w;
      const du=(hmap[l]-hmap[r])*.0115,dv=(hmap[d]-hmap[u])*.0115,q=127/Math.sqrt(1+du*du+dv*dv),off=k*4;
      nm[off]=128+Math.round(du*q/2)*2;nm[off+1]=128+Math.round(dv*q/2)*2;nm[off+2]=128+Math.round(q);nm[off+3]=255
    }

      return [rgb,orm,nm]
    }
    const paint=([rgb,orm,nm])=>{
       for(const [canvas,bytes] of [[src,rgb],[packed,orm],[normals,nm]])
          canvas.getContext('2d').putImageData(new ImageData(bytes,w,h),0,0)
    }
    if(options.deferAtlas)options.deferAtlas(processWeave,original.data,src,silver,paint)
    else paint(processWeave(original.data,w,h,silver))
    const ormMap=new T.CanvasTexture(packed),normalMap=new T.CanvasTexture(normals),k=rich?.73:.47;
    base.name=silver?'藤萝织色':'玄青锦地';ormMap.name=base.name+'·粗糙金属';normalMap.name=base.name+'·织纹';
    base.anisotropy=rich?8:4;ormMap.anisotropy=normalMap.anisotropy=rich?4:2;base.needsUpdate=true;
    const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:base,normalMap,normalScale:new T.Vector2(k,k),
      roughnessMap:ormMap,metalnessMap:ormMap,metalness:1,roughness:1});
    return wovenTag(mat,silver?'藤萝纹缎':'云海锦袍')
  }
  function wovenGlaze(label,kind){
    const isGold=kind===0,isStone=kind===1;
    let mt=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:isGold?.265:isStone?.22:.39,
      metalness:isGold?.51:isStone?.074:.235});
    if(isGold||isStone){
      // Broad glancing light on polished metal, or soft backscatter in the translucent stone.
      mt.customProgramCacheKey=()=>isGold?'bronzeThread':'glazeStone';
      mt.onBeforeCompile=sh=>{
        sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',(isGold?
          'vec3 rv=reflect(-normalize(vViewPosition),normal);float band=pow(max(0.,1.-abs(dot(rv,vec3(.23,.62,.08))-.29)),19.);outgoingLight+=diffuseColor.rgb*(.073+.26*band);':
          'float atEdge=1.-max(0.,dot(normalize(vViewPosition),normal));outgoingLight+=diffuseColor.rgb*(.113+.26*atEdge*atEdge);')+'\n#include <opaque_fragment>')
      }
    }
    return wovenTag(mt,label)
  }
  const wovenGold=wovenGlaze('鎏金丝与铜扣',0),wovenJade=wovenGlaze('冰种玉坠',1),wovenPearl=wovenGlaze('珠珐琅',2);
  // Anatomical neck and throat. Ambient occlusion increases under the jaw and along the cloth rim.
  function wovenNeck(){
    const mt=wovenTag(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.62}),'颈部');
    const tone=F?0xf2c5ba:0xd49e87;
    surface(chest,rich?64:34,rich?29:15,tone,(u,v)=>{
      const a=2*P*(u-.5),ang=Math.abs(a),cf=c(a),sf=s(a),front=Math.max(0,cf),rear=Math.max(0,-cf),
        taper=smooth((v-.39)/.61),y=.688-.202*v,
        bend=.28+1.08*(1-v),slope=ang-bend,tendon=Math.exp(-24*slope*slope)*s(P*v),
        throat=Math.exp(-42*ang*ang-64*(v-.50)*(v-.50)),deep=Math.exp(-14*(v-.37)*(v-.37)),
        w=(F?.0452:.0518)+.0043*(1-v)**2+taper*(F?.059:.046)+.0027*tendon,
        d=(F?.046:.051)+.0026*s(v*P)+taper*(F?.048:.037)+.0028*tendon+throat*(F?.00173:.00437),
        z=.004+.0014*(1-v)+taper*.003-.005*rear,
        sh=(.835+.066*cf-.346*deep*(.623+.377*front)-.24*taper-.18*rear+.094*tendon+.033*throat-.086*Math.exp(-31*(slope+.194)**2)*s(P*v))
          *(1-(F?.24:.19)*smooth((v-.45)*4.1)*(1-front**3))*(1-.12*Math.exp(-130*(v-.687)**2));
      return [w*sf,y,z+d*cf,sh]
    },0,mt)
  }
  // A compact construction for individual embroidered flowers and small raised leaves.
  function wovenLeaf(parent,from,to,bend,width,n,color,mat=wovenGold){
    let axis=V(...to).sub(V(...from)),side=V(...bend).cross(axis).normalize(),normal=axis.clone().cross(side).normalize();
    surface(parent,rich?4:2,n,color,(u,v)=>{
      const taper=Math.pow(Math.max(1e-4,s(P*v)),.76),span=(u-.5)*width*taper;
      const p=V(...from).addScaledVector(axis,v).addScaledVector(side,span).addScaledVector(normal,width*(.16*s(u*P)+.062)*taper);
      return [p.x,p.y,p.z,.72+.26*v+.15*s(P*u)]
    },0,mat)
  }
// 沈砚的独立八区服饰图集。经纬线、金线、羽片、皮革在装配时绘制一次。
  const snHi=typeof rich!=='undefined'&&rich;
  function snTextiles(){
    if(options.patterns)return wovenMaterial(null,false)
    const canvas=document.createElement("canvas");canvas.width=snHi?2048:1024;canvas.height=snHi?1024:512;
    const g=canvas.getContext("2d",options.deferAtlas?{willReadFrequently:true}:undefined);if(!snHi)g.scale(.5,.5);
    let state=4237;
    const rnd=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
    function path(points,w,col){
      g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(...points[0]);
      for(let p of points.slice(1))p.length===2?g.lineTo(...p):g.bezierCurveTo(...p);
      g.stroke()
    }
    function edge(x,w=1){
      for(let i of [-5,0,5])path([[x+i,0],[x+i,512]],w*(i?1:2.6),i?'#b9976490':'#fce2a7d0');
    }
    function wave(x,y,angle,k,subtle=false){
      g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);
      const ink=subtle?'#f2cf9b5a':'#e3ca95c0';
      for(let i=0;i<5;i++){
        let h=i*5;
        path([[-234,83+h],[-143,70+h,-139,-74+h*.35,-15,-72+h], [88,-72+h,75,18+h,15,13+h],[2-h*.22,9+h,-9,-8+h,6,-17+h]],i%2?1.02:2.3,ink);
        path([[227,-42-h],[152,-21-h,163,90-h,51,65-h],[-60,42-h,-57,-22-h, -21,-26-h]],i%2?.98:1.95,ink);
      }
      for(let i=0;i<36;i++){
        const a=rnd()*P*2,r=rnd()*28+18;g.fillStyle=ink;
        g.beginPath();g.arc(70+r*c(a),-70+.86*r*s(a),rnd()*2.5,0,2*P);g.fill()
      }
      g.restore()
    }
    const weave=(alpha=.05)=>{
      g.fillStyle='rgba(255,245,226,'+alpha+')';for(let x=0;x<512;x+=3)g.fillRect(x,0,1,512);
      g.fillStyle='rgba(10,11,21,'+(alpha*1.8)+')';for(let y=0;y<512;y+=3)g.fillRect(0,y,512,1)
    };
    const colors=['#fff','#294853','#1e3a48','#393a4a','#34292d','#21344a','#272330','#2b3643'];
    g.lineCap='round';g.lineJoin='round';
    for(let t=0;t<8;t++){
      g.save();g.translate(t%4*512,(t>>2)*512);g.beginPath();g.rect(0,0,512,512);g.clip();
      g.fillStyle=colors[t];g.fillRect(0,0,512,512);
      if(t===0){
        weave(.054);
        for(let i=0;i<280;i++)g.fillRect(rnd()*512,rnd()*512,1,1+21*rnd());
      }
      if([1,2,5,7].includes(t)){
        for(let y=-15;y<570;y+=37)for(let x=(y%2?0:32);x<565;x+=64){
          for(let r of [27,22,17,13,9]){
            g.strokeStyle=t===5?'#69869644':'#7795a436';g.lineWidth=1.08;g.beginPath();g.arc(x,y,r,P,2*P);g.stroke()
          }
        }
        if(t===1){wave(234,155,-.38,.98);wave(298,365,-.26,.95);wave(37,404,.16,.69,true)}
        if(t===2||t===7){
          wave(229,96,-.39,.89,true);wave(307,325,-.6,.78,t===7);wave(124,419,-.43,.65);
          for(let x of [17,494])edge(x,1.6);
          for(let j of [462,469,488])path([[12,j],[244,j+16,350,j-16,498,j]],j===469?3:1.3,'#ddb47dab')
        }
        if(t===5){
          g.fillStyle='#1320347a';g.fillRect(0,0,512,512);
          for(let i=0;i<700;i++){
            let X=rnd()*512,Y=rnd()*512,bl=rnd();
            path([[X,Y],[X+11+bl*24,Y+.6+1.9*rnd()]],bl<.38?.9:1.4,bl<.38?'#8ba1c743':'#0c151f52')
          }
          g.globalAlpha=.844;wave(210,219,-.6,.61,true);g.globalAlpha=1;
          if(snHi){
            // Paired inlaid scrolls, framed by two close lines of couched silk.
            g.save()
            for(let sign of [1,-1]){
              g.save()
              if(sign<0){g.translate(512,512);g.rotate(P)}
              const p=[[0,388],[94,421,91,310,163,319],[220,330,193,397,151,379],[137,373,137,348,157,351]]
              for(let k of [-3,0,4]){
                g.save();g.translate(0,k)
                path(p,k===0?2.15:1.71,k===0?'#d3c39a7d':'#81a1b666')
                g.restore()
              }
              for(let x=0;x<=512;x+=11)path([[x,446],[x+4,439]],1.4,'#d5b9896c')
              path([[0,432],[512,432]],2.1,'#aa8c6567')
              path([[0,453],[512,453]],1.7,'#e6bd9584')
              g.restore()
            }
            g.restore()
          }
          for(let y=0;y<42;y++)for(let x=0;x<33;x++){
            let ox=16*x+rnd()*9,oy=13*y+rnd()*7;
            path([[ox,oy],[ox+3.1+rnd()*4,oy+rnd()*2]],.7+rnd()*1.2,rnd()>.72?'#a992795a':'#b9c0c42d')
          }
          path([[0,477],[513,477]],3,'#a6845d67');path([[0,490],[513,490]],2,'#d1b78072')
        }
        weave(.039)
      }
      if(t===3){
        let gradient=g.createLinearGradient(0,0,512,34);
        for(let [x,col] of [[0,'#111520'],[.36,'#535868'],[.48,'#303547'],[.51,'#171b29'],[.88,'#424f64'],[1,'#2a3142']])gradient.addColorStop(x,col);
        g.fillStyle=gradient;g.fillRect(0,0,512,512);
        for(let side of [-1,1])for(let i=-150;i<573;i+=2.55){
          const y=i+2*rnd(),z=y+73+24*rnd();
          path([[256,y],[256+side*74,y+10,256+side*140,z+15,256+side*277,z]],.6+2.3*rnd(),rnd()<.7?'#090f1ca8':'#d0e0f07d')
        }
        path([[252,4],[257,510]],5,'#c4b199e6');path([[262,4],[262,510]],6,'#161b28d0');g.fillStyle='#0f101b60';g.fillRect(0,0,512,512)
      }
      if(t===4||t===6){
        for(let i=0;i<(snHi?1800:650);i++){
          let x=rnd()*512,y=rnd()*512;
          path([[x,y],[x+rnd()*12,y+3]],.4+1.9*rnd(),rnd()<.3?'#bb896643':'#11132261')
        }
        for(let k=0;k<2;k++){
          let y=k?482:32;
          path([[0,y],[512,y]],8,'#15141bdd');path([[0,y+3],[512,y+3]],2,'#9672568c');
          for(let j=0;j<512;j+=16)path([[j,y],[j+9,y-2]],2.7,'#e3be8f99')
        }
        if(t===6){
          for(let side of [-1,1]){
            g.save();g.translate(256,70);g.scale(side,1);
            for(let j=0;j<4;j++){
              let l=j*7;
              path([[0,146+l],[7,114+l,25+l,81+l,83+l,45],[49+l,84,61+l,185,27,199+l],[4,219+l,0,281+l,0,317+l]],j?1.2:3,'#c9aa7dc8')
            }
            path([[0,165],[0,53],[21,98],[0,161]],4,'#c3a379');
            g.restore()
          }
        }
      }
      g.restore()
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return wovenMaterial(map,false)
  }
  const snMat=F?null:snTextiles(),snMetal=F?null:wovenGold;
  const snG=0xd2a265,snP=0xeacb90,snB=0x805b39,snR=0x9f3125;
  function snS(o,n,m,tile,fn,tint=0xffffff){
    if(loaded){batch(o,snMat);return}
    const b=batch(o,snMat),offset=b.u.length;
    surface(o,n,m,tint,fn,0,snMat);
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const d=offset+2*(i+(n+1)*j);b.u[d]=(tile%4*512+4+504*i/n)/2048;b.u[d+1]=1-((tile>>2)*512+4+504*j/m)/1024
    }
  }
  // Split broad folds into matching woven repeats, so the yarn is not stretched around the entire body.
  function snRapport(o,repeats,cols,rows,tile,fn,col){
    for(let k=0;k<repeats;k++)snS(o,cols,rows,tile,(u,v,i,j)=>fn((k+u)/repeats,v,i,j),col)
  }
  function snRing(o,rows,tile,col=0xffffff,n=32,fold=0,phase=0){
    if(!snHi)n=Math.max(12,Math.round(n*.68));
    snS(o,n,rows.length-1,tile,(u,v,i,j)=>{
      let [y,w,d,z=0,x=0,tone=1,grain=1]=rows[j],A=u*P*2-P;
      const b=.65*c(9*A+2*v+phase)+.33*s(14*A-4*v+phase)+.28*c(6*A+3*v),r=1+fold*b*grain;
      return [x+w*s(A)*r,y,z+d*c(A)*r,tone*(1+fold*b*grain*2.9)]
    },col)
  }
  function snTrace(o,n,fn,r,col=snG,mt=snMetal,sides=4){
    if(!snHi){n=Math.max(2,Math.ceil(n*.68));sides=3}
    if(!F&&(mt===fabric||(!snHi&&mt===snMetal&&o!==chest)))mt=snMat;
    const q=[];for(let i=0;i<=n;i++){const a=i/n,p=fn(a);q.push([p[0],p[1],p[2],typeof r==='function'?r(a):r])}
    rope(o,q,col,sides,mt)
  }
  function snBead(o,x,y,z,w,h,l,color=snG,n=8,mat=null){
    orb(o,x,y,z,w,h,l,color,n,mat||(snHi||o===chest?snMetal:snMat))
  }
  // Secondary pendulum response in local space. A spring filters gait and landing impulses at variable frame rates.
  function wovenSwing(node,weight=1,offset=0){
    let sx=0,sz=0,dx=0,dz=0;const bx=node.rotation.x,bz=node.rotation.z;
    wovenEvents.push((t,dt,speed,drift,kneel,w,slide,soar,land)=>{
      let rad=t*2.8+offset,run=s(t*10.6+offset),
        tx=-weight*(.034*s(rad)+.20*speed*(.44+.56*run)+.13*w+.12*slide+.19*soar-.085*land),
        tz=weight*(.048*c(rad*.79)+.101*speed*c(t*9+offset)-.192*drift-.102*w*s(rad));
      for(let d=Math.min(.08,dt);d>0;d-=.0167){
        let h=Math.min(d,.0167);
        dx+=((tx-sx)*151-12*dx)*h;dz+=((tz-sz)*175-13*dz)*h;
        sx+=dx*h;sz+=dz*h
      }
      node.rotation.x=bx+sx;node.rotation.z=bz+sz
    })
  }
  function wovenPendant(parent,x,y,z,size,green=0x84c7bd){
    const body=(u,v)=>{
      let ph=u*P*2,theta=v*P*2,d=.272+.015*s(ph*3),h=1+d*c(theta),
        seam=.72+.18*c(ph-.5)+.099*s(7*ph-3*theta)+.087*c(4*theta+11*ph);
      return [x+h*size*s(ph),y+h*size*c(ph),z+size*d*s(theta)*1.02,seam]
    };
    surface(parent,rich?40:18,rich?13:7,green,body,0,wovenJade);
    if(rich){
      for(let sign of [-1,1]){
        for(let side of [-1,1]){
          const start=[x,y+sign*size*.91,z+size*.22],tip=[x+side*size*.57,y+sign*size*.83,z+size*.26];
          wovenLeaf(parent,start,tip,[0,0,1],size*.174,5,0xdac495);
          orb(parent,tip[0],tip[1],tip[2],size*.054,size*.065,size*.055,0xe7ce99,5,wovenGold)
        }
      }
    }
  }
  // A fluted, soft silk skirt for tassels, resolving into individual threads along its hem.
  function wovenTassel(parent,x,y,z,len,radius,col){
    let at=(u,v)=>{
      const p=u*P*2,grain=.41*c(15*p+v*2)+.29*c(9*p-v)+.3*s(12*p+.6*v),
        spread=radius*(.39+.52*Math.pow(v,.66)+.148*s(v*P*1.75)+.12*v*v+.19*grain*v),
        tip=v*v*v*v*(.025*s(13*p)+.034*c(6*p)+.066*s(p));
      return [x+spread*s(p)+.071*len*v*v,y-len*(v+tip),z+spread*c(p)+.042*len*v,.72+.21*grain+.16*v]
    };
    surface(parent,rich?48:16,rich?6:4,col,at,0,fabric);
    if(rich){
      for(let i=0;i<14;i++){
        let u=(i+.21*s(i*8.5))/14;
        snTrace(parent,5,t=>at(u,.24+t*(.789+.043*s(i*3.071))),t=>radius*.073*(1-.81*t),col,fabric,3)
      }
      for(let i of [0,1])snTrace(parent,20,t=>at(t,.049+i*.033),radius*.119,i?0xa5754d:0xdabc86,wovenGold,4)
    }
  }
// Yue • One local 2K jacquard atlas. Gutters isolate the satin, voile and embroidered bands.
const ylTiles={skirt:[0,0,512,512],robe:[512,0,256,512],sleeve:[768,0,256,512],
  gauze:[0,512,512,512],collar:[512,512,128,512],band:[640,512,128,512],
  ribbon:[768,512,128,512],cuff:[896,512,128,512]};
function ylLoom(){
  let map
  if(!options.patterns){
  const cv=document.createElement('canvas');cv.width=cv.height=rich?2048:1024;
  const g=cv.getContext('2d',options.deferAtlas?{willReadFrequently:true}:undefined);if(rich)g.scale(2,2);g.lineCap=g.lineJoin='round';
  let seed=4721;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const ink=(color,width)=>{g.lineWidth=width;g.strokeStyle=color;g.stroke()};
  function line(x,y,X,Y,col,w){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);ink(col,w)}
  function dot(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*P);g.fill()}
  const gold='#e2be89',light='#fff4d5';
  function petal(x,y,a,w,h,top,low,vein){
    g.save();g.translate(x,y);g.rotate(a);
    let gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,low);gr.addColorStop(1,top);
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-w,h*.39,-w,h*.94,.04*w,h);
    g.bezierCurveTo(w,h*.9,w*.74,h*.46,0,0);g.fillStyle=gr;g.fill();ink(vein,.48);
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-w*.26,h*.53,0,h*.82);ink(vein,.36);g.restore()
  }
  function flower(x,y,r,index){
    for(let i=0;i<5;i++)petal(x,y,i*P*.4+index*.48,r*.76,r*(.86+.3*rnd()),index%2?'#fff1ff':'#edc9f6','#9362a8','#fffae1');
    dot(x,y,r*.26,'#b58b68');dot(x-.45,y-.5,r*.15,'#fff3c3')
  }
  function spray(x,y,size,sign){
    g.save();g.translate(x,y);g.scale(size*sign,size);g.rotate(.37*(rnd()-.5));
    for(let k=0;k<3;k++){
      const X=k*20-14,Y=k===1?18:0;
      g.beginPath();g.moveTo(-37,-12);g.quadraticCurveTo(1,6,X,Y);g.quadraticCurveTo(X+17,30+Y,X+4,Y+91-k*12);ink('#8b8292',2);ink(light,.8);
      for(let j=0;j<5;j++)petal(X-18+j*5,1.1*j+Y-9,j%2?-1.9:-.74,5+j*.25,19-j,'#c4dfce','#687f8d',light);
      for(let j=0;j<9-k;j++){
        let h=j/9,q=j%2?1:-1,R=8.8-4.7*h;
        const X0=X+s(3.1*h)*5+h*4+q*(6-h*3),Y0=Y+8+j*9;
        if(j<3)flower(X0,Y0,R*.9,k+j);
        else{
          petal(X0,Y0,.43,R*.87,R*1.8,'#fbecff','#7752a7','#ffdae0');
          petal(X0,Y0,-.34,R*.97,R*1.4,'#b492d5','#8160ad','#ffe7ff');
          dot(X0,Y0,.97,light)
        }
      }
    }
    g.restore()
  }
  // Fine climbing stems carry small pink buds into the larger wisteria clusters.
  function stem(x,y,size,side,drop){
    g.save();g.translate(x,y);g.scale(side*size,drop);
    g.beginPath();g.moveTo(-16,1);g.bezierCurveTo(31,-35,-65,-65,-24,-110);
    ink('#7984739a',2.4);ink('#ffeec6d4',.92);
    g.beginPath();g.moveTo(-22,-65);g.bezierCurveTo(-10,-81,7,-76,21,-93);ink('#ddd1ad',1.4);
    for(let j=0;j<5;j++){
      const t=j/4,a=(j%2?-1.1:1.02);
      petal(-20+39*t,-66-24*t,a,3.9,11.7,'#d8e8df','#839f99',light);
      dot(-21+39*t,-66-24*t,1.56,light)
    }
    flower(-6,-75,7.5,5);flower(23,-95,9.5,1);flower(-33,-77,5,4);
    g.restore()
  }
  function waves(w,y,size){
    for(let k=-1;k<w/size+1;k++)for(let j=0;j<3;j++){
      const x=k*size,l=y-j*2;
      g.beginPath();g.moveTo(x,l);g.bezierCurveTo(x+.38*size,l,x+.42*size,l-size*.41,x+.66*size,l-size*.34);
      g.bezierCurveTo(x+size*.81,l-size*.29,x+size*.67,l-size*.14,x+size*.63,l-size*.23);
      g.moveTo(x+size*.2,l);g.bezierCurveTo(x+.6*size,l-size*.22,x+.66*size,l,x+size,l);
      ink(j===0?'#af819880':j===1?gold:light,j===1?1:.67)
    }
  }
  function scroll(x,y,sz,a,tone){
    g.save();g.translate(x,y);g.rotate(a);g.scale(sz,sz);
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(8,11,39,3,31,32);g.bezierCurveTo(27,43,12,38,17,30);g.bezierCurveTo(20,25,26,31,23,32);
    ink(tone,1.1);
    for(let r=0;r<3;r++)petal(23-r*4,11-r*1.7,-.71-r*.4,4,13-r*2,'#fff5da','#c8a68f',tone);
    dot(31,37,1.8,tone);g.restore()
  }
  for(let key in ylTiles){
    const [x,y,w,h]=ylTiles[key],sheer=key==='gauze'||key==='ribbon',band=key==='band',neck=key==='collar';
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
    if(sheer){g.globalAlpha=key==='ribbon'?.38:.25}
    const gr=g.createLinearGradient(0,0,0,h);
    let colors={
      skirt:['#e5ddef','#f6f1fc','#e8e1f7','#c2b2d9','#9383af'],
      robe:['#b9abd3','#e7dff1','#f0ebfa','#d1c8ea','#afa2c5'],
      sleeve:['#b39bcb','#ccaedf','#e6dbf0','#dfd7ed','#eee6ef'],
      gauze:['#faf2ff','#e5c7ff','#cfb2f8','#d9beff','#bd99e5'],
      collar:['#f2ebde','#fff9f5','#f7edf8','#f1e9f4','#d9d6eb'],
      band:['#b6cfc7','#779793','#a8bebb','#b0c0bc','#789497'],
      ribbon:['#f4eeff','#be9de2','#e8dcff','#cbb5ed','#fdf4ff'],
      cuff:['#976aa8','#d0b4ee','#f7edff','#c7b7df','#fbf5ff']}[key];
    colors.forEach((a,i)=>gr.addColorStop(i*.25,a));g.fillStyle=gr;g.fillRect(0,0,w,h);g.globalAlpha=1;
    for(let j=0;j<w*2;j++){
      let q=rnd(),xp=rnd()*w;
      line(xp,0,xp+(rnd()-.5)*1.4,h,q<.46?'#62427a0b':'#ffffff1f',.25+rnd()*.52)
    }
    if(!sheer)for(let j=0;j<512;j+=1.8)line(0,j,w,j+.45,'#8063940c',.4);
    if(neck){
      // Low-contrast silver couching on ivory. Each stem has a raised highlight, a shadow and a willow leaf.
      for(let i=-1;i<8;i++){
        const y0=i*74,sign=i%2===0?1:-1;
        g.save();g.translate(64,y0);g.scale(sign,1);
        g.beginPath();g.moveTo(-36,-2);g.bezierCurveTo(-45,27,38,21,36,72);
        ink('#a999a791',3.7);ink('#fffced',2.03);
        for(let j=0;j<5;j++){
          let x=-23+7*j,Y=15+j*4.3;
          petal(x,Y,-1.52+.225*j,6.1-j*.4,37-3*j,'#fffefa','#cfc0c5','#fbf8f7');
          g.beginPath();g.moveTo(x-3,Y+4);g.bezierCurveTo(x-26,Y+7,x-29,Y+32,x-7,Y+28);
          ink('#fff6e1',1.1)
        }
        g.beginPath();g.moveTo(29,47);g.bezierCurveTo(46,23,22,4,18,13);
        ink('#b4998fb0',2.1);ink('#fffcf6',1);
        for(let j=0;j<7;j++)dot(-24+j*7,28+11*s(.34*j),1.43,j%2?'#b3a7ac':'#faf9f7');
        g.restore()
      }
    }
    if(key==='skirt'||key==='sleeve'||key==='robe'||key==='gauze'){
      for(let i=0;i<12;i++){const X=7+rnd()*(w-14),Y=65+rnd()*342;
        g.globalAlpha=sheer?.46:.4;scroll(X,Y,.36+rnd()*.48,rnd()*6,light);g.globalAlpha=1}
      for(let i=0;i<2;i++)waves(w,h-20-i*10,w/(key==='skirt'||sheer?7:5));
      for(let j of [9,12,15,31]){
        line(0,h-j,w,h-j,j===12?light:gold,j===12?2:1)
      }
      if(key==='skirt'){
        for(let x0 of [32,134,215,305,406,484]){
          const sign=x0<256?-1:1;
          for(let j=0;j<3;j++){
            const X=x0+sign*14*c(j*1.4+x0),Y=46+j*110+rnd()*27;
            stem(X,Y,.95,sign,.98);spray(X,Y,.62-.05*j,j%2?sign:-sign)
          }
          g.globalAlpha=.8;stem(x0,393,.94,sign,.99);spray(x0,387,.40,-sign);g.globalAlpha=1
        }
      }else if(key==='robe'||key==='sleeve'){
        for(let X of [42,95,169,218]){
          const sign=X>128?-1:1;
          for(let j=0;j<3;j++){
            const xp=X+sign*11*s(j+X),yp=36+j*108+rnd()*35;
            stem(xp,yp,.76,sign,.92);spray(xp,yp,.71-.065*j,j%2?sign:-sign)
          }
        }
      }else{
        for(let i=0;i<610;i++){let xx=rnd()*w,yy=rnd()*h;dot(xx,yy,.13+rnd()*.64,i%3?'#fffbe99c':'#ffe2f5b2')}
        for(let i=0;i<10;i++){let xx=(i+.5)*w/10;scroll(xx,h-49,.63,-2.25,light);flower(xx,h-47,3.8,i)}
      }
    }else{
      for(let k=0;k<10;k++){
        const xx=w*.5+14*c(k*P),yy=k*52+8;
        g.globalAlpha=neck?.16:band?.54:.86;
        for(let a of [-1,1])scroll(xx+a*4,yy+23,.75,a*.57-1.36*k,neck?'#f2cfab':light);
        if(key==='cuff'||(!neck&&k%3===0))flower(xx,yy+9,neck?6:9,k);
        g.globalAlpha=1
      }
      for(let X of [9,12,18,w-18,w-12,w-9]){
        line(X,0,X,512,X===12||X===w-12?light:band?gold:neck?'#cfada4bb':'#fff2e6ad',1.75)
      }
      if(key==='ribbon')for(let i=0;i<490;i++)dot(10+rnd()*108,rnd()*h,.23+.53*rnd(),'#fffadeaa');
      if(band)for(let y0 of [8,12,17,495,499,503])line(0,y0,w,y0,light,1.2)
    }
    g.restore()
  }
  map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  }
  const mat=wovenMaterial(map,true);
  const lace=wovenTag(mat.clone(),'绡纱');lace.transparent=true;lace.opacity=.76;lace.depthWrite=false;lace.roughness=.98;lace.normalScale.setScalar(.32);
  const jewel=wovenGold;
  return {mat,lace,jewel}
}
const ylM=F?ylLoom():null;
function ylUV(o,n,m,slot,mat,uv=null){
    if(loaded){batch(o,mat);return}
  const b=batch(o,mat),[x,y,w,h]=ylTiles[slot],p=b.u.length-2*(n+1)*(m+1);
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const off=p+2*(j*(n+1)+i),a=uv?uv(i/n,j/m):[i/n,j/m];
    b.u[off]=(x+5+(w-10)*a[0])/1024;b.u[off+1]=1-(y+5+(h-10)*a[1])/1024
  }
}
function ylSurf(o,n,m,col,fn,slot,mat=ylM.mat,uv=null){
  surface(o,n,m,col,fn,0,mat);ylUV(o,n,m,slot,mat,uv)
}
function ylLine(o,fn,N,r,col,mat=ylM.jewel){
  const list=[];
  for(let i=0;i<=N;i++)list.push(fn(i/N).slice(0,3));
  cable(o,list,r,col,rich?5:4,mat)
}
// Enamel blossom. The front and back surfaces cup around a small opalescent cabochon.
function ylFlower(o,x,y,z,r,rot=0,core=0x85b0a7){
  const richFlower=rich&&r>.016,face=z<-.01?-1:1;
  for(let i=0;i<5;i++){
    const a=i*P*.4+rot,cu=c(a),si=s(a);
    const petal=(u,v)=>{
      const taper=Math.max(.0001,s(P*v)),b=(u-.5)*r*.92*Math.pow(taper,.48),
        d=r*(.097+v*.853+.071*s(i*3.34)*v+.047*c(5*P*u)*v*v*v),
        bulge=r*(.058+.091*s(v*P)+.113*Math.abs(u-.5)+.117*v*v-.04*s(P*u));
      return [x+d*si+b*cu,y+d*cu-b*si,z+face*bulge,.51+.48*v+.25*c(3.7*P*u+.2*i)]
    };
    surface(o,richFlower?6:3,richFlower?8:4,i%2?0xe7d9ec:0xecd8c6,petal,0,wovenPearl);
    if(richFlower){
      const start=petal(.49,.07),end=petal(.54,.81);
      wovenLeaf(o,start.slice(0,3),end.slice(0,3),[0,0,face],r*.12,4,0xd2b991);
      for(let k of [.06,.94])ylLine(o,t=>petal(k,t),6,r*.022,0xeac998);
      const bud=petal(.51,.28);
      orb(o,bud[0],bud[1],bud[2]+r*.13*face,r*.081,r*.085,r*.081,0xedd8b0,6,wovenGold)
    }
  }
  orb(o,x,y,z+r*.152*face,r*.257,r*.266,.197*r,0xc1a476,rich?11:6,wovenGold);
  orb(o,x,y,z+r*.26*face,r*.198,r*.212,.211*r,core,rich?13:7,wovenJade)
}
// Small relief embroidery following an arbitrary parametric surface in object space.
function ylSprig(o,position,sign,sz=1){
  const count=rich?14:6,leaf=(f,t,d,w,col,mt)=>wovenLeaf(o,f,t,d,w,rich?5:3,col,mt);
  function at(q){
    const p=position(sat(q));return [p[0],p[1],p[2]]
  }
  ylLine(o,q=>at(q),rich?22:10,.00104*sz,0xccb58e);
  for(let j=0;j<count;j++){
    const ang=(j%2?1:-1)*sign,q=(j+.8)/(count+.91),pt=at(q),
      k=sz*(.87-.38*q),x=pt[0],y=pt[1],z=pt[2]+.001,
      dir=[.23*sign,.15,1],dy=.0055*s(j*1.92),dx=.019*ang*k;
    if(q<.39){
      const tip=[x+dx,y+.012*k+dy,z-.009*ang*sign*k];
      leaf(pt,tip,dir,k*.012,j%2?0x809787:0xb7ba8f,wovenPearl);
      if(rich)leaf([x,y,z+.0006],[tip[0],tip[1],tip[2]+.0009],dir,k*.00136,0xdcc59f,wovenGold)
    }else{
      const base=[x,y,z+.001],tip=[x+.71*dx,y-.016*k+dy,z+.0016-.004*ang*sign*k];
      leaf(base,tip,dir,.0128*k,j%2?0x9469a2:0xb88eb5,wovenPearl);
      leaf(base,[tip[0]+.0041*ang,tip[1]+.0013,tip[2]+.0017],dir,.0085*k,j%2?0xb29ecf:0xd4b2de,wovenPearl);
      orb(o,x,y,z+.003,.0018*k,.0018*k,.0018*k,0xf3d8a9,5,wovenGold)
    }
  }
}
  let knot;
  if(F){
// A layered silk surplice. The upper rim runs unbroken around the neck and follows the softly formed throat.
wovenNeck();
const ylSect=[
 [.594,.061,.052,.003],[.575,.079,.066,.003],[.565,.101,.074,.003],
 [.547,.147,.087,.003],[.531,.164,.096,.005],[.517,.187,.104,.006],
 [.505,.198,.105,.006],[.476,.193,.114,.009],[.432,.179,.125,.013],[.401,.172,.127,.012],
 [.372,.166,.123,.010],[.343,.162,.117,.007],[.297,.151,.108,.004],[.264,.145,.103,.003],
 [.226,.142,.098,.002],[.182,.143,.10,.002],[.125,.15,.112],[.079,.154,.113],
 [.035,.154,.119],[-.016,.159,.122],[-.066,.15,.11]
];
function ylChest(y){
  let j=0;while(j<ylSect.length-2&&ylSect[j+1][0]>y)j++;
  const up=ylSect[j],low=ylSect[j+1],q=sat((up[0]-y)/(up[0]-low[0]));
  return [mix(up[1],low[1],q),mix(up[2],low[2],q),mix(up[3]||0,low[3]||0,q)]
}
function ylFront(x,y){
  const [w,d,z]=ylChest(y);return z+d*Math.sqrt(Math.max(.008,1-(x/w)**2))
}
function ylBodice(u,v){
  const a=2*P*u-P,f=c(a),sf=s(a),front=sat(f),rise=Math.pow(1-v,7),
    dh=.092*Math.pow(front,3.7)*rise,y=mix(.594,-.066,v)-dh+.0031*s(a*3+2*v)*rise;
  let [w,d,z]=ylChest(y);
  const pleat=.75*s(a*10+v*3.8)+.35*s(a*17-v*6.2)+.27*c(a*27+v*12),
    pinch=smooth((v-.26)*3.36)*(1-smooth((v-.61)*4.1)),
    tuck=pinch*c(18*v-7*sf+.4*c(3*a))+.25*s(32*v+6*a),
    m=.012+.014*v+.007*c(a*3),r=m*pleat+.021*tuck,
    lining=1-.27*smooth((.538-y)*43)*(1-smooth((.523-y)*13))*front,
    shadow=.68+.27*s(v*P)+.106*pleat+.127*tuck;
  return [(1+r)*w*sf,y+.0027*tuck,z+d*(1+r)*f,shadow*lining]
}
for(let j=0;j<2;j++)ylSurf(chest,rich?43:22,rich?37:20,0xfffdff,(u,v)=>ylBodice((u+j)*.5+.25,v),'robe');
const ylRim=(u,t)=>{
  const a=P*(.5+t),fill=.0035*s(P*u),width=.0516+.032*u+fill;
  return [width*s(a),.606-.042*u+.002*s(P*u),.003+(.051+.027*u+fill)*c(a),.78+.18*s(P*u)+.052*c(u*P*4)]
};
ylSurf(chest,rich?17:6,rich?43:21,0xf8f3ee,ylRim,'collar');
ylLine(chest,t=>ylRim(.12,t),rich?36:20,.00106,0xffecd8,wovenPearl);
ylLine(chest,t=>ylRim(.87,t),rich?36:20,.00081,0xd1b69a);
for(let sign of [-1,1]){
  const inner=new T.CatmullRomCurve3([
    [.0516,.606,.003],[.048,.599,.033],[.038,.581,.060],[.021,.556,.084],
    [.004,.53,.103],[-.026,.489,.121],[-.062,.428,.137],[-.091,.367,.116],
    [-.118,.296,.078],[-.138,.235,.040],[-.139,.184,.026]
  ].map(p=>V(...p)));
  const outer=new T.CatmullRomCurve3([
    [.0836,.564,.003],[.084,.557,.048],[.081,.54,.084],[.071,.519,.104],
    [.054,.49,.117],[.019,.453,.137],[-.019,.399,.144],[-.054,.342,.126],
    [-.087,.285,.100],[-.097,.238,.084],[-.107,.181,.076]
  ].map(p=>V(...p)));
  const wall=(u,v)=>{
    let i=inner.getPoint(v),o=outer.getPoint(v),soft=smooth(v*5),
      width=s(u*P),bias=.0018*s(P*u*4+.25*s(v*6)),
      roll=.0038*width+.0016*s(u*P*3.36)*width+bias*.23,
      x=sign*(mix(i.x,o.x,u)+.0035*width*(1-soft)),
      y=mix(i.y,o.y,u)+.002*width+.0023*s(P*v)*c(P*2*u),
      z=mix(i.z,o.z,u),
      press=smooth((v-.132)*4.12),
      floor=ylFront(x,y)+.0062+.0032*s(v*P),
      lift=(sign<0?.0074:0)*smooth((v-.11)*3.38);
    z+=press*Math.max(0,floor-z)+soft*roll+lift;
    return [x,y,z,.72+.21*width+.071*c(u*P*5)+.047*c(8*v+.35*u)]
  };
  // Interior turned facing: fills the crescent between the throat and the collar at oblique views.
  ylSurf(chest,rich?6:4,rich?23:11,0xd9ced3,(u,v)=>{
    const a=wall(.018,v*.54),f=smooth(v);
    return [a[0]*(1-.12*u),a[1]-.009*u,a[2]-.035*u*(.34+.66*f),.68-.17*u]
  },'collar');
  const facing=(u,v)=>{
    const [x,y,z]=wall(1,v),sig=smooth(v*6),weight=smooth(v*9),
      m=(.048-.012*v)*weight*(u-.10),xx=x+sign*m,yy=y-.017*m*22*(1-v)-.0014,
      zz=z+sig*(ylFront(xx,yy)-ylFront(x,y))+.0025*s(P*u)*weight-.0036*(1-s(P*u))-.0023;
    return [xx,yy,zz,.70+.21*s(P*u)+.071*c(u*P*3)]
  };
  ylSurf(chest,rich?11:6,rich?40:21,0xb9c8cb,facing,'collar');
  ylSurf(chest,rich?22:8,rich?57:26,sign<0?0xfffcfd:0xe8e2f1,wall,'collar');
  const seam=(u,v,depth=.001)=>{
    let a=wall(u,v);a[2]+=depth*smooth(v*7);return a
  };
  ylLine(chest,t=>seam(.88,t),rich?45:25,.00094,0xd2b393);
  ylLine(chest,t=>seam(.10,t),rich?45:25,.00121,0xfff9e7,wovenPearl);
  if(rich){
    ylLine(chest,t=>seam(.17,t,.00027),42,.00068,0xf2dfd0);
    ylLine(chest,t=>facing(.75,t),40,.00084,0xb4b7ad,wovenPearl);
    // A double stem of silver embroidery follows the curve of the visible lapel.
    const petal=(t,lift=0)=>{
      let u=.517+.107*s(t*P*8.2+.631*sign)+.082*c(t*P*3.81)
      const z=seam(u,.129+t*.471,.00159+lift)
      return z.slice(0,3)
    }
    ylLine(chest,t=>petal(t),62,.00069,0xdabd96,wovenPearl)
    for(let i=0;i<16;i++){
      const t=(i+.316)/16,side=i%2===0?-1:1
      const u=.517+.107*s(t*P*8.2+.631*sign)+.082*c(t*P*3.81)
      const from=petal(t,.00023),tip=seam(u+side*(.131+.033*s(t*57)),.129+t*.471+.011,.00204).slice(0,3)
      wovenLeaf(chest,from,tip,[0,0,1],.00211+.00089*c(i*3.39),5,i%3?0xe7d4b5:0xb695aa,wovenPearl)
      if(i%4===1){
        const e=petal(t,.00102)
        orb(chest,e[0],e[1],e[2],.00163,.00184,.00167,0xffe7c9,rich?7:4,wovenPearl)
      }
    }
    // Wisteria rises from the mint facing and trails across the shoulder toward the silk fold.
    ylSprig(chest,t=>{
      const x=sign*(.108+.013*s(3.94*t+sign*.44)+.007*t),y=.52-.221*t+.009*sign;
      return [x,y,ylFront(x,y)+.0068-.0018*c(3.1*t)]
    },sign,.68);
    // Couch the facing in flat silk sprigs. Fine stems replace protruding button-shaped settings.
    const thread=t=>{
      let q=facing(.435+.109*s(14*t-.48),.141+.246*t);
      return [q[0],q[1],q[2]+.0014]
    };
    ylLine(chest,thread,24,.00051,0xe2d2b3,wovenPearl);
    for(let j=0;j<7;j++){
      let k=(j+.42)/7,side=j%2===0?1:-1,base=thread(k),
        leaf=facing(.435+.109*s(14*k-.48)+side*.118,.141+.246*k+.019);
      wovenLeaf(chest,base,[leaf[0],leaf[1],leaf[2]+.0012],[0,0,1],.00274,4,
        j%2===0?0xebe0d9:0xe7d3b2,wovenPearl)
    }
  }
}
// The sea-glass sash overlaps the lower robe, silk cinched on the diagonal.
const ylBelt=(u,v)=>{
  const angle=2*P*(u-.5),d=.005+.0022*s(P*4*v+1.7*angle);
  const y=.214-.119*v+.009*s(angle*2-v);
  return [(.151+.014*v+d)*s(angle),y,.002+(.111+.021*v+d)*c(angle),.83+.105*s(P*4*v+1.7*angle)+.04*c(3*angle+6*v)]
};
ylSurf(chest,rich?52:34,rich?13:8,0xfffffa,ylBelt,'band');
for(let a of [-1,1]){
  const edge=(u,v)=>{
    let [x,y,z,k]=ylBelt(u,.49+.33*a*s(P*(2*u-.91))+.26*(v-.5));
    return [x*(a>0?1.049:1.022),y,z*(a>0?1.049:1.022),k+.11*s(P*v)]
  };
  ylSurf(chest,rich?56:32,6,a>0?0xcfc1ce:0xfffbef,edge,'band',ylM.mat,(u,v)=>[u,v]);
  if(rich){
    const raised=(u,v,d=.0023)=>{
      const [x,y,z]=edge(u,v),az=2*P*(u-.5)
      return [x+d*s(az),y+.00034,z+d*c(az)]
    }
    const hatch=u=>raised(u,.646+.143*s(P*u*28.))
    ylLine(chest,t=>hatch(.248+t*.508),166,.00081,0xffd5a6)
    ylLine(chest,t=>raised(.248+t*.508,.859,.00077),123,.00045,0xd7bea9,wovenPearl)
    for(let j=0;j<14;j++){
      const t=.262+j*.0365,b=hatch(t)
      orb(chest,...b,.00181,.00181,.00174,j%2===0?0xe4e1dc:0xcbab83,5,wovenPearl)
    }
  }
  ylLine(chest,u=>edge(u,.12),rich?52:32,.00185,0xffdfaf)
}
for(let v of [.06,.94])ylLine(chest,u=>ylBelt(u,v),rich?48:30,.0014,0xf4d3af);
orb(chest,0,.143,-.137,.061,.03,.018,0x9f87be,12,ylM.jewel);
ylFlower(chest,0,.144,-.158,.038,.31);
// Gold branches, a cluster of mother-of-pearl blossoms and a suspended green jade bi.
knot=group(chest,.012,.164,.142);
for(let sign of [-1,1]){
  const branch=t=>[sign*t*.088,.019*t*t+.007*s(t*3.2+.41*sign),-.022*t*t-.006];
  ylLine(knot,branch,rich?21:10,.0021,0xb79774);
  if(rich)for(let i=1;i<=6;i++){
    const t=.12+.13*i,p=branch(t),sgn=i%2?1:-1;
    wovenLeaf(knot,p,[p[0]+sign*.022*(1-t*.33),p[1]+sgn*.012,p[2]-.007],[0,0,1],.009,5,sgn>0?0xdac49e:0xb8a9aa);
    orb(knot,p[0],p[1],p[2]+.003,.0028,.0036,.0032,i%2?0xaf98b8:0xe5dfda,7,wovenPearl)
  }
  ylFlower(knot,.041*sign,.009,-.001,.015,sign*.71,0x9f83aa)
}
ylFlower(knot,0,0,.009,.037,.17,0x8bc8bc);
if(rich)ylFlower(knot,.017,-.022,.016,.015,.37,0xe6bf82);
const ylCord=group(knot,.007,-.024,.014);
ylCord.rotation.x=-.178;
for(let sign of [-1,1]){
  const strand=t=>[sign*(.003+.014*s(t*P))-.007*s(t*2.1),-.104*t,.001+.005*s(P*t)];
  ylLine(ylCord,strand,rich?19:9,.00114,0xcbb48b);
  for(let i of rich?[1,2,4,5,6]:[2,4]){
    const pt=strand(i/7);
    orb(ylCord,...pt,.0038,.0048,.0038,i%2?0xe3dcd9:0xbca6c2,rich?8:6,wovenPearl)
  }
}
ylFlower(ylCord,-.006,-.105,.003,.018,.53,0xa598ba);
orb(ylCord,-.006,-.127,0,.005,.009,.005,0xeac596,8,wovenGold);
wovenPendant(ylCord,-.006,-.16,.002,.024,0x9bbfb0);
orb(ylCord,-.006,-.195,.002,.005,.008,.005,0xf1d3a3,8,wovenGold);
if(rich){
  const end=group(ylCord,-.006,-.199,.001);
  end.rotation.x=-.087;
  wovenTassel(end,0,0,0,.147,.012,0xc8b4d3);
  wovenSwing(end,.7,.32)
}
wovenSwing(ylCord,.73,-.32);
  }else{
// Neck rises into the jaw. The collar leaves a narrow crescent of white lining.
    wovenNeck();
    // A continuous, turned-over linen collar with a peaked back and an indented opening.
    const lining=(u,v,i,j)=>{
      const a=u*P*2-P,b=c(a),f=Math.pow(.5+.5*b,4),edge=Math.abs(s(a*.5)),
        N=[[.051,.052,-.005,.61],[.057,.060,.001,.78],[.063,.065,.003,.96],[.067,.069,.002,1.02],[.070,.074,-.003,1.02],[.074,.080,-.012,.94],[.081,.089,-.020,.81],[.093,.101,-.034,.86],[.122,.115,-.056,.68],[.137,.121,-.082,.58],[.148,.128,-.111,.45]],
        [w,d,dy,k]=N[j],
        y=.599+.012*edge-.040*f+.016*s(a)*f+.002*s(a*3+1.2*v);
      return [s(a)*w,y+dy,.004+b*d,k*(1-.13*f)]
    };
    snS(chest,snHi?60:36,10,0,lining,(u,v,i,j)=>j<5?0xeee6d6:j<7?0xb8b6ac:j<9?0x243346:0x172230);
    if(snHi)for(let k of [6,8])snTrace(chest,56,u=>lining(u,k/10,0,k),k===6?.0014:.0018,k===6?snG:0x8d897b);
    const rows=[
      [.564,.068,.057,.002,0,.54],[.537,.173,.095,0,0,.63],[.510,.211,.118,.002,0,.7],[.494,.233,.123,.003,0,.76],
      [.449,.223,.134,.007,0,.77],[.414,.202,.139,.009,0,.86],[.353,.186,.136,.006,0,.94],
      [.315,.183,.127,.003,0,.93],[.272,.171,.124,.004,0,.77],[.244,.172,.127,.004,0,.91],
      [.219,.166,.126,.003,0,.98],[.188,.157,.117,.002,0,.73],[.108,.162,.117,0,0,.58],
      [.079,.174,.126,0,0,.53],[.013,.18,.13,-.004,0,.64],[-.076,.181,.116,-.002,0,.60]
    ];
    for(let aside of [0,1])snS(chest,snHi?34:22,rows.length-1,1,(u,v,i,j)=>{
      const [y,w,d,z,x,h]=rows[j],a=P*(u-.5+aside);
      let b=s(8*a+3.2*v)+.48*c(13*a+2*v)+.52*s(a*5-1.9*v);
      let tuck=Math.max(0,1-Math.abs(y-.244)*9),q=1+b*(.016+.024*tuck);
      return [x+s(a)*w*q,y+.008*b*tuck,z+c(a)*d*q,h*(1+.091*b)]
    });
    // The two lapels have a milky inner lining, a padded roll and a sewn metallic edge.
    for(let sign of [-1,1]){
      const rail=new T.CatmullRomCurve3([[.056,.539,.009],[.061,.546,.037],[.054,.517,.083],[.022,.452,.127],[-.025,.388,.142],[-.088,.316,.118],[-.129,.251,.080],[-.147,.178,.042]].map(p=>V(sign*p[0],p[1],p[2])));
      const band=(u,v,lift=0)=>{
        let f=rail.getPoint(v),d=(u-.5)*2,ang=.18+.53*s(v*P),r=.032-.010*v;
        let k=d*r,front=(.012+.012*s(u*P)+lift+(sign===1?.008:0))*s(P*(v*.76+.114));
        return [f.x+sign*k*c(ang),f.y-k*s(ang),f.z+front-k*.52*c(4*v)-.027*(1-smooth((v-.27)*6.9)),.80+.26*s(u*P)]
      };
      snS(chest,snHi?10:6,snHi?20:14,0,(u,v)=>band(u,v),(u,v)=>u<.31&&v<.54?0x243340:u<.79?0x223641:0x13242e);
      snTrace(chest,18,t=>band(.68,t,.0015),.0019,snG);
      if(snHi)snTrace(chest,18,t=>band(.33,t,.002),.0012,0x97adae,fabric)
    }
    // Three overlapping bias-cut scarf folds. Along each lip the textile turns inward and casts a
    // thin occlusion band over the roll beneath. Woven repeats are oriented around the neck.
    function scarf(u,v,layer){
      const a=2*P*(u-.5),X=s(a),Z=c(a),front=Math.pow(.5+.5*Z,2.8),back=Math.pow(.5-.5*Z,2),
        shoulder=Math.pow(Math.abs(X),3),right=smooth((X+.16)*1.2),
        S=smooth(v),roll=Math.pow(Math.max(.0001,s(P*v)),.66),
        crinkle=.46*s(5*a-1.4*v+layer*.4)+.19*s(11*a+3*v+layer*.82)+.17*c(16*a-6*v+layer),
        bias=.59*c(3*a-1.6*v+1.13*layer)+.55*s(7*a+.7*layer),
        tuck=.0028*s(13*a-2*v+.2*layer)*v,
        lift=.0061*crinkle+.0025*s(11*a+4.2*v)+.0069*bias,
        arch=.0041*s(v*P*3+1.19*a+1.076*layer)+.00231*s(v*P*5+2.7*a+layer),
        h=.596-.017*layer-(.051+.011*layer)*S-.004*layer*back,
        y=h-(.047+.011*layer)*front+.012*shoulder+.008*back+lift+tuck
          -(.016+.023*layer)*X*front-.016*right*front*layer+.009*c(2.5*v+layer)*roll+.009*c(3*a-.9*layer+4*v)*front,
        width=.076+.036*layer+.039*S,outer=.085+(.13+.009*layer)*smooth((.611-y)/.108),
        span=(width+outer+Math.hypot(width-outer,.018))*.5+.012*roll+arch+.005*crinkle,
        reach=.086+.025*layer+.033*S+(.009+.001*layer)*front+.006*back,
        target=.071+(.082+.011*layer)*smooth((.59-y)/.132),
        depth=(reach+target+Math.hypot(reach-target,.02))*.5+.011*roll+arch+.006*crinkle,
        shade=(.54+.43*roll+.1*bias+.075*crinkle+.09*c(4*a-v))*(.74+.21*layer);
      const p=[span*X+.003*s(2*a)*v,y,depth*Z,Math.max(.24,shade)];
      if(layer===0&&v<.52){
        // Draw the free lip in around the actual linen edge. A little slack remains on the bias.
        const h=lining(u,.5,0,5),pin=1-smooth(v/.52),ease=.006*s(3*a-1.61*v)+.002*c(7*a);
        p[0]=mix(p[0],h[0]+(.011+.043*v+ease)*X,pin);
        p[1]=mix(p[1],h[1]-.004-.058*v+.003*s(4*a-.73)+.004*front,pin);
        p[2]=mix(p[2],h[2]+(.008+.042*v+ease)*Z,pin)
      }
      return p
    }
    // A turnback of indigo silk closes the full annulus between the white collar and the outer scarf.
    // The raised, rounded selvage joins the collar, leaving no camera-facing cavity at the shoulder.
    const turnback=(u,v)=>{
      const a=2*P*(u-.5),x=s(a),z=c(a),h=lining(u,.4,0,4),edge=scarf(u,.106,0),
        press=s(P*v),fold=.48*s(3.4*P*v-.48*s(3*a))+.23*s(4*a+1.55*v),
        rim=(.0048+.0032*fold)*press,soft=.0021*c(7*a+v)*press;
      return [mix(h[0]-.002*x,edge[0]-.0006*x,v)+x*rim*.48,
        mix(h[1]-.003,edge[1]-.001,v)+rim+soft,
        mix(h[2]-.002*z,edge[2]-.0006*z,v)+z*rim*.39,
        .65+.31*press+.21*fold]
    };
    snRapport(chest,snHi?8:5,snHi?13:10,snHi?10:6,5,turnback,0xe4ecfb);
    if(snHi)snTrace(chest,96,t=>turnback(t,.28),.00055,0x938370,fabric,4);
    // Continuous inner lining beneath the visible rolls.
    snS(chest,snHi?68:36,snHi?9:5,5,(u,v)=>{
      const top=scarf(u,.16,0),bottom=scarf(u,.907,2);
      return [mix(top[0],bottom[0],v)*.926,mix(top[1],bottom[1],v)-.005,mix(top[2],bottom[2],v)*.948,.5]
    },0x8391a0);
    for(let layer=0;layer<3;layer++){
      const fn=(u,v)=>scarf(u,v,layer);
      snRapport(chest,snHi?8:5,snHi?23:10,snHi?27:8,5,fn,layer===0?0xc5cfdc:layer===1?0xe6eafa:0xf1f2fa);
      if(snHi){
        if(layer===2){
          // The embroidery follows the same deformed scarf surface and remains attached on a turn.
          const raised=(u,v,d=.00117)=>{
             const [x,y,z]=fn(u,v),a=2*P*(u-.5)
             return [x+s(a)*d,y+.00047,z+c(a)*d]
          }
          snTrace(chest,123,u=>raised(.251+.496*u,.819),.00061,0xb79a70,snMetal,4)
          snTrace(chest,123,u=>raised(.251+.496*u,.786),.000317,0xe1c795,snMetal,3)
          for(let k=0;k<7;k++){
            const u0=.289+.0663*k
            if(k===3)continue
            for(let sign of [-1,1]){
              const leaf=t=>raised(u0+sign*(.031*t-.003*s(t*P)),.698-.224*s(t*P*.838)+.07*t,.00161)
              snTrace(chest,14,leaf,t=>.00062*(.37+.65*s(P*t)),0xb48d58,snMetal,3)
              snTrace(chest,12,t=>raised(u0+sign*(.029*t),.698-.148*s(t*P*.905)+.06*t,.00168),t=>.00044*(.49+.48*s(P*t)),0xb8ab88,snMetal,3)
            }
            const q=raised(u0,.696,.00168)
            snBead(chest,...q,.00163,.00168,.0017,0xcda671,5)
          }
        }
        snTrace(chest,96,t=>fn(t,.148),.00076,layer===2?0x474f5d:0x3b4250,fabric,4);
        snTrace(chest,96,t=>fn(t,.862),.00079,layer===2?0x73766e:0x3c4453,fabric,3)
      }
    }
    // Engraved brass swallow clasp with separate wings, paired forked tail and a woven cinnabar knot.
    const anch=scarf(.484,.52,2);
    const pin=group(chest,anch[0],anch[1]+.009,anch[2]+.004);pin.rotation.z=-.115;pin.scale.setScalar(.874);
    pin.name='归燕金扣';
    const carve=(from,to,bend,w,clr)=>wovenLeaf(pin,from,to,bend,w,snHi?7:4,clr,snMetal);
    snBead(pin,.004,.002,.005,.024,.0057,.0054,snG,snHi?14:8);
    snBead(pin,.019,.005,.004,.007,.0061,.006,snP,snHi?12:7);
    snBead(pin,.021,.007,.0093,.0016,.0016,.001,0x211421,6);
    rope(pin,[[.024,.005,.004,.0027],[.033,.004,.005,.0001]],snP,5,snMetal);
    for(let side of [-1,1]){
      const wing=(u,v)=>{
        let tip=Math.pow(v,.82);
        return [.007-(.033+.005*side)*tip-.013*Math.pow(1-v,1.4)*u,
          side*(.003+.024*v-.010*s(P*v)*u)+.002+.005*tip,
          .006+.003*s(P*u)+s(P*v)*.003,.67+.32*u+.29*s(P*v)]
      };
      surface(pin,snHi?7:4,snHi?10:5,snP,wing,0,snMetal);
      carve([-.012,.002,.005],[-.039,.003+side*.009,.006],[0,0,1],.0058,snG);
      if(snHi)for(let i=0;i<3;i++){
        const w=wing(.21+i*.32,.16);
        carve([w[0],w[1],w[2]+.001],[-.024-.004*i,.006+side*(.026-.004*i),.008],[0,0,1],.0027,snP)
      }
    }
    const BX=anch[0],BY=anch[1]+.006,BZ=anch[2]+.006;
    const tie=group(chest,BX,BY,BZ);
    for(let side of [-1,1]){
      snTrace(tie,13,t=>[side*.012*(1-t*t)+.003*s(P*t),-.071*t,.009*s(P*t)-.003*t],.00255,snR,fabric);
      snTrace(tie,snHi?28:12,t=>[side*.008*(1-c(t*2*P)), -.07+.007*s(t*2*P), .003*s(t*2*P)],.00285,0x852b25,fabric);
      snTrace(tie,13,t=>[side*(.009*s(t*P)-.003*t)+.019*t*t,-.07-(.065+.012*side)*t,-.047*t*t],t=>.00266-.0012*t,snR,fabric)
    }
    snBead(tie,0,-.070,.001,.0052,.0064,.0064,0x943a2c,9);
    if(snHi)snBead(tie,0,-.078,.002,.004,.0026,.004,snP,8);
    wovenSwing(tie,.44,.438);
    // Long end of the shawl reappears below the clasp, gathered at the hip by the waist wrap.
    const tassel=(u,v)=>{
      const q=u*2-1,x=.013+.076*v+.039*q*(1-.26*v)+.009*s(v*P),f=.007*c(q*5-1.4*v)+.006*s(q*4+.7*v);
      return [x,.456-.287*v+.025*q-.03*s(v*P),.174+.008*v-.017*q*v-.066*v*v*v+f,.74+.23*c(5*q-v)]
    };
    snS(chest,snHi?14:8,snHi?18:11,5,tassel);
    if(snHi)snTrace(chest,19,t=>tassel(.069,t),.00097,0x93826b,fabric);
    // A leather waist wrap with an offset second strap, individual brass settings
    // and a raised, intertwined lozenge buckle.
    snRing(chest,[[.19,.168,.131],[.181,.173,.137],[.157,.175,.136],[.124,.177,.138],[.091,.184,.142],[.082,.183,.137]],4,0xffffff,46);
    for(let j=0;j<2;j++){
      const strap=(u,v)=>{
        const a=2*P*(u-.5),y=.147-.038*j+.036*s(a+(j?2.6:.13))-.041*v;
        let w=.179+.016*j+.011*v,d=.145+.017*j+.007*v;
        return [s(a)*w,y,c(a)*d,.87+.17*s(P*v)]
      };
      snS(chest,snHi?46:32,4,4,strap,j?0xd6d0dc:0xf7f1e9);
      if(snHi)for(let k of [.08,.93])snTrace(chest,44,t=>strap(t,k),.00145,j?snB:0xa0775c);
    }
    const buckle=group(chest,0,.13,.15);
    for(let v of [-1,1]){
      const frame=[[-.065*v,0,.003,.0016],[-.035*v,.018,.01,.004],[0,-.018,.015,.004],[.026*v,.001,.016,.003],[0,.024,.014,.003],[-.034*v,-.019,.008,.004],[-.065*v,0,.003,.0016]];
      rope(buckle,frame,snG,5,snMetal);
      if(snHi)for(let i=0;i<4;i++)snBead(chest,v*(.078+.019*i),.142+.007*i,.139-.014*i,.004,.004,.004,snG,6)
    }
    snBead(buckle,0,0,.016,.014,.016,.007,snP);
    snBead(buckle,0,0,.022,.009,.011,.006,0x609392,12,wovenJade);
    if(snHi)for(let side of [-1,1]){
      snTrace(buckle,22,t=>[side*(.068-.024*t+.008*c(t*4*P)),.013*c(2*P*t)-.003,.006+.005*s(P*t)],t=>.003-.0019*t,snG);
      wovenLeaf(buckle,[side*.054,.004,.011],[side*.017,.015,.017],[0,0,1],.008,6,0xcba265)
    }
    knot=group(pelvis,.148,.122,.143);
    for(let n of [-1,1]){
      snTrace(knot,28,u=>[n*.013*(1+c(2*P*u)),s(2*P*u)*.013+.005*n,.008+.007*c(2*P*u)],.0036,snR,fabric);
      snTrace(knot,11,t=>[n*.013*s(P*t)+.015*t*n,-.006-.086*t,.01+.034*t],.003,snR,fabric);
      let tuft=group(knot,n*.015,-.092,.044);tuft.rotation.x=-.236;tuft.rotation.z=n*.09;
      snBead(tuft,0,-.006,0,.006,.008,.006,snG);
      snBead(tuft,0,-.015,0,.008,.006,.008,0x8a231e,7,fabric);
      wovenTassel(tuft,0,-.019,0,.145+n*.044,.012,0x9c3325);
      wovenSwing(tuft,.91,1.4*n)
    }
    snBead(knot,0,-.004,.009,.012,.009,.01,snR,8,fabric);
    if(snHi){
      for(let n of [-1,1])snTrace(knot,16,t=>[n*.021*(.6+.38*c(t*2*P)),-.023+.011*s(2*P*t),.021-.006*c(2*P*t)],.0027,snR,fabric);
      const pendant=group(pelvis,-.133,.117,.126);pendant.rotation.z=.11;pendant.rotation.x=-.358;
      snTrace(pendant,16,u=>[.008*s(5*u),-.219*u,.047*u],.0028,0x855c47,fabric);
      snBead(pendant,-.007,-.215,.047,.009,.013,.009);
      wovenPendant(pendant,-.008,-.25,.05,.025,0x8dbbb5);
      snBead(pendant,-.008,-.284,.05,.009,.011,.009);
      wovenTassel(pendant,-.008,-.294,.05,.112,.015,0xcbb997);
      wovenSwing(pendant,.79,-.68)
    }
  }
  // Portrait construction in millimetres. Profile stations define the jaw, temples and cranium.
  const mt=x=>x*.001, vecmm=(x,y,z)=>V(mt(x),mt(y),mt(z)), renderUpdates=[];
  const {exp:ex,sqrt:sq,abs:abs,pow:pow,max:mx,min:mn}=Math,clamp01=sat
  const ss=(a,b,x)=>smooth((x-a)/(b-a)),ga=(x,m,r)=>ex(-((x-m)**2)/(r*r)), oval=(x,y,xc,yc,xr,yr)=>ga(x,xc,xr)*ga(y,yc,yr);
  const headMeshes=group(head),tresses=group(head),crown=group(head),tail=group(head,0,F?.161:.273,F?-.09:-.074);
  head.name=F?'月泠·头部':'沈砚·头部';headMeshes.name='脸部';tresses.name='发束';crown.name=F?'月簪与珠链':'斗笠与发绳';tail.name=F?'披发':'马尾'
  const colc=new Map(),tcol=n=>{if(n.isColor)return n;if(!colc.has(n))colc.set(n,new T.Color(n));return colc.get(n)}
  function grid(g,n,m,fn,reverse=false){
    if(loaded)return
    let off=g.p.length/3
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const q=fn(i/n,j/m,i,j),[x,y,z,col,k=1,tx=i/n,ty=j/m]=q,clr=tcol(col)
      g.p.push(.001*x,.001*y,.001*z);g.k.push(clr.r*k,clr.g*k,clr.b*k);g.u.push(tx,ty)
      if(i&&j){
        let d=off+j*(n+1)+i
        if(reverse)g.ind.push(d-n-2,d,d-n-1,d-n-2,d-1,d)
        else g.ind.push(d-n-2,d-n-1,d,d-n-2,d,d-1)
      }
    }
  }
  // Monotone piecewise cubic interpolant. x is the height, other fields are widths and depths.
  function section(table){
    const n=table.length,d=table[0].length-1
    const slopes=table.map((_,i)=>Array.from({length:d},(_,j)=>{
      const L=table[i>0?i-1:0],R=table[i<n-1?i+1:n-1],M=table[i],k=j+1
      if(i===0||i===n-1)return(R[k]-L[k])/(R[0]-L[0])
      let a=(M[k]-L[k])/(M[0]-L[0]),b=(R[k]-M[k])/(R[0]-M[0])
      if(a*b<=0)return 0;return 2*a*b/(a+b)
    }))
    return x=>{
      let i=0;while(i<n-2&&x>table[i+1][0])i++
      let A=table[i],B=table[i+1],h=B[0]-A[0],k=sat((x-A[0])/h),out=[];
      for(let j=0;j<d;j++)out.push(mix(A[j+1],B[j+1],k*k*(3-2*k))+h*k*(1-k)*((1-k)*slopes[i][j]-k*slopes[i+1][j]))
      return out
    }
  }
  // Separate cheek width, mandible, chin projection and gonial turn.
  // Rows are [elevation, half breadth, anterior Z, maximum-breadth Z, rear Z].
  const maxilla=F?[
    [16,.15,83,81,79],[17.6,11.68,89.87,76,64],[21,20.21,95.83,66,48],
    [29,30.54,99.31,49.4,26.8],[38,40.35,99.71,36.8,6.4],[48,49.56,98.23,20.7,-9],
    [61,58.37,101.14,13.9,-30.2],[76,65.58,101.44,7.63,-50.2],[89,70.12,101.79,4.76,-70],
    [103,74.29,101.87,3.5,-85.77],[114,76.04,101.3,2.82,-93],
    [126,77.17,100.12,1.91,-99],[139,76.64,100.31,1.5,-103],
    [152,76.48,103.57,1,-106],[171,78.31,104.84,0,-108],[194,78.5,100,0,-105]
  ]:[
    [16,.15,87.4,86,85],[17.4,15.87,95.87,81.71,68.2],[20.5,24.14,100.65,70.28,51.6],
    [27,33.77,103.58,55,28.7],[35,44.67,103.21,38.12,9.47],[43,54.29,101.25,23.54,-9],
    [50,60.87,100.77,12.21,-21],[55,63.47,101.13,8.52,-29.1],
    [61,65.51,102.12,6.51,-35],[75,68.48,102.23,4.47,-49.2],[89,72.59,101.67,3.25,-68],
    [103,76.48,101.09,2.74,-82],[113,78.11,100.82,2.51,-91],[120,78.78,100.43,2.42,-96],[132,78.6,99.98,1.52,-101],
    [140,78.69,100.49,.8,-103],[152,79.18,104.33,0,-106],[171,79.55,105.42,0,-108],[194,78.5,100,0,-105]
  ]
  const faceProfile=section([...maxilla,
    [214,75,90.1,0,-97],[230,68,75,0,-85],[245,54,54,0,-65],[256,35,30,-1,-42],[262,10,6,-4,-13],[262.5,.2,-4,-4,-4]
  ])
  const jawHeight=y=>y+(F?7.23:-.35)*(1-ss(16,56.2,y))
  const nz=section([[70,0,5],[75,1.04,4.94],[78,3.45,4.39],[80,7.65,4.3],[83,12.64,5.08],[85,16.58,6.42],[88,19.96,7.74],[91,20.95,8.56],[94,20.82,8.75],[98,19.57,8.37],[106,16.98,8.21],[117,14.09,8.79],[131,8.55,9.23],[139,4.67,10.17],[150,3.12,11.94],[165,0,13]])
  const mouthW=F?23.75:24.67,eyeX=F?33.3:33.4
  function lipLine(x){
    let a=abs(x)/mouthW
    return (F?61.83:59.5)+(F?1.68:.098)*a**2-.45*ga(a,0,.194)+.246*ga(a,.29,.193)-.459*ga(a,.715,.191)+(F?1.14:.29)*x/mouthW
  }
  function lipShape(x){
    const u=mn(1,abs(x)/mouthW),edge=(1-u*u)**1.06
    return [((F?6.04:6.26)+1.12*ga(u,.35,.29)-.78*ga(u,0,.181))*edge,(F?8.36:8.98)*edge]
  }
  function faceZ(x,y,sec){
    const [w,z0,sz]=sec||faceProfile(y),a=abs(x),u=mn(a/w,1),t=sq(mx(0,1-u*u))
    const mid=ss(190,148,y)*ss(21,72,y)
    let z=sz+(z0-sz)*t*(1+(.179+(F?.042:.068)*ga(y,113,41))*mid*u*u)
    // The zygomatic arch, lower eyelid and cheek occupy distinct planes.
    const cheek=oval(a,y,F?42.12:46.66,F?105.63:112.42,F?25.52:23.85,F?24.88:19.42)
    const eye=oval(a,y,32.34,F?129.41:132.54,22.84,F?12.09:12.67)
    const brow=oval(a,y,32,(F?145.3:148.52)+.161*(a-31),25,9.436)
    let lift=(F?4.29:6.248)*cheek-(F?4.463:5.85)*eye+(F?2.996:5.97)*brow
    lift-=(F?1.48:2.37)*oval(a,y,66,141,16.5,17.6)
    lift+=(F?.63:1.43)*oval(a,y,61,115.9-.12*(a-48),15.7,14.6)
    lift-=(F?.213:2.59)*oval(a,y,53.92,83.64+.55*(a-49),15.6,16.07)
    lift-=(F?.26:1.05)*oval(a,y,41.2,74,10.6,14.6)
    // A broad mandible and compact chin for Shen. Softer malar fat and
    // a continuous oval from ear to chin for Yue.
    lift+=(F?.759:3.14)*oval(a,y,F?42.7:54,F?72.6:62.7,14.82,18.8)
    lift+=(F?1.976:.73)*oval(a,y,34,91.82,22,22)
    lift+=.89*oval(a,y,23,89,10,19)
    const ridge=ga(y,25+.613*a,8.9)*ga(a,39,27)
    lift+=(F?.15:1.28)*ridge
    lift-=(F?.16:.66)*oval(a,y,29.62,50.9,9.4,9.47)
    lift-=(F?.18:.46)*oval(a+.26*(y-75),y,21.7,75.3,4.38,14.2)
    lift+=(F?.24:.468)*oval(a+.247*(y-75),y,28.87,76.63,6.48,17.61)
    lift+=(F?.48:.271)*oval(a,y,29.51,(F?117.5:120.76)+.084*(a-27),19,4.84)
    lift-=(F?.068:.098)*oval(a,y,26,(F?113.99:116.82)+.074*(a-26),17.8,3.51)
    lift+=.21*oval(x,y,26.19,77,13,15)+.17*oval(x,y,-45.5,105,18,18.7)
    lift+=(F?.78:1.427)*oval(a,y,12.42,140.4,6.57,14.67)
    lift+=(F?1.691:2.193)*oval(a,y,0,33,20.74,11.53)-(F?.67:1.47)*oval(a,y,0,47.5,15.08,5.91)
    lift-=(F?.074:.47)*oval(a,y,0,32.43,3.87,6.33)
    lift+=(F?3.09:2.97)*oval(a,y,0,66.8,23.4,20)
    const v=y-lipLine(x),q=abs(x)/mouthW
    if(q<1.32&&abs(v)<16){
      let [top,low]=lipShape(x)
      let r=mx(0,1-q*q),f=ss(1.17,.46,q)
      lift+=r*(ga(v,top*.443,top*.727+1.05)*4.26+ga(v,-low*.483,low*.651+.989)*4.56)-.984*ga(v,0,.996)*f-1.48*ga(q,.941,.19)*ga(v,0,3.014)
      lift+=.37*ga(q,.314,.159)*ga(v,top*.47,2.13)+.442*ga(a,3.11,5.81)*ga(v,-low*.613,2.69)
    }
    // Dorsum, nose tip, alae, columella, philtrum and nasolabial transition
    if(a<42&&y>60&&y<170){
      const [h,r]=nz(y+(F?-1.44:.83))
      const wide=F?.928:1.011,n=a/wide
      const bridge=(.63*ga(n,0,r*1.13)+.37*ga(n,0,r*2.17))
      lift+=h*bridge*(F?.761:.974)
      lift+=2.36*oval(n,y,2.95,F?91.42:89.93,5.18,5.97)+.79*oval(n,y,.66,F?88.26:86.96,4.53,3.04)
      lift+=(F?7.01:7.49)*oval(n,y,12.7,F?88.43:86.92,F?5.03:5.12,6.277)+1.67*oval(n,y,10.91,94.73,7.1,11.3)
      lift-=(F?1.039:1.228)*oval(n+.146*(y-85),y,17.06,86.59,2.94,5.94)
      lift-=2.21*oval(n,y,9.693,F?84.82:82.992,3.69,2.153)
      lift+=1.623*oval(n,y,1.52,F?81.98:80.02,2.811,2.67)
      lift+=.864*oval(n,y,4.64,72.25,2.43,5.27)-.612*oval(n,y,0,72.12,3.09,5.18)
    }
    return z+lift*ss(1,.87,u)
  }
  // Localized skin tint, restrained occlusion and warm transitional tones.
  const baseSkin=tcol(F?0xfbd4cc:0xe2b49f),skinSurface=new T.MeshStandardMaterial({vertexColors:true,roughness:.57,metalness:0,side:T.DoubleSide})
  function skinAt(x,y,front=true){
    let color=baseSkin.clone(),a=abs(x)
    if(!front)return color.multiplyScalar(.78)
    const hue=(col,val)=>{if(val>.0002)color.lerp(tcol(col),sat(val))}
    let sh=1-.31*oval(a,y,0,185,110,24)-.164*ga(a,68,16)-.157*oval(a,y,32,F?138:142,25,17)
    sh-=(F?.035:.066)*oval(a,y,55,80,26,22)
    sh*=.84+.16*ss(16,36,y);sh*=1-(F?.17:.24)*ss(155,207,y)-.13*oval(a,y,72,135,17,48)
    hue(F?0xe1808e:0xb57267,(F?.224:.136)*oval(a,y,47,F?105:109,27,16))
    hue(F?0xd6838e:0xad6762,.175*oval(a,y,0,89,22,9))
    hue(F?0xa7515c:0x854c42,(F?.236:.219)*oval(a,y,37,F?131:135,25,11))
    hue(F?0xcc7981:0x92605c,(F?.205:.128)*oval(a,y,42,F?121:125,24,5.9))
    hue(F?0xf8b6b0:0xc08472,.33*oval(a,y,14,111,6.9,20))
    hue(F?0xb3706b:0x925245,.399*oval(a,y,10,F?84:82.2,10.91,3.07))
    hue(F?0x883641:0x683731,.34*oval(a,y,16.4,85.3,2.61,4.36))
    hue(0x783e42,.20*oval(a,y,0,50,16,3))
    hue(F?0xcb7c77:0xbc6a62,.15*oval(a,y,19,62,16,12))
    hue(0x9b615d,(F?.086:.175)*oval(a,y,65.7,106,14,43))
    hue(F?0xf6a1aa:0xc98376,(F?.089:.091)*oval(a,y,37.9,108,25,21))
    hue(0x723c46,(F?.059:.081)*oval(a,y,27,F?115.1:119.1,20,3.3))
    hue(F?0xa75361:0x8c4848,.19*oval(a,y,15,F?126.4:130.4,6.6,7.2))
    hue(0x774d55,(F?.059:.124)*oval(a,y,27.2,56,13,13))
    hue(0x6e4147,.18*oval(a,y,25.44,62,3.4,2.8))
    hue(F?0xc5726e:0x9c5c52,(F?.051:.083)*oval(a+.315*(y-75),y,21.72,73.1,3.712,13))
    hue(0x5b4957,(F?.013:.058)*oval(a,y,28,44,29,19))
    hue(0x51454b,(F?.011:.068)*ga(y,43,19)*ga(a,27,45))
    hue(F?0xffded5:0xeec4ae,.11*oval(a,y,46.4,120.6,15,8))
    hue(0x782e33,.28*oval(a,y,8.1,82.5,4.2,2.2))
    if(y>160){
      const scalp=188.6+.24*a-.006*a*a+1.47*c(x*.62)
      sh*=1-.198*ss(scalp-12,scalp+3,y)
    }
    let q=a/mouthW
    if(q<1.29){
      const z=y-lipLine(x),[top,low]=lipShape(x)
      let mixlip=ss(top+2.42,top-.52,z)*ss(-low-2.41,-low+.872,z)*ss(1.06,.761,q)
      hue(z<0?(F?0xe9808a:0xd8817b):(F?0xc76469:0xb66a63),mixlip)
      hue(F?0x67232e:0x55252a,ga(z,0,1.29)*ss(1.14,.83,q)*.795)
      hue(0x612f32,.47*oval(a,z,mouthW,.18,3.04,1.9))
    }
    return color.multiplyScalar(sh)
  }
  const fadePatch=(mat,key,glsl,extra='')=>{
    mat.customProgramCacheKey=()=>key
    mat.onBeforeCompile=sh=>{
      sh.vertexShader='varying vec3 pHead;\n'+sh.vertexShader.replace('#include <project_vertex>','pHead=transformed*1000.;\n#include <project_vertex>')
      sh.fragmentShader='varying vec3 pHead;\n'+extra+'\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+glsl)
    }
  }
  fadePatch(skinSurface,'silkSkin'+(+F),`
    vec2 uvSkin=pHead.xy+vec2(pHead.z*.19,pHead.z*.33);
    float pore=fract(sin(dot(floor(uvSkin*7.),vec2(91.231,31.176)))*938.317);
    float lipXY=length((pHead.xy-vec2(0.,60.))*vec2(.043,.127));
    float isLip=(1.-smoothstep(.73,1.05,lipXY))*step(82.,pHead.z);
    float closeup=1.-smoothstep(.30,1.18,length(fwidth(uvSkin)));
    diffuseColor.rgb*=1.+(pore-.5)*.089*closeup;
    float lipGlaze=(1.-smoothstep(.08,1.,length((pHead.xy-vec2(-2.,56.8))*vec2(.092,.568))))*isLip;
    diffuseColor.rgb+=vec3(.124,.087,.094)*lipGlaze*(.36+.64*pore);
    diffuseColor.rgb+=vec3(.013,.004,.003)*isLip*closeup*sin(11.*pHead.x+.47*pHead.y);
  `)
  const firstCompile=skinSurface.onBeforeCompile
  skinSurface.onBeforeCompile=sh=>{
    firstCompile(sh)
    sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-.213*isLip+.064*(pore-.5)*closeup,.3,.72);')
      .replace('#include <opaque_fragment>',`
      // Low-frequency wrapped fill keeps skin translucent in cool moonlight.
      float fres=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      outgoingLight=outgoingLight*.9+diffuseColor.rgb*vec3(.11,.082,.076);
      outgoingLight+=vec3(.034,.012,.009)*fres;
      #include <opaque_fragment>`)
  }
  const profileGrid=batch(headMeshes,skinSurface)
  const ranges=rich?[[16,22,6],[22,48,15],[48,69,26],[69,79,10],[79,100,26],[100,117,10],[117,149,27],[149,171,14],[171,230,15],[230,262.5,12]]:[[16,25,4],[25,48,6],[48,68,12],[68,80,4],[80,98,10],[98,116,4],[116,150,11],[150,192,6],[192,262.5,10]]
  const ys=[16]
  for(let [a,b,n] of ranges)for(let j=1;j<=n;j++)ys.push(mix(a,b,j/n))
  const secs=ys.map(y=>faceProfile(y))
  const med=rich?52:27,outer=rich?39:12,back=rich?26:16,side=med+outer,cols=2*side+back
  grid(profileGrid,cols,ys.length-1,(_,v,i,j)=>{
    let sec=secs[j],y=ys[j],w=sec[0],a=abs(i-side)
    if(i<=side*2){
      let sign=i<side?-1:1, ratio=a<=med?.378*a/med:Math.sin(mix(.38764818,P*.5,(a-med)/outer))
      let x=sign*ratio*w
      if(rich&&y>48&&y<69&&abs(x)<33){
        const t=j-21,lo=lipLine(x)
        const newY=t<15?mix(48,lo-.35,t/14):mix(lo+.35,69,(t-15)/11)
        y=mix(y,newY,ss(32.9,25.3,abs(x)))
        sec=faceProfile(y);x=sign*ratio*sec[0]
      }
      return [x,jawHeight(y),faceZ(x,y,sec),skinAt(x,y)]
    }
    let ang=P*(i-2*side)/back
    return [w*c(ang),jawHeight(y),sec[2]+(sec[3]-sec[2])*s(ang),skinAt(60,y,false)]
  })
  // Fine vermillion line between the lips and soft nostril shading follow the sculpt.
  const softShade=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.8})
  const colorTrace=batch(headMeshes,softShade)
  grid(colorTrace,rich?68:48,rich?11:4,(u,v)=>{
    const x=mouthW*(u*2-1),q=abs(2*u-1),y=lipLine(x)+(v-.5)*(.39+.72*(1-q*q))
    return [x,y,faceZ(x,y)+.312,(v<.15||v>.82)?(F?0x9e4953:0x965a56):v>.67?0x854b51:0x55242a,.92+.34*u]
  })
  for(let sign of [-1,1]){
    grid(colorTrace,rich?31:17,rich?10:5,(u,v)=>{
      const d=pow(mx(0,s(P*u)),.682),x=sign*(F?.91:.995)*(4.78+u*9.46)
      const cy=(F?83.74:81.93)+1.224*d-.24*s(u*5.61)+.095*sign+.412*u
      const y=cy+(.42+2.28*d)*(v-.5)-.23*ga(u,.26,.22)
      const crease=ss(0,.269,v)*ss(1,.639,v)*ss(0,.161,u)*ss(1,.722,u)
      const inner=tcol(F?0x784140:0x704039).clone().lerp(tcol(0x341e22),.689*ga(v,.533,.386)*ga(u,.473,.42))
      const tint=skinAt(x,y).lerp(inner,.067+.763*crease)
      return [x,y,faceZ(x,y)+.271+.048*crease,tint,.941+.107*u]
    })
    // Shared continuous ear shell. The helix folds back into the scalp, ending at the lobe.
    const skinEar=F?0xefbbb4:0xd29981
    grid(batch(headMeshes,skinSurface),rich?60:24,rich?29:12,(u,v)=>{
      const az=u*P*2,turn=ss(.869,1,v),r=.007+.993*v/.898-.192*turn
      const A=c(az)*r,B=s(az)*r
      const taper=.946+.156*B-.117*ss(-.25,-.836,B)
      const z=6.47+16.48*A*taper-4.6*B+3.7*ss(-.461,-.93,B)
      const y=111.47+B*(F?25.78:27.8)-1.7*A+turn*(6.43-8.36*B)
      const bowl=oval(A,B,.208,-.04,.49,.46)
      const hollow=oval(A,B,.528,-.011,.246,.306)
      const eave=ga(r,.91,.093)*(.42+.58*ss(-.88,-.19,B))
      const pit=ga(r,.73,.126)*ss(-.83,-.27,B)
      const lobe=oval(A,B,.037,-.746,.55,.328)
      const bridge=ga(A,-.473+.776*(B+.039)**2,.176)*ga(B,.106,.571)
      const fork=oval(A+.575*B,B,.041,.50,.18,.224)
      const tragus=oval(A,B,.64,-.158,.205,.192)
      const corner=oval(A,B,.216,-.438,.28,.126)
      const scapha=oval(A,B,-.07,.306,.236,.157)
      let x=84.17+(F?-.18:.15)+3.24*B-2.61*A+3.72*ga(r,0,.91)
        -2.13*bowl-2.36*hollow+3.71*eave-1.21*pit
        +2.92*bridge+2.44*fork+4.33*tragus+2.96*corner+4.56*lobe-1.58*scapha
      x-=3.77*ss(-.78,-1,B)+(18.75+9.3*ss(-.328,-.994,B))*turn
      const skin=tcol(skinEar).clone().lerp(tcol(F?0xb66765:0x935043),sat(.55*bowl+.41*pit+.39*hollow+.30*scapha+.067))
      const tone=.891+.117*eave-.27*hollow+.068*bridge+.09*tragus+.078*lobe-.215*turn
      return [x*sign,y,z,skin,tone]
    },sign<0)
  }
  if(F)orb(headMeshes,.0526,.11452,mt(faceZ(52.6,114.52)+.25),.00118,.00115,.00093,0x4e2930,10,softShade)
  // Expression channels remain independent of the skeleton's locomotion.
  function animatePortrait(t,dt,state,run,drift){
    for(let fn of renderUpdates)fn(t,dt,state,run,drift)
  }
// Light transport approximation for the head. All positions are in the local facial coordinate system.
  {
    const primer=skinSurface.onBeforeCompile
    skinSurface.roughness=.599
    skinSurface.customProgramCacheKey=()=>'silkSkin'+(+F)+'_P'+(+rich)
    skinSurface.onBeforeCompile=sh=>{
      primer(sh)
      sh.fragmentShader=(rich?'#define DETAILHEAD\n':'')+(F?'#define SILVERFACE\n':'')+`
        float featureHash(vec2 xy){
          vec3 q=fract(vec3(xy.xyx)*vec3(.1031,.1030,.0973));
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        float featureNoise(vec2 xy){
          vec2 ip=floor(xy),h=fract(xy);
          h=h*h*(3.-2.*h);
          return mix(mix(featureHash(ip),featureHash(ip+vec2(1,0)),h.x),
                     mix(featureHash(ip+vec2(0,1)),featureHash(ip+vec2(1,1)),h.x),h.y);
        }
        float bellEllipse(vec2 p,vec2 c,vec2 r){
          vec2 h=(p-c)/r;
          return exp(-dot(h,h));
        }
      `+sh.fragmentShader
      sh.fragmentShader=sh.fragmentShader
       .replace('*.089*closeup;', '*.038*closeup;')
       .replace('vec3(.124,.087,.094)','vec3(.087,.057,.058)')
       .replace('#include <alphamap_fragment>',`
        #include <alphamap_fragment>
        vec2 atFace=vec2(abs(pHead.x),pHead.y);
        float nearFace=smoothstep(48.,89.,pHead.z);
        float noseSkin=bellEllipse(atFace,vec2(0.,107.),vec2(12.,27.))*nearFace;
        float cheek=bellEllipse(atFace,vec2(39.,109.),vec2(24.,22.))*nearFace;
        float peak=bellEllipse(atFace,vec2(0.,93.),vec2(8.,7.));
        float eyeTrough=bellEllipse(atFace,vec2(30.,${F?'127.':'130.'}),vec2(20.,12.));
        float ridge=bellEllipse(atFace,vec2(1.,106.),vec2(4.68,22.));
        float wing=bellEllipse(atFace,vec2(11.2,108.),vec2(6.32,18.9));
        float mouthEdge=bellEllipse(atFace,vec2(23.4,${F?'61.9':'59.6'}),vec2(5.1,3.2));
        float tear=bellEllipse(atFace,vec2(28.,${F?'118.7':'121.7'}+.085*(atFace.x-26.)),vec2(19.,2.45));
        float lowerLight=bellEllipse(atFace,vec2(32.,${F?'121.6':'124.6'}+.068*(atFace.x-28.)),vec2(14.3,1.306));
        float rose=bellEllipse(atFace,vec2(37.,${F?'131.8':'134.8'}+.08*(atFace.x-31.)),vec2(22.,5.41));
        float cheekbone=bellEllipse(atFace,vec2(43.,117.),vec2(18.,7.7));
        float cheekDepth=bellEllipse(atFace,vec2(49.,84.),vec2(22.,19.));
        float fineWeight=1.-smoothstep(.37,1.46,length(fwidth(uvSkin)));
        vec2 stSkin=pHead.xy+vec2(.172,-.094)*pHead.z;
        float blot=featureNoise(stSkin*.31)*.51+featureNoise(stSkin*.893)*.32+featureNoise(stSkin*.077)*.17;
        float grain=featureNoise(stSkin*2.23);
        float pores=smoothstep(.7,.97,grain);
        diffuseColor.rgb*=1.+(blot-.50)*vec3(.079,.107,.098);
        diffuseColor.rgb*=1.+fineWeight*((grain-.47)*.059-pores*.066);
        diffuseColor.rgb+=vec3(.011,.003,.002)*cheek*blot;
        vec3 dermis=vec3(.11)*ridge+vec3(.082,.048,.041)*peak+vec3(.064,.074,.09)*cheekbone;
        dermis-=vec3(.137,.144,.117)*wing+vec3(.124,.162,.106)*mouthEdge;
        dermis+=vec3(.082,.087,.093)*lowerLight-vec3(.068,.126,.097)*tear;
        #ifdef SILVERFACE
          dermis-=vec3(.161,.247,.193)*rose+vec3(.047,.122,.105)*eyeTrough;
          dermis+=vec3(.014,-.034,-.027)*cheek+vec3(.015,.083,.096)*isLip;
        #else
          dermis-=vec3(.154,.193,.15)*rose+vec3(.161,.18,.153)*eyeTrough;
          dermis-=vec3(.114,.123,.104)*cheekDepth+vec3(.04,.15,.09)*isLip;
        #endif
        diffuseColor.rgb*=1.+nearFace*dermis;
        #ifdef DETAILHEAD
          float lipThreads=featureNoise(vec2(stSkin.x*1.8+sin(.33*pHead.y),stSkin.y*.27));
          diffuseColor.rgb*=1.+isLip*(lipThreads-.5)*fineWeight*.172;
          vec2 spots=pHead.xy*vec2(.39,.41);
          float dotChoice=featureHash(floor(spots)+vec2(8.29,4.18));
          float sunKiss=(1.-smoothstep(.028,.175,length(fract(spots)-.5)))*smoothstep(.969,.999,dotChoice)*cheek;
          diffuseColor.rgb*=1.-vec3(.073,.119,.087)*sunKiss*fineWeight;
        #endif
       `)
       .replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-.001+noseSkin*.076+.029*eyeTrough-.037*cheek-.056*isLip-.086*ridge-.04*peak+(blot-.5)*.098,.285,.76);
       `)
       .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        #ifdef DETAILHEAD
           float skinHeight=(.2*blot+.24*grain-.14*pores+.36*lipThreads*isLip)*fineWeight;
           vec2 dh=vec2(dFdx(skinHeight),dFdy(skinHeight));
           vec3 ds=normalize(dFdx(-vViewPosition)+vec3(.0000001));
           vec3 dt=normalize(dFdy(-vViewPosition)+vec3(.0000001));
           normal=normalize(normal-(dh.x*ds+dh.y*dt)*.266);
        #endif
       `)
       .replace('outgoingLight=outgoingLight*.9+diffuseColor.rgb*vec3(.11,.082,.076);',`
        vec3 gazeDir=normalize(vViewPosition);
        float facing=max(0.,dot(normal,gazeDir));
        float curvature=1.-facing;
        vec3 diffuseL=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
        vec3 specL=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
        vec3 subsurface=diffuseColor.rgb*vec3(.96,.469,.352)*(.058+.103*curvature);
        float warmth=(.07+.16*cheek+.04*noseSkin)*(.66+.34*blot);
        vec3 visual=diffuseL*.958+subsurface+diffuseColor.rgb*vec3(.028,.043,.067);
        visual+=warmth*(diffuseColor.rgb*.58-diffuseL)*vec3(.67,.36,.26);
        visual+=specL*(.841-.252*noseSkin+.51*isLip+.092*peak);
        visual+=vec3(.014,.008,.004)*nearFace*(cheek+peak*.39)*(.29+.71*grain);
        outgoingLight=visual+vec3(.039,.015,.011)*pow(curvature,2.4);
       `)
    }
  }
// Corneal dome, upper lid shelf, waterline and tapered lashes. Morph edges share vertices by formula.
  const gaze={value:new T.Vector2(0,0)}
  const eyeInk=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.48})
  const iris=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:63,specular:0x1a1d2b})
  const darkBrown=F?0x3d2029:0x211821
  const eyeStart=F?14.72:14.86,eyeWide=F?36.94:35.67,eyec=F?129.19:132.18,irisR=F?7.93:7.37,irisX=F?31.546:31.58
  fadePatch(iris,'moonIris'+(+F),`
    vec2 xy=vec2(abs(pHead.x)-${irisX.toFixed(2)}-sight.x*sign(pHead.x),pHead.y-${(eyec+(F?.77:.91)).toFixed(2)}-sight.y);
    vec2 r=xy/${irisR.toFixed(3)};
    r.x*=1.035;
    float d=length(r),ang=atan(r.y,r.x);
    float v=clamp(.46-r.y*.59,0.,1.);
    vec3 bri=${F?'vec3(.202,.05,.038)':'vec3(.115,.043,.032)'};
    vec3 walnut=mix(vec3(.034,.012,.013),bri,v);
    float d2=d*d;
    float ray=sin(ang*43.+sin(ang*11.)+d*2.)*.098+sin(ang*67.-sin(d*5.))*.073+sin(ang*113.+d*1.1)*.081;
    ray+=.214*sin(ang*19.+1.6*cos(ang*12.)+2.*d);
    walnut*=.563+.793*v+ray*smoothstep(.34,.63,d);
    walnut+=vec3(.049,.024,.013)*smoothstep(.428,.58,d)*(1.-smoothstep(.53,.82,d))*(1.+ray*.71);
    walnut=mix(walnut, vec3(.014,.005,.01), smoothstep(.764,.971,d));
    walnut=mix(vec3(.006,.003,.007),walnut,smoothstep(.416,.549,d));
    float inter=1.-smoothstep(.97,1.018,d);
    vec3 sclera=mix(vec3(.741,.629,.602),vec3(.647,.448,.429),smoothstep(1.54,2.36,d));
    float scleraFiber=abs(sin(xy.x*.43+xy.y*3.+.4*sin(2.*xy.x))*cos(xy.y*.1+.5*xy.x));
    sclera*=1.-vec3(.019,.136,.128)*smoothstep(.947,1.,scleraFiber)*smoothstep(1.49,2.25,d);
    float glint=1.-smoothstep(.063,.14,length((r-vec2(-.337*sign(pHead.x),.224))*vec2(.96,1.24)));
    float gl2=1.-smoothstep(.011,.091,length(r-vec2(.376*sign(pHead.x),-.404)));
    float gl3=1.-smoothstep(.021,.069,length(r-vec2(-.522*sign(pHead.x),.15)));
    float gloss=exp(-pow(abs(r.y-.259)*6.3,2.))*exp(-r.x*r.x*1.33);
    float glowl=exp(-pow(abs(r.y+.589)*7.3,2.))*exp(-r.x*r.x*2.);
    diffuseColor.rgb*=mix(sclera,walnut,inter);
    diffuseColor.rgb+=(gloss*vec3(.014,.021,.037)+glowl*vec3(.051,.021,.012))*inter;
  `,'uniform vec2 sight;')
  const irisInit=iris.onBeforeCompile
  iris.onBeforeCompile=sh=>{
    irisInit(sh);sh.uniforms.sight=gaze
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eyV=normalize(vViewPosition);
      vec3 corneal=reflect(-eyV,normal);
      float ct=max(0.,dot(corneal,normalize(vec3(-.41,.269,1.))));
      float reflection=pow(ct,9.)*.03+pow(ct,41.)*.046+pow(ct,512.)*.74;
      float softBox=.039*max(0.,1.-abs(.23-corneal.y)*6.)*pow(max(0.,corneal.z),3.);
      vec3 env=vec3(.174,.247,.291)*(reflection+softBox);
      outgoingLight+=env*(.57+.41*inter)+vec3(.009,.004,.005)*inter;
      outgoingLight+=vec3(.571,.644,.738)*(glint+.21*gl3)*inter+vec3(.137,.061,.061)*gl2;
      #include <opaque_fragment>`)
  }
  const blinkParts=new Map()
  function paired(mat,n,m,fn,rev){
    let piece=blinkParts.get(mat)
    if(!piece){piece=[0,1].map(()=>({p:[],k:[],u:[],ind:[]}));blinkParts.set(mat,piece)}
    for(let k=0;k<2;k++)grid(piece[k],n,m,(u,v)=>fn(u,v,k),rev)
  }
  // Individual upper/lower arc landmarks, ordered tear duct to lateral canthus.
  // Shape and eyelid closure use the same piecewise-cubic sample.
  const arcs=section(F?[
    [0,-2.86,-2.86],[.035,-1.15,-3.26],[.082,.64,-3.43],[.14,1.97,-3.36],
    [.22,3.91,-3.86],[.32,5.39,-4.74],[.435,6.01,-5.36],[.532,6.11,-5.32],
    [.634,5.93,-4.57],[.74,5.34,-3.05],[.85,4.39,-.87],[.936,3.59,1.17],[1,2.83,2.83]
  ]:[
    [0,-2.33,-2.33],[.035,-1.27,-2.97],[.084,.04,-3.19],[.14,1.36,-3.25],
    [.246,3.16,-3.93],[.36,4.53,-4.33],[.478,4.99,-4.51],[.588,5.17,-4.31],
    [.74,4.71,-3.31],[.86,3.72,-1.62],[.95,2.59,.24],[1,1.84,1.84]
  ])
  function lidAt(t,blink){
    const e=sat(t),l=pow(mx(0,s(P*e)),.782),x=eyeStart+eyeWide*t
    const [hi,lo]=arcs(e),tail=(F?4.71:3.21)*(e-.5),shut=eyec+tail-2.49*l
    return [x,mix(eyec+hi,shut,blink),mix(eyec+lo,shut-.01,blink),l]
  }
  function eyeRelief(t){
    return .089+3.47*pow(mx(0,s(P*sat(t))),.714)
  }
  function lidZ(t,x,y,blink=0){
    return faceZ(x,y)+eyeRelief(t)*(1-blink*.02)+.21
  }
  function lidRim(t,b,top){
    const [x,H,L,k]=lidAt(t,b),y=top?H:L
    return [x,y,lidZ(t,x,y,b)]
  }
  const eyeStep=rich?52:25
  for(let sign of [-1,1]){
    // The iris is shaded on a convex eye surface, visible only between the lashes.
    paired(iris,eyeStep,rich?15:6,(t,v,b)=>{
      const [x,H,L,k]=lidAt(t,b),y=mix(L,H,v)
      let z=lidZ(t,x,y,b)+1.19*k*s(v*P)-.05
      let light=(.47+.507*ga(t,.5,.423))*(1-.69*v**2.71-.24*(1-v)**4.4)
      return [sign*x,y,z,(t<.082||t>.964)?0xdba19d:0xfffaf9,light]
    },sign===-1)
    for(let up of [1,0]){
      let dir=up?1:-1
      paired(skinSurface,eyeStep,rich?14:6,(t,v,b)=>{
        let [x,H,L,K]=lidAt(t,b)
        const l=up?H:L,q=c(P*t),spread=up?14:14
        let y=l+dir*v*(4.43+spread*K+.33*(1-b)+b*up*6.95),X=x-q*v*6.56
        const z=faceZ(X,y)+.042+(.21+eyeRelief(t))*pow(1-v,2.334)
           +((up?.779:.299)*ga(v,.074,.09)-(up?.752:(F?.16:.129))*ga(v,up?.217:.449,up?.059:.091)+(up?.649:(F?.61:.45))*ga(v,up?.35:.246,up?.157:.159))*K-.115*v**4
        const color=skinAt(X,y)
        color.lerp(tcol(up?(F?0xbe7277:0xa97668):(F?0xe5928e:0xb56861)),(F?.38:.304)*ga(v,.23,.262)*K)
        let k=1-(up?.44:(F?.083:.05))*ga(v,up?.215:.431,up?.042:.072)*K+.087*ga(v,up?.091:.246,.068)*K
        return [X*sign,y,z,color,k]
      },dir*sign<0)
      // A narrow, colored lid margin keeps eyelashes seated even at grazing angles.
      paired(eyeInk,eyeStep,4,(t,v,b)=>{
        const [x,y0,z0]=lidRim(t,b,up),k=pow(mx(0,s(P*t)),.63)
        let width=up?(.21+(F?1.067:.823)*k+.55*t):(.19+.528*k)
        let y=y0+dir*(v-.28)*width
        let col=up?(v>.92?0x562932:darkBrown):(v<.2?(F?0xe5a3a2:0xcf9387):0xa76262)
        return [x*sign,y,z0+.28+.36*s(v*P),col]
      },dir*sign<0)
      if(up){
        paired(eyeInk,rich?22:11,2,(u,v,b)=>{
          let l=lidRim(1,b,1),x=l[0]+(F?3.78:1.72)*u,y=l[1]+(F?2.19:1.26)*u+(v-.26)*1.03*(1-u)
          return[x*sign,y,faceZ(x,y)+1.58-u*.95,darkBrown]
        },sign<0)
      }
      if(rich){
        // Wet shelf with a thin reflection along the lower eyelid; folds into the lash line when closed.
        if(!up)paired(eyeInk,eyeStep,3,(t,v,b)=>{
          const [x,y,z]=lidRim(t,b,0),wet=ga(t,.54,.245),m=pow(mx(0,s(P*t)),.91)
          const dy=(.109+.327*m)*(v-.51)+.059
          return [sign*x,y+dy,z+.755+.095*s(P*v),F?0xf9b8ae:0xcd958e,.55+.424*wet*(.53+.47*c(P*.5*t))*s(v*P)]
        },sign===1)
        else paired(eyeInk,eyeStep,3,(t,v,b)=>{
          const [x,y,z]=lidRim(t,b,1),m=mx(0,s(P*t)),shift=(.61+(F?2.97:2.39)*m)*(1+b*.83)
          const y1=y+shift+.44*(v-.5)*m
          return [sign*x,y1,faceZ(x,y1)+.364+eyeRelief(t)*.463,(F?0x935759:0x85524c),.91-.094*m]
        },sign<0)
      }
      let count=up?(rich?(F?74:58):13):(rich?(F?33:19):0)
      for(let i=0;i<count;i++){
        const t=(up?.19:.32)+(i+rand()*.7)/count*(up?.80:.625)
        const size=(up?(F?7.49:4.85):(F?3.27:2.64))*(.53+.42*t)*(.65+rand()*.48)
        paired(eyeInk,1,rich?5:3,(u,v,b)=>{
          let [x,y,z]=lidRim(t,b,up),a=mix(.22,1.22,t),d=size*v
          return [sign*(x+s(a)*d+(u-.5)*(up?(F?.452:.413):.197)*(1-v)),y+dir*(.15+d*c(a)*(.63+.53*v)-(up?b*d*.99:0)),z+.54+d*(.72-.34*v),up?darkBrown:0x804646,.76+.53*v]
        },dir*sign<0)
      }
    }
    if(rich){
      // The caruncle moves under both lid margins when the eye closes.
      paired(eyeInk,14,6,(u,v,b)=>{
        const t=.004+u*.096,[x,H,L,arc]=lidAt(t,b)
        const y=mix(L,H,.064+v*(.597-.293*u))
        const flesh=tcol(F?0xc47d79:0x9e625b).clone().lerp(tcol(F?0xffc1b2:0xf2b6a6),.261*s(v*P)*s(u*P))
        const z=lidZ(t,x,y,b)+1.19*arc*s(v*P)+(.087+.114*s(v*P))*s(u*P)*(1.-b)-.036*b
        return[sign*x,y,z,flesh,.658+.219*s(u*P)-.24*b]
      },sign<0)
      paired(eyeInk,20,2,(u,v,b)=>{
        const t=.119+u*.472,[x,H,L]=lidAt(t,b)
        const y=L+(.004+.136*v)*s(u*P)*(1-b)
        const tone=tcol(F?0xedb6b3:0xd9a690).clone().lerp(tcol(0xffeee2),.79*s(u*P))
        return [sign*x,y,lidZ(t,x,y,b)+.884+.026*v,tone,(.523+.591*ga(u,.518,.11))*(1-.76*b)]
      },sign>0)
    }
    // Brow arch: an opaque base with fine independent directional hairs. The right brow has a break.
    const browCol=F?0x634447:0x271b23
    function brow(t,v,off=0){
      const x=mix(F?10.1:9.8,F?60.61:61.8,t)
      const y0=F?143.23+4.77*s(P*t*.882)+2.21*t+.66*sign:142.99+7.65*t+2.36*s(P*t)-1.48*ss(.736,1,t)+.41*sign
      let thick=(F?5.97:8.23)*pow(mx(0,s(P*t)),F?.49:.39)*(1.27-.691*t)
      const y=y0+(v-.48)*thick-off
      return [x,y,faceZ(x,y)+.82]
    }
    function browSheet(a,b){
      grid(batch(headMeshes,softShade),rich?25:13,5,(u,v)=>{
        let q=mix(a,b,u),[x,y,z]=brow(q,v)
        let color=tcol(browCol).clone().lerp(skinAt(x,y),sat((.61+.16*abs(v-.5))*ga(q,.036,.18)+.57*(1-v)**3+.73*v**4+.19*ss(.76,1,q)))
        return [sign*x,y,z,color,.86+.23*u]
      },sign<0)
    }
    if(!F&&sign===-1){browSheet(.008,.603);browSheet(.633,.993)}
    else browSheet(.011,.989)
    if(rich){
      for(let j=0;j<213;j++){
        let t=rand()*.961+.011,lo=rand()*.978-.099,len=mn(1-t,.045+rand()*.142),d=.237+rand()*.509
        if(!F&&sign===-1&&t<.622&&t+len>.609)continue
        grid(batch(headMeshes,softShade),4,1,(u,v)=>{
          let [x,y,z]=brow(t+len*u,lo*(1-u*.407)+d*u*(1.12-.726*t)+.109*s(u*P)+(v-.5)*.059*(1-u*.81))
          const tone=tcol(F?(j%4?0x684841:0xa0746a):j%5?0x211922:0x554039).clone()
          tone.lerp(skinAt(x,y),sat((F?.089:.028)+.32*ga(t,.033,.131)+.2*u**3+.18*(1-u)**3))
          return [sign*x,y,z+.22,tone,1]
        },sign<0)
      }
    }
    if(!F&&sign===-1){
      grid(batch(headMeshes,softShade),3,11,(u,v)=>{
        let x=43.35-3.63*v+(u-.5)*(.057+.86*s(v*P)),y=143.29+11.7*v
        return [-x,y,faceZ(x,y)+1.117,0xe6b097,.731+.147*s(v*P)]
      })
    }
  }
  for(let [mtl,[basePose,closedPose]] of blinkParts){
    const g=attributes(new T.BufferGeometry(),basePose.p,basePose.k,basePose.u,basePose.ind)
    const morphPose=new T.Float32BufferAttribute(closedPose.p,3)
    const target=new T.BufferGeometry();target.setAttribute('position',morphPose);target.setIndex(g.index);target.computeVertexNormals()
    g.morphAttributes.position=[morphPose];g.morphAttributes.normal=[target.attributes.normal]
    const o=new T.Mesh(g,mtl);o.name='眼睑 · 眨眼';headMeshes.add(o)
    renderUpdates.push((t,dt,state)=>{
      let p=((t+(F?1.26:.17))%(F?4.32:4.68)),blink=mx(0,1-abs(p-3.41)/.116)
      if(state.action==='hit')blink=mx(blink,.84*s(P*sat(state.phase)))
      const narrowing=.099*sat(state.smile||0)+.067*sat(state.focus||0)+.038*sat(run)
      const open=state.blink??smooth(blink)
      o.morphTargetInfluences[0]=open+(1-open)*narrowing
    })
  }
  renderUpdates.push((t,dt,state)=>{
    const beat=t+(F?.78:.08),saccade=ss(-.125,.126,s(2.22*beat)),blinkReset=ss(.49,.72,c(2.69*beat))
    gaze.value.set((.326*s(t*1.22)+.17*c(2.84*t)+.25*saccade-.179*blinkReset)+(state.lookX||0),.21*c(1.39*t)+.19*blinkReset+(state.lookY||0))
  })
// Directional strand coordinates, sculpted masses, separate flyaways and woven crowns.
  let fibreSeed=F?38119:6613
  const strandRand=()=>((fibreSeed=Math.imul(1664525,fibreSeed)+1013904223|0)>>>0)/4294967296
  const jitter=n=>(strandRand()-.5)*2*n
  const hues=F?[0xc2bacc,0xddd7e3,0xd0c9dc,0xb4adbd,0xe8e1e8,0xa89bab]:[0x2c2831,0x201e24,0x272331,0x191823,0x39333c,0x211d29]
  const fibre=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:F?0x17171d:0x08090e,shininess:42})
  function polishStrands(mat,customName,card=false){
    mat.customProgramCacheKey=()=>customName
    mat.onBeforeCompile=sh=>{
      sh.vertexShader='varying vec2 tHair;\n'+sh.vertexShader.replace('#include <project_vertex>','tHair=uv;\n#include <project_vertex>')
      sh.fragmentShader='varying vec2 tHair;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 groomST=tHair*${card?'vec2(88.,1.)':'vec2(1.)'};
      float hn=groomST.x+.82*sin(groomST.y*6.+groomST.x*.043)+.37*sin(groomST.y*8.4+groomST.x*.37)+.122*sin(groomST.y*23.+groomST.x*.52);
      float span=1.-smoothstep(.22,1.57,fwidth(hn));
      float fine=sin(hn*4.09)*.183+sin(hn*2.393+.21)*.171+sin(hn*8.28)*.102+sin(hn*1.372)*.154;
      float clump=sin(1.87*hn+.57*sin(hn*.51))*.174+sin(hn*.581)*.093+sin(1.119*hn)*.129;
      float wispy=(sin(hn*5.878+1.59*sin(hn*.313))*.157+sin(8.34*hn+.27)*.094)*span;
      diffuseColor.rgb*=max(.262,1.+fine*span*.951+clump*.689+wispy);
      `).replace('#include <opaque_fragment>',`
      vec3 vTangent=normalize(dFdx(groomST.x)*dFdy(vViewPosition)-dFdy(groomST.x)*dFdx(vViewPosition)+vec3(.00000001));
      vec3 iv=normalize(vViewPosition);
      vec3 Np=normal;
      float facing=clamp(dot(iv,Np),.0,1.);
      float shift=.078+.029*sin(.553*hn)+.14*span*fine;
      vec3 a=normalize(vTangent+shift*normal);
      vec3 b=normalize(vTangent-(shift+.113)*normal);
      vec3 h1=normalize(iv+normalize(vec3(-.49,.87,.83)));
      vec3 h2=normalize(iv+normalize(vec3(.42,.86,-.91)));
      float shine1=pow(max(0.,1.-pow(abs(dot(h1,a)),2.)),34.);
      float shine2=pow(max(0.,1.-pow(abs(dot(h1,b)),2.)),92.);
      float shine3=pow(max(0.,1.-pow(abs(dot(h2,b)),2.)),39.);
      float fv=pow(1.-facing,2.65);
      float grain=clamp(.734+clump+.54*fine*span,.15,1.29);
      vec3 glisten=vec3(.109,.119,.148)*(shine1*.692+shine2*.467)+vec3(.182,.203,.277)*shine3*(.32+.68*fv);
      float skylight=.2+.61*smoothstep(-.78,.78,Np.y);
      outgoingLight=outgoingLight*${F?'.948':'.914'}+glisten*grain*skylight*${F?'1.19':'.37'};
      outgoingLight+=vec3(.173,.217,.298)*grain*fv*${F?'.847':'.31'};
      #include <opaque_fragment>`)
    }
  }
  polishStrands(fibre,F?'PearlFibre':'InkFibre')
  // Grey-scale filament atlas, density varies over the width. Alpha coverage softens each tip.
  function filamentMaterial(){
    let map=options.gossamer
    if(!map){
    const W=512,H=1024,sheet=document.createElement('canvas')
    sheet.width=W;sheet.height=H
    const g=sheet.getContext('2d'),data=g.createImageData(W,H),buf=data.data
    let seed=92781,r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
    for(let i=0;i<buf.length;i+=4){buf[i]=buf[i+1]=buf[i+2]=185}
    for(let i=0;i<113;i++){
      const dx=(r()-.5)*.948,x0=.5+dx,phase=r()*6.28,cc=.51+r()*.48
      const hi=.63+r()*.37,min=r()*.131,thick=.91+1.17*r(),color=.655+.342*r()
      const loose=i%9===0,fringe=loose?3.46:1
      for(let j=0;j<H;j++){
        const t=j/(H-1)
        const taper=ss(min-.09,min+.081,t)*ss(hi,hi-.159,t)
        if(!taper)continue
        const wide=thick*(.43+.57*taper)
        const x=(.5+dx*(.71+.31*s(t*3.16))+.016*s(phase+t*6.31)*fringe+.037*t*s(t*6.9+x0*8.13))*W
        const alpha=taper*(.36+cc*.65),tone=(color+.033*c(j*.018+phase))*255
        for(let k=Math.max(0,Math.floor(x-4));k<Math.min(W,x+5);k++){
          let rate=alpha*ss(wide+.6,wide-.55,abs(k-x))
          let adr=((H-j-1)*W+k)*4
          if(rate*255<buf[adr+3])continue
          buf[adr+3]=Math.round(255*rate)
          buf[adr]=buf[adr+1]=buf[adr+2]=Math.round(tone)
        }
      }
    }
    g.putImageData(data,0,0)
    map=new T.CanvasTexture(sheet);if(options.fibres)options.fibres(buf,W,H)
    }
    map.anisotropy=4;map.name='碎发透明纹理'
    const m=new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.24,alphaToCoverage:true,specular:0x151419,shininess:39})
    m.name=F?'月泠 · 银丝':'沈砚 · 玄丝'
    polishStrands(m,F?'GossamerSilver':'GossamerRaven',true)
    return m
  }
  const ribbonHair=rich?filamentMaterial():null
  const softGrooms=[]
  function centredCurve(points){
    return new T.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal')
  }
  function flow(o,points,w,tone,style={}){
    if(loaded){batch(o,style.mat||fibre);return}
    const {steps=rich?20:10,round=rich?(w>5.9?11:7):5,depth=.47,front=[0,0,1],roll=0,tip=.026,rootW=.074,weight=1,phase=strandRand()*9,mat=fibre}=style
    const curve=centredCurve(points),centre=[],bin=[],wid=[],taper=[],baseN=V(...front).normalize()
    let b=baseN.clone(),axis,last
    const startU=strandRand()*89,endU=mx(w*3.84,3)
    for(let j=0;j<=steps;j++){
      const v=j/steps,tm=curve.getUtoTmapping(v),g=curve.getTangent(tm)
      centre.push(curve.getPoint(tm))
      if(!j){
        if(abs(g.dot(b))>.955)b=abs(g.y)<.84?V(0,1,0):V(1,0,0)
        axis=V().crossVectors(g,b).normalize()
      }else axis=axis.clone().addScaledVector(g,-axis.dot(g)).normalize()
      const h=axis.clone().applyAxisAngle(g,roll*v+.165*s(v*P*2+phase))
      const n=h.clone().cross(g).normalize()
      wid.push(h);bin.push(n)
      taper.push(w*mix(rootW,1,ss(0,.22,v))*mix(1,tip,ss(.36,1,v))*(.91+.046*s(v*8.+phase)+.033*c(v*4+phase)))
    }
    if(rich&&w>6&&mat===fibre&&tone!==0x8d2c48&&tone!==0xcc425f)softGrooms.push({o,centre,bin,wid,taper,steps,tone,depth,w,phase,weight})
    grid(batch(o,mat),round,steps,(u,v,i,j)=>{
      const d=2*P*u,g=wid[j],b=bin[j],cx=centre[j],width=taper[j]
      const p=width*s(d),q=width*depth*c(d)
      return[cx.x+p*g.x+q*b.x,cx.y+p*g.y+q*b.y,cx.z+p*g.z+q*b.z,
        tone,weight*(.54+.37*ss(0,.26,v)+.12*v+.061*c(d*2+.45)+.105*s(phase*.33+v*6.6)),startU+endU*u,v+phase]
    })
  }
  const dirPath=(pts,sign=1)=>pts.map(([x,y,z])=>[x*sign,y,z])
  function fan(o,points,width,count,col,facing=[0,0,1],dim=.81){
    if(!rich)count=Math.floor(count*.18)
    for(let i=0;i<count;i++){
      let h=jitter(1),b=jitter(1),r=3+8*strandRand()
      let A=points.map(([x,y,z],j)=>{
        let q=j/(points.length-1)
        return [x+width*(h*.69+jitter(.42))*(.41+q)+facing[0]*width*.53,y+q*width*b+jitter(1.31),z+width*(b*.31+jitter(.26))+facing[2]*width*.63+q*r*.21]
      })
      flow(o,A,rich?.147+strandRand()*.317:.48,col||hues[i%5],{steps:rich?15:9,round:3,depth:.81,front:facing,tip:.029,rootW:.17,weight:dim+.25*strandRand()})
    }
  }
  // Scalp is open over the forehead and ears, closed behind the occiput.
  const hairBase=F?0xa498b3:0x1e1822
  grid(batch(tresses,fibre),rich?87:40,rich?24:13,(u,v)=>{
    const a=u*2*P-P,h=2.32-.99*ss(-.23,.86,c(a))-.255*ss(.34,.85,c(a))+.059*c(7*a)
    const freeEar=.468*ga(c(a),.046,.196)+.115*ga(c(a),-.101,.164)
    const angle=v*(h-freeEar),r=s(angle)
    return [(91+1.5*c(a*13))*s(a)*r,155+119*c(angle),-4+(c(a)>0?123:115)*c(a)*r,hairBase,.69+.2*v,416*u,v*.82]
  })
  // Forehead locks fan back over the temples; several depths keep the parting open.
  for(const sign of [-1,1]){
    let d=sign===1?1:0
    for(let i=0;i<(rich?12:7);i++){
      const q=i/(rich?11:6),A=2+q*51,tilt=F?(sign>0?5:1):sign>0?-3:2
      const p=dirPath([[F?-3:-6,202+q*53+tilt,89-48*q],[31+10*q,208+q*43+tilt,102-45*q],[60+9*q,195+q*54,89-55*q],[76+11*q,166+q*65,60-58*q],[85+10*q,157+q*72,26-60*q],[80-8*q,142+q*63,-41-32*q],[55,157+q*47,-98]],sign)
      const w=13.21+2.11*c(i)
      flow(tresses,p,w,hues[(i+2*d)%5],{steps:rich?43:15,front:[sign*.27,.39,.85],depth:.46,rootW:.012,tip:.07,roll:sign*.68})
      if(i===0||i===4||i===8)fan(tresses,p,9,7,null,[sign*.44,.29,.9])
    }
    // Sculpted hair over the left and right halves of the crown.
    for(let j=0;j<(rich?10:6);j++){
      let t=j/(rich?9:5),a=t*1.2+.15,xx=s(a)*92,zz=95*c(a),w=14+t*3
      let A=dirPath([[xx*.73,213-25*t,zz-11],[xx*.87,238-23*t,zz*.9],[xx*.78,267-14*t,zz*.41-6],[xx*.7,273-14*t,-34],[xx*.68,243-15*t,-80],[xx*.77,191,-111],[xx*.76,106,-85]],sign)
      flow(tresses,A,w,hues[(j+1)%5],{steps:rich?28:12,depth:.66,front:[.53*sign,.66,.31],rootW:.007,tip:.02})
    }
    for(let i=0;i<(rich?9:5);i++){
      let q=i/(rich?8:4),x=83-58*q
      let path=dirPath([[x*.69,240-60*q,-56],[x,191,-63-55*q],[x+7,135,-57-59*q],[x-6,96,-62-42*q],[x*.74+jitter(24),55+jitter(24),-56-24*q]],sign)
      flow(tresses,path,14,hues[3+i%3],{steps:rich?21:8,front:[.6*sign,0,-1],depth:.77,tip:.009})
    }
    const main=F?
      [[-7,200,94],[27,214+3*d,109],[60,199+5*d,99],[76,160,79],[79,117,63],[91,86,47],[89,52,55],[77,12,78]]:
      [[-12,197,92],[22,214,110],[55,207,104],[74,161,74],[70,125-14*d,69],[68,105-26*d,76]]
    let mainPath=dirPath(main,sign)
    flow(tresses,mainPath,F?12.2:11.53,hues[2+d],{steps:rich?40:18,rootW:.002,tip:.008,roll:sign*.22,depth:.47})
    fan(tresses,mainPath,F?10:8.5,rich?14:8,null,[sign*.32,0,.91],.93)
    for(let j=0;j<(rich?6:4);j++){
      let i=j/(rich?5:3),off=F?7:16
      let x=79+9*i+2*d
      const path=dirPath([[32,223,76],[71,194+14*i,82-31*i],[x+2,146,49-11*i],[x-2,110,46-9*i],[x-2-jitter(7),78-10*i,40+7*i],[x-12+jitter(12),(F?-63:20)+jitter(44),59+jitter(21)]],sign)
      flow(tresses,path,(F?5.2:4.71)+jitter(1.96),hues[j%5],{tip:.009,steps:rich?21:12,depth:.47,front:[sign*.69,0,.8]})
      if(j===1||j===5)fan(tresses,path,7,7,null,[sign*.61,0,1])
    }
    if(F){
      // Long tresses either side of the neck and shoulder.
      for(let j=0;j<(rich?9:5);j++){
        const t=j/(rich?8:4)
        const A=dirPath([[65+16*t,187,32-68*t],[85+18*t,144,-9-69*t],[86+22*t,85,-27-58*t],[91+38*t,4,-49-56*t],[118+54*t,-72,-104-49*t],[120+73*t,-205,-138-81*t],[141+122*t,-315-73*t,-165-85*t],[179+84*t,-361-85*strandRand(),-182-118*t]],sign)
        flow(tresses,A,9.4+strandRand()*7,hues[j%5],{steps:rich?25:15,tip:.008,roll:sign*1.26,depth:.81})
        if(j===1||j===7)fan(tresses,A,21,6)
      }
    }
    // A few escape strands in front of each cheek break the edge.
    // Fine, broken advancing edge along the part.
    for(let i=0;i<(rich?13:5);i++){
      const t=i/(rich?12:4),Y=(F?191:187)+t*16+3*d
      const A=dirPath([[-4+jitter(6),Y,93],[13+t*14,Y+8+jitter(5),104+jitter(3)],[31+14*t,Y+2+jitter(6),107-2*t],[57+6*t,Y-15+jitter(6),90],[73+jitter(4),Y-37,78-12*t],[80+jitter(5),Y-46+jitter(23),47+jitter(20)]],sign)
      flow(tresses,A,(2+jitter(1.42)),hues[i%5],{steps:rich?32:13,round:6,depth:.59,rootW:.001,tip:.008})
    }
    const stray=F?[[4,206,103],[35,195,115],[52,168,107],[65,140,89],[88,122,76],[94,91,59]]:[[1,210,94],[21,194,112],[41,175,111],[53,153,99],[57,125,91],[48,101,89]]
    if(F||sign>0)fan(tresses,dirPath(stray,sign),4.6,F?5:4,null,[sign*.12,.12,.98],.95)
  }
  // Swept back layers under the hat. These locks pivot independently of the face.
  if(!F){
    // Nape tapers, rising toward the knot.
    for(let j=0;j<(rich?11:6);j++){
      let x=j/(rich?10:5)*2-1
      flow(tresses,[[16*x,256,-77],[42*x,205,-106+27*x*x],[71*x,143,-114+42*x*x],[62*x,89,-85+18*x*x],[60*x+jitter(15),46+jitter(18),-54+17*x*x]],12,hues[j%4],{tip:.004,front:[0,0,-1]})
    }
    for(let i=0;i<(rich?17:10);i++){
      const a=i*2.4,x=26*s(a),z=24*c(a)
      const A=[[x*.37,-4,z*.34],[x*.61,15,z*.42-2],[x*1.13,36+jitter(6),z*.51-42],[x*1.62,44+jitter(12),z*.72-127],[x*2.52,-9,z*.61-257],[x*3.18,-232,z*1.11-295],[24+x*3.86,-466+jitter(43),z*1.48-267],[38+x*4.64,-600+jitter(62),z*2.03-303]]
      flow(tail,A,13+strandRand()*11,hues[(i+1)%5],{steps:rich?54:22,depth:.67,roll:jitter(1.42),front:[0,1,-.52],rootW:.64,tip:.012})
      if(i%4===1)fan(tail,A,25,6,null,[0,0,-1])
    }
    for(let i=0;i<7;i++){
      let a=i*2*P/7
      const A=[[8*s(a),-21,8*c(a)],[11*s(a),-7,11*c(a)],[12*s(a),11,12*c(a)],[16*s(a),28,14*c(a)-9],[20*s(a),37,14*c(a)-49]]
      flow(tail,A,14,hues[i%4],{rootW:.77,tip:.026,roll:.33,steps:rich?17:10,round:6})
    }
  }else{
    for(let i=0;i<(rich?29:16);i++){
      const a=i*2.402,x=78*s(a),z=44*c(a),L=996+jitter(124)
      const A=[[x*.35,48,z*.36],[x*.99,-19,z-34],[x*1.36,-156,z*1.52-76],[x*1.04,-282,z*1.18-115],[x*1.57,-454,z*1.35-146],[x*1.59+46,-.7*L,z*1.64-199],[x*2.36+55,-L,z*1.91-213]]
      flow(tail,A,18+strandRand()*11,hues[i%5],{tip:.009,front:[0,0,-1],rootW:.01,depth:.65,steps:rich?55:19,roll:.91*s(a)})
      if(i%6===3)fan(tail,A,30,6,null,[0,0,-1],1.06)
    }
    // The half-up bun and vermilion cord are wound in true three dimensions.
    for(let j=0;j<11;j++){
      let a=j*P*2/11
      let J=Array.from({length:9},(_,i)=>{let t=i*P/4;return [68*c(t)*(.85+.17*s(a)),246+48*s(t)+12*c(a+t*2),-68+26*s(a+t*2)+14*s(t)]})
      flow(tresses,J,12.6,hues[j%5],{tip:1,rootW:1,front:[0,0,-1],steps:rich?54:18,depth:.78})
    }
    for(let i=0;i<10;i++){
      const t=i*.1,z=88-54*t,y=224+29*t
      flow(tresses,[[-54,y-13,z-13],[-30,y+8,z+3],[0,y+10,z+5],[28,y+11,z+1],[46,y-4,z-9]],8.2,hues[i%4],{steps:rich?34:10,tip:.007,rootW:.007,depth:.46})
    }
    for(let k of [-1,1]){
      // A soft twisted braid crosses each temple; one strand is wound with red silk.
      const line=dirPath([[1,247,72],[41,243,81],[74,230,62],[91,203,44],[98,178,-5],[93,163,-54],[66,170,-96]],k)
      let curve=centredCurve(line)
      for(let j=0;j<3;j++){
        let pts=[]
        for(let i=0;i<=40;i++){
          const t=i/40,base=curve.getPoint(t),U=curve.getTangent(t),phase=t*P*7.08+2*P*j/3
          let B=V(.66*k,.78,.62-1.19*t).normalize(),N=U.clone().cross(B).normalize(),H=N.clone().cross(U)
          base.addScaledVector(N,8.51*s(phase)).addScaledVector(H,5.96*c(phase))
          pts.push(base.toArray())
        }
        flow(tresses,pts,j===2?6.19:8.93,j===2?0x8d2c48:hues[j+1],{steps:rich?81:32,depth:.78,front:[k*.54,.7,.45],tip:.06,rootW:.021})
      }
      const ribbon=dirPath([[84,168,-32],[108,119,-57],[134,21,-76],[189,-67,-127],[169,-162,-154],[245,-290,-145],[290,-421,-236]],k)
      flow(tresses,ribbon,8.17,0xcc425f,{steps:rich?38:17,depth:.095,roll:1.28*k,tip:.54,rootW:.88})
    }
  }
// Interrupted fringe across the temples. The inner sweep follows the face, the outer flyaways catch rim light.
{
 const curl=F?
   [[2,213,90],[22,202,111],[37,185,115],[44,164,111],[58,147,101],[78,138,81],[100,139,63],[113,152,42]]:
   [[3,205,97],[20,201,113],[39,185,112],[58,164,102],[65,144,89],[63,116,84],[51,96,91],[44,89,96]]
 function wisp(path,num,width,spread,offset=1){
   for(let i=0;i<num;i++){
    const q=num===1?0:(i/(num-1)-.5),p=jitter(2)+q*4,amp=spread*jitter(.41)
    const en=i%5===0?2:1
    const edge=path.map(([x,y,z],k)=>{
       const t=k/(path.length-1),r=q*spread*(.32+.88*s(t*2.16))+.51*amp*s(t*6.4+p)
       return [x+offset*r,y-q*spread*t*.4+amp*c(t*4.03+p)*t,z+.58*r+amp*.3]
    })
    const thick=width*(.56+strandRand()*.51)*en
    flow(tresses,edge,thick,hues[(i+1)%5],{steps:rich?23:11,round:3,depth:.57,rootW:.18,tip:.004,weight:.93+jitter(.16)})
   }
 }
 for(let k of [-1,1]){
   const path=dirPath(curl,k)
   if(rich){
     const widowsPeak=dirPath([[-4,193,97],[7,197.3,101],[18,201,105],[31,203,106],[52,196,100],[66,183,91]],k)
     wisp(widowsPeak,6,.64,6.2,k)
   }
   if(k<0){
      if(F){path[3][0]-=6;path[3][1]+=3;path[4][0]-=7;path[4][1]+=3}
      else{path[3][1]+=11;path[4][0]-=7;path[5][0]-=2;path[6][0]-=10}
   }
   wisp(path,rich?(F?9:8):3,F?.49:.596,11,k)
   const fringe=dirPath([[4,195,96],[21,199,109],[41,190,104],[54,176,97],[69,156,89],[78,122,67],[86,99,38]],k)
   wisp(fringe,rich?8:2,F?.76:.89,11,k)
   if(rich){
      let drift=dirPath(F?[[51,204,89],[74,189,91],[92,162,78],[110,153,57],[132,159,34],[141,148,21],[133,131,-2]]:
        [[52,205,97],[70,179,90],[82,151,72],[92,130,52],[108,117,36],[117,105,15]],k)
      wisp(drift,4,.245,13,k)
      wisp(dirPath(F?[[72,191,49],[87,166,45],[96,115,51],[119,86,42],[142,88,37],[147,99,25]]:
        [[75,161,43],[83,147,47],[86,119,44],[85,105,51],[78,88,47],[79,64,38]],k),4,.29,9,k)
   }
 }
 if(rich){
   const p=F?[[14,208,97],[34,188,114],[38,166,113],[36,153,111],[30,145,109],[20,134,109]]:
    [[10,210,97],[25,199,113],[34,181,112],[34,164,109],[28,148,109],[13,135,114]]
   wisp(p,F?3:4,F?.28:.364,5)
   if(F)wisp([[-60,193,86],[-61,162,94],[-66,138,81],[-61,114,85],[-52,97,87],[-48,77,87]],3,.27,4)
 }
}

  // A small number of individual foreground locks interrupt the hairline and temple.
  // Preserve the seeding of later ornaments and the rest of the hairstyle.
  if(rich){
    const savedFibre=fibreSeed
    const heroClumps=F?[
      [[-5,207,94],[-16,192,111],[-27,177,113],[-41,170,111],[-51,149,105],[-52,125,101]],
      [[13,204,101],[27,194,113],[33,182,117],[36,164,114],[28,151,113],[17,140,117]],
      [[-32,204,96],[-50,192,108],[-61,167,97],[-59,145,92],[-51,131,94],[-40,111,105]],
      [[43,194,102],[60,179,101],[69,146,89],[62,121,91],[62,100,89],[69,87,70]]
    ]:[
      [[-6,210,96],[-22,194,114],[-30,182,118],[-38,175,113],[-40,165,112],[-37,151,110]],
      [[11,213,97],[30,198,118],[34,177,116],[26,153,117],[13,140,115],[2,137,124]],
      [[-7,210,101],[-24,197,113],[-35,179,110],[-51,170,102],[-57,147,96],[-51,132,102]],
      [[54,194,93],[65,167,99],[62,146,91],[54,123,91],[48,102,93],[37,95,102]],
      [[-64,179,85],[-73,151,76],[-65,123,88],[-55,107,93],[-45,101,101],[-34,98,104]]
    ]
    for(let j=0;j<heroClumps.length;j++){
      const coords=heroClumps[j],num=F?7:j===1?9:j===0?3:7
      const sign=coords[2][0]>0?1:-1
      for(let k=0;k<num;k++){
        const q=k/(num-1)-.5,fall=jitter(6.64),base=jitter(7.19)
        const curve=coords.map(([x,y,z],i)=>{
          const t=i/(coords.length-1)
          let envelope=.396+.68*s(t*P*.611)
          return [x+q*7.92*envelope+sign*base*t*t+1.833*s(t*4+fall)*t,y+fall*(.74+t*t*1.19)+base*t*t*.371,z+jitter(1.41)*t+.91*c(5*t+base)]
        })
        const thick=(k===2?(F?.611:(j===1?1.16:.724)):k%3===0?.373:.24)*(.69+.51*strandRand())
        flow(tresses,curve,thick,hues[(j+k)%5],{steps:27,round:4,depth:.59,tip:.0038,rootW:.061,weight:.819+jitter(.134)})
      }
    }
    fibreSeed=savedFibre
  }
// Short rooted fibres prevent a triangular gap at the central hairline.
  grid(batch(tresses,fibre),rich?83:35,rich?13:6,(u,v)=>{
    let x=(u-.5)*96,y0=185.99+5.34*s(P*u*1.76)**2-4.84*ss(22,46,abs(x))+.81*s(x*.66)+.51*c(x*.521)+.994*s(x*.202)
    let y=y0+v*32,z=faceZ(x,y)+1.09+6.14*s(v*2.27)
    const rootShade=F?0xb6a7ae:0x25212a
    return [x,y,z,rootShade,.71+.17*v+.045*s(x*.936),82*u+(u-.5)*v*38,v*.21]
  })
  if(rich){
    // Cusped shafts over the parting, with darker roots and a silver or charcoal upper plane.
    for(let k of [-1,1]){
      for(let j=0;j<8;j++){
        const d=j/7,f=k===-1?1:0
        let p=dirPath([[-5*d,197.2-d*6,97],[4+d,195-d*7.6,105.6+1.34*d],[14+10*d,197-d*10+jitter(3),109.8],[42,191-d*8,107],[55,175.2-d*6,99]],k)
        flow(tresses,p,.596+strandRand()*.64,hues[j%5],{steps:22,round:4,tip:.002,rootW:.054,depth:.64})
      }
      for(let j=0;j<35;j++){
        const S=j/34,u=11+9*S,A=jitter(2.3),Y=189.7+1.921*c(S*7.5)+jitter(2.88)
        const p=dirPath([[-5+jitter(2.31),Y+jitter(1.6),97],[1+A,Y+4.2,106.9+jitter(1.5)],[u,196+jitter(3),107+jitter(1.8)],[29+4*S,199+jitter(6),108+jitter(2)],[45+11*S,181+2*A,105-S*7]],k)
        flow(tresses,p,.241+strandRand()*.459,hues[j%4],{steps:17,round:3,tip:.004,rootW:.02,depth:.62})
      }
      for(let i=0;i<9;i++){
        const t=i/8,d=k>0?1:-1
        let path=dirPath([[-5.6+2.8*c(i),195.7-t*6.9+1.1*s(i),98.4+t*1.13],[7+13*t,200.9-t*8+d*1.193+.82*c(i*4.1),109+t*1.47],[28+21*t,211-t*34,111-5*t],[54+11*t,197-t*27,97-t*4],[76-t*1.8,167-t*15,64+19*t],[83,117-t*11,38+t*22]],k)
        if(F&&k===1){path[1][1]+=3;path[2][1]+=4}
        flow(tresses,path,4.15+jitter(1.15),hues[(3+i)%5],{steps:34,round:7,tip:.003,rootW:.062,depth:.39,roll:d*(.198+1.02*t),weight:.91+jitter(.052)})
      }
    }
    let gidx=0
    if(loaded){batch(tresses,ribbonHair);batch(tail,ribbonHair)}
    for(let {o,centre,bin,wid,taper,steps,tone,depth,w,phase,weight} of softGrooms){
      const top=o===tresses&&centre[0].z>15
      if(!top&&gidx%3){gidx++;continue}
      const n=top?8:4,off=gidx%2===1?1:-1
      const pieces=top&&w>11&&gidx%4===0?2:1
      const color=tcol(tone).clone().multiplyScalar((F?1.37:1.64)*weight)
      for(let a=0;a<pieces;a++){
        const angle=off*(.12*c(phase*4)+a*.91)
        grid(batch(o,ribbonHair),n,steps,(u,v,i,j)=>{
          const A=wid[j],B=bin[j],C=centre[j],radius=taper[j],bend=angle+.06*s(phase+v*6.3)
          const theta=(u-.5)*2.14+bend
          let x=(radius+1.56)*s(theta)+.92*s(v*4.61+phase)
          let z=(depth*radius+.92+1.4*s(v*3.35))*c(theta)
          return[C.x+x*A.x+z*B.x,C.y+x*A.y+z*B.y,C.z+x*A.z+z*B.z,color,.553+.422*ss(0,.32,v)+.126*v,u,v]
        })
      }
      if(top){
        const count=4+(gidx%3===0?2:0)
        for(let k=0;k<count;k++){
          const edge=(k+.5)/count-.5,lift=.49+.36*c(gidx*.81+k*6.74)
          const localColor=tcol(hues[(gidx+k)%5]).clone()
          const n=steps>55?55:steps
          grid(batch(o,fibre),1,n,(u,v,i,j)=>{
            const slice=Math.min(steps,Math.round(v*steps))
            const C=centre[slice],A=wid[slice],B=bin[slice],r=taper[slice]
            const phase0=phase+edge*3.4+k*1.73
            const slit=edge*2.55+.167*s(v*4.87+phase0)+.081*s(v*13.91+phase0*1.72)
            const t=s(P*Math.pow(v,.889)),warp=.27+.89*t
            const reach=(.97+lift*.62+1.57*ss(.47,.93,v))*t*(.67+.42*c(phase0+v*4.313))
            const drift=(u-.5)*(.222+.27*lift)*(.025+warp)
            const dx=(r+reach)*s(slit)+.73*c(phase0+v*5.27)*t+drift
            const dz=(r*depth+reach+.652)*c(slit)+.93*s(v*5.28+phase0)*t+.39*drift
            const pos=C.clone().addScaledVector(A,dx).addScaledVector(B,dz)
            const intensity=weight*(.51+.47*ss(0,.23,v)+.123*v+.061*c(phase0*2)+.17*lift)
            return [pos.x,pos.y,pos.z,localColor,intensity,u+46.5*edge,v+phase0]
          })
        }
      }
      gidx++
    }
    // A few light secondary locks move more than the large masses pinned to the skull.
    for(let h of [-1,1]){
      const node=group(head,.068*h,.178,.089)
      node.name=h===1?'风鬓·左':'风鬓·右'
      for(let j=0;j<(F?2:2);j++){
        const L=(F?79:58)+j*23+3.46*h,dir=h*1.1
        grid(batch(node,ribbonHair),6,23,(u,v)=>{
          const wave=s(v*4.1+j*.53),w=(u-.5)*(F?10:7.36)*(.42+.69*s(v*3.16))*ss(1.1,.66,v)
          let x=-19+v*37+w+5.9*wave-j*.187,y=14-L*v+.05*wave+w*.126,z=-2-14*v+3.2*s(3.52*v)+w*.092+j
          if(F){x+=v*v*22;y+=v*v*21;z-=v*16}
          else{x-=4*v+15*pow(v,4);z+=v*4.7;x+=j*7.3*v}
          return [dir*x,y,z,hues[j%4],.92+.32*v,u,v]
        },h===1)
      }
      renderUpdates.push((t,dt,state,run,drift)=>{
        const a=.67+.33*c(t*2.9)
        node.rotation.z=h*(.023*s(t*2.2+h*.86)+.026*run+.021*a)-.047*drift
        node.rotation.x=.066*run+.021*c(t*2.71+h*.83)-.042
      })
    }
  }
// Woven conical hat, the swallow hair clasp and the crescent with jade drops.
  const polished=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:.56,roughness:.28})
  polished.name='錾花银金';polished.customProgramCacheKey=()=>'metalBrush'
  polished.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 vr=reflect(-normalize(vViewPosition),normal);
      float strip=pow(max(0.,dot(vr,normalize(vec3(-.43,.32,.61)))),10.);
      float fill=pow(max(0.,dot(vr,normalize(vec3(.73,.54,-.56)))),5.);
      float land=exp(-abs(.34+vr.y)*9.);
      outgoingLight+=diffuseColor.rgb*(.226+strip*.97+fill*.84+land*.67);
      outgoingLight+=vec3(.265,.221,.183)*strip+vec3(.25,.27,.4)*fill;
      #include <opaque_fragment>`)
  }
  const stone=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:.28,roughness:.17})
  stone.customProgramCacheKey=()=>'waterJade'
  stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 vEye=normalize(vViewPosition);
      float edge=1.-max(0.,dot(normal,vEye));
      vec3 ref=reflect(-vEye,normal);
      float strip=pow(max(0.,dot(ref,normalize(vec3(-.44,.27,.6)))),16.);
      float flash=pow(max(0.,dot(ref,normalize(vec3(.72,-.16,.16)))),22.);
      outgoingLight+=diffuseColor.rgb*(.07+1.3*pow(edge,2.)+.41*max(0.,-normal.y));
      outgoingLight+=vec3(.91,.93,.97)*(strip+.47*flash);
      #include <opaque_fragment>`)
  }
  const gilt=F?0xeaceab:0xc89856,pale=F?0xffefdb:0xe2bf7e
  const traceMM=(o,points,r,col=gilt,n=4,material=polished)=>rope(o,points.map((p,i)=>[p[0]*.001,p[1]*.001,p[2]*.001,.001*(typeof r==='function'?r(i/(points.length-1)):r)]),col,n,material)
  const bead=(o,x,y,z,w,h,l,col,mat=polished,ns=rich?10:7)=>orb(o,x*.001,y*.001,z*.001,w*.001,h*.001,l*.001,col,ns,mat)
  function ellipse(o,x,y,z,rx,ry,r,tint=gilt,mode=0,N=rich?26:14){
    const pts=[]
    for(let j=0;j<=N;j++){
      let a=2*P*j/N
      pts.push([x+(mode===2?0:rx*c(a)),y+(mode===1?0:ry*s(a)),z+(mode===1?ry:mode===2?rx:0)*(mode===2?c(a):s(a))])
    }
    traceMM(o,pts,r,tint,rich?5:4)
  }
  function curveMM(o,p,r,col=gilt,N=rich?18:9,mat=polished){
    const curve=centredCurve(p); traceMM(o,Array.from({length:N+1},(_,i)=>curve.getPoint(i/N).toArray()),r,col,rich?5:4,mat)
  }
  function drop(o,x,y,z,r,col){
    grid(batch(o,stone),rich?16:9,rich?13:7,(u,v)=>{
      const a=u*P*2,d=r*pow(mx(0,s(P*(v**.69))),.79),h=(v-.42)*r*3.07
      return[x+s(a)*d,y+h,z+c(a)*d,col,.62+.42*(1-v)+.14*c(3*P*v)]
    })
    bead(o,x,y+r*1.69,z,r*.46,r*.39,r*.46,pale)
    ellipse(o,x,y+r*1.49,z,r*.42,r*.42,.48,gilt,1)
  }
  let fitLacquer=null,tieRadius=null
  if(!F){
    const hat=group(crown,0,.192,-.014)
    hat.rotation.set(-.078,-.05,.181)
    // Put the pivot of both the crown and the tail at the gold eyelet instead
    // of the neck. The eyelet must stay fixed when the hat tilts in a portrait.
    const anchor=V(0,.109,-.026).applyQuaternion(hat.quaternion).add(hat.position)
    crown.position.copy(anchor);hat.position.sub(anchor)
    tail.position.copy(anchor)
    crown.updateMatrix();hat.updateMatrix()
    const weave=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.087,side:T.DoubleSide})
    fadePatch(weave,'wovenLacquer',`
      vec2 op=pHead.xz;
      float wr=length(op),a=atan(op.y,op.x);
      float ww=wr*.279+.024*sin(a*7.);
      float wb=a*19.09859+.051*sin(ww*1.3);
      vec2 cell=fract(vec2(ww,wb));float horizontal=mod(floor(ww)+floor(wb),2.);
      float weft=mix(cell.x,cell.y,horizontal);
      float dd=mix(cell.y,cell.x,horizontal);
      float bright=1.-smoothstep(.27,.49,abs(weft-.5));
      float pattern=(.23+1.095*bright+.18*cos(6.283*(dd-.49))+.13*sin(weft*23.3)+.152*sin(wr*2.91+a*6.));
      float rate=1.-smoothstep(.17,.89,min(fwidth(ww),fwidth(wb)));
      diffuseColor.rgb*=mix(.89,pattern,rate);diffuseColor.rgb+=vec3(.024,.026,.029)*rate*pow(bright,7.)*max(0.,cos(dd*4.6-1.81));
    `)
    const brimR=255
    function hatY(r,a){return 96-.39*r+.000156*r*r+2.91*s(a*2+.45)*(r/brimR)**2+.95*c(a*5)*(r/brimR)**3}
    // Constrain all swept locks to the underside of the brim, including
    // their raised edges, without compressing the hair below the brow.
    const hats=[0,.089].map(z=>{
      const x=new T.Matrix4().makeRotationZ(z).setPosition(anchor)
      return x.multiply(hat.matrix).invert()
    })
    const fitPoint=V(0,0,0)
    fitLacquer=(x,y,z)=>{
       if(y<.148)return y
       let y2=y
       for(const inv of hats){
          fitPoint.set(x,y,z).applyMatrix4(inv).multiplyScalar(1000)
          const h=fitPoint
          const below=hatY(Math.hypot(h.x,h.z),Math.atan2(h.x,h.z))-11.36
          const diff=h.y-below
          if(diff> -9){
             // Smooth contact: preserve ordering and therefore thickness.
             const push=diff<9?(diff+9)*(diff+9)/36:diff
             y2=Math.min(y2,y-.000902*push)
          }
       }
       return y2
    }
    for(const g of buckets.get(tresses).values()){
       const p=g.p
       for(let k=0;k<p.length;k+=3)p[k+1]=fitLacquer(p[k],p[k+1],p[k+2])
    }
    grid(batch(hat,weave),rich?124:68,rich?21:10,(u,v)=>{
      let a=P*2*u,r=34+(brimR-34)*v
      return [s(a)*r,hatY(r,a),r*c(a)-26*(1-ss(34,99,r)),0x253047,.89+.18*s(a*7)+.05*c(v*26)]
    })
    grid(batch(hat,weave),rich?92:52,rich?10:5,(u,v)=>{
      let a=P*2*u,r=41+(brimR-41)*v
      return [s(a)*r,hatY(r,a)-5.4,r*c(a)-26*(1-ss(41,99,r)),0x191d29,.71+.3*v]
    },true)
    function rim(r,y,w,col,N=rich?124:70,m=polished){
      const pts=[];for(let i=0;i<=N;i++){let a=i*2*P/N;pts.push([r*s(a),hatY(r,a)+y,r*c(a)])}
      traceMM(hat,pts,w,col,rich?6:4,m)
    }
    rim(254.3,-2.7,4.5,0x252739,undefined,weave)
    rim(256,-.57,1.69,0xd1a268)
    rim(252,-5.1,1.21,0x9e754a)
    rim(248,0,1.12,gilt)
    rim(236,.28,.89,0x867456)
    if(rich){
      for(let k=0;k<2;k++){
        let knots=[]
        for(let j=0;j<=336;j++){
          const t=j*2*P/336,a=t+.037,r=242.1+3.96*s(t*24+P*k)
          knots.push([s(a)*r,hatY(r,a)+1.12+.392*c(t*24+P*k),r*c(a)])
        }
        traceMM(hat,knots,.69,k?0x9e7b4c:0xc5a370,4,polished)
      }
    }
    rim(85,.61,1.71,gilt,52);rim(89,.71,.71,0xbf8c53,58)
    ring(hat,[[.104,.035,.037,-.026],[.096,.046,.049,-.024],[.081,.071,.073,-.02],[.068,.089,.089,-.015],[.061,.089,.089,-.015],[.049,.084,.088,-.012],[.04,.066,.069,-.007]],0x242435,0,0,48,weave)
    for(let j of [0,1,2])ellipse(hat,0,95-j*3,-24,48+6*j,52+5*j,1.31,j===1?0x725240:gilt,1,rich?60:26)
    const ribs=rich?36:24
    for(let i=0;i<ribs;i++){
      const a=i*2*P/ribs+.05;let points=[]
      for(let j=0;j<=7;j++){let r=82+j*23.58;points.push([r*s(a),hatY(r,a)+.6,r*c(a)])}
      traceMM(hat,points,rich?.95:1.21,0x3e4052,4,weave)
      if(rich&&i%2===0){
        const r=245
        bead(hat,r*s(a),hatY(r,a)+.076,r*c(a),1.42,1.29,1.46,gilt,polished,6)
      }
    }
    for(let j=0;j<4;j++)for(let h=0;h<(rich?4:2);h++){
      let arr=[]
      for(let i=0;i<=27;i++){let q=i/27,a=P*.5*j+q*1.485+.025,r=153+32*s(q*P*2.14+.23*h)+7.91*h
        arr.push([r*s(a),hatY(r,a)+1.69,r*c(a)])}
      traceMM(hat,arr,t=>(.37+1.33*s(P*t))*(h===0?1.43:.76),h===0?0xb9c8cb:h===1?0x455266:0x738395,4)
    }
    for(let i=0;i<(rich?60:14);i++){
      let a=i*P*.378,h=hatY(brimR,a)
      const r=256,pt=t=>[r*s(t),hatY(r,t)-2.4+.48*s(t*22),r*c(t)]
      traceMM(hat,[pt(a),pt(a+.011),pt(a+.029)],.95,i%3===1?pale:0x94633f,3)
    }
    ring(hat,[[.112,.028,.030,-.026],[.108,.031,.032,-.026],[.104,.035,.037,-.026],[.098,.036,.038,-.026]],0x352939,0,0,48,weave)
    for(let j=0;j<4;j++)ellipse(hat,0,104+j*2.51,-26,35-j*2.17,37-j*2.17,1.09,j===2?0x845438:gilt,1,rich?48:22)
    // Taper the dynamic roots through the collar, even at full sway.
    tieRadius=(y,z)=>.626+.374*Math.max(ss(18,38,y),ss(44,73,Math.abs(z)))
    for(const g of buckets.get(tail).values()){
       const p=g.p
       for(let k=0;k<p.length;k+=3){
          if(p[k+1]<.04&&Math.abs(p[k+2])<.074){
            const t=tieRadius(1000*p[k+1],1000*p[k+2])
            p[k]*=t;p[k+2]*=t
          }
       }
    }
    // Inner silk padding at the eyelet hides the roots as the ponytail moves.
    bead(hat,0,104,-26,29.2,10.2,30.4,0x191525,softShade,rich?24:12)
    // Knotted long braid and single bronze bead.
    const hang=group(headMeshes,-.093,.0985,.021)
    traceMM(headMeshes,[[-83,96,12],[-87,98,15],[-93,98.5,21]],.84,gilt,7)
    bead(headMeshes,-88.2,97.8,16,2.78,2.71,2.86,pale)
    ellipse(hang,0,-5,1,4.01,7.13,1.05)
    for(let j=0;j<3;j++){
      const arr=[]
      for(let i=0;i<=33;i++){
        const v=i/33,a=v*P*10+2*P*j/3
        arr.push([1.99*s(a)-6*s(v*P*.8),-12-v*71,2*c(a)+5*v])
      }
      traceMM(hang,arr,1.58,j===0?0x305267:j===1?0x24404e:0x376a72,4,softShade)
    }
    for(let j=0;j<3;j++){let y=-18-j*32;bead(hang,-6*s((j*32+6)/71*P*.8),y,-y*.064,4.09,3.81,4.09,gilt)}
    bead(hang,-3.92,-88,5,5.51,6.4,5.37,pale)
    for(let i=0;i<(rich?16:6);i++){
      const dx=jitter(6),y=-112+jitter(6)
      traceMM(hang,[[-4,-91,6],[-4+dx*.8,-102,6+jitter(2)],[-4+dx,y,8+jitter(4)]],t=>.85*(1-t*.92),i%2?0x305460:0x212d3a,3,softShade)
    }
    renderUpdates.push((t,dt,state,run,drift)=>{hang.rotation.x=-.18-.12*s(3.43*t)-.58*run;hang.rotation.z=-.035+.078*s(t*2.87)-drift*.47})
  }else{
    for(let h of [-1,1]){
      const ear=group(headMeshes,.092*h,.094,.02)
      traceMM(headMeshes,[[83*h,97,11],[86*h,96,17],[89*h,95,18],[92*h,94,20]],.82,gilt,6)
      bead(headMeshes,87*h,96,16,2.46,2.67,2.36,0x89bfc1,stone)
      bead(ear,0,0,0,3.31,3.64,3.13,pale)
      for(let i=0;i<3;i++){
        let y=-7-10*i
        ellipse(ear,0,y,0,2.53,4.89,.63,pale,i%2===0?0:2,rich?15:8)
        bead(ear,0,y-4.95,0,i===1?3.56:2.31,i===1?3.8:2.51,2.51,0xeee1ec,stone)
      }
      drop(ear,0,-46,0,6.12,0x72c4c5)
      renderUpdates.push((t,dt,state,run,drift)=>{ear.rotation.set(-.225-.097*s(t*2.49+.5*h)+.34*run,0,h*.152+.083*s(t*2.76)+drift*.51)})
    }
    const pin=group(crown,.092,.238,.081)
    pin.rotation.y=.28;pin.rotation.z=-.34
    const crescent=(u,t=0)=>{
      let a=mix(2.08,5.98,u),w=pow(mx(0,s(P*u)),.78),r=32-(1-t)*12.16*w
      return [r*c(a),r*s(a),5+1.37*w]
    }
    // A closed gold rim and two forked prongs tuck through the braid.
    grid(batch(pin,polished),rich?49:25,rich?16:10,(u,v)=>{
      let side=.5-.5*c(P*2*v)
      let [x,y,z]=crescent(u,side)
      return[x,y,z+1.97*s(2*P*v)*s(P*u),side<.18||side>.84?gilt:0xe6d6c2,.8+.22*side]
    })
    for(let k of [0,1])curveMM(pin,[[-26,-6-4*k,5],[-24,-6-4*k,0],[-22,-7-6*k,-8],[-21,-11-5*k,-24]],v=>1.04-.61*v,0xcb9e70,rich?12:6)
    for(let t=0;t<2;t++)traceMM(pin,Array.from({length:33},(_,i)=>crescent(i/32,t)),.93,t?pale:gilt,5)
    const branch=[[18,-16,3],[40,-8,4],[58,-5,8],[83,-13,7]]
    const goldWire=centredCurve(branch)
    curveMM(pin,branch,t=>1.12-.64*t)
    curveMM(pin,[[18,-16,3],[40,-8,4],[58,11,8],[83,25,7]],t=>1.12-.73*t)
    for(const [x,y] of [[83,-13],[83,25]])bead(pin,x,y,7,1.31,1.68,1.28,0xc9e3df,stone,rich?9:5)
    curveMM(pin,[[-7,-24,2],[-38,-14,-1],[-56,-11,-5],[-73,-17,-12]],t=>.93-.5*t)
    for(let k=0;k<5;k++){
      let x=[22,44,-39,62,-54][k],y=[-14,-4,-13,13,-14][k],r=[9.5,4.82,4.19,5.3,4.4][k]
      for(let j=0;j<5;j++){
        let a=P*2*j/5+1.217*k
        grid(batch(pin,polished),rich?7:4,rich?7:4,(u,v)=>{
          let e=(u-.5)*s(v*P)*.71*r,d=v*r
          return [x+c(a)*d+s(a)*e,y+s(a)*d-c(a)*e,8+1.17*s(v*P)+.66*c(u*P*2),j%2?0xf8edda:0xe4cfc8]
        })
      }
      bead(pin,x,y,10,r*.285,r*.285,r*.298,k?0xc6dbe8:0x7db5da,stone)
    }
    for(let j=0;j<3;j++){
      const socket=goldWire.getPoint([.355,.649,.88][j])
      const h=group(pin,socket.x*.001,socket.y*.001,socket.z*.001)
      bead(pin,socket.x,socket.y,socket.z,1.51,1.74,1.48,pale,polished,rich?9:6)
      const L=[17,29,48][j]
      traceMM(h,[[0,0,0],[0,-L,0]],.44,pale,3)
      for(let i=1;i<L;i+=7)bead(h,0,-i,0,1.24,1.61,1.31,pale,polished,6)
      if(j===2)drop(h,0,-L-6.6,0,4.51,0x9cd5df)
      else bead(h,0,-L,0,3.26,4.3,3.76,0xe3daec,stone)
      renderUpdates.push((t,dt,state,run,drift)=>h.rotation.z=.376+.08*s(3.51*t+j*.51)+drift*.41)
    }
    // Slim warm-metal comb crosses the back knot.
    for(let v=0;v<2;v++)curveMM(crown,[[-89,188+v*5,-49],[-52,197+v*5,-114],[0,204+v*5,-135],[52,192+v*5,-113],[89,183+v*5,-51]],1.22,v?gilt:pale)
    for(let i=-3;i<=3;i++)bead(crown,17*i,198-i*i*.64,-135+i*i*2.31,3.3,3.8,3.4,i===0?0x7dbbc7:pale,stone)
  }
  if(!F){
// A triangular fitted hood over the shoulder blades and a folded lining.
    for(let j=0;j<2;j++){
      const hood=(u,v)=>{
        let p=u*2-1,w=.204-.062*v-.057*j,d=1-p*p;
        const x=.039+.054*j+.051*v+w*p-.013*s(4*v+2*p),
          y=.54-v*(.301-.121*j)*(1-.7*Math.abs(p))-.037*Math.abs(p)-.018*s(P*u),
          f=.013*s(15*v-5*p+2*j)*d+.008*c(8*p+2*v),
          z=-.151-.033*j-.068*d+.082*v-.036*s(P*v)+.07*p*p+f;
        return [x,y,z,.79+.21*c(15*v-5*p+2*j)]
      };
      snS(chest,snHi?28:17,snHi?16:11,5,hood,j?0xf7f4ff:0xc1c9de);
      if(snHi)snTrace(chest,26,u=>hood(u,1),.0024,0x92775c,fabric)
    }
    // Layered crow coverts. The small feathers ride above longer flight feathers on a flexible mantle.
    {
      const shades=[0xc5c5d3,0xaeb6cd,0xd6ced2,0x8b96b0,0xd7dfef,0x9e9eaa,0xc6c9dc];
      const pivot=group(chest,-.139,.536,.006);
      pivot.name='鸦羽披肩';
      const layers=snHi?4:3,count=snHi?15:10;
      for(let j=0;j<layers;j++)for(let i=0;i<count;i++){
        const k=j/(layers-1),q=(i+.42*(j%2)+rand()*.38)/(count+.08),a=-.093+q*3.49,
          b=s(a),z=c(a),flare=.039*s(a*3)+.044*(rand()-.5),arc=.073*(rand()-.51),
          long=Math.abs(z)**1.65,edge=Math.abs(b),ridge=.017*s(23*a+.71*j),
          root=V(-.069-.045*b,.49+.032*edge+.016*k,.094*z),
          branch=V(-.139-.087*b,.518+.054*edge+.051*k-.014*long,.187*z-.01*q),
          bend=V(-.174-(.165+.008*k)*b+arc,.371+.159*k+.041*edge+flare,(.188+.042*k)*z-.027*q),
          tip=V(-.116-(.262-.074*k+.035*rand())*b+arc-.055*k,
            .247+.224*k-.105*edge-.082*rand()+ridge,(.18+.037*k+.045*rand())*z-.045*q),
          spine=new T.CubicBezierCurve3(root,branch,bend,tip),
          width=(.048+.014*rand())*(1-.4*k),sweep=.18+.42*rand(),steps=snHi?19:10,
          cuts=[];
        for(let m=0;m<=steps;m++)cuts.push([-1,1].map(()=>m>3&&m<steps-1&&rand()>.77?.17+.35*rand():.052*rand()));
        const feather=(u,v,i,m)=>{
          let x=u*2-1,l=Math.abs(x),l4=l*l*l*l,cut=cuts[m][x>0?1:0],rise=.25+.22*k;
          const ahead=Math.min(.9999,v+(rise*.42*l+.22*cut*l4)*s(v*P)**.7),
            pt=spine.getPoint(ahead),chord=width*(1.05-.14*v)*Math.pow(Math.max(.00001,s(P*v)),.71),
            span=x*chord*(1-cut*l4)*(x>0?.79:1.09),
            convex=chord*(.38-.39*l-.12*l*l+.06*x+.023*c(5*P*x)),
            drape=span*(sweep-.25*v)+convex*(.52+.33*(1-v)),
            shade=(.42+.64*v+.34*(1-l)+.071*x+.13*s(a*9+j))*(.69+.41*k)*(1-.36*l4);
          return [pt.x+.139+span*z-convex*b,pt.y-.536+drape,pt.z-.006+span*b+convex*z,shade]
        };
        snS(pivot,snHi?11:4,steps,3,feather,shades[(i*3+2*j)%7]);
        if(snHi){
          snTrace(pivot,12,v=>{
            const f=.18+.74*v,r=feather(.5,f,0,0);
            return [r[0]-.0006*b,r[1]+.00078,r[2]+.00061*z]
          },t=>.00136*(1-t*.87),j%2?0xa28974:0x616372,fabric,3);
          // Ridged vanes with a few separately modelled barbs along each split.
          if(j>0&&i%2===0||j===layers-1){
            for(let vane of [-1,1]){
              for(let k=0;k<9;k++){
                const f=.229+k*.0674+.013*s(13.17*i+22.39*k)
                const hue=(k+2*i+j)%4===0?0x778194:k%2===0?0x495977:0x48546a
                const from=.092+.043*s(16.9*i+15*k)
                const dist=.38+.039*s(12*k+24*i)-from
                snTrace(pivot,5,t=>{
                  const v=f+(.067+.074*from)*t
                  const m=Math.min(steps-1,Math.floor(v*steps))
                  const r=feather(.5+vane*(from+t*dist),v,0,m)
                  const up=.00129+.00057*s(P*t)
                  return [r[0]-up*b,r[1]+.00027+.00041*s(t*P),r[2]+up*z]
                },t=>.000381*(1-.937*t),hue,fabric,3)
              }
            }
          }
          if(j>0)for(let side of [-1,1]){
            const l=.55+.18*rand(),h=.126+.13*rand(),broad=.156+.22*rand();
            snTrace(pivot,6,t=>{
              const pt=feather(.5+side*(broad+(.477-broad)*t),l+h*t,0,0);
              return [pt[0]-.0028*t*b,pt[1]+.0012*s(t*P),pt[2]+.002*t*z]
            },t=>.00084*(1-.84*t),0x525364,fabric,3)
          }
        }
      }
      let tilt=0,bounce=0;
      wovenEvents.push((t,dt,speed,drift,kneel,w,slide,soar,land)=>{
        let ty=.041*c(t*3.23)+.05*c(t*9.7)*speed+.057*speed+.062*w+.09*soar-.126*land;
        tilt+=(ty-tilt)*Math.min(1,dt*13);
        bounce+=(.5*drift-.08*soar-.07*slide+.012*s(t*2.63)-bounce)*Math.min(1,dt*14);
        pivot.rotation.z=-tilt;pivot.rotation.x=bounce;
        pivot.rotation.y=-.053*speed+.019*s(t*3-.93)+.014*s(t*11.1)*speed
      })
    }
}
  // Hand silhouettes are assembled once. The dorsal arch, flattened palms, fingertip pads,
// raised ridges, nail plates and four poses share the same parameterization and topology.
  const palmFinish=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:0,side:T.DoubleSide})
  palmFinish.name='Hands'
  function handSculpt(node,a){
    const fixed=!F&&a<0,high=rich,L=F?.941:1,W=F?.913:1
    const baseTone=F?0xf6cdbc:0xdaa58c,knuckleTone=F?0xd58482:0xb96956,veinTone=F?0x9caeb4:0x9c9086
    const nailTone=F?0xe39598:0xc88373,borderTone=F?0xffe9d6:0xf1d4bf
    const colBase=new T.Color(baseTone),colPink=new T.Color(knuckleTone),colVein=new T.Color(veinTone)
    const colNail=new T.Color(nailTone),colEdge=new T.Color(borderTone)
    const bell=(v,m,b)=>Math.exp(-((v-m)**2)/(b*b))
    function handPose(pose){
      if(loaded)return {pos:[],rgb:[],uv:[],ind:[]}
      const pos=[],rgb=[],uv=[],ind=[],tint=new T.Color()
      // Data are authored in millimetres in canonical hand space and reflected for the right side.
      function surfaceMM(n,m,fn,reverse=false){
        const offset=pos.length/3
        for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
          const u=i/n,v=j/m,[x,y,z,col,shade=1]=fn(u,v,i,j)
          pos.push(x*.001*W*a,y*.001*L,z*.001*W)
          if(pose===0){
            rgb.push(col.r*shade,col.g*shade,col.b*shade);uv.push(u,v)
            if(i&&j){
              let d=offset+j*(n+1)+i
              if(reverse)ind.push(d-n-2,d,d-n-1,d-n-2,d-1,d)
              else ind.push(d-n-2,d-n-1,d,d-n-2,d,d-1)
            }
          }
        }
      }
      const grip=fixed||pose===1,spread=pose===2,point=pose===3
      const palm=[
        [24,26,28,0,.61],[10,25.5,31,.6,.73],[0,23.5,30.7,1.8,.72],[-9,20.9,29.8,2.7,.79],
        [-14,21.4,31,2.4,.88],[-18,22.2,34,2.5,.94],[-26,22.6,36,2.7,.97],
        [-36,22,39,2,.98],[-46,20.3,40,.8,.98],[-53,19.9,42,0,.97],[-61,19.6,43,-.3,.96],
        [-68,16.1,43.3,-.2,.96],[-74,14.5,43,-.6,.95],[-80,11.2,42.9,-1,.95],
        [-83,9.5,42.6,-.7,.95],[-86,7.7,41.6,-.3,.91],[-88,4.03,39,-.1,.86],[-89,.38,38,0,.73],[-89.5,.15,.12,0,.69]
      ]
      const ringCount=high?46:16
      const knots=high?palm:palm.filter((r,j)=>j%2===0||j===palm.length-1)
      const arch=(z,y)=>Math.pow(z*.025,2)*smooth((-y-21)/67)
      surfaceMM(ringCount,knots.length-1,(u,v,i,j)=>{
        const ph=u*P*2,co=c(ph),si=s(ph),[y,r,w,shift,shade]=knots[j]
        const z=co*w+shift,h=arch(z,y),m=si<0?1:0,dorsal=Math.max(si,0),palmar=Math.max(-si,0)
        const mound=bell(z,20,16)*bell(y,-41,22)*palmar
        const palmPad=bell(z,-22,15)*bell(y,-47,24)*palmar
        const span=smooth((-y-8)/62),distance=(z+31.6)/(12+9.2*span)+1.05*(span-1)
        const tendon=Math.pow(.5+.5*c(2*P*distance),2.6)*dorsal*bell(y,-59,30)
        const muscle=bell(y,-75,10)*Math.pow(.5+.5*c(2*P*distance),1.62)*dorsal
        const creases=bell(y,-56+z*.12,2.34)+bell(y,-62-z*.136,2.18)+.62*bell(y,-15-.028*z,2.09)
        const pink=.31*muscle+.18*palmar+.26*mound+.21*palmPad+.13*bell(y,-12,4.3)+.26*creases*m
        tint.copy(colBase).lerp(colPink,pink).lerp(colVein,.13*(1-tendon)*dorsal*bell(y,-39,23))
        let x=r*si-2.34*span-4.7*h-6.9*mound-3.3*palmPad+2.12*tendon+2.91*muscle+.62*creases*palmar
        if(grip)x-=2.42*span*palmar
        const web=(1-Math.pow(.5+.5*c((z+31.2)*2*P/20.8),.72))*smooth((-y-71)/17)
        return [x,y+7.3*h-1.47*span*co+web*2.88,z,tint,shade*(.99+.041*tendon-.052*palmar-.127*creases*palmar)]
      },a>0)
      
      for(let j=0;j<5;j++){
        const thumb=j===4
        const z0=[-31.4,-11.05,10.5,31.45,17][j],length=[62.8,78.2,84.2,77.3,70][j],r0=[9.29,10.29,10.55,10.38,12.44][j]
        let path=[]
        if(thumb){
          path=grip?
           [[-9,-22,11],[-19,-36,27],[-26,-46,44],[-40,-53,50],[-56,-59,43],[-70,-63,29],[-74,-65,17]]:
           spread?
           [[-9,-21,13],[-18,-32,31],[-25,-42,44],[-33,-48,58],[-41,-52,67],[-49,-57,77],[-53,-63,83]]:
           point?
           [[-9,-21,13],[-18,-32,31],[-28,-44,42],[-36,-54,46],[-40,-66,45],[-44,-77,39],[-45,-85,31]]:
           [[-8,-21,13],[-15,-35,31],[-21,-46,39],[-25,-56,47],[-28,-70,52],[-34,-84,54],[-39,-95,53]]
        }else if(grip){
          const x=-40.9,y=-80.6,short=j===0?.9:1,q=(j-1.5)*.88
          path=[[-3,-69+Math.abs(q)*2.87,z0],[-8.9,-82.6,z0]]
          for(let i=1;i<=6;i++){
            const f=i/6,phi=f*(j===0?2.68:j===1?3.12:j===2?3.46:3.21)+.045
            path.push([x+(30.3-.94*f)*c(phi),y-(30.4+.35*f)*s(phi)*short,z0+f*q])
          }
        }else{
          const z1=z0+.46,baseX=-1.72-3.92*arch(z1,-84),startY=-78+(j===0?6:j===1?.86:j===3?1.37:0)
          const spreadBy=spread?[-.336,-.113,.081,.242][j]:point?[-.079,-.009,.037,.12][j]:[-.076,-.034,.022,.061][j]
          const bend=spread?[.095,.081,.044,.083][j]:point?[.986,.81,.402,.071][j]:[.332,.27,.204,.164][j]
          const knuckle=spread?[.144,.115,.09,.091][j]:point?[1.26,1.08,.574,.108][j]:[.704,.623,.456,.323][j]
          const terminal=spread?.097:point?(j===3?.08:.373):.24
          path.push([baseX*.57,startY+8,z1*.857])
          let x=baseX,y=startY,z=z1
          path.push([x,y,z])
          for(let k=0;k<3;k++){
            const len=length*[.453,.285,.262][k]
            const angle=bend+(k>0?knuckle:0)+(k>1?terminal:0)
            const lateral=spreadBy*(k===0?.87:1.09)
            for(let part=0;part<2;part++){
              x-=.5*len*s(angle)*c(lateral);y-=.5*len*c(angle)*c(lateral);z+=.5*len*s(lateral);path.push([x,y,z])
            }
          }
        }
        const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)),false,'centripetal')
        const reference=thumb?V(-.91,0,.41).normalize():V(0,0,1)
        const totalRows=high?26:10,spokes=high?14:7
        let basis=[]
        function frame(v){
          const p=curve.getPoint(v),tangent=curve.getTangent(v)
          const outward=reference.clone().cross(tangent).normalize(),side=tangent.clone().cross(outward).normalize()
          const joint=bell(v,thumb?.61:.427,.057)+.68*bell(v,thumb?.788:.711,.058)
          const cap=Math.sqrt(Math.max(.00016,1-Math.pow(sat((v-.903)/.097),2)))
          const root=thumb?4.94*bell(v,.17,.21):1.13*bell(v,.023,.162)
          const webFade=mix(thumb?.49:.54,1,smooth(v/(thumb?.209:.17)))
          const radial=(r0*(1-.221*v+.085*joint+.045*bell(v,.858,.052))+root)*cap*webFade
          return [p,outward,side,radial,joint]
        }
        for(let i=0;i<=totalRows;i++)basis.push(frame(i/totalRows))
        function pointOnFinger(b,v,ph,lift=0){
          let [p,n,h,r,joint]=b,cs=c(ph),sn=s(ph)
          const pad=bell(v,.871,.104),under=Math.max(0,-cs),dorsal=Math.max(0,cs)
          const fold=high?.124*under*(bell(v,.431,.017)+bell(v,.701,.017)):0
          const x=cs*(r*(1+.113*pad*under-.12*pad*dorsal-fold)+lift),z=sn*(r*.996+lift)
          const pos=p.clone().addScaledVector(n,x).addScaledVector(h,z)
          return [pos.x,pos.y,pos.z,under,dorsal,pad,fold,joint]
        }
        surfaceMM(spokes,totalRows,(u,v,i,row)=>{
          let [x,y,z,under,dorsal,pad,fold,joint]=pointOnFinger(basis[row],v,u*P*2)
          const color=tint.copy(colBase).lerp(colPink,.22*under+.38*pad+.41*joint+.15*bell(v,.15,.23))
          return [x,y,z,color,.942+.044*dorsal-.06*under-.139*joint*under-.7*fold-.16*bell(v,0,.135)]
        },a<0)
        if(high){
          // A slightly convex nail follows the final joint and bends around the free edge.
          const patches=[]
          for(let k=0;k<=8;k++)patches.push(frame(.779+.189*k/8))
          surfaceMM(10,8,(u,v,i,row)=>{
            const q=.779+.189*v,phi=(2*u-1)*(.824-.055*c(P*v))*Math.pow(.011+.989*s(P*v),.17)
            const [x,y,z]=pointOnFinger(patches[row],q,phi,.87+.54*s(P*u)*s(P*v))
            const color=tint.copy(colNail).lerp(colEdge,.36*bell(v,.12,.14)+.84*smooth((v-.71)/.27))
            return [x,y,z,color,.85+.24*s(P*u)+.034*s(P*v)]
          },a<0)
        }
      }
      return {pos,rgb,uv,ind}
    }
    const normal=handPose(0)
    const geom=attributes(new T.BufferGeometry(),normal.pos,normal.rgb,normal.uv,normal.ind)
    const names=['Grip','Spread','Gesture']
    if(!fixed){
      geom.morphAttributes.position=[];geom.morphAttributes.normal=[]
      for(let i=1;i<=3;i++){
        const pose=handPose(i)
        const temp=new T.BufferGeometry()
        temp.setAttribute('position',new T.Float32BufferAttribute(pose.pos,3));temp.setIndex(geom.index);temp.computeVertexNormals()
        if(typeof smoothSeams==='function')smoothSeams(temp)
        temp.attributes.position.name=names[i-1]
        geom.morphAttributes.position.push(temp.attributes.position)
        geom.morphAttributes.normal.push(temp.attributes.normal)
      }
    }
    const mesh=new T.Mesh(geom,palmFinish)
    mesh.name='HandSkin_'+(a<0?'R':'L');mesh.receiveShadow=mesh.castShadow=true;node.add(mesh)
    return mesh
  }
  const legs=[],arms=[],panels=[];
  for(let a of [-1,1]){
    let thigh=group(pelvis,a*.1),shin=group(thigh,0,-.44),foot=group(shin,0,-.428);
    if(F){
// Cloud slippers • arched vamp, contrasting welt and seed-pearl toe rosette.
// Upper leg volumes sit completely inside the opaque skirt. Render only the visible stocking and shoe.
ring(shin,[[-.232,.045,.05],[-.286,.05,.048],[-.337,.043,.046],[-.437,.045,.055,.005]],0xe7d4ed,6,.027,rich?18:12);
const ylShoe=[[.054,.045,.052,.005],[.018,.053,.061,.005],[-.014,.057,.091,.031],[-.028,.061,.128,.065],[-.042,.062,.144,.073],[-.062,.063,.144,.073],[-.077,.061,.142,.073],[-.085,.057,.135,.071],[-.085,.002,.002,.071]];
ylSurf(foot,rich?30:18,ylShoe.length-1,(u,v)=>v>.76?0x967782:v>.69?0xe8ba83:0xfff9ff,(u,v,i,j)=>{
  const angle=u*2*P-P,[y,w,d,z]=ylShoe[j];
  return [w*s(angle),y+.015*Math.pow(Math.max(0,c(angle)),5)*s(v*P),z+d*c(angle),.8+.24*c(angle)]
},'cuff');
if(rich){
  ylFlower(foot,0,-.018,.192,.014,.07,0x8fd7ca);
  ylLine(foot,t=>[(t-.5)*.094,-.01-.009*s(t*P),.136+.049*s(P*t)],16,.002,0xefc9a1)
}
  }else{
// Narrow riding trousers and layered leather boots under the split robe.
      snRing(thigh,[[.043,.079,.09],[-.036,.101,.103],[-.155,.092,.092],[-.262,.084,.086],[-.343,.083,.087],[-.371,.09,.09],[-.39,.084,.079],[-.417,.092,.089],[-.442,.082,.078],[-.462,.078,.076],[-.486,.065,.064],[-.503,.047,.049],[-.515,.026,.023],[-.518,.0001,.0001]],0,0x232330,24,.072,.63*a);
      snRing(shin,[[.075,.0001,.0001],[.072,.027,.025],[.061,.051,.049],[.04,.071,.074],[-.017,.086,.083],[-.062,.088,.084,-.003],[-.14,.085,.085,-.012],[-.21,.073,.072,-.012],[-.27,.059,.059,-.008],[-.308,.057,.06,-.002],[-.322,.065,.061,.001],[-.34,.058,.057,.006],[-.361,.064,.066,.008],[-.401,.056,.057,.013],[-.443,.058,.072,.018]],6,0xe7e9ee,28,.033,.44*a);
      for(let j=0;j<3;j++){
        const cuff=(u,v)=>{
          let t=2*P*(u-.5),top=j===0,r=[.091,.087,.065][j]+.002*s(v*P),
            y=[-.015,-.12,-.345][j]-(top?.044:.029)*v-.023*s(t)*a+(top?.039*Math.max(0,c(t))**4:0);
          return [r*s(t),y,c(t)*r+(j===1?-.012:j===2?.004:0),.84+.15*s(P*v)]
        };
        snS(shin,snHi?28:18,4,4,cuff);
        if(snHi||!j)snTrace(shin,28,v=>cuff(v,.07),j?.0019:.0033,j?snB:snG)
      }
      snRing(foot,[[.084,.044,.049],[.054,.058,.059,.008],[.019,.059,.076,.021],[.004,.064,.118,.058],[-.012,.066,.133,.072],[-.031,.067,.145,.076],[-.052,.067,.145,.076],[-.059,.068,.146,.076]],0,0x221e24,28,.015);
      snRing(foot,[[-.058,.067,.145,.076],[-.062,.071,.149,.076],[-.08,.069,.146,.076],[-.087,.065,.14,.076],[-.087,.0001,.0001,.076]],0,0x17151c,28);
      snTrace(foot,28,u=>[.069*s(u*2*P),-.06,.076+.147*c(u*2*P)],.0022,0x856548);
      if(snHi){
        for(let j=0;j<2;j++)snTrace(foot,14,u=>[.060*c(P*u),-.035+(.04-.008*j)*s(P*u),.118+.039*j+.028*s(P*u)],j?.0015:.003,0x77543a);
        snBead(shin,a*.081,-.147,.005,.008,.013,.009);
        for(let j=0;j<3;j++)snBead(shin,a*(.078-.006*j),-.184-j*.035,.003,.005,.005,.005,snB,6)
      }
  }
  if(!F&&typeof snRing==='function'){
      // Cap the knee volume so the stocking stays continuous when viewed from above.
      snRing(shin,[[.079,.0004,.0004,-.004],[.069,.041,.044,-.004],[.046,.067,.067,-.001],[.019,.079,.079],[.001,.081,.081],[-.031,.073,.074],[-.056,.061,.062]],0,0x272c39,20,.015,a)
    }else if(F){
      ring(shin,[[-.107,.042,.044],[-.169,.047,.052],[-.238,.046,.053],[-.267,.043,.048]],0xebdaef,6,.02,rich?16:9)
    }
    legs.push({a,thigh,shin,foot});
    let arm=group(chest,a*(F?.181:.217),.481),elbow=group(arm,0,-.314),hand=group(elbow,0,-.273);
    if(F)arm.scale.set(.83,1,.84);
    if(F){
// A softly gathered sleeve cap under a second translucent fold. The inner lip closes at the shoulder.
const ylCap=(u,v)=>{
  const t=u*P*2-P,r=.087-.013*v+.00396*s(v*P*4),
    w=r*(.19+.81*Math.pow(sat(s((.77*v+.018)*P)),.32))*(1-.17*smooth((v-.88)*8.2)),
    pleat=.036*c(10*t+v*3)+.024*s(13*t-v*2.81)+.019*s(7*t+8*v),
    inset=-a*.034*(1-v)**4;
  return [inset+s(t)*w*(1+pleat),.06-.402*v-.004*s(t*3),c(t)*w*(.968+.092*v)*(1+pleat)-.008*v,.89+pleat*2-.085*v]
};
ylSurf(arm,rich?48:26,rich?22:13,0xfffcff,ylCap,'sleeve');
for(let v of [.421,.466])ylLine(arm,u=>ylCap(u,v),rich?40:20,.00145,v<.45?0xf0cfac:0xfff1e9);
const ylCloud=(u,v)=>{
  let [x,y,z,k]=ylCap(u,.024+.614*v);
  const weight=s(P*v);
  return [x*(1.117+.219*v),y+.007+.017*v*v*c(u*P*6)+.012*weight,z*(1.08+.28*v)+.004,k]
};
ylSurf(arm,rich?64:24,rich?22:11,0xf5e4ff,ylCloud,'gauze',ylM.lace);
if(rich){
  // A scalloped silk hem and individual pearls mark the outer edge of the sheer over-sleeve.
  const hem=(u,v)=>{
    const [x,y,z]=ylCloud(u,v),a0=2*P*(u-.5)
    return [x+.00177*s(a0),y-.00047,z+.00177*c(a0)]
  }
  for(const v of [.937,.985])ylLine(arm,u=>hem(u,v),96,v<.98?.00059:.00086,v<.98?0xf6cfaf:0xf4e3d1,wovenPearl)
  ylLine(arm,u=>hem(u,.891-.031*c(32*P*u)),212,.00056,0xcfb58f,ylM.jewel)
  for(let i=0;i<16;i++){
    const p=hem(i/16,.932)
    orb(arm,...p,.00197,.00251,.00195,0xe9dfed,5,wovenPearl)
  }
  const spray=(t)=>{
    let [x,y,z]=ylCap(.5+a*(.082+.06*s(t*P+.22)),.122+.423*t);
    return [x*1.08,y,z*1.082+.007]
  };
  ylSprig(arm,spray,a,1.14);
  for(let v of [.09,.24,.39]){
    let pt=spray(v);
    ylFlower(arm,pt[0],pt[1],pt[2],.014-.011*v,a*v,0xb494bd)
  }
}
const ylSilk=(u,v)=>{
  const t=2*P*u-P,w=(.078-.036*v)*(1+.042*s(t*9+v*5));
  return [s(t)*w,.044-v*.328,c(t)*w*.99,.96+.061*s(t*10+v*3)]
};
ylSurf(elbow,rich?28:18,10,0xfffaff,ylSilk,'collar');
ylSurf(elbow,rich?26:14,rich?7:4,0xd6c9dd,(u,v)=>{
  let theta=2*P*(u-.5),r=.079*Math.sin(P*v*.52);
  return [s(theta)*r,.079*c(v*P*.53),c(theta)*r,.61+.15*v]
},'sleeve');
const ylBrace=(u,v)=>{
  let [x,y,z]=ylSilk(u,.72+.28*v);return [x*1.092,y,z*1.092,.89+.12*c(v*P*4)]
};
ylSurf(elbow,rich?28:18,7,0xe1e9f3,ylBrace,'cuff');
for(let v of [.016,.932])ylLine(elbow,u=>ylBrace(u,v),rich?28:16,.00173,0xefd4aa);
// End of the bell sleeve. The free portion is longer opposite the palm and hangs under its own weight.
const ylGown=group(elbow);ylGown.name='广绣与绡袖';
function ylDrape(u,v,layer){
  let t=2*u*P-P,r=.089+v*(.05+.052*layer),b=(1-c(t))*.5;
  const wave=.71*c(t*10+.65+v*3.7)+.58*c(t*6-v)+.36*s(t*15-v*2.4);
  r*=1+.081*wave*v;
  const extent=v*v*(.151+.064*layer),f=.013*v*wave;
  return [s(t)*r*(.9+.15*v)+a*v*v*.031,.024-(.254+.032*layer)*v-(.172+.052*layer)*v*v*b+.008*wave*v,
    c(t)*(.088+extent+f)-.011-extent-v*.014,.87+.107*wave-.143*b]
}
ylSurf(ylGown,rich?52:28,rich?22:12,0xfffcff,(u,v)=>ylDrape(u,v,0),'sleeve');
ylSurf(ylGown,rich?50:26,rich?22:11,0xfffaff,(u,v)=>ylDrape(u,v,1),'gauze',ylM.lace);
const ylEdge=(u,v)=>{
  let [x,y,z]=ylDrape(u,.875+v*.134,0);return [x*1.021,y-.001,z*1.016,.97+.069*c(v*P*2)]
};
ylSurf(ylGown,rich?52:26,rich?8:5,0xfffaff,ylEdge,'collar',ylM.mat,(u,v)=>[v,u]);
ylLine(ylGown,u=>ylEdge(u,.93),rich?52:24,.0014,0xead4b4);
if(rich){
  ylLine(ylGown,u=>ylDrape(u,.988,1),48,.00088,0xdbc9df,wovenPearl);
  ylLine(ylGown,u=>ylEdge(u,.13),52,.00098,0xe3c9aa);
  const petalTrail=t=>{
    const [x,y,z]=ylDrape(.5+a*(.11+.057*s(t*P)),.15+.693*t,0);
    return [1.027*x,y,z+.003]
  };
  ylSprig(ylGown,petalTrail,a,1.27)
}
wovenEvents.push((t,dt,speed,drift,kneel,w,slide,soar,land)=>{
  const bend=.36*elbow.rotation.x,phase=t*3.3+a*.46;
  const follow=Math.min(1,dt*9.4);
  ylGown.rotation.x+=(-.046*bend+.032*s(phase)+.069*speed+.092*soar-.107*land-ylGown.rotation.x)*follow;
  ylGown.rotation.z+=(a*(.021*c(phase)+.069*speed+.046*slide+.031*soar)-.094*drift-ylGown.rotation.z)*follow
});
  }else{
// Padded travelling sleeves with rolled cuffs over diagonal lacing.
      snRing(arm,[
        [.0582,.00004,.00004,.0015,0,.65],[.056,.018,.022,0,0,.628],[.052,.037,.041,0,0,.73],[.042,.062,.064,0,0,.76],[.031,.078,.079,0,0,.81],[.022,.086,.087,0,0,.832],[.009,.091,.093,0,0,.80],
        [-.036,.094,.092,.002,0,.91],[-.084,.09,.089,.001,0,.92],[-.122,.084,.082,-.004,0,.78],[-.137,.086,.085,-.006,0,.88],[-.156,.081,.08,-.011,0,.77],[-.171,.083,.082,-.012,0,.89],
        [-.19,.079,.079,-.012,0,.86],[-.214,.086,.09,-.013,0,.83],[-.231,.093,.099,-.012,0,.89],
        [-.25,.084,.09,-.016,0,.65],[-.265,.101,.104,-.014,0,.98],[-.282,.096,.1,-.018,0,.79],
        [-.29,.085,.089,-.014,0,.68],[-.31,.079,.082,-.012,0,.74],[-.33,.052,.065,.003,0,.52]
      ],0,0x2b4b58,42,.077,a*.84);
      snRing(arm,[[-.049,.098,.097],[-.066,.099,.096],[-.102,.094,.094]],5,0xf2f6fa,28,.05,a*.85);
      // Padded sleeve binding. Laid cord sits in two narrow channels on the raised silk band.
      if(snHi&&a>0){
        const ed=(v,t)=>{
          let A=2*P*t-P,r=.1026+.00145*s(A*9+v*1.8)+.00071*c(A*14-v*1.93)
          return [r*s(A),-.0498-.058*v+.002*s(A*4+.2),c(A)*(r-.0017),.71+.162*c(4*A)]
        }
        snS(arm,56,8,5,(u,v)=>ed(v,u),0xb7c8e7)
        for(let v of [.064,.184,.93])snTrace(arm,60,t=>ed(v,t),v<.1?.00134:.00064,v<.15?snB:0xa18b69)
        const cord=(t,side)=>ed(.55+.243*s(t*P*16+side*.53),t)
        for(let k of [-1,1])snTrace(arm,112,t=>cord(t,k),.00068,0x92744e)
        const couch=(u,v,add=.0014)=>{
          const [x,y,z]=ed(v,u),a=(u-.5)*2*P
          return [x+add*s(a),y,z+add*c(a)]
        }
        for(let j=0;j<8;j++){
          const offset=.03125+j/8
          for(let ss of [-1,1]){
            snTrace(arm,12,t=>couch(offset+ss*.0617*t,.528-.174*s(t*P),.00183),t=>.00064*(.32+.67*s(P*t)),0xdbc391,snMetal,4)
            const low=couch(offset+ss*.013,.571),peak=couch(offset+ss*.042,.692)
            const a0=(offset-.5)*2*P
            wovenLeaf(arm,low,peak,[s(a0),0,c(a0)],.00442,5,0xaa835b,snMetal)
          }
        }
        for(let j=0;j<8;j++){
          const q=ed(.55,j/8+.03125)
          snBead(arm,q[0],q[1],q[2],.0036,.0041,.0031,0xc19f67,5)
        }
      }
      snRing(elbow,[[.032,.065,.067],[-.01,.073,.079],[-.065,.067,.065],[-.163,.052,.055],[-.247,.046,.044],[-.283,.039,.04]],6,0xf1eff2,32,.02);
      for(let j of [0,1,2]){
        const band=(u,v)=>{
          let t=u*P*2,w=[.074,.061,.051][j],Y=[-.044,-.14,-.221][j],
            slope=(j===1?1:-1)*a*s(t)*[.016,.04,.017][j],r=w+.003*s(v*P);
          return [r*s(t),Y+slope-.027*v,c(t)*r,.7+.27*s(P*v)]
        };
        snS(elbow,snHi?26:16,4,4,band);
        if(snHi||j!==1)snTrace(elbow,26,t=>band(t,.09),j===1?.0016:.0028,j===1?snB:snG)
      }
      snRing(elbow,[[-.245,.051,.051],[-.269,.048,.049],[-.276,.044,.046]],4,0xe1d5cb,24);
      snBead(elbow,a*.057,-.118,.032,.006,.011,.007);
      if(snHi){
        for(let j=0;j<3;j++)snBead(elbow,a*(.058-.004*j),-.157-j*.024,.012,.005,.005,.005,snG,6);
        snTrace(elbow,16,v=>[a*(.072-.026*v),-.063-.182*v,.014+.008*s(v*P)],.0017,0x786653)
      }
  }
  const fingers=handSculpt(hand,a)
  arms.push({a,arm,elbow,hand,fingers});
  }
  if(!F){
// Nine overlapping panels are attached to the same moving skirt joints.
    // The front ones part at the knees, while the rear train fans out in motion.
    for(let i=0;i<9;i++){
      const A=i*2*P/9+.24,front=c(A),side=.5+.5*s(A),L=.704-.129*front+.048*s(i*4.81)-.016*side,
        panel=group(pelvis,0,.107),layer=i%2;
      const shape=(u,v)=>{
        const theta=A+(u-.5)*(.921-.084*v)-.15*v-.076*v*v,
          folds=s(P*2*u+1.45*v+.57*i)*.65+c(4*P*u-1.2*v)*.48+.17*s(8*P*u-.7*i+1.5*v),
          lost=.089*v*v*(u-.5)+.026*v*v*s(P*u)-.011*folds*v,
          r=.166+.009*layer+.211*Math.pow(v,.92)+.102*v*v+(.006+.031*v)*folds,
          d=(r-.029)*(.8+.11*v)+.005*layer;
        return [s(theta)*r,-L*v+lost,c(theta)*d-.092*v*v,
          (.63+.26*v+.205*folds+.11*s(P*u))*(1-.09*layer)]
      };
      snS(panel,snHi?16:10,snHi?16:10,layer?7:2,shape,i%3===1?0xefefeb:0xc7ced6);
      if(snHi){
        snTrace(panel,16,v=>shape(1,v),.00195,i%3?0xb89b68:0x947254,snMat,3);
        snTrace(panel,16,t=>shape(t,1),.0023,i%2?0xb09462:0x816040,snMat,3)
      }
      // Bind the edge trim to the same motion as the cloth. Position updates are evaluated from rest
      // vertices, using only two waves per panel rather than per-vertex trigonometry.
      let refs=null;const across=c(A),outward=s(A);
      wovenEvents.push((t,dt,speed,drift,kneel,w,slide,soar,land)=>{
        if(!refs){
          refs=panel.children.filter(o=>o.isMesh).map(o=>{
            let attr=o.geometry.attributes.position,arr=attr.array,bind=arr.slice(),weight=new Float32Array(attr.count),
              lateral=new Float32Array(attr.count);
            for(let j=0;j<arr.length;j+=3){
              let d=sat(-arr[j+1]/L);
              weight[j/3]=d*d;lateral[j/3]=across*arr[j]-outward*(arr[j+2]+.09*d*d)
            }
            attr.setUsage(T.DynamicDrawUsage);return {attr,bind,weight,lateral}
          });
          if(!refs.length){refs=null;return}
        }
        const wave=t*3.9+A*.76,amp=.017+.035*speed+.019*w+.039*slide+.027*soar,
          h=amp*(.41*s(wave)-.12*c(wave*2.05)+.31*speed*s(t*9.7-A))+.04*drift,
          puff=amp*(.28*c(wave+.86)+.29*c(wave*2.1)+.27*speed+.31*soar-.19*kneel),
          twist=amp*(1.1*c(wave+1.2)+1.61*s(t*5-A)),
          curl=amp*.35*(s(wave*.96)-.64*land);
        for(let {attr,bind,weight,lateral} of refs){
          let arr=attr.array;
          for(let i=0,j=0;i<arr.length;i+=3,j++){
            let q=weight[j],p=lateral[j],w=puff+p*twist-q*.0021,l=h+q*p*.013;
            arr[i]=bind[i]+q*(outward*w+across*l);
            arr[i+1]=bind[i+1]+q*(curl+.11*twist*p);
            arr[i+2]=bind[i+2]+q*(across*w-outward*l)
          }
          attr.needsUpdate=true
        }
      });
      panels.push({panel,A})
    }
}
  // Split streamers with independent wind waves, or flowing dress and gauze.
  const cloth=[],origin=V();
  function shoulder(x,y,z){return origin.set(x,y,z).applyQuaternion(chest.quaternion).applyQuaternion(pelvis.quaternion).add(pelvis.position)}
  function sheet(n,m,col,pat,mat,fn){
    const b=group(base);
    surface(b,n,m,col,()=>[0,0,0],pat,mat);
    cloth.push({b,n,m,fn})
  }
  if(F){
    // Pleated underskirt, two open-front embroidered falls, and a separate wind-animated voile.
// All fits are evaluated on the existing articulated hips and shoulders. No new animation loop.
const ylFlow=(n,m,slot,col,fn,uv)=>{
  const mt=slot==='gauze'||slot==='ribbon'?ylM.lace:ylM.mat;
  sheet(n,m,col,0,mt,fn);cloth[cloth.length-1].skirtLayer=slot==='skirt'?0:slot==='robe'?1:slot==='gauze'&&n>20?2:-1;
  ylUV(cloth[cloth.length-1].b,n,m,slot,mt,uv)
};
const ylStride=[V(),V()],ylKnee=[V(),V()];
function ylFit(){
  for(let i=0;i<2;i++){
    const leg=legs[i],k=ylKnee[i],f=ylStride[i];
    k.set(0,-.44,0).applyQuaternion(leg.thigh.quaternion).add(leg.thigh.position).applyQuaternion(pelvis.quaternion).add(pelvis.position);
    f.set(0,-.428,0).applyQuaternion(leg.shin.quaternion).applyQuaternion(leg.thigh.quaternion).applyQuaternion(pelvis.quaternion).add(k)
  }
}
function ylPre(v,phi){
  return {v,phi,flare:v*(2-v),f:Math.pow(v,1.31),press:sat(.5+.5*c(6.28*(v-.62))),weight:1-smooth((v+.008)*3.76)}
}
// Only the outermost gauze changes its effective height every evaluation. For both
// embroidered front panels, reuse the static quantities at their real UV positions.
const ylRobeN=rich?32:19,ylRobeM=rich?24:15,ylRobe=[]
for(let j=0;j<=ylRobeM;j++)for(let i=0;i<=ylRobeN;i++){
   const u=i/ylRobeN,v=j/ylRobeM
   ylRobe.push(ylPre(v*(.929+.04*u+.021*s(u*P)),u*(1.81+.32*v)))
}
const foldSteps=204
// The outer edge reaches 1.019 in a strong gust. Keep both outer taps.
const foldLimit=Math.ceil(foldSteps*1.019)
const phases=new Float64Array((foldLimit+4)*16),sweepTable=new Float64Array(12)
const turns=[1,3,5,7,13,19]
let gauzeS=0,gauzeC=0,openR=0
function addWave(i,angle){phases[i]=s(angle);phases[i+1]=c(angle)}
function sampleWaves(t,k){
  const lift=.35*s(t*.97+.3)
  gauzeS=s(t*.87);gauzeC=c(t*.87);openR=smooth(k)
  for(let j=-1;j<=foldLimit+2;j++){
     const i=(j+1)*16,v=j/foldSteps,x=-.116*v+.032*s(t*1.27-4*v)*v
     addWave(i,x);addWave(i+2,3*x+.22*t)
     addWave(i+4,5*x+3*v-t*1.3);addWave(i+6,7*x+2.1*v+1.25*t)
     addWave(i+8,13*x-1.9*v+lift);addWave(i+10,19*x+v*3-t*.46)
     addWave(i+12,13*x+t*.81)
     phases[i+14]=s(t*1.4-v*4+.13);phases[i+15]=s(t*1.4-v*4+.26)
  }
}
function tableOfAngles(angles,offset,theta){
  for(let j=0;j<turns.length;j++){
     const phase=theta*turns[j]
     angles[offset+2*j]=s(phase);angles[offset+2*j+1]=c(phase)
  }
}
function ylPanel(A,i,v,a,run,layer,row){
   const U=v*foldSteps,j=U|0,z=U-j,h=j*16,B=phases
   const k0=-z*(1-z)*(2-z)/6,k1=(1+z)*(1-z)*(2-z)*.5
   const k2=(1+z)*z*(2-z)*.5,k3=-(1+z)*z*(1-z)/6
   const R=sweepTable
   const b0=k0*B[h+0]+k1*B[h+16]+k2*B[h+32]+k3*B[h+48]
   const b1=k0*B[h+1]+k1*B[h+17]+k2*B[h+33]+k3*B[h+49]
   const b2=k0*B[h+2]+k1*B[h+18]+k2*B[h+34]+k3*B[h+50]
   const b3=k0*B[h+3]+k1*B[h+19]+k2*B[h+35]+k3*B[h+51]
   const b4=k0*B[h+4]+k1*B[h+20]+k2*B[h+36]+k3*B[h+52]
   const b5=k0*B[h+5]+k1*B[h+21]+k2*B[h+37]+k3*B[h+53]
   const b6=k0*B[h+6]+k1*B[h+22]+k2*B[h+38]+k3*B[h+54]
   const b7=k0*B[h+7]+k1*B[h+23]+k2*B[h+39]+k3*B[h+55]
   const b8=k0*B[h+8]+k1*B[h+24]+k2*B[h+40]+k3*B[h+56]
   const b9=k0*B[h+9]+k1*B[h+25]+k2*B[h+41]+k3*B[h+57]
   const b10=k0*B[h+10]+k1*B[h+26]+k2*B[h+42]+k3*B[h+58]
   const b11=k0*B[h+11]+k1*B[h+27]+k2*B[h+43]+k3*B[h+59]
   const b12=k0*B[h+12]+k1*B[h+28]+k2*B[h+44]+k3*B[h+60]
   const b13=k0*B[h+13]+k1*B[h+29]+k2*B[h+45]+k3*B[h+61]
   const b14=k0*B[h+14]+k1*B[h+30]+k2*B[h+46]+k3*B[h+62]
   const b15=k0*B[h+15]+k1*B[h+31]+k2*B[h+47]+k3*B[h+63]
   const r0=layer===1?A[i+0]*R[1]+A[i+1]*R[0]:A[i+0]
   const r1=layer===1?A[i+1]*R[1]-A[i+0]*R[0]:A[i+1]
   const r2=layer===1?A[i+2]*R[3]+A[i+3]*R[2]:A[i+2]
   const r3=layer===1?A[i+3]*R[3]-A[i+2]*R[2]:A[i+3]
   const r4=layer===1?A[i+4]*R[5]+A[i+5]*R[4]:A[i+4]
   const r5=layer===1?A[i+5]*R[5]-A[i+4]*R[4]:A[i+5]
   const r6=layer===1?A[i+6]*R[7]+A[i+7]*R[6]:A[i+6]
   const r7=layer===1?A[i+7]*R[7]-A[i+6]*R[6]:A[i+7]
   const r8=layer===1?A[i+8]*R[9]+A[i+9]*R[8]:A[i+8]
   const r9=layer===1?A[i+9]*R[9]-A[i+8]*R[8]:A[i+9]
   const r10=layer===1?A[i+10]*R[11]+A[i+11]*R[10]:A[i+10]
   const r11=layer===1?A[i+11]*R[11]-A[i+10]*R[10]:A[i+11]
   const ss=r0*b1+r1*b0,cc=r1*b1-r0*b0,front=sat(cc),back=sat(-cc)
   const f=layer===1?row.f:Math.pow(v,1.31),flare=v*(2-v),collapse=openR
   const fold=.058*(r9*b9-r8*b8)+.029*(r11*b11-r10*b10)+.022*(r6*b7+r7*b6)
   const r=.154+.098*v+.154*f+(.064*v+.26*f)*collapse+fold*flare+.046*run*flare
   const side=r+layer*(.007+.039*v)+.009*v*(r4*b5+r5*b4)
   const wind=(.012+.045*run+.003*layer)*(layer===1?b14:b15)
   const pull=(.122+.216*run+.175*collapse+.011*layer)*f
   const hem=(.101+.105*run)*(front*front*front*front*front)+.018*(r8*b13+r9*b12)+(.014+.022*layer)+run*(.044+.058*back)+.013*layer*(r3*b3-r2*b2)
   let px=ss*side+wind*f,py=mix(pelvis.position.y+.106,Math.max(.017,hem),v)
   let pz=cc*(.731*side+.059*f+layer*(.006+.014*f))-.93*pull+.073*f*front
   if(run>.01&&collapse<.9){
      const w=sat(.5+1.6*ss),rise=run*(1-collapse),kneez=ylKnee[ss<0?0:1].z
      const lead=Math.max(.03,ylStride[0].z*(1-w)+ylStride[1].z*w)
      const press=layer===1?row.press:sat(.5+.5*c(6.28*(v-.62)))
      pz+=rise*(front*front*(.244*f+.41*lead*f+.27*Math.max(0,kneez)*press+.13*flare)-back*back*.07*f)
   }
   a.set(px,py,pz)
   if(v<.265){
      const weight=1-smooth((v+.008)*3.76)
      if(weight>0)a.lerp(shoulder(ss*(.157+.003*layer),.108-v*(pelvis.position.y+.02),cc*(.119+.003*layer)+.005),weight)
   }
}
// At a fixed hem height the pleats share their twist, forces and vertical motion.
// Cache the radial harmonics for each azimuth, then add the row phase once. Retain
// double precision until the last store, just as in the unrestricted panel solver.
const ylRows=rich?29:17,ylCols=rich?108:62;
const ylAzimuth=new Float64Array(10*(ylCols+1))
for(let i=0;i<=ylCols;i++){
  let az=i/ylCols*P*2-P
  for(let [j,w] of [1,5,7,13,19].entries()){
    ylAzimuth[i*10+2*j]=s(w*az);ylAzimuth[i*10+2*j+1]=c(w*az)
  }
}
const ylPlane=Array.from({length:ylRows+1},(_,j)=>ylPre(j/ylRows,0))
const ylRing=new Float64Array(16)
let ylRadius=0,ylBias=0,ylSweep=0,ylRise=0,ylLift=0,ylRow
function ylDrift(k,angle){ylRing[k]=s(angle);ylRing[k+1]=c(angle)}
function ylRingStart(v,t,run,k){
  ylRow=ylPlane[Math.round(v*ylRows)]
  const {f,flare}=ylRow,x=-.116*v+.032*s(t*1.27-4*v)*v,collapse=smooth(k)
  ylDrift(0,x);ylDrift(2,5*x+3*v-t*1.3)
  ylDrift(4,7*x+2.1*v+1.25*t);ylDrift(6,13*x-1.9*v+.35*s(t*.97+.3))
  ylDrift(8,19*x+v*3-t*.46);ylDrift(10,13*x+t*.81)
  ylRadius=.154+.098*v+.154*f+(.064*v+.26*f)*collapse
  ylSweep=(.012+.045*run)*s(t*1.4-v*4)*f
  ylBias=.93*((.122+.216*run+.175*collapse)*f)
  ylRise=run>.01&&collapse<.9?Math.max(0,run*(1-collapse)):0
  ylLift=pelvis.position.y+.106
}
function ylInner(u,v,a,t,run,k){
  if(!u){if(!v)ylFit();ylRingStart(v,t,run,k)}
  const {f,flare,weight,press}=ylRow,i=10*Math.round(u*ylCols),A=ylAzimuth,B=ylRing
  const ss=A[i]*B[1]+A[i+1]*B[0],cc=A[i+1]*B[1]-A[i]*B[0],back=sat(-cc),front=sat(cc)
  const fold=.058*(A[i+7]*B[7]-A[i+6]*B[6])+.029*(A[i+9]*B[9]-A[i+8]*B[8])+.022*(A[i+4]*B[5]+A[i+5]*B[4])
  const side=ylRadius+fold*flare+.046*run*flare+.009*v*(A[i+2]*B[3]+A[i+3]*B[2])
  const hem=(.101+.105*run)*(front*front*front*front*front)+.018*(A[i+6]*B[11]+A[i+7]*B[10])+.014+run*(.044+.058*back)
  let pz=cc*(.731*side+.059*f)-ylBias+.073*f*front
  if(ylRise){
    const w=sat(.5+1.6*ss),lead=Math.max(.03,ylStride[0].z*(1-w)+ylStride[1].z*w)
    const kneez=ylKnee[ss<0?0:1].z
    pz+=ylRise*(front*front*(.244*f+.41*lead*f+.27*Math.max(0,kneez)*press+.13*flare)-back*back*.07*f)
  }
  a.set(ss*side+ylSweep,mix(ylLift,Math.max(.017,hem),v),pz)
  if(weight>0)a.lerp(shoulder(ss*.157,.108-v*(pelvis.position.y+.02),cc*.119+.005),weight)
}
ylFlow(ylCols,ylRows,'skirt',(u,v)=>{
  const t=Math.abs(u-.5);
  return t<.08?0xfffeff:t<.12?0xe6d7f7:0xf6ebff
},ylInner);
// The open panels share the same wave table with a different angular spread.
for(let side of [-1,1]){
  const fixed=new Float64Array(ylRobe.length*12)
  for(let h=0;h<ylRobe.length;h++)tableOfAngles(fixed,h*12,ylRobe[h].phi*side)
  ylFlow(ylRobeN,ylRobeM,'robe',(u,v)=>u<.05?0xfff9f0:0xdabcdc,(u,v,a,t,run,k)=>{
    if(!u){
       if(!v&&side===-1)sampleWaves(t,k)
       tableOfAngles(sweepTable,0,(.032+.29*v+.112*v*s(t*1.66-side))*side)
    }
    const index=Math.round(v*ylRobeM)*(ylRobeN+1)+Math.round(u*ylRobeN)
    const row=ylRobe[index]
    ylPanel(fixed,12*index,row.v,a,run,1,row)
  },(u,v)=>[u,v])
}
const voileN=rich?102:58,voileM=rich?24:15
const veil=new Float64Array((voileN+1)*(voileM+1)*14)
for(let j=0;j<=voileM;j++)for(let i=0;i<=voileN;i++){
   const u=i/voileN,v=j/voileM,ang=(u*2-1)*(P-(.78+.34*v)*v),h=14*(j*(voileN+1)+i)
   tableOfAngles(veil,h,ang<0?ang+P:ang-P)
   veil[h+12]=s(3.5*ang);veil[h+13]=c(3.5*ang)
}
ylFlow(voileN,voileM,'gauze',0xfff6ff,(u,v,a,t,run,k)=>{
   const h=14*(Math.round(v*voileM)*(voileN+1)+Math.round(u*voileN))
   const height=v*(.977-.042*v*(veil[h+12]*gauzeC+veil[h+13]*gauzeS))
   ylPanel(veil,h,height,a,run,2,null)
});
for(let sign of [-1,1]){
  // A soft shoulder stole and a second, narrow veil. Phase-offset arcs keep the two edges apart.
  for(let layer=0;layer<(rich?2:1);layer++){
    const cols=rich?(layer?5:9):5,rows=rich?(layer?36:48):29
    const spans=new Float64Array((rows+1)*(cols+1)*2)
    for(let j=0;j<=rows;j++){
       const v=j/rows,scale=.76+.27*s(P*v)
       for(let i=0;i<=cols;i++){
          const u=i/cols,h=2*(j*(cols+1)+i)
          spans[h]=(u-.5)*(layer?.067:.147-.049*v)*scale
          spans[h+1]=.011*c(3.2*P*u-3.4*v)*s(P*v)
       }
    }
    let vTwist=0,uTwist=0,tilt=0,side=0,up=0,depth=0,amount=0,base=0
    ylFlow(cols,rows,layer?'gauze':'ribbon',layer?0xe5d9ff:0xfff8ff,(u,v,a,t,run,k,wind)=>{
      if(!u){
         const phase=t*1.57-sign*.58+layer*.92,theta=2*P*v+.61*sign
         const twist=.83*s(theta*1.27-phase)+.38*sign+.44*layer
         side=.223+(.276+.043*layer)*s(P*.906*v)+.083*s(theta*1.15+phase)*v+.087*k+.046*wind
         const trail=v*(.749+.657*run+.174*k+.101*wind+.103*layer)
         up=Math.max(.11,pelvis.position.y+.511-(.804-.142*k-.159*wind-.071*run)*v
           +.067*s(theta*1.47-phase)+.052*s(phase+v*4)*v-.067*layer*v)
         depth=.147-trail+.082*s(theta*1.37+phase)
         tilt=s(theta);amount=1-smooth(v*5.19);vTwist=c(twist);uTwist=s(twist)
         base=Math.round(v*rows)*(cols+1)
      }
      const adr=2*(base+Math.round(u*cols)),w=spans[adr],flutter=spans[adr+1]
      a.set(sign*(side+w*vTwist),up+w*uTwist+flutter,depth-w*tilt+.071*layer+.016*flutter)
      if(amount)a.lerp(shoulder(sign*(.153+.063*u),.515+.026*s(u*P),.014-.047*u),amount)
    });
    cloth[cloth.length-1].skirtLayer=-1
  }
  // Near shoulder: a transparent pleated fold connecting the wrap to the free veils.
  if(rich)ylFlow(9,21,'gauze',0xf4efff,(u,v,a,t,run,k,wind)=>{
    const x=.138+.136*s(P*.882*v)+.034*v+.012*s(5*v+t*1.96)*v;
    const y=.518-.216*v*v+.042*s(P*v)+.016*c(2*P*u+v)*v;
    const z=.089*s(P*v)+.032-.038*v*v+.111*(u-.5)-.032*v*v*run-.021*wind*v;
    const top=shoulder(sign*x,y+.038*(u-.5),z);
    a.copy(top)
  });
  if(rich)cloth[cloth.length-1].skirtLayer=-1
}
  }else{
    // Two torn rice-silk falls with ink bamboo. Roots sit below the feather layer. The textile
// texture is a local canvas atlas and the feathered brush strokes share its normal/roughness data.
const snInk=(()=>{
  let base
  if(!options.patterns){
  const cv=document.createElement('canvas');cv.width=rich?512:256;cv.height=rich?1024:512;
  const ctx=cv.getContext('2d',options.deferAtlas?{willReadFrequently:true}:undefined);if(!rich)ctx.scale(.5,.5);
  let seed=107821;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const stroke=(path,w,clr)=>{
    ctx.beginPath();ctx.moveTo(...path[0]);
    for(let j=1;j<path.length;j++)ctx.quadraticCurveTo(...path[j]);
    ctx.strokeStyle=clr;ctx.lineWidth=w;ctx.stroke()
  };
  function leaf(x,y,rot,l,w){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);
    ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-w,.25*l,-.64*w,.68*l,.6*w,l);
    ctx.bezierCurveTo(.62*w,.58*l,1.1*w,.26*l,0,0);
    ctx.fillStyle=rnd()>.5?'#242332da':'#3a3741d2';ctx.fill();
    stroke([[0,0],[.06*w,l*.58,.51*w,l*.96]],.95,'#ac9d8d8c');
    ctx.restore()
  }
  for(let j=0;j<2;j++){
    ctx.save();ctx.translate(j*256,0);ctx.beginPath();ctx.rect(0,0,256,1024);ctx.clip();
    const wash=ctx.createLinearGradient(0,0,0,1024);
    for(let [k,col] of [[0,'#968b83'],[.28,'#cfc1b1'],[.59,'#c4b4a0'],[.91,'#d8cdb9'],[1,'#a49486']])wash.addColorStop(k,col);
    ctx.fillStyle=wash;ctx.fillRect(0,0,256,1024);
    for(let i=0;i<2400;i++){
      let x=rnd()*256,y=rnd()*1024;
      ctx.fillStyle=i%3?'#4131341c':'#dfd8c730';ctx.fillRect(x,y,.6+rnd(),1+rnd()*13)
    }
    for(let i=0;i<512;i++)stroke([[0,2*i],[132,2*i+.5,256,2*i+1]],.93,'#72544519');
    for(let x of [7,11,245,249])stroke([[x,0],[x+1,550,x,1024]],1.4,'#624e4688');
    for(let i=0;i<6;i++){
      let dir=i%2===0?1:-1,xt=i%2===0?0:256,yt=108+i*166+61*j+22*rnd();
      ctx.save();ctx.translate(xt,yt);ctx.scale(dir,1);
      ctx.globalAlpha=.67+.2*rnd();
      let slope=i%3===0?.42:-.3;
      for(let d of [-2,0,3])stroke([[0,d],[72,21+d,164,164*slope+d],[197,173*slope,247,260*slope+2*d]],d?1.3:3.3,'#49404ae5');
      for(let k=1;k<=3;k++){
        let x=39+k*34,y=slope*(x-30),x1=x+36,y1=y+(k%2?58:-35);
        stroke([[x,y],[x+7,y+13,x1,y1]],2.4,'#46404ae3');
        for(let l=0;l<4;l++)leaf(x1+rnd()*5,y1-8*rnd(),(k%2?0:P)-.83+l*.6+rnd()*.39,42+46*rnd(),4+6*rnd())
      }
      ctx.restore()
    }
    ctx.restore()
  }
  base=new T.CanvasTexture(cv);base.colorSpace=T.SRGBColorSpace;
  }
  const silk=wovenMaterial(base,true);base=silk.map;silk.name='沈砚 · 墨竹绢';base.name='墨竹与茶染';
  silk.normalMap.name='绢布织纹';silk.roughnessMap.name='墨迹粗糙度';
  silk.metalness=.06;silk.roughness=1;silk.normalScale.setScalar(.41);return silk
})();
for(let j=0;j<2;j++){
  const n=rich?18:10,m=rich?42:25,side=j?1:-1,span=j?1.108:1.268;
  const rollU=new Float64Array((n+1)*5),hems=new Float64Array(n+1)
  const strip=new Float64Array((m+1)*4)
  for(let i=0;i<=n;i++){
     const u=i/n,q=2*u-1,h=i*5
     rollU[h]=q;rollU[h+1]=s(q*4.16);rollU[h+2]=c(q*4.16)
     rollU[h+3]=s(q*8);rollU[h+4]=c(q*8)
     hems[i]=.009*s(34*u+.94*j)+.005*c(107*u+j)+.018*q*q-.053*q*side
  }
  for(let i=0;i<=m;i++){
     const v=i/m
     strip[i*4]=(.067+.013*c(v*2.77-.73)-.004*j)*(.67+.31*smooth(v*3.7))*(1+.14*v)
     strip[i*4+1]=.071*s(P*v)
     strip[i*4+2]=v>.91?smooth((v-.91)*11.4):0
     strip[i*4+3]=span*v
  }
  let bandX=0,bandY=0,bandZ=0,stretch=0,strain=0,angleC=0,angleS=0
  let tiltA=0,tiltB=0,tiltC=0,tiltD=0,hem=0
  sheet(n,m,(u,v)=>v>.976?0xaf9f8b:j?0xc0b7b0:0xd4cbc4,0,snInk,(u,v,pt,t,run,k,wind)=>{
    if(!u){
       const h=Math.round(v*m)*4
       const phase=t*1.88+j*.89-4.81*v,angle=.54*s(phase)+.28*c(2.73*v+t*2.6)-.21-.19*side
       const swing=.076*s(phase)+.016*c(t*2.4-7.3*v),lift=.061*s(phase+.45)+.038*s(1.8*phase)
       const drag=sat(run+.71*wind),r=strip[h+3]
       const x=r*(-.264+.112*side-.045*c(t*1.2)-.065*wind)+swing*v
       const y=r*(-.857+.36*drag+.19*k+.035*side)+v*lift-strip[h+1]
       const z=r*(-.443-.385*drag-.17*k)+v*.054*s(phase-.84)
       const root=shoulder(-.151+side*.048,.453-.024*j,-.144-.015*j)
       bandX=root.x+x;bandY=root.y+y;bandZ=root.z+z
       angleC=c(angle);angleS=s(angle);stretch=strip[h];hem=strip[h+2]
       strain=.63+.37*v
       tiltA=c(phase*.61);tiltB=s(phase*.61)
       tiltC=c(-3*v+t);tiltD=s(-3*v+t)
    }
    const i=Math.round(u*n),h=i*5,cross=stretch*rollU[h]
    const roll=(.014*(rollU[h+1]*tiltA+rollU[h+2]*tiltB)+.006*(rollU[h+4]*tiltC-rollU[h+3]*tiltD))*strain
    pt.set(bandX+cross*angleC+.46*roll,Math.max(.044,bandY+hems[i]*hem+.38*cross*angleS+roll),
       bandZ-cross*angleS-roll)
  });
  const part=cloth[cloth.length-1].b,b=batch(part,snInk);part.name=j?'墨竹短绢':'墨竹长绢';
  for(let v=0;v<=m;v++)for(let i=0;i<=n;i++){
    let p=(v*(n+1)+i)*2;
    b.u[p]=(.5*j+.008+.484*i/n);b.u[p+1]=.995-.99*v/m
  }
}
  
  }

  const prop=group(F?chest:arms[0].hand,0,F?.265:-.082,F?.42:0);
  if(!F){
    cable(prop,[[0,0,-.29],[0,0,.14]],.018,0x232133,8);
    orb(prop,0,0,.126,.073,.021,.028,gold);
    orb(prop,0,0,-.276,.026,.025,.043,gold);
    for(let j=0;j<7;j++)orb(prop,0,0,-.184+j*.036,.02,.02,.005,gold,6);
    surface(prop,4,8,(_,v,x)=>x%2?0xb7e8ff:0x4b6396,(u,v)=>{
      let h=u*P*2,r=1-Math.pow(v,8);
      return [.033*r*s(h),.012*r*c(h),.14+1.08*v]
    },0,glow);
    rope(prop,[[.03,.001,.173,.004],[.034,.002,.87,.004],[.001,.001,1.231,.001]],0xefffff,4,glow)
  }else{
    orb(prop,0,0,0,.054,.068,.054,0xbbfdff,8,glow);
    for(let i=0;i<4;i++)loop(prop,.046*s(P*i/2),.046*c(P*i/2),0,.041,.042,.003,ice,'xy',glow);
    loop(prop,0,0,0,.132,.132,.003,0x8eefff,'xy',glow)
  }
  for(const [b,sets] of buckets)for(const [mt,bucket] of sets){
    const {p,k,u,ind}=bucket;
    const mesh=new T.Mesh(attributes(new T.BufferGeometry(),p,k,u,ind),mt);
    mesh.castShadow=mt===fabric;mesh.receiveShadow=true;
    b.add(mesh)
  }
  buckets.clear();
// Three independent expression channels. Shape keys are local to the face and work in the wire pass.
  if(rich){
    const keys=['微笑','凝眉','开口']
    for(let part of headMeshes.children){
      if(part.material!==skinSurface&&part.material!==softShade||part.geometry.morphAttributes.position)continue
      let geo=part.geometry,src=geo.getAttribute('position'),dst=keys.map(name=>{let a=src.clone();a.name=name;return a})
      part.name=part.material===skinSurface?'面部轮廓 · 表情':'唇线与眉形'
      for(let i=0;i<src.count;i++){
        let x=src.getX(i)*1000,y=src.getY(i)*1000,z=src.getZ(i)*1000
        if(z<40||y>176)continue
        let a=abs(x),side=x>0?1:-1,mask=ss(40,69,z),q=mn(1,a/mouthW),v=y-lipLine(x)
        const corner=oval(a,v,22,.0,14,13),brow=oval(a,y,26,(F?147.8:151)+1.6*s(a*.075),27,9),innerBrow=oval(a,y,15,F?145.5:146.9,16,9)
        const cheek=oval(a,y,41,99,21,21)
        let smile=mask*corner*(F?1.1:1)*(x<0?.79:1.11)
        const move=(j,dx,dy,dz)=>dst[j].setXYZ(i,(x+dx*mask)*.001,(y+dy*mask)*.001,(z+dz*mask)*.001)
        move(0,side*smile*2.28,smile*3.67+.68*cheek+brow*(x>0?1.59:.62),-.74*smile+.92*cheek)
        move(1,-side*ss(0,10,a)*innerBrow*1.35,-3.18*innerBrow+1.72*oval(a,y,53,F?149.5:151.8,16,8)-1.36*corner,innerBrow*.48-.69*corner)
        if(y>82||a>68)continue
        const rim=part.material===softShade
        let lower=1-ss(-.58,.72,v),w=mx(0,1-q*q),gap=pow(w,1.14),mouth=ga(v,0,11)*gap
        // Open the jaw while leaving the corners pinned. Lip contour uses a finer mesh than the surrounding skin.
        if(rim&&abs(v)<2)lower=sat(.5-v/(.39+.72*w))
        const jaw=ss(70,47,y)*ss(67,13,a)
        let open=mouth*mix(1.56,-4.93,lower)-3.27*jaw*(1-.71*mouth)
        move(2,-side*.89*corner,open,-.74*jaw+.33*mouth+(rim&&abs(v)<1.2?.37*gap:0))
      }
      geo.morphAttributes.position=dst
      geo.morphAttributes.normal=dst.map(a=>{
        let g=new T.BufferGeometry();g.setAttribute('position',a);g.setIndex(geo.index);g.computeVertexNormals()
        return g.getAttribute('normal')
      })
      part.updateMorphTargets()
      renderUpdates.push((t,dt,state)=>{
        const smile=sat(state.smile||0),focus=sat(state.focus||0)
        part.morphTargetInfluences[0]=smile
        part.morphTargetInfluences[1]=focus
        part.morphTargetInfluences[2]=sat(state.say||0)
      })
    }
    renderUpdates.push((t,dt,state)=>{
      if(state.nod)head.rotation.x+=state.nod
      if(state.tilt)head.rotation.z+=state.tilt
    })
  }
// Soft palate, a narrow enamel edge and lower lip wetness only appear when the mouth opens.
  if(rich){
    const inset={p:[],k:[],ind:[],u:[]}
    grid(inset,72,8,(u,v)=>{
      const x=(u-.5)*38.9,ax=abs(x),w=mx(0,1-(ax/mouthW)**2)
      let y=lipLine(x)+(.39+.72*w)*(.136+v*.298)
      let shade=(v>.85?.29:.71+.22*s(P*v))*(.38+.62*ga(x,0,13))*(.894+.11*abs(s(x*.452)))
      return [x,y,faceZ(x,y)-1.023,0xeedbd3,shade]
    })
    const arch=attributes(new T.BufferGeometry(),inset.p,inset.k,inset.u,inset.ind)
    const pos=arch.getAttribute('position'),morph=['微笑','凝眉','开口'].map(n=>{let p=pos.clone();p.name=n;return p})
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)*1000,y=pos.getY(i)*1000,z=pos.getZ(i)*1000,v=y-lipLine(x),a=abs(x),side=x<0?-1:1
      const w=mx(0,1-(a/mouthW)**2),corner=oval(a,v,22,0,14,13),sm=corner*(F?1.1:1)*(x<0?.79:1.11)
      const k=pow(w,1.14),low=sat(.5-v/(.39+.72*w)),jaw=ss(70,47,y)*ss(67,13,a)
      morph[0].setXYZ(i,.001*(x+side*sm*2.28),.001*(y+sm*3.67),.001*(z-.74*sm))
      morph[1].setXYZ(i,.001*x,.001*(y-1.36*corner),.001*(z-.69*corner))
      morph[2].setXYZ(i,.001*(x-side*.89*corner),.001*(y+k*mix(1.56,-4.93,low)-3.27*jaw*(1-.71*k)),.001*(z+2.124-.74*jaw+.33*k+.37*w))
    }
    arch.morphAttributes.position=morph
    arch.morphAttributes.normal=morph.map(p=>{
      const g=new T.BufferGeometry();g.setAttribute('position',p);g.setIndex(arch.index);g.computeVertexNormals();return g.attributes.normal
    })
    const enamel=new T.Mesh(arch,new T.MeshStandardMaterial({vertexColors:true,roughness:.376,side:T.DoubleSide}))
    enamel.name='齿弧 · 发声';enamel.material.name='齿弧';headMeshes.add(enamel)
    renderUpdates.push((t,dt,state)=>{
      const weights=enamel.morphTargetInfluences
      weights[0]=sat(state.smile||0);weights[1]=sat(state.focus||0);weights[2]=sat(state.say||0)
    })
  }
  // Local upper-face, lip articulation and unilateral blinks. All are actual geometric shape keys.
  if(rich){
    const keys=['提眉左','提眉右','抿唇','收圆','嘴角下压']
    for(const ob of headMeshes.children){
      if(!ob.morphTargetInfluences||!ob.morphTargetInfluences.length)continue
      const geo=ob.geometry,position=geo.attributes.position,normal=geo.attributes.normal,mo=geo.morphAttributes
      if(ob.name==='眼睑 · 眨眼'){
        mo.position[0].name='Blink'
        for(let side of [1,-1]){
          const shape=position.clone(),n=normal.clone()
          shape.name=side>0?'左眨眼':'右眨眼'
          for(let k=0;k<position.count;k++)if(position.getX(k)*side>0){
            shape.copyAt(k,mo.position[0],k);n.copyAt(k,mo.normal[0],k)
          }
          mo.position.push(shape);mo.normal.push(n)
        }
        ob.updateMorphTargets()
        renderUpdates.push((t,dt,state)=>{
           const a=ob.morphTargetInfluences,r=1-sat(a[0])
           a[1]=sat(state.winkL||0)*r;a[2]=sat(state.winkR||0)*r
        })
        continue
      }
      const dental=ob.name==='齿弧 · 发声',mouth=ob.name==='唇线与眉形'
      const begin=dental?2:0
      for(let k=begin;k<keys.length;k++){
        const p=position.clone();p.name=keys[k]
        for(let i=0;i<position.count;i++){
          const x=position.getX(i)*1000,y=position.getY(i)*1000,z=position.getZ(i)*1000
          if(z<33||y>184||k<2&&y<121||k>=2&&y>106)continue
          const a=abs(x),sign=x<0?-1:1,mask=ss(33,68,z)
          let dx=0,dy=0,dz=0
          if(k<2){
            const active=ss(-3,6,(k===0?1:-1)*x)
            const arch=oval(a,y,31,(F?146.1:148.7)+.112*(a-24),28,13.1)*active
            const corner=oval(a,y,49,(F?145.2:147.9)+.083*a,13.8,11.2)*active
            dx=sign*.43*arch;dy=5.23*arch+1.16*corner;dz=-.29*arch+.47*corner
          }else{
            const v=y-lipLine(x),q=ss(0,4.1,a)
            const crown=oval(a,v,0,0,23,10.94),corner=oval(a,v,23.45,.04,14.84,13.28)
            const low=oval(a,v,0,-4.7,27.3,5.82)
            if(k===2){
              dx=sign*(.93*corner+.53*q*crown);dy=-.288*v*crown+.68*low-.19*corner
              dz=-1.17*crown-.54*low-.36*corner+(dental?-.69:0)
            }else if(k===3){
              const pursed=oval(a,v,5,0,27.9,14.91)
              dx=-x*.266*pursed-2.489*sign*corner*q;dy=.169*v*pursed-.78*corner
              dz=3.33*pursed-.88*corner+(dental?-.06:0)
            }else{
              dx=.41*sign*corner*q;dy=-4.69*corner+.42*crown-.36*low
              dz=-.91*corner+.68*low
            }
          }
          p.setXYZ(i,(x+mask*dx)*.001,(y+mask*dy)*.001,(z+mask*dz)*.001)
        }
        const g=new T.BufferGeometry();g.setAttribute('position',p);g.setIndex(geo.index);g.computeVertexNormals()
        mo.position.push(p);mo.normal.push(g.attributes.normal)
      }
      ob.updateMorphTargets()
      renderUpdates.push((t,dt,state)=>{
        const m=ob.morphTargetInfluences,sm=sat(state.smile||0),sx=sat(state.say||0)
        const v=dental?3:5
        if(!dental){
          m[3]=sat(state.browL||0)
          m[4]=sat(state.browR||0)
        }
        m[v]=sat(state.pressLips||0)*(1-sx)
        m[v+1]=sat(state.roundLips||0)*(1-sm*.53)
        m[v+2]=sat(state.sad||0)*(1-sm)
      })
    }
  }
  for(const piece of cloth){
    const model=piece.b.children[0];model.frustumCulled=false;
    piece.geo=model.geometry;piece.geo.attributes.position.setUsage(T.DynamicDrawUsage)
  }
  // Performance controller. All poses are evaluated in character space with the existing actor
  // transform responsible for displacement. Angles are radians, distances are metres.
  const actorSide=a=>a<0?'_R':'_L'
  base.name='Character';pelvis.name='Hips';chest.name='Spine'
  for(const leg of legs){
    const id=actorSide(leg.a)
    leg.thigh.name='UpperLeg'+id;leg.shin.name='LowerLeg'+id;leg.foot.name='Foot'+id
    leg.goal=V();leg.knee=V();leg.sole=V();leg.hip=V();leg.tip=V();leg.stocking=V()
  }
  for(const {a,arm,elbow,hand} of arms){
    const id=actorSide(a)
    arm.name='UpperArm'+id;elbow.name='Forearm'+id;hand.name='Hand'+id
  }
  for(let j=0;j<panels.length;j++)panels[j].panel.name='CoatPanel_'+String(j+1).padStart(2,'0')
  if(!F){prop.position.set(.0409,-.0806,0);prop.quaternion.identity()}
  const v0=V(),ikA=V(),ikB=V(),ikY=V(),ikZ=V(),ikX=V(),guide=V(),goal=V()
  const localBasis=new T.Matrix4(),jointRot=new T.Quaternion(),parentRot=new T.Quaternion(),effectorRot=new T.Quaternion(),ang=new T.Euler()
  const clip=(x,a,b)=>Math.max(a,Math.min(b,x)),angDist=(x,y)=>Math.atan2(s(y-x),c(y-x))
  const radial=(v,base,sigma)=>Math.exp(-((v-base)**2)/(sigma*sigma))
  const basisQuat=(out,x,y,z)=>out.setFromRotationMatrix(localBasis.makeBasis(x,y,z))
  // The bend plane is constructed analytically, so changing the hip or torso never breaks a planted reach.
  function twoBone(target,pole,longA,longB,bend,output){
    const distance=clip(target.length(),Math.abs(longA-longB)+.001,longA+longB-.0002)
    ikA.copy(target).normalize()
    ikB.copy(pole).addScaledVector(ikA,-pole.dot(ikA))
    if(ikB.lengthSq()<.000001){ikB.set(0,1,0);ikB.addScaledVector(ikA,-ikB.dot(ikA))}
    ikB.normalize()
    const along=(longA*longA-longB*longB+distance*distance)/(2*distance)
    const ortho=Math.sqrt(Math.max(0,longA*longA-along*along))
    ikY.copy(ikA).multiplyScalar(-along).addScaledVector(ikB,-ortho).normalize()
    ikX.crossVectors(ikB,ikA).normalize().multiplyScalar(bend)
    ikZ.crossVectors(ikX,ikY).normalize()
    basisQuat(output,ikX,ikY,ikZ)
    return bend*Math.acos(clip((distance*distance-longA*longA-longB*longB)/(2*longA*longB),-1,1))
  }
  function lowerBody(leg){
    const {a,thigh,shin,foot}=leg
    parentRot.copy(pelvis.quaternion).invert()
    goal.copy(leg.goal).sub(pelvis.position).applyQuaternion(parentRot).sub(thigh.position)
    guide.set(a*(F?.128:.224)+leg.pole,.044,1).applyQuaternion(parentRot)
    const flex=twoBone(goal,guide,.44,.428,1,jointRot)
    thigh.quaternion.copy(jointRot)
    shin.rotation.set(flex,0,0)
    effectorRot.setFromEuler(ang.set(leg.pitch,leg.yaw,leg.bank,'YXZ'))
    foot.quaternion.copy(shin.quaternion).invert().multiply(jointRot.copy(thigh.quaternion).invert()).multiply(parentRot).multiply(effectorRot)
    leg.knee.set(0,-.44,0).applyQuaternion(thigh.quaternion).add(thigh.position)
    leg.sole.set(0,-.428,0).applyQuaternion(shin.quaternion).applyQuaternion(thigh.quaternion).add(leg.knee)
    leg.stocking.copy(leg.knee).lerp(leg.sole,.55).applyQuaternion(pelvis.quaternion).add(pelvis.position)
    leg.tip.set(0,-.035,.198).applyQuaternion(effectorRot).add(leg.goal)
    thigh.visible=true
  }
  // Hand targets are expressed relative to the chest. Elbows bend away from the torso.
  function reachFor(actor,weight,x,y,z,ix,iy,iz,palmUp){
    if(weight<.00001)return
    const {a,arm,elbow,hand}=actor
    goal.set(x,y,z).sub(arm.position)
    guide.set(.78*a,-1,-.176)
    const flex=twoBone(goal,guide,.314,.273,-1,jointRot)
    arm.quaternion.slerp(jointRot,weight)
    effectorRot.setFromEuler(ang.set(flex,0,-.035*a,'XYZ'))
    elbow.quaternion.slerp(effectorRot,weight)
    parentRot.copy(jointRot).multiply(effectorRot)
    ikY.set(-ix,-iy,-iz).normalize()
    // The dorsal surface faces away from the body during speech and inward around the light when casting.
    ikX.set(a*(palmUp?.91:.46),palmUp?-.84:.08,palmUp?-.16:.97).multiplyScalar(a)
    ikX.addScaledVector(ikY,-ikX.dot(ikY)).normalize()
    ikZ.crossVectors(ikX,ikY).normalize()
    basisQuat(effectorRot,ikX,ikY,ikZ)
    effectorRot.premultiply(parentRot.invert())
    hand.quaternion.slerp(effectorRot,weight)
  }
  function dressContact(v,leg,motion,skirtLayer){
    // A soft envelope around the ankle, toe and lower shin preserves overlapping skirt layers.
    const lower=leg.goal,upper=leg.stocking,toe=leg.tip
    const top=Math.max(upper.y,lower.y,toe.y)+.21
    if(v.y>top)return
    const h=sat((v.y-lower.y)/Math.max(.047,upper.y-lower.y))
    const x=mix(lower.x,upper.x,h),z=mix(lower.z,upper.z,h)
    const r=Math.abs(v.x-x),front=v.z>-.016
    if(r>.31)return
    const fade=smooth((top-v.y)/.24)
    const toeZone=smooth((Math.max(lower.y,toe.y)+.134-v.y)/.157)
    const edge=skirtLayer*.018
    const skin=front?Math.max(z+.078,mix(z+.078,toe.z+.046,toeZone))+edge:Math.min(z-.083,lower.z-.089)-edge
    const pressure=front?skin-v.z:v.z-skin
    if(pressure<=0)return
    const radial=smooth((.286-r)/.206)*smooth((Math.abs(v.z)+.043)/.142)
    const bend=pressure*fade*radial*motion
    v.z+=front?bend:-bend
    v.y+=Math.min(.046,bend*.154)*fade
  }
  let walk=0,kneel=0,run=0,momentum=0,wasX=0,wasZ=0,drift=0,wasYaw=0,lean=0,active=0,previousJump=0,airStart=.74,lastMove=''
  // Shen's stride is distance driven. Only the live controller remembers a planted
// boot. Preview and glTF sampling are independent of previous scrubbing positions.
  const planted=legs.map(()=>({held:false,x:0,z:0,yaw:0,release:0,dx:0,dz:0}))
  let surge=0,restTime=0,lastPace=0,wasStepping=false
  const shenDrive=(ctx)=>{
    const {procedural,action,moving,dt,driver,meters,gaitAmount,pace,run,cycle,contact,jump,landing,u,tuck,land,rebound,lean}=ctx
    const free=moving||action==='idle'
    const actual=procedural&&driver!==root
    if(actual&&dt>0){
      const velocity=moving&&dt>0?sat(meters/(4.6*dt)):0
      surge=clip(surge*Math.exp(-dt*13.4)+(velocity-lastPace),-1,1)
      lastPace=velocity
      if(!free)surge=0
      if(!moving&&wasStepping&&free)restTime=.159
      else if(!free||moving)restTime=0
      else restTime=Math.max(0,restTime-dt)
      wasStepping=moving
    }else if(!actual){surge=restTime=lastPace=0;wasStepping=false}
    const g=free?gaitAmount:0
    const phase=2*P*(cycle-contact*.5)
    // The pelvis reaches forward with the leading leg. Shoulder torque and
    // elbows follow on their own curves, with the head stabilized separately.
    const yaw=s(phase+.049)*g
    const arm=s(phase-.173)*g
    const roll=c(phase)*g
    const bob=-c(2*phase-.13)*g
    const pulse=(a,b,c,d)=>smooth((u-a)/(b-a))*(1-smooth((u-c)/(d-c)))
    const push=jump?pulse(.018,.108,.155,.345):0
    const open=jump?pulse(.49,.716,.814,1):0
    const brace=landing?pulse(0,.271,.31,.942):0
    const lag=landing?pulse(.036,.37,.442,1):0
    const stop=restTime>0?s( P*restTime/.159):0
    const torsion=(.083+.068*pace)*yaw
    const bank=(.041-.012*pace)*roll
    const turn=clip(lean,-3.45,3.45)*g
    const r=run
    const counter=(.19+.14*pace)*(-s(phase-.094)*g)
    const drift=Math.max(-.63,surge)*(.5+.5*g)
    function pelvisLead(){
      if(free){
        pelvis.rotation.y+=torsion-.139*ctx.gait
        pelvis.rotation.z+=bank+.035*ctx.sine*r-.012*turn
        pelvis.position.z+=.014*yaw+.027*drift+.024*stop
        pelvis.position.x+=.006*roll+.008*turn
        pelvis.position.y+=(-.016+.004*pace)*g-.018*Math.abs(drift)-.042*stop
      }
      if(jump){
        pelvis.position.y+=.033*push+.045*open
        pelvis.position.z+=.034*push-.023*open
        pelvis.rotation.y+=.051*tuck+.07*open
      }
      if(landing){
        pelvis.position.z-=.027*brace
        pelvis.position.y+=.032*land-.035*brace+.007*rebound
      }
    }
    function footTrack(leg,a,ph,q,lift,x,y,z){
      if(jump){
        // Trailing heel rolls up first, leading knee drives high, then both
        // legs lengthen on descent before touching down at the stance width.
        const trail=a<0
        const flex=(trail?.18:.086)*push+(trail?.109:.246)*open
        const old=leg.pitch
        leg.pitch+=flex
        y+=.087*(c(leg.pitch)-c(old))+.219*(s(leg.pitch)-s(old))
        z+=trail?-.048*push+.109*open:.077*tuck-.041*open
        y+=trail?.033*tuck-.023*open:.069*tuck-.063*open
        y=Math.max(y,.087*c(leg.pitch)+.219*s(leg.pitch)+Math.abs(leg.bank)*.066)
        leg.pole+=a*(.047*tuck+.063*open)
      }
      if(landing)x-=a*.029*land
      if(free){
        // Faster heel recovery, followed by a longer knee drive and a soft
        // extension into heel strike. The stance interval is unchanged.
        const back=smooth(q/.271)*(1-smooth((q-.177)/.354))
        const front=smooth((q-.334)/.389)*(1-smooth((q-.701)/.299))
        const strideLift=(.017+.054*pace)*back-(.008+.021*pace)*front
        y+=g*strideLift
        z+=g*pace*(-.046*back+.064*front)
        x+=a*.013*g*back
        leg.pole+=a*g*(.046*back-.087*front)
      }
      const lock=planted[a<0?0:1]
      if(actual&&free&&(moving||restTime>0)&&meters<.39){
        const theta=driver.rotation.y,sn=s(theta),cs=c(theta)
        const inContact=moving?ph<=contact:lock.held
        if(inContact&&!lock.held){
          lock.held=true
          lock.x=driver.position.x+x*cs+z*sn
          lock.z=driver.position.z+z*cs-x*sn
          lock.yaw=theta+leg.yaw
          lock.release=0
        }
        if(lock.held){
          const dx=lock.x-driver.position.x,dz=lock.z-driver.position.z
          const goalX=dx*cs-dz*sn,goalZ=dx*sn+dz*cs
          const goalYaw=angDist(theta,lock.yaw)
          // Release on a pivot so the legs never cross. Blend the correction
          // out under the returning heel, rather than snapping to the curve.
          if(!inContact||Math.abs(goalYaw)>.65||goalX*a<.037||Math.abs(goalX)>.32||Math.abs(goalZ)>.496){
            lock.held=false;lock.release=1
          }else{
            lock.dx=goalX-x;lock.dz=goalZ-z
            const keep=moving?1:smooth((restTime-.013)/.124)
            x+=keep*lock.dx;z+=keep*lock.dz
            leg.yaw=mix(leg.yaw,goalYaw,keep)
            if(!moving)y+=.044*s(P*keep)
          }
        }
        if(!lock.held&&lock.release>0){
          lock.release=Math.max(0,lock.release-dt*8.8)
          const keep=smooth(lock.release)
          x+=lock.dx*keep;z+=lock.dz*keep
        }
      }else if(dt>0||!actual){
        lock.held=false;lock.release=0
      }
      if(actual&&free&&!moving&&restTime>0&&!lock.held){
        // Finish the airborne step before widening back into the ready pose.
        // Keep the previous takeoff point fixed throughout this recovery.
        if(!lock.end){
          lock.end=leg.goal.clone()
          lock.endPitch=lock.prevPitch||0
          lock.endBank=lock.prevBank||0
        }
        const v=1-restTime/.159,f=smooth(v)
        const distance=Math.hypot(lock.end.x-x,lock.end.z-z)
        x=mix(lock.end.x,x,f);z=mix(lock.end.z,z,f)
        leg.pitch=mix(lock.endPitch,leg.pitch,f)
        leg.bank=mix(lock.endBank,leg.bank,f)
        const floor=.087*c(leg.pitch)+(leg.pitch>0?.219:-.074)*s(leg.pitch)+Math.abs(leg.bank)*.066
        y=Math.max(floor,mix(lock.end.y,y,f)+Math.min(.046,distance*.148)*s(P*v))
      }else lock.end=null
      lock.prevPitch=leg.pitch;lock.prevBank=leg.bank
      leg.goal.set(x,y,z)
    }
    function spine(){
      if(free){
        const turnY=counter+.304*ctx.gait
        chest.rotation.y+=turnY
        chest.rotation.z+=.059*roll-.043*ctx.gait-.019*turn
        chest.rotation.x+=.059*pace*g+.018*bob+.177*drift+.086*stop
        head.rotation.y-=.78*turnY+.51*(torsion-.139*ctx.gait)
        head.rotation.x-=.054*pace*g+.017*bob+.111*drift+.067*stop
        head.rotation.z-=.062*roll+.009*turn
        tail.rotation.x+=.046*bob+.088*stop
      }else if(jump){
        chest.rotation.y-=.614*tuck
        head.rotation.y+=.529*tuck
        chest.rotation.x+=.119*push-.163*open
        head.rotation.x-=.118*push-.069*open
        chest.rotation.z+=.081*tuck+.052*open
        tail.rotation.x+=.118*open
      }else if(landing){
        chest.rotation.x+=.269*brace-.209*land+.054*lag
        head.rotation.x+=.137*lag-.106*brace
        tail.rotation.x+=.208*lag-.097*land
      }
    }
    function armsFollow(actor){
      const {a,arm:upper,elbow,hand}=actor
      const primary=a<0
      if(free){
        const leading=-a*arm
        const wave=leading*(primary?.722:.904)*(.45+.55*pace)
        const current=-a*ctx.gait
        upper.rotation.x+=wave-.824*current-.071*drift+.186*stop
        upper.rotation.z+=a*(.041*g+.077*stop-.057*leading)
        elbow.rotation.x+=.298*leading-.174*current+.085*stop
        hand.rotation.x+=.066*leading
      }else if(jump){
        upper.rotation.x+=(primary?-1.067:1.832)*tuck+(primary?.318:-.248)*open
        upper.rotation.z-=a*(.181*tuck-.181*open)
        elbow.rotation.x+=(primary?-.157:.188)*tuck+.16*open
      }else if(landing){
        upper.rotation.x+=(primary?.246:.381)*brace-.244*lag
        upper.rotation.z+=a*(.152*lag-.115*land)
        elbow.rotation.x-=.217*lag
      }
    }
    return {pelvisLead,footTrack,spine,armsFollow}
  }
  function tick(t,dt,state={}){
    let {action='idle',phase=0,speed=0}=state
    dt=Number.isFinite(dt)?clip(dt,0,.10):0
    t=Number.isFinite(t)?t:0;speed=sat(speed||0);phase=sat(phase||0)
    const u=phase,step=(x,y)=>smooth((u-x)/(y-x)),pulse=(i,m,o,e)=>step(i,m)*(1-step(o,e))
    const ult=action==='ult',heavy=action==='slash3',rise=action==='rise',air=action==='air',slash=action.startsWith('slash')
    const guard=action==='guard',dash=action==='dash',jump=action==='jump',landing=action==='land',injured=action==='hit'
    const strike=slash||rise||ult||air,sign=action==='slash2'?-1:1
    const w=strike?pulse(0,ult?.221:air?.229:.164,ult?.692:heavy?.614:.542,1):0
    // The authored silhouettes pass the on-screen arc at 33.5% of each clip.
    // Lead with the hips, delay the shoulders and let the hand carry on after contact.
    const combo=!F&&(slash||rise),second=action==='slash2'
    const cut=air?step(.089,.68):ult?step(.236,.609):combo?
        step(heavy?.151:second?.157:rise?.177:.169,heavy?.519:second?.513:rise?.493:.501):step(.176,.494)
    const prep=w*(1-cut),follow=w*cut,reach=w*pulse(.156,.324,.392,heavy?.711:.632)
    const load=combo?pulse(0,.128,.154,.315):0
    const drive=combo?pulse(.145,.292,.344,heavy?.618:.516):0
    const extend=combo?pulse(.198,.338,.382,heavy?.668:.556):0
    const carry=combo?pulse(.324,heavy?.565:.491,heavy?.648:.532,1):0
    const recover=combo?pulse(heavy?.548:.488,heavy?.757:.72,.798,1):0
    const lag=combo?pulse(.226,.396,.448,heavy?.753:.632):0
    const force=heavy?1.24:rise?.95:second?.942:1
    const transfer=(drive-.55*load)*force,catchUp=(lag-.64*carry)*sign
    const slide=guard||dash?pulse(0,guard?.108:.174,guard?.355:.526,1):0
    const hit=injured?pulse(0,.155,.25,1):0,down=action==='dead'?smooth(u):0
    if(air&&lastMove!=='air')airStart=lastMove==='jump'?Math.max(previousJump,.39):.64
    const soar=jump?pulse(.011,.286,.552,.99):air?mix(airStart,.91,step(0,.19))*(1-step(.19,.868)):0
    const land=landing?pulse(0,.212,.268,.925):0,rebound=landing?pulse(.38,.698,.73,1):0
    const tuck=soar*(.87+.13*s(P*u)),takeoff=jump?pulse(0,.037,.052,.162):0
    lastMove=action;previousJump=soar
    const driver=root.parent&&root.parent.isGroup?root.parent:root
    const dx=driver.position.x-wasX,dz=driver.position.z-wasZ,meters=Math.hypot(dx,dz)
    const yawDelta=clip(angDist(wasYaw,driver.rotation.y),-.23,.23)
    wasX=driver.position.x;wasZ=driver.position.z;wasYaw=driver.rotation.y
    const ease=1-Math.exp(-dt*18),moving=action==='run'||action==='walk'
    const pace=action==='walk'?0:smooth((speed-.31)/.64)
    const gaitTarget=smooth(speed/.288)*(1-Math.max(soar,w,slide,land,hit,down))
    active=state.motionAlpha!==undefined?sat(state.motionAlpha):mix(active,gaitTarget,1-Math.exp(-dt*22))
    kneel=state.kneel!==undefined?sat(state.kneel):mix(kneel,F&&action==='cast'?1:0,1-Math.exp(-dt*8.1))
    const gaitAmount=active*(1-kneel)*(1-.92*Math.max(soar,w,slide,land))
    run=gaitAmount*(.53+.47*pace)
    const strideMeters=mix((F?5.09:4.6)*.30*1.04,(F?5.09:4.6)*.634,pace)
    const stride=strideMeters/(F?.9:1),contact=mix(F?.493:.561,F?.226:.278,pace)
    const travel=meters<.79&&meters>.0001?meters:dt*speed*(F?5.09:4.6)
    const procedural=state.gaitPhase===undefined
    walk=procedural?walk+Math.min(.228,travel/strideMeters)*(moving?1:.15):state.gaitPhase
    const cycle=((walk%1)+1)%1
    const sine=s((cycle-contact*.5)*P*2),gait=-c(cycle*2*P)*run,rock=-c((cycle-contact*.5)*4*P)*gaitAmount
    const breathT=t*(F?1.64:1.94)+(F?.78:.09),breathe=.79*s(breathT)+.17*s(breathT*2+.48)+.09*c(1.11*t)
    const speech=state.close&&action==='idle'?1:sat(state.warmth||0),vowel=sat(state.say||0)
    const emphasis=speech*(.5+.5*s((F?2.11:1.74)*t+(F?1.31:.24)))
    const poised=F?0:state.calm?.027:1
    const ready=poised*(1-run)*(1-down)
    const twist=(cut-.518)*w*(heavy?2.06:rise?1.14:air?.84:ult?2.72:1.63)*sign
    const chestBeat=pulse(.095,.239,.29,.488)*w,push=reach*(heavy?1.14:1)
    const driveGoal=twist*.57-.23*slide-.05*run
    lean=mix(lean,(procedural&&dt>0?clip(yawDelta/dt,-4.1,4.1):0)*run,ease)
    const substeps=Math.max(1,Math.ceil(dt*54))
    for(let j=0;j<substeps;j++){
      const h=dt/substeps
      momentum+=(driveGoal-drift)*h*95
      momentum*=Math.exp(-9.4*h)
      drift+=momentum*h
    }
    const sternumY=.936-.061*ready-.019*gaitAmount-.054*run+.007*breathe*(1-.65*run)+(.017+.019*pace)*rock
    const sink=.034*prep+.072*push+.041*follow+.191*slide+.158*land-.019*rebound+.076*hit+.054*tuck+.061*takeoff
    const hipShift=(.022-.008*pace)*c((cycle-contact*.5)*P*2)*gaitAmount
    pelvis.position.set(hipShift+.047*twist+.033*slide+.013*ready*s(1.23*t)+.007*breathe,
      mix(sternumY-sink,.343+.004*breathe,kneel)-.602*down,
      -.059*prep+.099*push+.045*follow+.055*slide-.038*land-.014*hit)
    pelvis.rotation.set(.008*breathe,.139*gait+.238*twist-.144*slide-.172*tuck+.014*s(1.19*t)+.023*emphasis,
      -.035*sine*run+.016*ready+.031*slide,'YXZ')
    if(combo){
      pelvis.position.x+=sign*(-.038*load+.045*drive+.035*carry-.016*recover)
      pelvis.position.z+=-.037*load+.026*extend+.033*carry-.017*recover
      pelvis.position.y+= (rise?-.064:heavy?-.051:-.014)*load+(rise?.072:.015)*extend+
           (rise?.043:heavy?-.045:-.015)*carry-.011*recover
      pelvis.rotation.y+=sign*(.192*transfer+.068*lag-.076*recover)
      pelvis.rotation.z+=sign*(.038*load-.041*drive+.022*recover)
    }
    const stridePose=F?null:shenDrive({procedural,action,moving,dt,driver,meters,gaitAmount,pace,run,cycle,contact,jump,landing,u,tuck,land,rebound,lean,gait,sine})
    if(stridePose)stridePose.pelvisLead()
    let capHip=pelvis.position.y
    for(const leg of legs){
      const {a,thigh}=leg,ph=(cycle+(a<0?.5:0))%1,q=sat((ph-contact)/(1-contact))
      const half=.5*contact*stride
      // Match foot speed to measured root travel during contact. A cubic return retains its end velocities.
      const returnLeg=mix(-half,half,smooth(q))-stride*(1-contact)*q*(1-q)*(1-2*q)/(1+5.8*q*(1-q))
      const swingZ=ph<contact?(.5*contact-ph)*stride:returnLeg
      const liftPhase=q+.087*s(P*q),lift=Math.max(0,s(P*liftPhase))**1.73
      const heel=mix(-.112,-.146,pace),peel=mix(.218,.347,pace)
      const pitch=ph<contact?heel*(1-smooth(ph/(contact*.42)))+peel*smooth((ph/contact-.62)/.38):
        mix(peel,heel,smooth(q))+.711*pace*lift
      const leading=a===sign,footSet=F?.129:.158
      const wide=footSet+(F?0:.096*ready)+.055*w+.107*slide+.029*land
      let x=mix(a*wide,a*((F?.105:.117)-.021*pace+.014*lift),gaitAmount)
      let z=mix((.027+.089*ready)*a+(leading?.226*follow:-.131*w)+a*.185*slide,swingZ,gaitAmount)
      let swingHeight=mix(.079,.253,pace)*lift*gaitAmount+(leading?.072*s(P*cut)*w:0)
      const airborneFoot=F?(a<0?-.117:-.179):(a<0?-.347:.271)
      x=mix(x,a*(F?.108:.151),tuck);z=mix(z,airborneFoot,tuck)
      swingHeight=mix(swingHeight,F?(a<0?.076:.111):(a<0?.147:.207),tuck)
      leg.pitch=mix(pitch*gaitAmount,F?.309:(a<0?.773:.229),tuck)*(1-kneel)
      leg.yaw=a*(.108+.068*ready-.067*run)-.143*twist+.075*tuck
      leg.bank=a*(.066*lift*gaitAmount+.086*tuck)
      leg.pole=.042*slide+.082*twist-.045*lean
      if(combo){
        // A short step has a discrete support interval. Lift on recovery, do not
        // interpolate a planted foot back across the floor during the last pose.
        const plant=pulse(.061,.314,heavy?.655:.574,.973)
        const rear=pulse(.014,.228,.552,.986)
        x=a*(footSet+.096*ready+(leading?.052*plant:.019*rear))
        z=(.027+.089*ready)*a+(leading?(heavy?.227:rise?.173:.192)*plant:-(rise?.048:.073)*rear)
        const footLift=leading?pulse(.014,.137,.17,.32):pulse(0,.098,.125,.236)
        const returnLift=leading?pulse(heavy?.635:.543,.774,.797,.987):pulse(.545,.732,.781,.982)
        leg.pitch+=leading?-.096*footLift+.123*returnLift:.199*extend+.079*returnLift
        leg.yaw+=sign*(leading?.086*drive:-.129*carry)
        swingHeight=(leading?.074:.026)*footLift+(leading?.059:.03)*returnLift
      }
      const bottom=(F?.085:.087)*c(leg.pitch)+(leg.pitch>0?.219:-.074)*s(leg.pitch)+Math.abs(leg.bank)*.066
      const y=mix(bottom+swingHeight,.091,kneel)
      x=mix(x,a*.106,kneel);z=mix(z,-.083,kneel)
      leg.inContact=ph<contact; if(stridePose)stridePose.footTrack(leg,a,ph,q,lift,x,y,z)
      else leg.goal.set(x,y,z)
      leg.hip.copy(thigh.position).applyQuaternion(pelvis.quaternion)
      const deltaX=leg.goal.x-leg.hip.x-pelvis.position.x,deltaZ=leg.goal.z-leg.hip.z-pelvis.position.z
      capHip=Math.min(capHip,leg.goal.y-leg.hip.y+Math.sqrt(Math.max(.13,.862**2-deltaX**2-deltaZ**2)))
    }
    pelvis.position.y=capHip
    for(const leg of legs)lowerBody(leg)
    const turnBeat=heavy?.89:rise?.82:1
    const bounce=injured?pulse(.26,.465,.5,.98):0
    chest.rotation.set(.019+.107*ready+.212*run-.021*rock+.161*prep+.186*push+.115*follow+
      (guard?.249:.53)*slide-.314*hit+.139*bounce+.082*kneel+.952*down+.164*tuck+.319*land-.072*rebound-.011*breathe+.047*emphasis,
      -.304*gait+turnBeat*twist-(F?.031:.071)+.245*ready-(guard?.592:.23)*slide+.511*tuck+.076*kneel*s(1.95*t)+.05*hit+.037*emphasis,
      .043*gait-.157*w*sign+.117*hit-.063*ready+.16*slide-.144*tuck+.012*s(t*1.91)-lean*.036+.018*vowel,'YXZ')
    head.rotation.set(-chest.rotation.x*.645+.013*s(t*1.95)+.104*kneel+.411*down+.091*land+.042*tuck+.035*hit,
      -chest.rotation.y*.72+.044*s(t*1.12)-.033*lean,
      -.025*c(t*1.83)-.073*twist-.035*hit)
    if(combo){
      chest.rotation.x+=(rise?.108:heavy?.057:.006)*load+(rise?-.202:second?-.072:.035)*extend+
         (rise?-.113:heavy?.182:.041)*carry-.086*recover
      chest.rotation.y+=sign*(-.087*load-.067*drive+.095*carry-.076*recover)
      chest.rotation.z+=sign*(.131*load+(second?.092:heavy?-.084:.033)*extend+.084*lag+.046*recover)
      head.rotation.y+=sign*(.107*load-.128*drive-.066*carry+.091*recover)
      head.rotation.x+=.064*load+(rise?-.136:.038)*extend+(heavy?-.077:.032)*carry
      head.rotation.z+=sign*(-.046*load+.086*drive-.052*recover)
    }
    tail.rotation.set(.052+.278*run+.153*kneel+.168*slide+.043*s(t*3.72)+.265*tuck+.266*land,-.324*drift+.059*lean,.067*s(t*2.6)+.219*drift-.017-.07*ready)
    if(stridePose)stridePose.spine()
    animatePortrait(t,dt,state,run,drift)
    knot.rotation.x=-.134*run-.148*w-.102*c(t*3)-.275*tuck+.115*land
    for(const actor of arms){
      const {a,arm,elbow,hand,fingers}=actor,primary=a===-1
      const swing=-a*gait,guarding=guard?slide:0
      const aimOffset=.035*c(t*2.1+a)+.022*breathe
      arm.rotation.set(.14+ready*(primary?-.24:.16)+.824*swing-.205*hit+.148*land+aimOffset,
        .082*a*run,
        a*((F?.187:.211)+ready*(primary?.241:.471)+.032*c(t*2.5+a)+.064*run+.327*hit+.134*land),'YXZ')
      elbow.rotation.set(-.371-.818*run-.138*ready+.174*swing-.092*hit+.026*s(t*1.93+a),-.051*a,-a*(.097+.145*run),'XYZ')
      hand.rotation.set(-.093-.102*run+.034*c(t*2.6),.081*a,.113*a*run+.061*a*breathe,'YXZ')
      if(F){
        arm.rotation.z+=a*(.381*tuck+.147*slide)
        arm.rotation.x+=(primary?.407:-.44)*tuck-.061*land
        elbow.rotation.x-=.237*tuck
        const orbit=t*1.74+a*.45
        reachFor(actor,kneel,a*(.185+.034*c(orbit)),.268+a*.082*s(orbit)+.019*breathe,.424+.038*c(orbit*.9),
          -a*.85,.67+.33*c(orbit),.28,true)
        const talk=speech*(a>0?.723+.203*s(t*1.53)+.052*vowel:.251+.112*c(t*1.76))*(1-kneel)
        reachFor(actor,talk,a*(.127+.032*s(t*1.73)),.291+.057*emphasis+.019*vowel,.265+.033*emphasis,
          -a*.61,.734+.177*emphasis,-.106,false)
      }else{
        arm.rotation.z+=a*(.42*tuck+.264*slide+.221*land)
        arm.rotation.x+=tuck*(primary?.336:-1.29)+slide*(guard?(primary?-.768:.429):(primary?.907:-.584))
        elbow.rotation.x-=tuck*.407+slide*(guard?.527:.22)
        if(primary){
          let targetX=rise?-.268-1.696*cut:air?-2.089+1.621*cut:heavy?-1.096+.327*sign*(cut-.5):-1.14-.449*reach+.273*sign*(cut-.5)
          if(ult)targetX=-2.15+.966*cut
          const sweep=(cut-.5)*sign
          arm.rotation.x=mix(arm.rotation.x,targetX,w)
          arm.rotation.y+=sweep*w*(heavy?1.43:1.08)+.369*slide
          arm.rotation.z-=w*(.267+.283*(heavy?1:0))*(1-cut)
          if(combo){
            // First beat travels across, the return crosses lower, the last beat descends.
            arm.rotation.x+=(heavy?-.575:rise?.218:second?.226:-.188)*load+
              (heavy?-.233:rise?-.103:second?.231:-.043)*extend+
              (heavy?.49:rise?-.198:second?-.193:.104)*carry+.119*recover
            arm.rotation.y+=sign*(-.117*load-.102*drive+.176*lag+.163*carry-.153*recover)
            arm.rotation.z+=(second?.161:heavy?.281:.017)*load-.144*extend-.115*carry+.076*recover
          }
          elbow.rotation.x=mix(elbow.rotation.x,-.276-.597*(1-cut)+.175*reach,w)+(-.225*load-.065*drive+.051*extend-.191*carry-.244*recover)
        }else{
          arm.rotation.x+=.761*follow-.897*prep+.344*reach-.203*chestBeat
          arm.rotation.z+=w*(.364+.474*reach)
          elbow.rotation.x-=.438*prep+.166*chestBeat
          if(combo){
            arm.rotation.x+=(second?.51:.066)*load-.253*extend-(heavy?.209:.088)*carry-.256*recover
            arm.rotation.y+=.094*load-.219*catchUp+.141*carry
            arm.rotation.z+=.069*load-.312*extend+.098*carry-.118*recover
            elbow.rotation.x-=.31*load+.334*extend+.299*carry+.229*recover
            hand.rotation.z+=.148*load-.177*lag+.09*recover
          }
          const speechReach=speech*(.553+.361*emphasis+.061*vowel)
          const explain=.5+.5*s(1.31*t+.94)
          reachFor(actor,speechReach,.137+.067*explain,.195+.118*emphasis+.026*vowel,.266+.138*explain,
            -.777,.718+.137*emphasis-.32*explain,-.067+.44*explain,false)
        }
      }
      if(stridePose)stridePose.armsFollow(actor)
      if(fingers.morphTargetInfluences){
        const grip=sat((F?.011:.064)+.237*run+.214*hit+.38*w+.17*drive+.12*lag+.149*slide+.042*breathe)
        const spread=sat(.067+(primary?0:.237*carry+.129*load)+.126*tuck+.6*guarding+(F?.29+.221*s(t*2.94+a):0)*kneel+.23*emphasis)
        const gesture=sat((F?.503+.294*c(t*2.26+a):0)*kneel+(primary?.232:.441)*speech+.031*c(t*1.82))
        const total=Math.max(1,grip+spread+gesture)
        fingers.morphTargetInfluences[0]=grip/total
        fingers.morphTargetInfluences[1]=spread/total
        fingers.morphTargetInfluences[2]=gesture/total
      }
    }
  if(state.saddle)state.saddle.solve(t,lowerBody,reachFor)
  for(const {panel,A} of panels){
      const radial=A-.164,dirX=s(radial),dirZ=c(radial)
      let pressure=0
      for(let j=0;j<2;j++){
        const leg=legs[j],k=leg.knee,f=leg.sole
        const forward=k.x*dirX+k.z*dirZ,shear=Math.abs(k.x*dirZ-k.z*dirX)
        const boot=f.x*dirX+f.z*dirZ
        const spread=Math.atan2(shear,forward)
        const sector=1-smooth((spread-.51)/.92)
        const atKnee=Math.max(0,Math.atan2(Math.hypot(k.x,k.z)+.079,.083-k.y)-.506)*sector
        const atBoot=Math.max(0,boot+.149-.426)*.76
        pressure=Math.max(pressure,atKnee,atBoot)
      }
      const motion=slide*.25+.126*tuck+run*.149
      const tailBias=Math.max(0,-dirZ)
      const floorRise=smooth((.867-pelvis.position.y)/.218)*(.136+.237*tailBias)
      const open=clip(pressure+.039+.051*run+.015*s(t*2.67+A)+motion*(.12+.82*tailBias)+floorRise+.083*w,0,1.22)
      panel.rotation.set(-dirZ*open+.012*run,.046*run+.039*s(t*3.47+A)+drift*.12+.043*tuck,dirX*open*.923,'YXZ')
      panel.position.y=.107-.031*s(open)
      if(state.saddle)state.saddle.panel(panel,A)
    }
  if(F){
      prop.visible=kneel>.05;prop.scale.setScalar(kneel*(1.01+.108*s(t*5.2)));prop.position.y=.259+.034*s(t*2.91);prop.rotation.z=t*1.17
    }else if(!state.saddle){
      // The item is carried in the sculpted hand frame. Articulate the forearm and wrist on
      // separate local axes to avoid polar singularities when the stance changes.
      const right=arms[0],influence=strike?pulse(0,air?.271:ult?.237:.216,ult?.681:.555,1):0
      const rest=-1.529+.193*ready-.184*run-.114*sine*run-.18*tuck+slide*(guard?.774:-.123)
      const relax=.751-.064*ready-.381*run+.153*gait+.087*breathe+.036*land+.29*tuck-.064*slide
      const roll=rise?.51-1.28*cut:air?.21-1.84*cut:ult?.409-1.26*cut:heavy?.658-.788*cut:
        sign<0?.711-.707*cut:.426-.25*cut
      const flex=rise?.638+.39*s(P*cut)-.236*cut:air?.976-.145*cut:ult?1.025-.229*cut:
        heavy?1.02-.379*cut:sign<0?1.074+.085*s(P*cut):1.163+.068*s(P*cut)
      const yaw=mix(rest,roll,influence)+.083*load+.147*catchUp-.098*recover,pitch=mix(relax,flex,influence)-.084*load+.081*extend-.125*carry+.049*recover
      right.elbow.rotateY(yaw*.816)
      right.hand.rotation.set(pitch,yaw*.184,-.122-.16*w+.153*slide-.081*drive+.124*lag-.061*recover,'YXZ')
    }
  for(let {n,m,geo,fn,skirtLayer} of cloth){
      if(state.saddle&&skirtLayer>=0)continue
      const verts=geo.attributes.position;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        fn(i/n,j/m,v0,t,run,kneel,w+slide+soar+.47*land);
        if(F&&skirtLayer>=0){const bend=Math.max(run,tuck,kneel,slide);if(bend>.004){dressContact(v0,legs[0],bend,skirtLayer);dressContact(v0,legs[1],bend,skirtLayer)}}
        if(state.saddle)state.saddle.cloth(v0,i/n,j/m,skirtLayer)
        verts.setXYZ(j*(n+1)+i,v0.x,v0.y,v0.z)
      }
      verts.needsUpdate=true;geo.computeVertexNormals()
    }
    if(typeof wovenTick==='function')wovenTick(t,dt,run,drift,kneel,w,slide,soar,land)
    state.saddle?.finish()
  }
  // Local ambient visibility, computed in the rig's bind groups. Missing samples default to full visibility.
if(rich&&!loaded){
 const records=[[[5,"skin","@asset(couriers/01.dat)"],[9,"hair","@asset(couriers/02.dat)"],[10,"down","@asset(couriers/03.dat)"],[11,"metal","@asset(couriers/04.dat)"],[12,"metal","lxxuiMHjuyunSIjuyvnSKjuzvmSJkvzwnSKkw0wnSKjv0wnSKkv0wnTKkvzvmTLkvzvnSKkvzvnSKkvzvnTLlvzvnTLkwzvmSKkw0wnSKkw0woULkw0xoUMlw0wnTLkvzvnSKjvzvnSKjv0wnSKjv0wnSKkv0wnTLlw0wnTLlw0wnSLkw0wnSKjv0vmSKjv0vmTLkvzvmSLkvzumSKkvzumSKkvzvnULkv0wnUMlw0woUMkw0xoTMkv0woULlvzwoVMlwzvoUNkwzvnUMlvzvnUMlwzvmTNkw0vmSLkv0vmSKjvzvmSKjvzvmRJjvzvmSJjuzumSJjuzulSKkvzukSKkvzulQKjvzvlRIkvzvlRJjvzvkRJjuyvlQJjuyvmRJjvyulRKjvyulRJkvyukQJiuytkQIiuzukQIjuyukRJjvytkRJjvzukQJjvyukQJjuyulQIjvyumRJjvzvlSJkvzvlRJjvzwmRJiuzvmRIiuyulQIiuyukQHiuzukPHiuzukPHjvzukQHjvzukPIjvzukOHivzvkOGiuzvkPGiuzvlPGiuyulQHjuyulQIjuyulRJivzulRJjvzvmRJkv0wnSKkv0wnTKkvyvnTLkvyumTLlvyumSLlvzumSLkvyunTLkvzvnTLkvzvnTLkvzunTLkvzumTLkw0vnTLlv0wnULlvzvnUMlvzvnUMlvzvnUMlvzvnUMlvzvnUMlvzvnVNlvyunVNlvyunUNmwyunVNmwyvoVOlwzvoVOlvzvoVOkvyvnUMkvyvnTLjvzvnULjuzvnVMkuyvnUMkvyunTLkuyumULlvyunUNlwzvnTMkvzwnTLkvzwnTKkv0wnSKkv0xoTKivzwpULeq0wraN5pWh08-6vZcv796wacu696wacu696vacu696wZcu696wabu696wacu696wacu696wacu696wacu696wbcu696wacu696wacu696wacu696wabu696vabu696wZbu696wabu696wZbu696wabu696vZbu696vZbu696vZbu696wZbu696wabu696wabu696wabt696wabt696wabt696wabt696wabt696waat696waat696wabt696wbbt696wbcu696wabu696wabu696wabu696wabu696wabt696wZbt696waat696waat696wbbt696wabs696waas696waas696waas696wZas696wZas696wZas696waas696wbbs696wabs696waas696waas596wZas596vZas596wZas596waas596wZas696waat696waas696vaas696vZas696vZas696vZas696vZat696vZat696wabt696wabt696vZat696vZat696vZat696wZat696wZat696wabt696wZat696wZat696waat696wabt696wabt696vZbt696wZbt696wabt696wabu696wacu696wacu696wabu696wacu696wacu696wacu696wabu696wacu696wacu696wacu696wbcu696wbcu696wacu696wacu696wacu696wacu696wabu696wabu696wbcu696wbcu696xbcu696wbcu696wacu696wabu696wbcu696wbcu696wbcu696wbcu696wbcu696wbcu696wbcu696wacu696wacu696wacu696wabu697xaat6982fWo48sztgPMRrxwkVMPrxviTNPrxwhQLPrxxjQKOryxjRKOryxjRLOrxwkTLPsywjSLPsyxjRLPrywjRLOsywiQKOryxjRKOryxjRLOryxjRKOryxkSLOryxjRLPryxkRKOryxkRLOryxkRLOryxkSLOrxwjRLOrxwkSLOryxkSLOryxkRLOrxxlSLOryxjRLPryxjRKOrxwjSLOrxwiQLOryxjRKOryxlTLOryynWMPryymVNPsyykSLPryylSLOryxkSLOryxjRKOryxkSKOryxkRLOrxxkSKOryxkTLOsyykSLPsyylTLPsyxkRLPryxkRKOrxxkTLOryxjRLOryxkSLOryxkTLOryxkSLOryxkTMOryxkSLPrxxlTLOrxxlUMOrxxkTLOrxwkULOqxwiSLOqxxjRLOqxxkTLOqxxkSLOqxxlTLOqxwlTLOqxwlWMOqxwkUNOqxxjSLOqyylTLOryxlTLOqxxlTLOqxxmVMOrxwkTMOryxlTLOryxlUMOryxkSLOryxlTLOrxxlSLOqxylTLOrxxlTMOryxkSLOrxxkSLOqxwjRLOqxwjRKOrxwjSLOrywiRLOryxkSLOryylTLOrxxkSLOrxwkSLOrxwiRLOrxwjRLOrxwkSLOrxviRLOrxviRLOrxwkSLOrxxlVMOrxwjUMPrxwhRLPrxwiQKOrxviRKOsxvhQKPrxwjSLOrywjSLOrxxjRLOrxwjSLOrxwiRLOrxwjSLOrxviQLPrxviQKOrxvjSLOrxviRLOqxvjRKOqxviRKOqxwjRKNqxwkSKNqxwjRKNqxwkSKNqxwjSLOqxwjRKOqxwkTLOrxwjRLOsyxkSLPryxlTLOrywjSLOryxkSLOowzpWKNyzqZNUd00tfRRby0tcOPYuytbLLTtxtbLLSvysaLLTuxsaLLSwytcLMUvzudNLTuytcMMSwysaLMUtysaLLSvysaLMTuytbLLTtyucLLRvyucMMUtytbMLSuytbMMTvytcMMUtytbLLSvysaLMUuysaLLSuxsaLMSvysbLMUuytbLLSvytcNMTuytbMMTuxtbLLSvytbLMUtytbLLSuytbLMSwzveNNVz0vgRPXy0udOOXuzudMLTuyudMMSvytcMLTtytbLLSvyucMMTvzudMLTuytbMMSvytbLMUtytbLLSuytbLLSuyubLLTtyucLLRwyucMMUuzucMLSvyucMMTwzucMMUuytbLMTvytbLLUtytcLLSuytcMLSvytbLMTuyucMLSvyueOMTuyucNMStxucMMSvyucMMUtytcLLSuytbMLSxzueNOV00ugRQZy1udOOXuzucLLSuytcLLSvytbMMTtytbLLSvyucLMTvzueNMTuyucMMSvytbMMUuytbLLSuytbLLSuytbLLStxtbLLRvytcMMUuytbLLTtytaLLStxsaLLSswsaLLRvxsaKLTtysaLKSsxsbLLRuxsaLLTtxsbLLRuxscMLStxsaLKRswsaLLRvxscLMUtysbLLSuxtbLLSwyueOOVz0ugSQYxzscOOXtysaLLStxsaLLRuxrZLLTtwrZKLSvxsaLLTtytcMLStxtcMLRvxsbLMUtxsbLLStxsbLLStxsaLKSswraLLRuwraLLTsxraKKRswraLKQtxraLLStxraLLRvxsaKLTtxsaKKRtwraLLRvxrZKLUtxsaLLRvxscNMTtysbMLSsxsaLLRvxsbLLTtysaLKSuytaKKRtxxhNIRvnRECvrYHDvrZIDwsaIExtbJExucKExugPHyufUQzudONyvdKGwudKFvsbJEvrZIDvsaIDvsaIDwsaIDwsaIDwtbJDxtbJExveKExviQIxugWRytcOPyubKGxtcJEwtbJEvsaIDuraIDurZIDvrZIDwsaIDxtaIDxubJEyvdKEyvhPHyugVPzucNNyvdKGyvfLFwtcKEvsaJEvsaIDwsaIDwsbJDxtbJExtbJEyubJEyvdKFyvhPHyugVQzucOOyucKHxtbJEwsaJEwsZIEvrZIDwrZIEwrZIEwsZIExsZIExtaIExucKExugPHyufVQzucOOzvcKHyveKGwtbJEwsZIEvrZIDvrZIDvrZIDwsZIExsZIEytaJFzvcKFyvgPIzugVPzubNOyuaJGxtbJExtaJExsZIEwsZIEwsaIDxtbJEytbJEyubJFzvcKFyveLFyvgPIzvgTPzvdONyvdLHyudKGxtbKFwsZIEwrYIEwsZIExsZIExsZIEytaJEytaJFzvcKGzvgOIzvfSOzucNMyubKHxsaJFwsZIFwrYIEwrYIEwsZIExsZIEytZIFytaJFyuaJFzvdKFywhPIzvhWQzucOPzubKIyudKHxtbKGxsZJFxsZIExtaIExtaJEytaJFytaJFyubKGzvdLHzvgOIzufTOztbNNztaJHytaJFxsZIEwsYIEwrYIEvrYIEwrYIEwrZIExsZJFytaJGyucKGyvfOIyteSOztbNOzubLIytcLIxsZJGwrYIFwrYIExrYIExsYIEysZIFytaJFztaJGzubKHzveNIztdRN0taNOztZKJysYJGxrXIFwqWHEwqWHEwqXHFwrXIFwrXIFxrYIFysYJGytaJGytdNIyscRN0taNOzubLKztbLKysYJHyrXIGxrXIFxrXIFxqXIFxrXIFyrXIGysYJHytaKHytcNIzsbQN0sYMN0tYJJzsYIGysXIGysXIFxrXIFxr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OSROFHOSROFGOSROEGNSROEGOSRNEGOSRNEGOTROEGOTROEGOSROFGOSROFHOSSPGGNSSPGGNSSQGGMSSQGGMRSQFGMRSPFGMRSPFGNSSPFGMSSPFGMRRPFGMRRPFGMRSPGGMRSQFGMRSQFGMSSPFGMSSPGGMSTQGHNSTQGHOTTRGHNTTRGHNTURGHNTURGHNTTRGHOTTQGHOTTQGHOTURGHOTURGHOTURGHOTTRGHNSTQGHNTTQGGNSTQGHNSTQGHNSTQGGNTTQFGMSTQFGMSSQFGMSSPFGMRSPFFLRSPFEJQSPEHOQNKEFMQOLEFMQPMEFLQPMEFMQPMEFMRQMEFMRQNEFMRQNEFMRROEGMRROEGNSROEGNSROEGMSROEGNRROEGNSROEGNSROEGOSROEGNSROEFMSROEGMRROEGNSSOEGNSSOEFMSSOEFLRROEFLQROEGMQQNEGMQPMEGMQPMEFMQPMEFLQPMEFLQPMEFLQPMEGMQPMEGMQPMEGMRPMEFMQPMEGMQPMEGNRPMEGNRPMEGNRPMEGNRPMEGMRPMEGMRPMEGNRPMEGORPMEGORPMEGORPMEGNRPMEGNRPLEGNRPLEGNRPMEGNRPMEGMRPMEGMQPMEGMRPMEFMRPMEFMQPMEFLQPMEFLQPMEFLQPMEEJPQNyz11zsjvy120vqux242xtty4762ymv38863xy120tkux032ysuw1551wtx26741mv27974y0343wmwx1441vww0453zvy15763nw26886xy021wmvvy220vvux242zvxz3763ow14787yxz23xnwvx132xxuv0452wxx1675owz26980z023ypzxx133y0xw0453y0z1576qy126890yz11xozxxz11x0xvy242y0yz476qy0048910z02yp2zxy13y30ww15512yx268s01z26920yz1yp31xw02z42xw044241y157s2411581zxy0wo20wvy1x41wtw23251xy46t35104720xxywn41xuwzw75zuv03374zy25t37303644200xp541yy0y663xwz12761y02s385113221zzwn321yxyw542yvxz2661xy1s285102220yxum332yvwu354zuuw0674zxyr2873003431yvn3431xxu3441xwx05750yzq188411011zwrjz11zvsqz241wsrx3751wvpz7851zz120xrjx032yuqy1550vtv1674zwmx68730z132yrjw033zupwz451wtv15751xny68741keNDBmiTFBnkVGColWHCpmWHCqmWHCrnWGCroXHCroXHDroXHDqoXHConYHComYHCnlXHCmkXHCljVHCljUGCkjVGCkiUGCjiUGCjiVGCjiWHCkjXIClkYIClkYICmlZIClmaJDkmgOEmgODBnkUFBolVHCqmWHDroXHDspYIDtqZJEvrcLFxtgPJwvkTOtuocTssrphusruvtsoqvsqjhkqpfVVnnbOKmlZLGljXJEljWIDlkXIDlkYJDlkYJDmlYIDnlZIDnmZJDnobJDmohOEohNDBplUFCqmVGCrnWHCsoXHDtqYIDuraJEwscMIwufNMtthNIqskRHpqlYNrqkcVtqhYXrqeQOpobMHomYJEnkWIDmkWHDmkXHCmlXICnlYIDnlYIDnmYIDonZIDpoZIDppcJDopiOEqiODBrmUFCrnWGCsoXHCspYHCspZHCsqbICrrdJDrsgLDqrhMEpqhOFppiRHopgQJooeNHnmbLFmlZJEmkXIDmkXHCmkXHCmkXICmlYICnlYIComZICpnZIDqoaJDqoaJDppbJDoqhOEncKEEphPFErjRGFskRGGtlRGGtlRGGulRHHvmSJJwnTNPwnTQZvnTOaslTOVslTQZslUQZrkUQZpjTOZoiSKQngQHJmfPGHlePGGlePGFlfQGFmfQGFngQGFohQGFqjRGFsmTHFtqaJFqeLEFskQGFtlSHGumTHGunTHGvnTHGwoUIHyqWLLysbRSyvhXbxvncgvuqjlvtrprusnmttqjbjrofSTplbOLniWKInhSIGngRHFngRGFnhRGFpiRGFqjSGFrkSGFslSGFunUHFvrbJFrfLEFtkRGFumSHGvnSHGvnTHGvnTIHxoUKKyrXOPytcSXwuhRWuukRNttlYRtslcduriXctpfRSrmZMLpjUJHpiSHGqiRGFpiRGFqjRGFrkSGFslSHFslSHFtmTHFunTHFwpVHFxtbJFreKEFtkQFEumRGEvnSGFvnTGFvoUGFwpVHFwsaIFvseKFvtfMGutiNGtsjPHrqhPIqoeNHplZLGpjVIFpiSHEpiRGEqjRGEqjSGErkSGErkSGErlSGEslSGEtmTGEunTGFwpVHFxubJFFJamnGHVloGHUlpFHVnrFHVnsFHVnsFHVosGIVotGIVotGIVotHHUnsHHTlrGHSlqGHRjpHHRinHHRhmHHRhlHHQgkGHQgkGHQhlHHQhlHHQhlIHQgmHHQgmIHQhmHHQinHGPioHGKdoFKcpqGIWnqFIVnrGIVnsHIWotHJWptIJYquLMZqvSQdrvdVfrundepsuoiorvuqqqtsqrqnmmppfcemnWUXjmONThlKKShlIIRhlHIRhlIIQglIIRglIIRinIIRjpHHRjqGGQjqHGKepFKcqrFIWorFHVnsFHWosFIWptGIXpuIKZquMNcrvSPesvZQZqugVWmrmeZkqnjgmpggjopZWcopSPWknLLTjmHJSjnGHSinHHRinHHRinHISinIISkpHHSlrHHSkrGHSlrGGRlrGFLfqFKestFIXquFIWpuFIWpuGIWpuGIWpuJIVpuPKVouXOVntaQUmscTUlrdVVkqbUWkpXRUkpSOTjoMLSioHISinGHSinGHRjnHHRjoHHRjpHHSkpHHSkqHHSlrGHSkqFHSlrFFRlsFFLgrENeheDJaigDJZihDJajiDJakjDKbkjDKckiELeliENhnjEOkpkEMiokELeljENgliENhliENgkgEMeifDKcgdDIWdbDHTaZDHTYXDHTYWDHUZXDIUbZDIVdbDIWedDHWffCGVgfCEQfgENfifDJajhDJZjiDJakjDJblkEKbmlFLdmlINfnmNQjqoYVlrqjcmrpsloqotqrpnporpmignnldZgkjVTZghNOWdeILVbcGJVbbFJVcbEIWdcEIWfeEIXgfEIXihEIYjjDHXkkCEQilEOgkiDJbljDJallDJbmlDKcnmEKdnnGMeonIOhpnNPjrpYRfqqfWbnpjbelnjfknnfclnmYWflkNQahiHLWefFJVddEIVdcEIWdcEIWfeEIXgfEIYihDIYiiDIYkjDIYllCHXllCERjmENgljDJblkDIZllDIZmmDIZmmEJannGJZnpLLZmpSOZnpYRZnpcTZmpeVZkocVZjmXTYilOPXhjILWghFJVfgEIVffDIWffDIWggDIWhhEIWiiEIXjjEIXkkDIYllDIYlmCHXlmCERkm216951377415426963478625586347742586585247743685686358744686205851277414426873378525685258744785585347743585685347743685305851268404316862378514426873478625586337742586685348743685315862278504316962478525415873369614586337752586586447853586697558864696316962488525426962488525586447852586586447752586686358744686206851377415316962378525316862378514485337741585685257734685316862378415537973488636316862378414486337741585686358744686686458754686205851377414426873378625685347743685685247733684686358754686205851267404426873378525685358744785585237742585697558854696316862378514316862378515425873369624586447743685586347752586316862378514316951377415426873378525586437852586586347742586697558864697316952487415316962378515IRbWRNHNZXSOHNZYSNHNZXSNGNZXRNGMZYSNHMYYSNHMYXSNGMYXRNGMYXRNGMYXRNGMYXRNGMYXRNGNZXRNGMZYRNGMYXSNGMYXSNGMYXSNGMZYSNGMZYSNGMZYSNGMZXSNGNZYSNHNaYSNHNZYSNHNZYSOHNaYSNGNaYSNGMZYSNGMZYTOGMZYTOGMZYSOGMYXSOGMYXSNGMYXSNGMYYSOGMYXSOGMYXSOGMYXSOGMYXSOGMZXSOGNaYSNGMZYSNGMYYSNGMXXSNHMXXSNHNYXRNGMZYSNFIXaTOIRaUOKHNZWQLHNZXQMHNaXQMHNaXQLHNbXQLHNaXQMHNaXQLHNaXQLHNbXQLHNbXQLGNbXQLGNbXQLGNaYQLGNaYQMGNaYRMGNbYRMGNaYRMHNaYQMHNaXQMGNaXQMGMaYRMGMZXRMGMZXRNGMZXRNGMZXRNGMZXRNGNZXRNGNZXRNGNaYRMGNaYRMHNaYRMGNaYRNHNaYRNHNaYRNGNaXRNGNaXRNGNaXRNHNaYRNGNaYSNGNaYSNGNaYSNGNaYRNGMZYRNGMYXRMHNZWQMGNZXQMFMZXRMEIWZSNHQZUOLGMXVQMGMXWQMGMXWQMGMXWQMGMXVQMGMXVQMGNYVPLGNZWPLGNaXQLGNaXQLGNaXQLGNaXQMGNaXQMHNaXQMGNaXQMGMaXQMGMYXQMGMYWQMGMXWQMGLXWQMGMXWRMGMXWRNGMYWRNGMYWRNGMXWRNGMXVQMGMXVQMGLXVQMGLWVQMGLXWRMGMYWRNGNZXRNHNaXRNHOaYRNHObYRNHObYRMHObYRMGNbYRMGNbYRNGMZXRNGMYWRNGMYWRNGMXWRMGMXWRNGMXWRMGLWVQMFLWVQMEHUXRMCEKQOLDDHOPMCDHOPMCDHOPMCDHOPMCDHOPMCDHOOMCDHOOLCDHOOLCDHOPLCDHOPLCDHOPMCDHOOMCDIOPMCDIOPMCDIOPMCDIOPMCDIOOLCDHOPLCDHOPMCDHOPMCDHOPMCDHOPMCDHOQMDDHOQNCDHOQNCDHOQNCDHOPMCDIOPMCDHOPMCDHOPMCDHOPMCDHOPMCDHNPMCDHNPMCDHNPNCDHNPNCDHNPMCDHOQMCDHOQNCDHOQNCDHOQNCDHOQNCDIOPNCDIOPMCDIOPMCDHOPMCCHOPMDCFMQN"],[13,"metal","SSSSSSSSSSSSSSSSSSSSSSSQNSSSSSSSSSSSSSSSSSSSSSSSSQSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSTTTSSSSVUUUUUUUUUUUUUUUUUUUUUUUTaZYYYZZZZYYYYYYYYZZZZZZYWkiihiiiiiihhhhhhiiiiiiiheusrrrrrrrrrrrrrrrrrrrrrrpxxwwwwwwwwwwwwwwwwwwwwxwwyyyyyxxxyyyyyyyyyyxxxyyyyxxxxxxxxxxxxxxxxxxxxxxxxxwxxwxxxxxxxxxxxxxxxxxxxxxwwwwwwwwwwwwwwwwwwwwwwwww"],[18,"metal","@asset(couriers/05.dat)"],[19,"metal","@asset(couriers/06.dat)"],[20,"metal","cgnuyxrkbVWbjtzztkcXTWfqy0vlaVXXdnvzwoeXbadjrwxskdfjqvvrkdWYdmvzuldZUXht0xlaWZZfovvoeYccekqtqke"],[21,"metal","LPRXWRNOQTVRQUSQOORVVPKISXWSMGPWWUUMLQUTXUVYTPMKPWVRMJIPUUSLHKSWUPRNQYaTeaTUbcdgZTWZcgotsnhaUYclxzujbXUXix3zmbXUVdr01reXWVZjuzvkcMPMHFLOOIGMPPJGMQQKHMQRMILPSOJJOTQLIMUWPILUZUILSUSJMQROLOROMMQTQLNQTSOPRSQNOSTPMPSURMSSVVQYWWZWdaXbdYbYbcSWZaZQUZaZPQSUUPPRTUPQRTUPQRUVPQRUVPPRUVPPQTVHLOKHGJOMIGJNNJGJONKHKPOLJLPOLOPPMKTVRKHSYUKGMTTKGJORKGLNRMHRSSPKTXVQMQVWRNORURNRRTSOUVTTRZYVWVecXXZceYVWWdbSQSYdXPUSQPPUTRPPVURQQVUSQQVUSRQVUSRQVVTRQ"],[22,"cloth","ginswyxvrnjdXaejry220voidbVYepz575zpgaYSUalx5871qfXVRTYit254zqfXTUUXemtyyuogZVXWXbhnrsrnidZ"],[23,"metal","@asset(couriers/07.bin)"],[35,"cloth","@asset(couriers/08.dat)"],[36,"metal","@asset(couriers/09.dat)"],[37,"metal","@asset(couriers/10.bin)"]],[[7,"skin","@asset(couriers/11.dat)"],[12,"hair","RRRRRRRRRRRRRRRRRRRRRRRRQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQRRRRRQQQRRQQQQQQQQQQQQQQQQQQQPJQRRRRRRRRRRRRRRRRRRRRRRRRRRQQQQQQQQRQQQQRRRRRRRRRQRRRRRRRRRRRRRRRRRRQQQQQQQQQQQQQQQQQQQPQQQRRRRRRRRRRRRRRRRRRRRRRRQQQQQQQQQQRRRRRRRRRRRRQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRQQQQQQQQQQQQRRRRRRRRRRRRRRRRRRQRRRRRRQQQQQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRQQRRRQRRRRQRQQQQRRRRRRRRRQQQRRRRRRRRRRRRRQQQQQRQRRRQQQQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRQQQRRRQRRRRQQQRRRRRRRRRRQQQQQQRRRRRRRRRRRQQQQQQQQQQQQQQQQRRRRRRRRRQQRRRRQQQRRRRRQQRRRRRRRQRRRRQQQQQQQQRRRRRRQRRRRQQQQQQQRRRRRRRRRRQQQQQQQQQQQQQQQQRQRRRRRRRRRRRRQQQQRRRQQQQQRRRRQQQRRRQQQQQQQQQRRQQQQQQQQQQQQQQQQRRRQRRRRRQQQQQQQQRRQQQQRRQRRRRRRRRRRRRRRQQRRRQQQQQQQQRRQQQQQQQQQQQQQQQRRRQQQQQQQQQQQQQQQQRQQQRRRRQQQQQQQQRRRRRRRRRRRRRRRRRRRRRRRQQQRQQQQQQQQQQQQQQQQQQQQQQQQQQRRRQQQQQQQQQQQQQQQQQQQQRRRRRRRRQQQQRRRRRRRRRRRRRRRRRRRRRRQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQRRQQQQQQQQQQQQQQQQQQQQQQRRRRRRRRRQQQRRRRRRRRRRRRRRRRRRRRQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQRRRQQRRRRRRRRRRRRRRRRRRRRRRRRRRRQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQRRRQRRRRRRRRRRRRRRRRRRRRRRRRRRRRQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQRQQQQQQQQQQQQQQQQRRRQRRRRRRRRRRRRRRRRRRRRRRRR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QXo05pXagYSQQXmy3vbahZSQQWkw12zqkZTQQViuzz20oaTRQUgrwwzzobURQUeouuxxobURQUemrsuwobVSRUdlprtvocVSRTckortuodWTRTckoqsuodWTRUcknsuvpeXTRUdlptvwqeXTRUemqtwxqeXUSUenquwyrfYUSVenruwzthZWTVfnrtvzwkbXUUcmrsphVSRTYjrtttrkYTSTWgqttvtmaUSTXhsvvzwobUTUYiuyywvqdVTUZkw11qfieVTUZmz44rYgeWSTZn067sXbfWSSYn167wccfXSSYm067zkdfXSSYl0571phgXSSXky57zndgXSSWjy57ziZeXSSWix571mYeXSSVhw475saeXSRVfv377zcfYSRTdt266ydfYSRTcs156zdfYSRSbr1461jhZTRRZo0464liZTRRXmz400wjaTRRXmy4sfeiaURRXmy3saahbURQWlx3sedjbVRQVkx2tjtocVRQVkw1ujqodVSQVlx2tijjbVSQVkx2qdgkbVSQVjw1pbdlcVRQUivzvdejcVRQUhty0xklcVRQUgsxy1zocVSQTfqvvzzqcVSQUeottwxpcVSQTdmqsuwobVSRTclpruvnbVSRUdlosuvnbVSRUdlpsuvnbVSRUempuvvnbUSRVfnrvwwnaUSRVgpswyxnaUSRWiruxzyobVSSXisvxzzpcWTTXjsvxy0tfXUTWgqvsqiXSRSWgpsstslZTSSVeostvtnbUSSVepuuxvpcVTTWfrwwxyreVTTWhtxyqxufVTTXjwyqjwxhWSSWky2pphwjWSSWjy53thsjXSSXkz57tgsjXSSXkz57ufrjXSSXky57wjsjXSSWiy57ylsjWSRWhx58zqtjWSRVhx57xmtjWSRVgw57wlrjWSRUfw46vkqiWSRTeu36zlqjWSRScs365ztjXSQSar2512xkYSQRZq15wptlYSQRYp15xnqlZTRRYo042sunaTRQXoz4640pbURQWnz3553qcURQWmz311zqcVRQWmy2wvvqdVRQWmwzwxzqdVRQVkvvwzzocVRQVjuwwsrmcVRQUitxzwondVSQUhsxx0zqeWSQTfqvvy0seWSQTdnstwyreWTRSclqruxreXTRTbkoqtvqeXTRTbjnqtvpdWTRTbjnruvpdWTRTckosuwpdWTRUdlpuwxpdWTRUenrvxypdWTRVfoswyyqdWTSVgptwyzreXUTWhquxy0uhZVTVfpurqjYTRRUdmqqsrmbUSRTblqrutodVTSTalrswvrfWTSUbntuzythYUTUcowx22xkZUTUcry0551naUSUds13353pbUSTcs14yv1qcVSTbs15xovqcVSTbs15xoqodVSSbs15xpwpcVSSar15yntpcVSRZr151uxpcVSSYq143zzqcVSSZq14540pbUSSZp03131pbURSYpz22z0paURRYoz2130oaTRRYoz0331oaTRRYoz2221oaTRRYoz3311paTRRYo03552paTRRYp14663paTRRYq14574paTRRYr03153paTRRZq0z22zoZTRRZr131wsmZSQRYq03ywokYSQRYpyzxxpkYSQRYowxwxojYSQRXnxv12ylYSQQWmwz020nZSQQWkuyy0ymZTQQViswwyxmZTRQUgquvxwmZTRQUfpsuwwmZTRRUfosvwwmaURRVgosvxwmaURRVgpswyxnaUSRVhqtxyyobVSRVhquxzzpcWTSWhquxz0reXUTWhruxz1vhZVTVfpvmagknedjXbbdVYYYXZVRdZTOkaVTodYfqebmrfbmrfalsgYitiXetjXcvlYdzsaeiZinkcfnecehcabfdbXYgbXTicZbpdakqfalmcalrfalrgZjpfXgofYgqhajqmahiYgkmbfmpdgqnehqpegroddqncamodYjpeXhqfXfqfWepfVcpgVaogWaqhXbsnYdhYhllbgmoegpgedigccfodclrfbmrfXjofWYlbZhsgZkpgYfpfXfpgXeqgZhsmZiiZhlkceldcddebfincfpodeqpdcoreamsgYjshYgsgXfrgWdqhWbpgWaphXbrmYciZhllcelfcegbbcgebcdmceoodbnpdZlrfZksgZjrgYhrgXfqgWcogWbphYdrmYfiYglmcdlleehnfelsgcmsgblsgaksfZjrfYiqfYhpeYhpeXgpfWenfWdofXdqkXdrqkZTRRTclpqrrncUSRSZjpqttpdVSSSZkqrvvrfWTSTalstyxthXTSTbnuw11wiXTSUcqxz44zlYTSUet13562nZTSUfv24053paTRUgw10v32paTRUgw0up11oaTRUgw0qq11nZTRTfx1qs11nZSRUfx3s331mYSRUgw33551mYSRUfw03541mXSRUfw23441mXSRUev34241mXSRTdu23441mXSQSct24441mXSQSbs14552mYSQRar14552nYSQRZr24553oZSQRar25564paTRRZr14z24qaTRRZr14qk0rbURRYqz2gaqqbURRYpwtgVbnbURQXowsiXWkcURQWlvtjZWicURQWktsiaXdbURQVjrqoeaZaVSQUhrqxuhibWSQTfquwzyodWSQTdottxzreXTRSclqsvyreXTRTbkpruxrfXTRTbkosuxrfXURTbkosvxrfXURTclptwyrfYUSUdmquxzsfYUSUdmrvxzsgZVTUenrvy0thaWTVfosvx0xkbXUUdnssqjXSRRUdnqrssmaTRRTblqrutobUSRTalrsvupdVSSTamsuyxsfVSSTbouw10vhWTSUdqxz44zkXSSVet02552nYSRUgv34543pZSRUfw45664qaTRUfw45564rbTRTfw45564rbTRTev35554rbURTdv35564rbURTdu24454rbURTcs1342zrbURSbr033znpbURSaqz20xgmcURSZpy10rclcURRYnx03wcmdURRXmw0yudmdVRRWlw0sgXmdVSQWmw0qaTleVSRWlx0oZSmfWSRWmvycWRmfWSRWmsnVRQmfXSRWlthZQPlfXSRWmslRPQlfWRQVlqePMQkfWSQVkqdRORieWSRVjpeSPQccWSRVjpfURTZbWSQVipfcWZaaWSQUhqkqhgfaVSQUgqtvsqlbVSQTfpuvxxocVSRTeosvxypcVSRUeosvyypbVSRUfoswyyobVSRVgptxzzpbVSRVhquy0zpcVTSWirvy00qdWTSWisvz10qdXUTXjswz01ugYVTVgrwtskYSRRTdnrsttobTRRSalrsuupdUSRSZlrtwwreVSRSZlsuyytgWSSTamuw11wiXTSTbowy44zkYTSUdrz1540nYSRUeu2362onZTRUfv2454omaTRUev3455zobTRTev34551qbTRTev2454zqbURTeu2455ypbURTdt13030qbURTcs03tmtpbUSTbqz2qadnbUSSapz2qZWlcURSZoy1rZSkcURRYnx1rbUkdURRXmx1rbXldVRRWmx1rbYmdVSRWmw1raXneVSRWmx2qYXnfWSRWnz3rXVogWSRWnz4pVSogXSQWnz3nROmhXSQWmy2eRPlgXSQWmvtTNQlgXSQVlsiQLPkfXSRVlqeQMOeeXSRVkqdTOOYcWSRVjpeVVTabWSRUiodefifcWSRUhohprvocWTRUfpnvyzqdWSRTeosvyzqdWSRTeoswyzqcVSRUeoswzzqcVSRUfpty00qdWTRVgquy00qdWTSVhrvz11rdXUSWiswz11reXUTXjswz02vhZVTVgrwutmZTRRTcnstuupcURRSZlrtvvreVSRSZlrtxxtgWTRSYlsvyzviYTSSZltw01ykZUSSZmvx30ynaUSTaoxz4yhnbUSSapy12vakdVRSbqz22qXleVSSbqz24wYmfWSSaqz2zuYmfWSSaqz1uiWmfWSSZpy1teUmfWSSZox1scSlfWSSZnx1qXPlfWSSYmx1oUNkeWTSYmw1oTNkeWSSXlw0nRNkfWSRWlw0nSMlfWSRWkw0pSMkfXSRWkv0sYNjfWSRWkw1sZOjfWSRWmx2sYPkfWSRXnz3qWPlgXSRXo05mQOmgXSRXpz3ZNPmgXSRXpwqMKSnfVRRYqudJITnfURRYqtbJISmeURRXqtaJJTleTQRXosaKKSjcTRRXoqZRQXgbTRRXnrbifhhbTQQWlrkxyxnbURRVjrsz11pbURRVjtwz10pbURRViswz10obUSRVhswz10pbUSRVisw011pbVSRWjtx021qcVTSWjtx021qdWTSWkux021rdXUTXkuxz12vhZVTVgsxlYdhpcbitgdkwjenxkdmvkbkjhZgVbXbMRUZIOPOKPPLPRRNbWVVqfYgujajwqakkYdiocciredkthdmuidmticlsgbksfZjtgZithZjqeYipeYineWemeWcnfXepkYfmYdipdcitfdlvienuidmuickuhbkvhajwjZjujZipeYhqfWfpfWcogWbqhYdsnZfmYafqdZeugafwjagvkagujagthahtgZhtgajqfakkaZkmbYjlcWgmdWdpgXerlYdnZadreZevhbgvjckujcjshbjsfbksfbltfaltgamtgalsgYjtiXfukXcxnYcytadmZcgqdbhtgekvienvjenqicmUYYfNSVYYUXbugZjujZjrfXhshWesjXbukYcvqZdmZeiqdcjvhelxkfoxleotkclZeYdNUUWKPRQORQNdbWUthZhujYgtjXeukYfvpZfvvnZTRQTcotuwwrdURRSZlsuwxsfWSRSYlsvxyuhXTRSYltvz0wjYUSSZluw12ylZUSSZmvyy10oaUSTanx0sjrpcVSSaoy1qXYndVSSapy2pWTmeVSSapy2pWVnfWSSapz2pVWnfWSSapy2oUWogXSSZpy2nSTngXTSZoy2nRSngXTSZny2nQQmfXTSYny3nPPmfXTSXmy3nPNmfXTSXmx2mPOmfXTRWlx2mOOmgXTRWlx2mONmgXTRWlx2mOMlgXTRWlx2mOMlgXSRWmy2nPOmhYSRXnz4oPOnhYTRYp15kQSoiYTRYqz2TMRoiYSRYrwlLJVoiYSRYrueIJWpgVRRYqsaHIUogURRZpoXHGTmfTRRZnkVLHQieURRYkfWPMQccURRXjbTgdegbURRXlib0zyocVRRWluu132rdVSRVkuz022qcVSRVitx022qcVSRVitx122qcVSRVjtx132rdWTSWjuy132rdWTSWjuy122rdWTSWkuyz11reXUTWjtxwx0vhZVTVgrvxxqbURQScouvxxtfVSRSZmtvxyugWSRSYltvyzviXTRSYltw01xjYTSSYmvx23zlZUSSZnwzz32naUSSaoy1pp2qbUSTapw0XZzscUSTbqwnbVytcUSTbrwrWXyudURTcrulRXzveVSTcsueTb0veVSSbrudTg1vfWSSbrtbRh2vfWSSbrtaNe2vfWSSartYMb1vfWSSZqtYMX0vfWSSYpubUVzvfWSRYoxkgWywfWSRYoywkZywgXTRXozzmazwgXTRXoz1nZyxhYTRXo04oXwxiZTRYp14lYqxjaUSZqy1RVswkaUSZrviLRwylbTSZrvcNTyzlaTRYqtdJVzzkXSRYnmWHSxziVRRYkbQINkviUQRYjWNGIWqhUQRYjTKHJRifVRRXgTKYTWddWSRWhZR0yxqfYUSWktr245vhYUSVjv0134ugYURUity034ugYURUhsx134ugYUSVhtx133tgYUSVitxz11peXUSVisxwy0seYUSWirtz11tgZVTWjtwz13wjaWUUfrxwyuhYURSZlruwyxkaVSRWiqtwyynbWTRVhqtwzzodXTRVgpty01qeXUSVgquz23tgYUSVgrvtvxshZUSVhsxlUPYgZUSWitygNDKbZUSWjtubMDHTYUSXkrqPIDGPWUSYmqfMFDGOWTSYnrdJEDGOVUSYorbHDCHQWUSZpsZGCCISWTSZqtZFCCLZXTSartYGCFOaXTSarsZFCIbcXSSapnWFCHdeWSSameTECGXcWSSakSMDCENZVSSakPGCBDLUVRSblPFBBDKRSRSbnSFBBEKQSRTeoTGCBDJPRRTfpTHDBEJOQRUenPHCBDIOQRUaZLEBBCHNQRUYOHDCBDHNPQTXNFDCBEINQQTXNEDECDIOQQSZRFEDDDIOQRTZZJEFDGJOQRTZaNHGFHKPRRSZaPIXRRQRSRSZjfS1yxmbWTSYnwv466ugYUSWmx2111sfYUSVjv0uqhedYUSVitytkdedZVSUhsv00yrhaWTUhswz24wjbWTVgrwy03xkcYUUfqvxz20ofaWUcoususjbXUUZhnoxzypfYUUYiprrvwqiaUTZlrvWQPUbaVTYltlgJDKTYVTYkwxmLCKWYUSWiv1oPCLZZURVgt1oSDKaaURUfs0rVGLaaURUeqyrcKMabVRUdpwqeRQbbVSTcnuroofdbVSTbkqopqngaVSTahmkmnlgZUSTagkhffddZUSTahkgVSUZYURTainhRJOVXURTblqiQHLVYURUcnshPILTYURUensjXRRVYURVfpmtsspfYURVgrvrihqiYTRVgqtzyvpgXSRVfpux0zqeWSRVeotvxwnbVRRVdmstvtlaURRUclqrtsjaURRUckostsjaUSRUckostuncWTSUbjoqsphaVTUahmnwwvmdXUUZipryzzsgYTTamvynklsiYTTbnuyPMVpiYTTaovhhIRoiXSSZnzznMRohXSSZmz5nMOoiXSSYly4nMNoiXSRXkx3nONniXSRXjv2qVTmhYSRWhsztjhlgXTRWfpvqqoleXTRVelpnnnkdXTRVdjmkhhleXTRVdjmjZXlgYTRVdkojVOfhZTRUdmqjSJUhaURUdnskRGQfbURUepusWLSdcVSVfqw1wiojbVRVgrxz11vmbURVfqwwzzvjZTRVeotvyyrgXTRVenruwwodWSRVdmrsvumcVSRUdlqsttlbVSRUckostskaUSRUclpsttmcVSRTajpppmeYVTUahmnuurkbWTUaioq01zqfXTTaltwuvzuhYTTamvzlUXsjYTTZlwzqROpjYTSYkw2rVNpkZTRXjw2rWNplZTRWiu1qWNolZTRWht0pWOnkZTRWhsztcTmjZTRWgrxvsomhYTRVfpursrmeXTRWfnrqqpkdWSRWfmoonomdWSRWfmomecmeWSRXgoqmYTlgXSSXhqtmVOihXSSYjswvYLZgYSSYkuzyqUWeYSSZmw1xkclfYSSanx131vpgWSSanx101zqeVSSamvzyzwnbURSZktwwxukaTRSZjrvvwtjZTRSYiqtuvriYTRSXgosvvsiYSRSWgosvwulZSQQUdnsnnicWUTVbilmsrnfYUTUbjopzzvkaUSUcnuw40xocUSUdqy1yxjodURUes14mbimdURUes24oRgodURTds37pQVndURTdr37pQSldURTcr27qSRkdURTcp06wcWjdURTboy3zvojcURTbnvzttqjaURSalsusroiaURSZkqstqplbVRSZkqstphneWSSZkrtvlbngXSSYksv1ygniYSSYkux352ukZTSZlvzz14zlaUSZmw1zpnvkaUSZmx243ytjZTSZmx2231thYTSZlw0z1zqfXTSYkuyyzwodWSSYjswxxvlbURSXirvwwukaTRRWgquwxukZTRRWgptxyxnbTQQUeoullhbWUTUagkkqpmfZVTUZhmnxxtkbVSTalsu22zpdWSTbnwz631tfWSTbpz3wvnsgWSTcq04nSVogVRTcq16nMNmfVRTcr27oNNleVRTdr27pONjdURUes27wYUhbURUes150vmhZTRUfsz2vtogYTRVgsxxtsnfXSRVgswvvtqhYSRVgsxwzvqkZSRVgtyy20olaTRVgu01540ocURVgu13774seVSVgu35232tfWSVgu362qnofWSVfu3674ypeWSUft26662qeWSUdr15330pdVSTcpy211yocVSTanw000xncVSSZluyyzxncVSSXiswy0yodWTSXhrvy00reWSRUeovkidXUTTWdikkpmhaVTTVcknnxuoeXTSUdouu20vjZTRUerz0650obURUet24z01sdURTds36pXgsfVRTcr26pOPogWRTcr26qQNmhWSTcr16pSNlgWSTcq15wZSjfVSTcq041wnicVRTcqz2ywqiaURTdryzxvqiZURTdsyzzxskaTRUet0020wnbURUfu1243zpcURVgv34762rdUSWiw46z23seVSXjy57tcpqeVSXky68rbdhcVSVkz46gXbjaUSWhy0uhjqkaTTYkx1m3zvlZTSXjw4343wkYTSWhu2432wjYTSVfs0332wkYTSUdpy233ylaUTUcox1341qcVTUZkv0jfaVTSUYejkknjdXTSTXelnmvrjaUSSXhqut1xpdVRSXkw1063vhWRRXlz66z20lYSRXl078qezoZSRWkz79rZvrbTRWjy79tbtrcTRViy69xfopcTRVhx682pklbTRUgw472yqiaTRUgv340xqhYTRUgv120xqiZTRUfv222ztkaURUfv3452xncURUfv45750qeVSUgw57464tgWSVhx68wpyuhXTWjy68sWUggXTXky68rUMZeXSWkz68nSLUbWSUjz35aQNUXVSTfwzsXSUYXUSVessjifnhYTSWhspi3zvlZTSWgt0z65ylZTTWfs14wxtjZUTWepw1jhbbYVUVbkqqSTXeikjgaVTSSTWdkmmkdXUTSSWfoturjaVTRRWiu01zqeWTRRViw475wjYUSRViw54yxnaVTRUhw6zSWndWTSUgw5zMKlgYUSTfv5zNJkhZUSTeu40QJggZUSTet33dSceZUSTds250phcYUSTcr152ukbXVSScq153vlcYVSSbr276zoeZWTTcr2882shbYUTdr2520vjdZVUet35mVqmfbXVfu37uLTlhcXUeu36sMMiibXSYt43mLLchaWRWs40bIKVcYVRVr2yVHMTYVUSWpysTHMTVUTTYlriQINSUUTUZgjZMINTUTTUYcbSJHNSTTTUYZVPIHNRTUTUXYVPIGLRTSTXejkjfYUSSSSWeknmjcWTSRSWgpttphYTSRRXjv11xnbUSRRWlz574tfVSRRXl02z2yiXTRRXm1yTYynZUSRXm2yMJsrcVSRWm1yMGgpcWSRWl1zRIalcWSRWk03fWgibVSRVjz63uohZVSRVjy661shYVTRUiy783uiZVTSUhx751xmbWUSUhx61lypeYWTVhx61WrthaYVWix64XRsldaWWix69qNnogbXUhx6-yNYnicXTdw59zNOjjbWSYv57xNMgiZVRWt44rNLcfYVRUp20hLKVbUUSUlxtXJLRUTTTWhogQHMSTTTTXedWLGMRTSTUYaWPJGLRSSSUXaWPIFJORSTZgkljeXTRRSTYgmnmhaUSRRTYjrutneVSRQSYkx11vjYSRQRWk0662pbTRRRVfty46ufVSRRUXVQSy0jXTRRUVNEBRyoaUSRUULDBLtqbVSRUVNGIQrobVSRVbbXZqskaVSRWjw0zyshYUSRVjux33sgYUSRVioRTvviZVTSUhnLCTumbWUSVehLBIopeYWTUZOGBCTphaYVTQIDBBKmkdaWSMGCAAFemfbWRMFBAACPjhaWQLGCAACMghYVPKFCBADNefXUQLGDBBDNddWTQMIECBDMabVTROKGDCEMWYTTSRNJFDFLSUSSTUQLHEELQSRSTVTOJEEKOQRRTWVRLGEINQuoeVSSWfqxyxwqgXSSVdoy0zvshXSRUclsuyaqiXSRUZaVOTVokXRRVYSIEEVplXRRURKDBCUpkXRRSNGBBCUokXRTTNFBBCXokXRUYRHCEFjqjXSVcXKHQUnskXSVfnYSggntkYSVfs0xumjslYTVdq02vlbpmZTVbluvmeRZkaUVZhooeXOPebTTYfljaUMLUaTQUcihYSMNTWROSYfeXQMQYRONQXddWQKIJLLMPUbcVPLHFGJLNRYaVPLIFFIJLPVZWQmgZTRTYgosrqojbURSWenttrrlcVRSWepwxusoeVRRWgsxuvbphXRRXhvvUVWpkYSRXiwxQHVqnZSRWiwxRFVroaSRWhvzWGXsqbTRWhv1hMhurcTRWhu2qbevrcTSWgu1qahvrdTRWgu0rdhvrcTRXgsxoefuqcTSXfptjaXqqcUTXfmodVPYmdUTXekiYSMPZbVTVcidUPJKSWTTVafbSMIJNRQQUZebRMJJNOPQUaebSMKKNPSVZdgcTNJIJOQTWafdVNkgZURRUainnmlibVRRTZhnonokdWSRTZiprquogXSRTaluxvzujZTRTbouy1twnbTRTcqtXmbuocURTcrtNJXrpcTRUdsuMEWrpcTRUesvNEXspbTRVftvTGXspbTRWfsuTJYspbTSWgqsWKcsobTRWfnmYPktoaTSWelgZZ0woaTSXdicZo30pbTRXcgaaq00reVSWadYXoarpfXUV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b1rjn1tlsvofmcbSWNPLLHIHGEFFFDDDEoagltfdkrhcjYYYeXWWbVWWZYWWancSWngPLjbOJdWLJUPIIOKGHJHEGEEDCCDDBlZjppcgooeeoWXZfRUWYSVXYiZWbwkYZzoelwlVdqhPQcaNNPRKJIKHGEFEDCDDCoahnneckVYafTSXdWWVaRXWXVTYbykem2siqwrksedamaYPWPOKMJIHIFFFFEEEDxxqcUSRUfrwxyytgWTRTbovx1ytiYUSTcqy0sqacZUSTcrx0XTPVYUSSbqynjTSVZVSSaqxxVWeibVSSaoshYZiodURRankgYcspdTQRYmibllwoaSRQTgnh1yuZSSWSPXowyqcRNUaZRUkyleUOMSbdbfrsZUPLKOaYeppmPLIHIMTWajgaNHEFHJMPTdYVPIDFGHIKOUWUQLEEFGGGKPQSSOHEEFEEHPQRWTLFEEDDFMRURQLFDDDCDIQUJJGEDDDCCEILwpYSUhuxxsbSScsw0udTSctyxvgUSdw2rffVScw3oYZUSbv2uZeWSav4ymjYSav4wpmZSau2xqnaTZtz50oaTau275rWSYu476uaTSl246veQOWto0udPLQbnplaOLSctoaVQMUlgjXRPSSaeiXOLKOWSdfRJGIOFKXXPHFGDEMVSJDDvrbUTdruvteUSZotyugVSYpuzwiVSZrysqiWSZrzfceWSarqmdgWSbstoojXSbspmynXScskqzoVScunv1oUTcvs61mWWex370dcZes45xddbWj00whebTcstthhcSXmhnhcaQRcUbiVOKMRMQRNKGGLGJMIHGDEFJLHFECDEHKHEECDwvpcVSRUequvvvrfWSRSamtuxxthXSRSZmuvwyxmZTRSZnvxpkqncURRYnxynWRYbWSRXnwzaVMPSTSSYounYNGIMOQRYovnaPGGLOPRYnuncRIHLPSTaouohTKHKRZZclwtmUKINUbZWglxWOKKRYcZVimiOMHJQYcaTYUVJKHIPVZXRPOLJHGINRRSPLMLJGEGKLLKMMNMJGDFHIHGHJMMKIEDFEEEEHKLOLFCDEDDEGKMLMIDCCCCCFJMFGFDCCCBBCEGoafkqdairgXeddUVPRSTLMRTMRVXNSagIPUTGNQLFMQJFMPIEKNHDGKHCDGEBCCCobdhqdahpfXeVZUTIOSRIMRQRUWWadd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bPosryzwdv01qSqvvyvfaw10sVqvvxtRWv2xgTpuuxsPPr1uTLmuuwrRNdytOEVrusqSOWsoODMoulfSLQjdMDJgrgXMJNYXIDHUibUIGLSRICFPaUQHEJONGCFPUTPGDGLLEBDMTQOGCFJJECFLQNKECDFDCBGMPGHCBDDDCCEHIDDBACFGHIFFFBCBCDFGGFDBCDDEFIIIHGDBBloqngaVRSXfioopmieZUSXfjqtwzyriYUXgnpjej21sZSWfmssmy23xgRYekstq3531qTchlusl2432uXgknwscz433xcloqxuby4331nrssyxhz43440vuuyxq254453xtuwte154541wtturXv5340nlstqnVc133wRRmtkdRPr2zpMIYndYNMXvtaJGRcVUMIOgjSFFNVNMIEJWbPEDKOKJFDHRUMDCGJJJFDIMOJCCEHLHFFGGGDBCGKIHFEGDCCCFHIGFDCFGEFEGJIDDBBEIJMHDCFABABFKJJIFBAAAAACHJHHGDAkszztkbUSUadfkruvrgYUVaddUMOcwoWUWbgiZKJe0vUNSagnlWQw5yTKQbhmlZSz9zSHOejjfYSz9zRGOhniXYVz9yPFPkriRUY09yNGRnvjNPe29yMIapwkNOu69zMHhsxlQPy99zMFXsxmWRs89zMDSowkUOY38yMCNnvfRHNx7yMCJirWNGHj2uNCGVfUMFESrhMCEMWNMGEKabJCDHNKJHGKTTKCCHIMJEEIPMHCCGLJHDCFGGDBBDIHHDBDFDCBACGHGDBBFHHEBCGCCCBAEJLJEBCBCEEBBCEEDCAABCCBABCDDDBshTSxqWTyvZTzypd1yuo2yvs1ywu2zxv41yvuvtrUZUeLXROFNcRFFINCGKJACFGodUUjcVVgZYXUddYUihaNWgZMOcYROdgMRghKPggGKbcDGSUDCILBBCFABBBAABBmbUWogWX3vdZ4zme40rl30vrvwssThpiPXqmIRnoJMdhEJTWCFOPDDKMBEEGACFCjdUUOXVTLQaZUSefcYgjSafbQXfYKNegEMefFLefFLZYDEORDDFJEFEFDDDDBCECphUTchYUnffaywmfespiYhleXefYebcXGPaXCHWVBESTBBHNCBDGBCFEABDDABDCifUSPVXTgYcasslgYakjQWgeQciaNZkcHSieENdaDIVVBCLODBFLBBDFABCDAABCmu11vmdWTVbfgmtvrlfYUVafcSMKKLMNPTZbniIBABCFMSafonPCAABDLadhqoQCAABCKgjktrSDAAABKjnnxuVEAAACLlqs0vVGBAAGRotu2xTGBAAJmsuwxvTFBAAHlvuxqeODBAADYtuxlXICAAABNquwiPEBAAABHmtugODBAAABDTpseOEBAAAACJcoWOFBAAAABFRbOKEDBAAABEMQJJECBAAAADKLOJFCAAAAABHOMKGDBAAAAAEKJHEBBAAAAACIDDBAABBBCBBDBBAAAABDGGCBBAAAAABEFGDBAAAAAAABCCBBseYXmtvwnZWfuxzrcWduz1vfXbt01xhXZsz50kYXnz63nZWp054paVky44paVjv44paVhv23oZUgs12oZTdry1nZSanx0mYSXkvymYSWitxlXSXhvxkXSZj0ykXUdpxykXVhotwkXVhoqtkXUfmstkXTdluxkXVfk30mXWmv11lXVkwvviWUhrqrhWUdmtrhXUfmyxkYUfp11nZVgr12pZVgs02qaUfr02udUapueXWdw0ynYUcu0zraUbu01ucUbu13xfVat240jXas121mZZqy43oaYpz64rcZq075rdZq175rcZr275qcZr264pbYq153oaYp053oaXp032nZXlx31mYXnw30mYWny20lYWmw10lYWmw20mYVjv21mYVht62nYXqy74nZYs274oZYs274oZYr274pZYq1yylYXnyfdXTVgmWTSSUcdURSTUaaWSTTTZYaXVUSYbwnXVksvxqbUctwztdVbsz1vfWbu01xhXbu20tgXat14whXbv381iYbw594lYbx694lYbx683kXbx682jXbx671iWaw661hVZu460hVYt350gVYr24zgVZr04zfUZu14yfUZt24zfUZt13zgUZr050hVZs161iWav372jWav473kWav483lXZu463mXYr2wzmZXkwmniZWdivtkaXfmzzocYgqz0pcXfqx0tdWboueXWmuxxnXUdvyzrZUcu00sbUcv12vcVcw34xeVcw32ygWbt15ziXbv261jYcw472kYdx583lYcx683lYbx683lYbw683kYbw573kXbw562kXau352lXYr141lXXnz31lYWmx21mYWlv01nYXlu11nZXmv32oZWnx53paXoz53qaXoz54rbXnz54rbWmy44rbWlx12raWjvuxoaVfpqsmaVdlppjZVdkrskaUZkseXWjwywmYVevyyqaVdvz0tcVdv11veVcv22ufVZs23xgWZs150iXau361kYbw472lZcx583mZbw684mYaw583mZbv583lYbv573lYbv472lYbu472kXau462kXZt351jWYr241jWZs040jWZu141jWau250iWZu350hVYt350iVXt250hVZt251iVZu361iVYt32zhUYs2roaTXnwfcVSUglVVTSTYaRRSSSVUvoXXlrvxrcWetw0tfXctz0vhZdu00tgZcu05zjZbv283mZbv494nZaw584nZaw584mYav583lYav573kYbv572jXbv461jWZu451iWZr240hWas050hWbv260hVbw450hVbv45zgVav34zgUau32yfUYs10wfUXpyzvdTVoxxrdTVmwsreTUirplcTUjosobTUirsqgUUgm40jWVmv42lWVmy2zhUTjwzyiURdstgZXmtwxoaWeuxzsdWctz2vfYcu04ziZct152nabt165rcar166ufZp066vfZoz66ufZoz76ufZo076teZp066teZp065sdZp065sdYpz54qcXnz43qbXlx43paXmx53oaXny53oaYpz53paYpz53paXpz43paXoz43paXoz32oaXoyzxjYWlxroeXViskfZWVgmqlcXWgmzznaWgqz1scWfqy1sdVepx0wgVZnwkVUhx0yqYTcu01tbTau02vdUat13yfVau25zhWZt361kXYq162mZZs163obct274pbbu385qbau495qbau485pbau485oaau484oZau474nZZu473mYYr363mYXn062lXYoz52lXZs152kXZs251jWZs151jVYr151jVYr151jVYq021iVXpyzygUUlvvteTUitqodTUhppmeUTgmpofVTfnrneVUgmzxmYTfsviVVjxzxoYUevzzraUdv01ucVdw24xeWdx36zgXdx471iYdx582kYex583lZdx684mZdx695nZcx695oZbx695oabw684oabv584nabv574nZbu463nZau363mYZs262mYZs252lYZs252lXZs152lXZs151kXZs151jWZs141jWZr040iVYr041jVXpz41jWWny31kWVlw31kWVkw31kWVjv31kWUjw33pYTeuufYXnuxxoZWfvy0scWev03weXew25yhYex461iYex473lZdw484nacw585oacw585pabv595qbau585qbau485qbbu474pbat474pbat363oaas263oZZr153nZZr153nZYq152nZYq053nYYq052mYYq052mXYq052mXXpz52lXXpz52kWXpz52jWXpz52jVXpz41jVWoz0ziVUkvxwhUUhswuiVTgpzymXScrwkVUiy0yqZUdv00tbUdv12vcVdw24xeWdx42wfXex4ymYWdx40mWVdx43qXVcx47zbUbw584mYbw585pabv595paav585pbau585qbau475qbat364qbas264qbZq153pbZp043paZpz42paZpz42oaZpz32nZYoy21nZYnx10mYXmw10mYWlv00lXWku1zlXVku10lXVju10mXUju21mXUju32mXUjv34rZTfuxlWVmuxzraTduy1vcUat03xfVat14zgWbu250jXbu261jYbv361hXcv372iYcu373jZcu384lZcv485obcw596qbcw596qbbw595pbcw585oacw584mZdx583mZcx673lYcx572kXbw572jXbw461jWbw461iWbv451iXcv350hWbu34zhWbu23zhVas13zgVZr02zhVXoy1ziVVkw20lWUjv31nYUjv22rbTetwlWViwzyqaVevz1ucWdv1xtfXev2sebYfw11iUXfy48xXWfz693cVf07-5kXe08-5mYe08-5nZd08-6nZdz895nZdy795nZdx684mZcw573lYbw562mYbu473mYat363mYat263mYas263lXZs163lXYr153lXYq052lWYq052kWXp052kWXoz42lXWmx21lXWkw10lXWju10kXVju0zjWUht0yjVUhs00nXTdsodikpehqWZTYTVTQUVVUYVRXdXNNaVMJVUNHTUNHPTNHLRNHGKMIDHLIBELIACKJqdjmofgqSXPQLQMGLROIOSSTTUPNUWPLSVOJPWOHOUNHNMMGHJKGDHKGCFKGBDLHqdilrfgpebTXSUUTQSTTNRXVNPWbYRRTXUOKPTOIHMLHEILHDHLKCGKIDFKHCELIkcfhnfgnTYTUKQNJIONGIOPJIORMPPPRZUNKVWPJPRPJFKMHCFKHBEJHBEKHCDKIqdpuoehtVYOPVVNGUXRMUVXYWTWZYUSXUVPOTUPLNSOLILMHHKLGFIKGDHKGCELHxvnZTSSXjuxxzxqcUSTWgtxy1zseVTTXhu0031ufWTUWfu1364wgVTUXWgy386yhUSUabb06970iUSVcjf18980jVTVclk29980iVSVcll3998zfUSVclk3987yeTSVbkl3886xcSSUagh1876wcSSUZcYu664vaSSUZYRh042qYSRUZYQZuxzlWRRTYXMUlpvkVRRTYXMUdmrjVRRTYVLWemngVRRTZYKSd0tgURRTafOTm2whUQRTaldaq0viUQRTalsvxotiUQQTZfUXkcphUQQTZeNJPZicTQQTZeNMOjcXSQQSZeTRdWXUSQQSZgZnbiZYTQQSYfWqp0sgVQQSYiZbu0wlWRQSYlwxvzvkXRQSYlq23wsiWRQSYmy00uqhWRQSZmz0yrogWRRTZlxxvpmfVRRTZlvvtoleVRRTZkuuroldURRTZlttrpleURRUalutrqnfURSVbmvusrogVRSVbnwvtrogVRTWcowwusogVSTXdpxwutphWTUYeqzxvurkZUUXdozzwodrxuhpyykozzljvymgrukfpqgeooeepoddqncdqkbcqgZbpdXandXamhaamkfZmlcsxoepzrfo0thlxuijvshfrlechkcdmhbcknccpmcboiaZmfYZkeZZjhaalkfZmkbotpdmvqelwrfiupfhsofgsmdgslbesmbdrmbbpkaZmhZYkeYXheYXghaXhkfXhmdtypfrzshs2uip2vjnzrigtccVVWWUQXVVWNSSQLPQMSRVQhYcmibcpkccpoibqncotrfmvuhmwvjkvujjuqgfrdaTVTURMTTRNORQLSSUPiYbmjbbojcalmdalpjYlpdpvuhmwykmxyljuxmhrsjfpmeeokbepiZdpgYcpeXbocWanbWYkcWYigZYikfXiicpuoeoxsfozuhkwujgsrhaggdWUXXUTVVSRMRPMQQUPiZbmibcphbcojccomhaovtkYTSTXjtvwxvobUSTWhswwzxqcUSTXiuzy0zrdVTUXfqx0x0tdUTUXYUer52vdTSVYXQbs75xeTSVZZRev76yfUSVaZWjx65yhUSVacaq065yhUSVaeex464xgUSVafhz553wfTSUZbez542vfTSUYYaw432vfTSUYWWu341ueTRUXWSs341tdTRTXVPl130scTRTYWNdw40rbSRTZcOYt40paSRTZfSZr40pZRRTahaow40pZRRTZhdx440oYRQTYcXp440pYRQTYcSVv41pYRQTYdTSo41pYRQTYfXTo51pYRQSZgZVp40pYRQSYhdZq4zoYRQSYheft3ymXQQSYgdas1xmXQQSYffir0vlWRQSYknxyxtjWQQSYmy11vrhVQQSYly0zspgVQRTYlxywrofVQRTYlvwupmeUQRTZluusoldURRUalutrpmdURSUamuusqnfVRSVbnvvsrnfVRSVcnwvtrnfVSTWcoxwurnfVSUXeqyxusogWTVYfryxvtqjYTVYdoyzvtqhVSSTZktuuvslYTSTXisvvxumZTSUYiuxx0wobUTUZjvz020rcUTVZgmu152tdUTVacXhx53veTSVbfXfu53wfTSVcjdv043wfTSVclj0542vfUSUblm1531vfTSUako1531ufUSUajm1531tfUSTZij0541tfUSTYghz541teURTYgfw430seURSYger230sdTRSXhkpz30rbTRSXjo0141raSRSXkx1551qaSQSXjv4552rZRQSYir1652rZRQSYiji052raRQSYklds51qZRQSYlpes52rZRQSYlqgs52rZRQSYlpht41qZRQSYknit30pYRQSYjmhu3zoXRQTYkmes1xmWQQTZjnfqzvkWQRTZlqxwxtiVQRTZnz01uqgUQRTanz0yrofUQRUanyxvpldUQSUbnwvtokcTRSVbnvtrnkcTRSVcnvtqnkcTRTWdovtqokcURTXepwurpldUSUXeqwuspldUSUYfqxuspldUTVZgryvsqmeVTWahsywtrohXTWZfqzyuspgVRSTZltuttrjXSSTYjsvuvskYTSUYjuwwyvmZTTVZkwzy1yoaTTVaktz130rbTTVbifhx52sbTSVcibcs42tbTSVdldgt31tdTSVdngiv20sdUSVcnnmv2zrdTSVcnpqx2zrdTSUbmnox2zrdTSUalmkv1zrdTSUalnit2zrcTRTZkoht3zqbSRTZjljt2zpbSRTYjlit2zpaSRTYjokt3zpZSRSYktxy30pZRRSYlv0330qZRQTYksq041qZRQSZltqx51rZRQSYmww041rZRQSYn022z1rZRQSZn130v0rYRQSZn02xtyrZRQSZnzwtxyqZRQSYlvuuxypYRQSYjsvvwwnXRQSYjuxw0wmXQQTZmxuyyukWQRTZn00yvrhVQRTZnz0ztpgUQRUanyyxqneUQRUanxwupldTQSVbnwvsokcTRSVcnvurokcTRTWcovurpldURTWdpwuspldUSUXepwvspldUSUYfqxuspmdUTVZfryvsqmeVTWagsywtrohXUWZfqzyuspgVRRSXjstttrjYSRSWgruuvtlYTSTXhswvyumZTSUYjuyyzxpbUTUZlwyzvyqbTSUbnywt40scTSVcpw0152tdUSVdr11430scUSVds1342zrcTSWds0v11yqbTSWdr10z1xpaSSWerz120xoZSSWeryuz1xnZSSWdrzvx1xnYSSVdr1100wnYSSVdrz020wlXRSVdrysy1wlXRSVdrzvx1wlXRRVdr1100vkWRRVdrzz21xkWRRVdr0vz2ymWRSVds1zz1ymWRRVds2111xmWQRVds2012ynWQRVdt2y12ynXRRUdqzy01ynXRRUcpq11zyoXRRUbq111vxnXRRTao01xxwnXRRTYjstvzwmXQRTYgpvxzvlWQRTZmy11xtjWQRTZn010vrhVQRTZmy0ytpgUQRTZmxywrofUQRTZmwxvrnfUQRUamwwurnfURSUamwwusofVRSVamwwuspgVRSVbnxxvspgVSTVcoxxvtpgVSTWcoyywuqhWTUXdpzywuskZTUXcnyzxeZoujalunckvodhtoefqoddomccnlbcnkadokadpiacpfYbobWbncWamfZanjeZmgaqwjajucadheadfcacgcZcgdZcjiZenjafqjafsjadshZaldYblcXdpeYcqhcZofapuiaiscaeencgooefqnddokccllbeoiaephZeqgYereYdrbXcqaWbocWamfaYlfapuhaiscaddeafjfbdmWYbfQUaeRTcgkZfqldfsgZdlhZcpeYcpcXboeYboicZneZosiamvkbnykcjvebflaYfihYgqkafrlafqocdrndbklcalhaYkhZYjkcZkoiZkfZnsiaksibhmgbhmjbhsibfraYekeXenladnmcdnlccomcanjbZliaYklcZkpjYkearvgajtZYZYZXbYbZdfWYdeTWdiUVdlgXdnmbdqnccplbbohaaneYamfZamidYmspfURRSXjsuttqiXSRSWhruuvsjXSSTXhswvxulYTSTYiuyx0wnZTSUZlx001zpaTSUbo131z0rbTSVcq25031scTSVes03431scTSWfu3442zrbTSWfu3441ypbTSWfu3330xoZSSWfu2220xnYSSWfu2210wnYSSWfu321zwmYSSWfu221zvlXSSWfu3210vkXSSWfu2210vkWRSWfu3210vkWRSWfu3210vkWRSWeu3220wkVRSWdp2320wlWRSWejs11zwmWRSWfmhv00wlWRSWelZoz1xmWRSVelUgwzynXRSVemUarqwnXRSVdnZXgnunXRRVdmbZdxvmXRRUdkYXltwmXRRUbjXaipumXRRTaiYZgqslWQRTZgcehxtkWQRTZlouuwsiVQRTZmyz0urhVQRUZmyzyspgUQRUamxywsofURRUanxxvsofURSUanxxvsogVRSVbnxxvtpgVRSVbnyyvtqhVSTVcoyywvrhWSTWcpzzxuriWTUXdpzzxuskZTUXcny0xqmcTRSUbnutsrofURSUZktuttpgVSSUZkuwuvriWSTVamwywytkXSTVbnz1z1wmYSTVcoy2230pZSSVdrvt041rbSSVet3z031scTSVeu5531zscTSVdt4430zrcTSVds3321yrcTSUcr3320zrcTRUbr3310zrcTRUbq3310yqbTRTap3410yqbTRTZp3420zqbTRTZp2321zraSRTZo1y01zraSRSZo2301zqaSRSZo1122zqaRRTZmtrz2zqZRRTalkiu2zqZRRTalebs10qZRRUblaUnnyqZRRUcmaOXevqZRRUcofLNaspYRRVdngLJdsoYRRVdlZLMesnXRRVekSJNermWRRWejQKPeqkWRSWcgPLQgpjVRSWaZPOTiohURSWaXRTYrofTRTWacZdkrndTRTXdknnpplcTRUYfqxusokbTSUYgsyvsokbTSVZgsyvrojbTSVZgsyvrokbTSVahtzvrqlcUTWahtzwtqmdUTWbiu0xuqmdVUXcju0wtqngWUXbhr0xtrmbSRSVcpvutsofURSUamvvutpgVRSUalvwvuqhVSSVbmxywxsiWSTVcoz1z0vlXSTWdq2422ynYSTWet56530qaSSWfv6752zqbTSWfv6641yqbTSVev6530xqbSSVeu542zxpbSSVdt542zxpbSSUcs5420xpbTSUcr2220xpaSRUbr0sz1xpbSRTaqylu0xobSRTapyirwxpaSRTapwdmuwpaSRTapvbisvoaSRTapwZfsvpZRRTaouaezxpZRRTalkZk2zpZRRUbjYTmx0qZRRUcjTNgiyrZRRVckRIQburZRRUdkRHJauqZRQTdkQIIYtqYRQTdkQIIZroXRRTdlSIJfsmWRRUdkWLPfrlWRRVcfTNQcpjVRSVbYOMOdniURTWbYQQRemgURTXcdYXWkleTRUXdmqlhpldTRUYfryvrplcTSUZgszwtokbTSVZhtzwsokbTSVZhtzvspkbTSVaiuzwsqlcUTWaiu0xtqmdUUXbju0xurmdVUYcju0xurogWUXcis0yutodTRSUcpxwvtqgURSUamwxwuqgVRSVamwxwvrhVRTVbnyzxwsiVSTWdp01zytjWSTXfsz110vkWSUYenvqy1wmXSTZcUWwy0wmYSUZdRPlzyulXSUZeUTtyxukXSUagZWu1xukXSUZgcUmywtkXSUZfaQgtxskXSTYdUMarxtjXSTYcTJYpxtkXSTXcTIToytjXSTXcVITmyujXRSWebJRmyukWRSWehLRlzvkWRSWejMSm0wlWRSWekORn1xlXRSVelSRn3ynXRRVelSRn40pYRRWelTQn52rZRRVemTQnz2saRRVdqdNgh0taRRVdssURbwtZRQTdrvSMavtaRQScpqRJZusaRQSbmiPJbtraRQSbkbMLdtqZRQTbjXMMfspYRRTbhYPSgnmXRRUbkfYXnmjWRRUbowpjvqiVRSVbp00wvrhURSVcp00yuqgURSWcq00xupfURTWdq00xtpgURTXer1zxuqgVSUYfs10xuqgVTVZgs10xtqgVUWaht1zxtrjXUWagq00wcasxeZnxfamqhbqzgbn0dZmxeZlyfYkyiZjxmagwnbZomcZkiaalgZZkhaZkjeYjbbv1cZpzcZosgapzgamzgajwhZgukafsocfsqddrpeYkmcYhhaZkeYZkfZZlhdYkbauzeZqziaq1kco0jclyibjwkahukaftmcftlcgsodftmdftibdsfZdqgZdridapdasyeZlwaYhjganvfamyeZlxeYjwgYiwiZhvmbgvocetndbpkcamgaZlgZZkhdXibau0dZqzfZp0gaozgamygZhvdYZfaXaWkafppdfuqeesoedqjbbogZangZanidZmbau0dZq0gap0hanzgakxhaiwjagujbesYZZiLRSQMPRNPRTPWTXZgYbnjbcqmgapcatyeYmweZhmgaowgbnzfZlxfZiwiZgunbguqdftqecqoeZjkcZjgZYjgZYihdXhsmbSRTWesywvtpfURTWcpyxwuqgURTWcpyywvrhVSTWdpz0yxtiVSTXdq11zzukWSUXfs3422xlXSTXgrz342ynYSTXgpip01xoZSTXgtpyz0xnZSTXgw1340wnZSTXgw6630wnZSTXfv6641xoZSSWfu4342xoZSSWeuzp02yoZSSVdtwcs3zoZSSVcswZo3zoZSSUbrwZn30pZSSUbqwan30pZSSUbqwao4zoZSSVcrvao40pZRSVcrwZo40qZRRVcqvao41qZRRVcomWnu1saRRVdndOcgytbSRWemZLOdwtaSRWfoXLMautaSRWfrhNMPkraRRVfsnPJKVnZRRUfrlPJLTjZRRUfocMIOViYRQUelUHHPaiXRQUdgRHHPYhWRRVcbOJJYYeVRSXehYTRqhdURTYhtyvoupfUSUZhu31ytoeTSVZhu20xrndTSVaiv2zwrmcTSWbjv2yvqmcTTWbjw2yuqmcUTXckw1yuqmdUUYckw1yurneVVZdkv0xurogWVYdiqxxutncSRUXgu0ywupfTRTXerzywupfUSUXer0zxvqgUSUYfs10ywrgVSUZgt22zythVSVaiv4410ujVSVajsx130vkWSVbkmTav0vkXSValmNRnzukXSUaloNRnzukXSUalqORm0vkXSUalqPSnwvlXSUZkqPNikulXSUZjrULWaqmXSTYiufMMYqmXSTXhwuQKXpmXSTXgvyTJWpnYSSWfuyTIZqnYSSWeuzWKcsoYSSWetyYPgtpYSSWetyWSfvrZRSWetyVPdwraRSWetzXNYvubSSWeu1cLXvvcSSWfu2iNXwwdTSXfu1hPQswdTSXgw1cNJYtdSSXhw0aNKQocSRWhxzXOJRmcSRUgvyULIQlbSRUfrsSIJRkaSRUeodMHNTjZRRUdkXKIXYgYSSVdjbTNxqjXSUYft0xrzvkWSUYgu442xtiVSUZgu431vrgUSVZhv42zuqfUSWaiv31ytpfUSWaiw31xsoeUTWahszywnmdUUXbfijlpkjcUUYdinnkjnleWVYdipspnwpdSRUXhv20ywsgURTWes11zxshURTXer120ytiVRTXes231zujVSTXft3421wkWSUYgu5643ymXSUYdnw3640oYSTWXPNYx4zoZSTVQIDNo4zoZSTUOHCNn4zoZSTUOHDMm00pZSTVPHEJihwpZSTWSJGFPbtqZSTXXLJFIcuqaSTXdSKHJfvrZSSXglPHNgurZSSWfnWIOhtqZSSWemUJQisqZSSWbfVJShrpZSSWZUSJRfuqZSTVXPPHNatqZRSURMLGIbtrZRRSPKIFIbusaRRROJIFIYuubSRQNHHHHTrucSQPMGEHIMescSQOLGDGHJVobSQOKFDIIHRmbSQNKFDHHGOkaSQNKFDGGHNiZSQOKFCHILPhYRQPLGDGJNThYRQPMHDIJSVhXRRPNIEJOdafWSTTRPNSUvpgVTWbgkourwshVTXckw221vrgUTXbgr12ztpfUTWZXVetxlmeUTVWWSQYlcdaTTWZcbXZagdYTUXbhnkiglibUVZdkttplomfVVZdjtyuqjdWTVZfnttpmpiZUUZfowzvrtodUTYdksxwwiogVTXaVONYexqhWSVaVJDQl1uiWSUaZLDOn2viWSTZdPEPn2viWRTYdSGPo2viWRSYcSHPn2vjXRSYdVIPn0uiXRSXebRTmvsiWRSWdijgnqogWRSWckpqpolfWRSWbhloppleWRSVZachormeVRSWYUSXluoeVRSWXQLSkvpeVRTWULHOjsqfVRUXSKFMfmofVSUZXSPRauofVSUbjpqurtoeURUalunvxrmdURUajvzxvpkcURUZhs0yunjbTRTXfqwvsliaTRSWdnutqlhaTRSWclssplhaURTWclsromjcVSTWbjrspjdWTUYdlrrnlnhZTUXdluwtprmcUTXektxvumneVTXfgWehlvoeVTWfiOHSmyqeVSVeiNDOlzreURVdhMDQmzrfVRUcgLDQnzrfVRUbgMESnyrfVRTahPGToxrfVRTZidNUnvqgVRTYgmfdnrofWRSWdlppqpnfWRSWbimqrpmfWRSVchejpsngXSSVdiZcnvqhXRRVdiTVmwsiXSRWfkRRkotkYSSWdiSObirlZSSWegaWVytmaSSWgszzuyvlZSSVes343wskZSRVdq020uqiYSRUbnxzysphXSRUalvxwqnfXRRTZjtvupmfWSRUZjsuspleWSSUajstspmgXSSTYgqtsieXTUWbhnomkmhaUTWbiqsqnsmdVSWclv0yuvqgWSVckltzzyrgWSVcmgUjw0tgWSUboqPox1tgVRUbnsOUw1thWRTanrOPn0thWRTamqMPn0thWRTYkpMPmztiWRSXhoRRmxtiXRSWemfdourjXSSVbjpqssqjYSSVahnrtrpiYSRUbgdmrtqiZSRUcgWepwsjZSRVchRXozulaSRVdiOSn1wmaTRVcfNQm3yobTRVcbUVn3zpcTRVeqwxx1ypcTRVdq144ywocTRUcoz11wtmaTRUbmwzzuskZSRTZkuxxtqiYSRTYjswvrohYSRTYhrvurogXSRTYhrutrphYRQSWfqvujfYUTVYekmlkmibVTUYelppnsofWSTYhrwwtxsjYSTXhu11z1wmaTSXgv4432yobTSWfv00450pbTRVeuwbw50qcTRUdtvWn50qcTRUdsvWn51qcTRUcquWn40qdTRTbnwcn1zqdTRTZkvwuyxpdURTYgpvyvvodURTYfmsvvtncTRTZfeotvtnbTRUbgYjsxunbTRVchWiszvnbTSWceSnw1xnbTSXeYTdv2yobTTYiprwy3yobTTYiqhlz2yoaTTYhtzyy0wnaTTXgr033xulZTTXepy10vskYSSWdnwzyuqiYSRUblvxxtphXSRUakuxwtpgWRRTZjuxvtqjYRQSWgsxwjgaUTUWbgkkknkdWTTWbhmnmsphXSSWclstryumaSSVdoxzy3zqcTRVdq14351seURUdqv0673tfURUcpnby73tfURTcomaq73ugVRTbnnht63tgVRTantpx63ufVRTZluy142ugVRSYit0310tgVRSXfpw0zysgVRSYgouxyxsfURTZhpuwzxrfURTajlvx0yrfURUcnmx02zrfUSWft12330rfUSXhv57551seUTXgrz4741reUTYfhfjz00rdUTXgryxu2zqdUTXfr2541ypcUSWdp044zwnbTSVcny22yvmaTSVbmw00wtkZSSUalwzzwsjYRQTZkw0zxumaSPRWhu0zkidXTTUXchjknlgZUTUXcilltqlbUSTYgnrrzwreURTZjtxx42ugVRTamy3374wgVRTbls1784wgVRUdjTZz74vfURUdjLQq73ufURUdjKOp63teURUcfKOo63teTRUbeUUp52tdTRUbltwx41sdTRUaju2520rdTRUaktz220rdTRVcnuz120sdTRVeqy0130sfUSWfs13341tgVSWgu35563ugVTXhv57774vfVTXfr15865wfUSWcdhi0x3wfVSVbdYZkq0xjWTUbmsge30wjXSUZly2y42viXSTYjw4531thXSSXhv2420sgWSSXhu232zrfWTTXhu2331tiYUTWfs13jhcVTSUWcgjjmkfXTTUWchlltqjZTSUYgnsr0xobTRUajtyz51sdTRUcny4474ueTRUent2785ufURVfmXdz85vfURVfnXox85wgURVfqfy685wgURUdt04986xhURTbo27976yiVRTYjw4765yjWRSXgr0544zkWRSXgqy244zlXRSXhry1450mYSSYju02661nZSTZlx24772oaTTanz56873qbUUbnw48983rbTUbkhj2683qaTUZgWYrt51nWSTXYSRehzzjVSTYZRNTjswkYTTYhgWU3zwkYTTYkxzv53viXTTYky5641tgWSTYkx462zqeVTTZky4420sgXTUYiw44jgZUSTUXdijjmjcVTTUXdjmlsofWSTVahpsrzujXRSWcmvzy3ylXRSXgs1444zmYSTZgo0775zmXSUcgTX175zlXSVehLNz85ykWSVeiKMz94ykWSVeiLOz84xkWSVckVY184xjVSUaktx583xjVRUaiu5873wjVSUait4763xkWSVbkv4764ylXSVdmx5875znYTWepz79861oYTXfou39972qYUYeibb5973qXTYdWMS0973qWSXbTJRz972oVSWaSJQx850jURVZTLNo40xfTRTVTMMdvprfUSTVSMKZkgjfVSTVSNKUdZdcXSTUSNJQWVZbXTTVVOJOTRUYYUTTTOHKPkhaUSSTWcikknkdWSSTWcimmtogWSSUYfoss0ukXRSUalrwz4znZSSVdpsfx10nZSSXhqrZnfxoYSTampPKPhtnXSUcqsKHO0wnXRUdqtLLh30mXRUcptMLk0znXRUamvWOi5zmXRTZiwycp60nXRTYgt55060nXRTZhs48871oYSUZiu49983qaSUakw59984sbTVcmu3--95vdUWdlqj6-96vfVXejcf2-96wgVXfiSj4-97xhUWehQf5-96wgUVcfPX3-85uaTUZbQQy963sYRTWTNMn40zoXRSTQLLZunskXRRRPLLUgdhfXSRRQLKTaWacXTSRPJGMUSVaYUSSPKFHOkhaUSRSWcillokeWSRSVbjmntphXSSTWenss1vkYSRTYiu0060nYSRTZly55vxlYSRUboyz3LVbWSRVes2lYDJTVSSWgv7xSCGPUSSWgw7zWCFNTSRVeu6zWQKOUSRUcq43b0rXVSRUam07185raTRUaly6993seTRUbmy69uvabTSVdp024HOQTTSXgszucBDIQSTZjqrYOBCHOSVbikRIDBCGMSXegOHBABCGMSYfgKBAABCGMRYdaJBAACDHMRXdaJBAADEINRXcXNCBBFGKORWaUKDCCHJMPRUXRIDDEKMPRRSROHDEGNPTTSRQNIEGJQSVVSRPMHEILRTXWURPMHEINyzukZTRUblsvottlbVRSYgnsRUZbYURSXdcaHIRaaURRXgaQGCGQdXSRWimTQDCHQXSRWhsghHBFNSSRVhvylKBGOSSRVhv1sOGMTZTRWhv2wgLjcbVSWiu1smVandWSXjttp00vneVSYksnkx40odVTZlsldoyvlbVTalqiXfoohYUUckdaSZiicXTUdjSROUcdYURUdhPLMQXZWSQTbbPKLOTVTQPRZaRLNNQSQOOPUXSOLNOPOMNNNOONIKMNMMMMMKIJrtrjaURSXelootumdVSRVcjnelwqfWSRVcgiRYxuiXSRVdgaLQwylYSRWfjYGMr0mZSRWhlWFLnymZSRXjnVEMtylZSSYkoVJPwzkYSSZmqVUfzzkXSTaosZbp2xiWSTbquedq0uhWSUdrwibmwrfXSVeswiXhsoeWTVertgTcoldWUWfofZPWkkdWUWflUQMSchbVTWcdOKKPYeaURUXSLIJNVcaUQRTQJIJLRXXURQQPLJIKOSSQPONLJJHJMPPONMLJHHnokcVRQTYfkmpqngXSQSXdjmmrrjaTQSXdjmagvodURSXfihSVwugWRSXhmeQSxxiXRSXinfMQwyjYSRXjobMPwxkYSRXjocKQwxjYSRXkoZJRuwjXSRYlpXLUttiXSSZmqXNXrqgXRSaorYNYpneVRTcqtZMWmldURVeoqZLSijcURVgmWSKQafbVSWglPJKPXbZVUYghOHKOVXVSSXfePILNTUSQPRYdTMOOQSQONNPTSQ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CDFEfarwhanvibmwfZdkcYUZfYUWYYVUaYVQneZVtlnrrklvfaXYNPTOHJMJEGGFCDEDeZpugamuianxhaguaYTUVWTMTVTNZWUQmcbZskkrlddjVWTRKNRKFIMICEGFCCEDfaqvhamviboxjbnzhajwdXZidXWbcYYXcXceWWisUTivLObkGJRWEGKODEGGDDEEtkVRWkuvuoYSVhtvxraTVhvx1ucTVjy14xdTVj151xdTViy3frcTWjoiYdaSXnvedeXSXnzkikZRUm2rqbTQTh24mWPPTmy1fUMMPhxtaRJJLasoWPIHITkiRNHGHPecQLFFGMWYJJEEFINPCEDEEFGFBBCDEECCAABCDDBBAABBCCBAqgTTaottrjVSYkttumWSYkuwypXSXgnxzrYSWYYrytZSXYSkboaSYiVTXaYRXlhXdbYRSkqfliaTQaztpZTWVWx3rZPWYVo0ndRXZRaogdTXSMRdWWRPLHLUPPMJHFHNKMIGFEEIEFEEEECDCDDDEDBBABCDEDBAAABDEDBAAABCDDBArjUSXlturlWRVhsttnXSWhsuuoXSWjuvwpYSXiuxspYSWeipyqYTYafsvrYTbgWmjoYTclUXmoXScqdaoqaSaoskjodWYfYfspdYQNUdwvcVPIPkXicTOHGQLRWTPIDHFIQUQIDDCFMRRJDCBDJQQKDBBBGNPLECABDILJDBAACGJJEBofTTbossoiVSYkrrpiVTYkssrjVTanvutlVTamuxqmWTYdbnpoXSVSPdgnXQPKJSemYQNHGOcnZQNIGLencRNLNPtkcWSSipmdUZbeothXQYbakoZXQYbSXdOPTYYPORKLQZZOKLHHOXZPHIEFKVWPEECDHQTOECBBELPNDBAACHMLEAbaqvaXktbXksdYlweXguYUSVYTMJbYUMienrSWhqTTTTKQRLHLOKHJJGCFHEBCFDcasxdYmvcYktVVemQRPRQQJGRRKEYVTNhcjpPTfhVPViNQNLHLMGEHIFCEFDBCECcZpvcXjrdXiqfYjthakwgajvXYfgZZheRVipLQcgKPXaLQTPFKOLDFIHCDFEBCECeZpufYjseZjrYWemSRQSXQKITRHEWVQIgcimTWXWUWOJLRMFGKIEEIHDBEFDBCEDdYoueYireYiqbXenXUVaWSNRWTOLYXZTYXioPTdjPSYbJQVSEJQMCGMJBEIFBCHFbZpubXjrcXjqeYkufZiuaXceXWYZYZfcZXkrOThmLQbcKPXUGJPPEHHICEFEBCEDcZrwcYmucYluXWgoVUZYTTXXUTSPaXXRgcjqLTcdHMXYJLTRGKQNCGNLBDJJBCGFdXSQSWdkppkheYSQSXemttnjfZSRUbkpsvsmcYSSXfpoPRklRSRUcirrLFPXKMNTjotrMFKLIKJPnsuqMFJIGJHNquurOFGGEIGMqvuwWGFECFFMrwuzsJFDCEEMsxuzwOGDCEEMtyvyvQIECEFJrzvvrOJFEEEEXwwrXIEFHFFDPswqPEDGJHEEOpujNEEHIIFDKcnXKGGHHGDCHVcOFFFGGHCBGTVNFDDEHHDCELPJFJEDMLFCDHKHDGLKTLICDFIGFIQVTLGCBCEDEMKVPHCBABBBBEHOJGCBBBBBBCHKEEEFFBBBBBCFfZSQRVbjpqnkibURRVchlqrmldURTZegTXrrkdVSVdhWKNlqmfWSXhncIMprqkbPUntoLMrvvqgMPouqMMsyzwlLNpvqMMu041qMNpwrMNx554tMOpxrOQy743tMPqxsPW073ymLPrxrPU062uVIOrtlMRy51tOENqpTJPx3vqNDMppPEPv2oeMDLjlOFLrzmZKEJVXLEJeueTIDHQOHDJWjYOFCFKLGCGVcTNFCDHIGDGPWNLEBCEHGGINPOKFBCDDDDFLPHIDBCDCDCGJKGFEBBBBBBEGGNJFBABBBBCLOHGDBABBBBBEIUbqrUaswYbw2efp0chicqnrqzutz1xvzuvqxVhaUQZUKNVSILPOHMNKFDFECBBDCVbrsVWltTRLRPSJDQUMESYOFSZQGRZSIRZTKTbTKQZTIMUSIJONHELKFACFEAACDVdtuVYpxWWWeXafVpktwsopzYhYVQYTJOXSINWTILUQIKQOGJMJFGIGDDGEDBCCBWcuwVWmvVSMSVUJFWWKEhgVKuqtsyuw3surySfcYMWWMIRVKINQLGKJGDEDDCDCBTanoUZqsYbuzhhu2jmrzQennXdnkzvtu11xz10x0uyuyQdbUGMPJFKOJGDGRDDBEUZoqVXpuZZrzigpxjlouXdonyrqu20uw21xz12z02201uyuzQaVSEIIFDIIEBDIGfYSQSWckrrnkibURSWcimoonjdVSUahfVTajleWTXensZSikngZZdjqyzmssojfhmqty44yurnlnruvy461wvrruwvvy461yzwvyyxwy47300yyzzxwz4752zyz00yxz5752yyz22zy05741xxw03zx03540wtph0zxwvs1ztoVVvzxrVXvyogNMpxtjONnwfWKIZrmWJKamXQGHRffPGKWbUMEEPWWNEIVZPLEDIMNIDFMTKIECILJGDEILJHECEKLHEDFJFFDCEGIIFEEFCCCCFIIGDCCCAABDHJJGDBBBAABEHJIHDBBBfYSQSXemssnjgcURTYejopmlYaVSWdleUORXjbVUajsqPFMangWSapvuTFOepkcMRrxuUHRgtphLNrzuTHUkxumMMsztRKZn0xpMMs0tPMqw0yqMMt0uOJq2zvoMMu1uNFXvyqYILu1uNDRmwoPELtyrODPkpkLCLtvcKEPiiVICLsuVIFQiePECLpqQGFPgWMDCMfaKDFNXNKDCIWQGCELPKIDBGMMFCEKMHGDBFNJEBCEIEECBFJKFBCEECCCBDGFFCCGECCCCDGGECBDEBBBBCGFDBBBCBBBBDEECBBBBBBBBDEEDBBBBfYSRTZgputokibUSUahnqqpnhcVUZhnlbTYiibWWepwsXNbgjdWUat0wVOlnlhaMSt0vVPnqomgKOtzsYZqsrqkLOtynYqwuuunLOtxjWx1xvvpNOtyfVy3zvupPOu2rXz3zuupOOu2uUu2xttpMNu1tRbyxttoLMuxmQRtwtriKLtvaOQrvqmSHJkrWKNoukcMEIYcRIIapcVHDHSWMHIUeXSGCHMRLGGRYSPGBDJJIEELTMKFBCFIHEDHMMLGBBBEHECEKJJHDCCCDFDEHEIGEGHGGDBBDCDEEGHHFCAABCCDDEFEDBAABcWRSWdmtwslhgZTTXflquvqlhbVWdmoechmmhaVXiuxgVinlidXPWv2wcZromhdQRt2xYYrrpmldSt2wXWsuspqmVu2vVTtwusspXu2vUUuyvstqYv2xWSv0vstpXw3yaQu0usqlWw3xYOrzusnSPs3wUJcuupjLHhytVJSmrkQHGYqfUVZkjcLDGUiTLPYjZTHEJRWNHKQaPLEDJQQKHIMRJIEDIPNIEFLMFEDGFKKFCEJIHFCCFIKGCDIHHIEBEHFFCCFHFFECDDDBBCEGDDFFHHFDAACDCDEEEEDBAABCDDDDDCBAAAACcVRTXfowytkgdYTVagpz3ypifZUXhswx0zsmfYRSfx1gXhlkgZPRp05xZhokjdQPt351feqnnjYQu450carqqogSu441dVsusqlVv444oUswtqlYw556xYtxurlVw656zYpyvslQl555zVWrvqiLR042xaZlqmTHLu4yjWdmgfNEIiytXOTeaXJDHZpeQJPXUSGCGTfUKLMSQNFCGQXPFHOQNIDBGNSLFHLQIGDBEJKJGHKKFHECDGIGEEGGFGFDDDECBDFFFFGFEECDBCEFEEEDCBBAAACDDDDCBAAAAABDCDDDCBAAAAACeYSTXckv1wnjeaUTYehmutkiZZURXlsbNPUXibSNVu4sLKUdkfVKTx7zSQejnibKQy80VTinqmeKPy81XVipsohKOy81ZVdptphKNy81ZQWmupgKNz91XLTkvodJMz91ZKRkwnUGMz90XOTkvnNDMy8zTSalpkLCMy5wPMYmhWICOx0fMITibPEDPuvUHIQdRKCDOlkQGIQVKICDOedMFHNOIGCDOYWKEGKLGEBDLQQIDFJHIGCDLQNGCCEJFFCBFKLGCCEFFEDCBCCCBCEFEEDDDBAAAACDFFEDCBAAAACEEEEDCBAAAABDXfvwbiz2gp03mtzzrwyysx00qtuzlobWlnYQgeYSTPUTPHMTNIHPGIIGBDDDABDBYiwwcl02hq13mt00qwz0sx00ty01vz12x123z223lwy1KOXjKHIMHIEDCEDBABCBXivuUfwyWYuykpxzpt13ru04sv04vx14ksx2POYoKGNZKFLSMGHMUKFGFHDCBCCBTXglSQKPcXJJhgRTbhWOYfVMXfXLcgZSciVKXeRHRWLFKLGDGFCBGGCBHJDBHKGBXcknYaYZdfZcgibdhhUaYfRKUcSHWeXLfkaMckaLXdXKQYRKJPMGHJIEGHDCHJGBXblpaehieozwiq13ns14qt15rt16ssv2nrgdhncPXfYMNUTJGKIFHJJDFLOGBEIHfXTVbjs02xpkhbUTXelrvupnYYRNLKJJLOUagZQKGDBABJTakfUIECAACOkkmjdIDBAACQpqpmgJCBAADRrtroiKCAABFUtwtqmMBAABGWvyvspVDAABFUw0wtnSEAABGRt0wvoNCAABFPjwvupKBAAACIZqvrlKAAAABEQkqmRGAAAABEPgicJCAAAABFSfaRFBAAAABGSdRLEAAAAACJTWPJCAAAAADLSVIGBAAAAABHMMLHBAAAAABDKMMJCBAAAABDFMFGEDBAAABCDFDEEGDBAAAABCBEGHGFCAAAAABCGGGGEBAAAAsfWYkvwvmYXhuxxpaYguyyrbZiw0zqaalz21rZam142qYZo361qXZo480oWYn48zmVYn48wiUYm36seUYm23qeTYm11reTXl11vhUXk13zmVXk14zpWXk14zoWXl14zoXYm14yoXan14xnXbp23xmXcr34xnYds43xnYet44xmYeu54wlYet44tkYet32ohZepyyaaXcfgiUUVbeXWbWVdmjbpeWcqzttlXZm10sfUYlwxwmXWhvyyqZWgw01saXhx22taXiy33ubXj155vbXj276wbXk386waWj386xbWi286xbWi174xbWh171saWh06ynXVgz5xlWVgz4wjWVgz4xkVVhz4wkVVhz3ujUWj02zjVXk252qXYm261rYZn361rYZo360qYZo35zpYYm15wnWXhv1tlWVeqwqjVValsmhUUajoieUUZfjfbTTZegdaSSYdfebTRXggthVXjvwwnYWfuxyqaWfuzzraXgx10pYXiz41pXXj151oWXk273qVXm474tWXm484tXXm482tYYm371sYYm361rYYm260qYYl250qYYl250qYXk150qYXk151qXXl151rYXl251qYYm252rYYm252sYYm262sZXl261rZWj15xpYWjz3pkWWivwmeUVfuttkVVfquxnWVhyzyoXVhz2zpXVhz3yoWUfy2zsZTbv2reVZmvwulYYiuxwnZYivyypaaly00qZbo131qYap252rYao463sYZo583sYZo584sYYn583tYYm480qYYm37ymXXl36zlWXk260oWXj15zqXWk130qXXk14zqXXl130qXYm250qYZo360pYao36zpXZp35wnXYl03ojXWcluedWWZZebZUYeeaicVamvmpfWbozxpgVao0yofVZnzxneUYmywofUYlywpiVVhxwvhTWlxzyoXUfv00rZUev01taVew23vbWgy34vcXi054wbXj263wbYl364vaYl375vZYl484uZYm484tZYn483tZZn482rYZn472rYZn370qYZm36zpYZm24zpYZm25yoXZn24ynXZn24zoXZn24zoXZn25zoXZn24zpXZn14zpXXj03yoWXgw2vnWXjwzslVVgrvslVTXmuihVUVXheeUUYZaddUTVVaabVSWWWuhUWkxzxoXVfvz0saVev01tbWfx22ubXgx33ubYht24ubZly34uaao464taap583sZap584sZap583sZbq582rZbq581qZbp471qZao460qZao360pYao36yoXao35xnXap34xmWap24xmWap34ymXap34ynXap24xnXZn13ulWYkx0sjWYlvxsjWZmyxriWZmzzsiWYlzzsiWYkzzsjVWiyztjVVhyzunXUcuzuhUWlxzxnXVgwz0saWgw11tbWgy33ubXhz45wcXi166xdXj276ydYk287ycYk387ycXk397ycXk386ycXk285xcXj174wbXj163vbXj053uaWi052uZWi052tZWj051sZWj052sZWj152sYWj152tZVfx4zsZUapztpYUYgrkmYUYbgghYVaddffXVchdukWUettypXUex0xpXTdx1vmWScw0ulVRbuztnXRWpwteTZpz0wkVWky0ynWWjy10pYWjz31sZXj041taXfv3ztbXbhv1taYgnu3taaky24tZao374uZZn484uZZn485uZZn495uaZn484uaYm483tZYm373tZYl372sZYl371rZYl260qYYl25zpYYl14xoYYm13wnYYl02vlXYl01vlWYmz0ulWZn00tkWZnz0ogVZmwwneUXhttnfUXgqsqgUXhtutjVVcrwwpXUZnwsdTaq00vjVXlz0xmWWkz1zoXXk030qYXk141rYXk153sYXk264vbYk265wcZl276xdZl387ydZl4880dXk3980eXi2870fXh1770fXgz760fWfy660fWey56zfWey55yeVdy55ydVdy54xcUdx44xcUdx44wcUdy43wbUex41ubUfz41saUfz41sZVfz40rZVfz4yqZVfy3xoYVfy2woXVfw1wnWUew0xrZTat0teUaqz0wkVXly0ynXXjy10qYXjz32sZYk143tbYk265vcYk376xdZl387ycYl497ycYl497zcXk398zcXj398zdXj2980dXj2870eXi287zdXh176zdXh065ydXgz64xdWhz53vcWgz42vbWgz42ubVgy31taVfx30saVfx20sZVgy30sZVgy3yqYVhy2xoYWiy2tlXXjy0riWZkyyqhWZmyyriVZmzytmWXiyzteUar01wkVXmz1yoXXl03ypYYl03wpYXgu1kmYUTWhpmZUSUdvqZUTblzqZWZnu2rZbk032rZcq473sZbq584sZbq583tZbq583taap483taan373taZn362taZl261sZYl150rZXk04zqZXjz3ypZXiy2xoYXiz2xoXWiz2xnWWjz2xnWWjz2xnWXk02wmWXl02tlVWgv0hgVVZbjcbUVXVYccUXaXZabVVcYXtdTbv10wkVXn01ynWXl03zoXXl030qYYl140qZYl251rZYi051raam151saao362sabp462sZao473sZbo474uZao485uaZn495vaZn485vbZm384vbZl273vbYk163vbXj052vbXi041ubWhz41tbWgy30tbVfy30sbVfx20saVex2zrZUfx2zrZUex2yqYUew1yqYUfx1zqXUfy20rXUfy31rYVgz31vbUcw3sdUbs10vjVYn01xmWYl02yoXYl03zqYYm130qZZm240rZan251rabo352sbbo463tbbp474ubbp486vaao596waZn496xcZl386xcZl385xcYk274wcXj164wcXj162vbXi051tbXiz40sbWhy3zraWhy2zqZWhy2yqYVgy2xpYVgx1xoXVgx1xoXVhy1yoXViz2xpXViz2xoXWiz2vnXWiy1niVWhtvfeWUdkkmdx3ndlyYXWYTTQLTUPJPTPHMQOIMPPINRQLJNRNJLOMILKHFJHEFIHDFIIEFHKFccpvRYgnHPUTGLSOKPTTOTVRORUQQSSQQSTUKPTTLPSQLOPOJNMIHKMIGKLIFINIjcknPXcfHPTRGMNJJONHMRRJMRPMNPPOPSROIOTQGKNKFJKHEIJHEIKFEHLGEGMIhcv1lcmyRVZgIOTUNQURZVVRTWWSSUVVNPTVINUWKNTWGLPRGJLKGJJFGJLGFINJqesyofitWWWXVVSOXWSPXXSSWWSQVTSPYUTSLRWXHMTTHLNLHKLHHKKGFJJEEGLFpjZUYilMCRuvojaUVfpYFMqvniaUVdqpJMqumhZTUdprMMptmhZTUcloMMqtmhZTUbfVLQqtmhYTVZVQQettoiZTWcVZuxwtojZTVent13xtnjaTVdnx10wsojbUUcluzyvsplcUUaksxxusqldVUajrwwutrlXVVaiqwxvttmUSVbiqwxwuwnURWbjrxzyxrmUVXcksz110hWUXZdlu14zyIPdaZdmv32sbCKhcXbkv2vQLLPjdXZiuxdIAWmleYZhtuSGDfrpeZagstOFNZrofZZfqsNDIapogaZenuVMKuqnfaZckvutpurlfZYbhry0zqojdZXZfmuvvnlhcYWXcioqqljgbXVVZekmnjifbWUTVafjkjigbWTSTXcgiiigbVSRRUaehhigbVSRRTYdghigbVSRRTXdfhihbWSRRTXcfijhbWSRRTXdfjkicWTRRTYdgllicWTSSUaginmibVTSTWcilpojbVTTVZfmnspkbWUVXcjprvtmcWVXZfmsuzwodWWYciqwyyzqeWWZfnssxTrseWWaiopYWDMieUUakoYKGCHRaUTalpSDBMPgbUTZmqQDBfpneUTZnqNIM1xreUTZnrMOj40qdUTZnrNRo3zpdUTanrSes3yocUTajmRq140qfWTYgbNa1jcVTantPCRqpidWSYjvlIPnphcVSXivsSfpohcVSXhuzasuoicVTYjw53zwpkdVTZkw474wqkeWTZju142wqkfXTYhry21vqmgXUYgpw0zvqlfUTYgovzzvsjYRSXfnvz0yukUORXenu010ylSOSXenv0331iTQUYfnv2510SUaXZgox31teUjhaagpy0sSNapmaagqvrQLIxvnaYfqrSGIeqypbYdorPBGYrvncYdmuWCIZxvmcZdmwoGIfmumbYckwvLEVZqlbYbjuvNCHVombXZgqxUDEaomcXXclwuSJwrmcXWZgr0zqyulcWVXcmv01vskcWUVairwxsqjbWTTXensupoibVTSVbjpqnmibVSRTYflommibVSRSWdjmmlibVSQRUbhkllicVSQRUagklljcWSRRUagjmmjcWSRRUahkookdWSRRVbilqqmeWSRSWelnutneWSSTZiprywpdVSSUbmuw1yqdVSSWepx020qdUSTXgrz222seUSUZitz1fwteVTVbluunNTpeUTXepxobtVkeUTYgq05y90peUTYitn2-84seUSYjupZ062reUSYlqZSo4zpdUSYjnMOn3xncUSZgaIMm1wlbTSZfSFNm1ukZTTZfREOmzvjZTTZeODKkpvmbUSYfQDEWmdUSYijJJWinmfWSWfoYQlsqmfWSWgszz0ztmfWTXht3970tmgXTYht386ztmfXUYhr165ztofUUYgqz44zuphTSYgpy33zvneSSYfox341xlVQSYfox3540hRNTYfox472zJLMTXeoy58zcDIOUXeoy63rWRPbXXeoz1tVQyphZYeoyvSRh4ylZYfquiLPn4ymZXfqsSGQp4ymZXfrsNCOp4ymaYeqsOBNo4ymbYeotRCMn4ylbYdnxeELn4xlaXcmyuJLm0xkaWakw1RIiiulaWYgs3xOQbqlaVWbmz6xUztlaVUXgt4722xlaVTVco0560wlaUSUZjw34yukaUSTYit02wtkaURSWgrxzvsjaURRVdovxtrjaTRRUblsvsqjaTRQTZjqtsqjaTRQSYipssqjaURQSYiprtrkbURRTZipsvsmbURRUbkrtxvncURSVdnuv1ypcURSXhovz50qcTRSYhmfx23rcTRSZiYTnawrcTRTZlrVPNcobTRTamvpUQTkbTRUbnwiXxfjbTRUcp13x6znbSRVeq17840oaSRWfs3773ynaSSXiu4771wlZSSYjy6860ujZSSYjs385ztiYSSYfbY35zshXSSYdNPx4zshXSSYcMMw40thYSSWbNHn32wlaTSUXPEQvujXSTallQU01vmaTTZjtiWv2vnbUUZkxwanyvncVUaltsbvyvodVVbmpSTw2wqeVVbmuaVv1xqeUVcmy2z12unXSVcmy6863oYRRWdny6864hRNUXeoz63y0HMOVYep02tRRCJaXYfqxtQGBLOeZXfqsYHABYkiZYfrsNCFGyslZYgrsLBLh2vjYYgppKERm0uiYYhmXHHhtzsgYZjmQDFfxyrgYZknOCEbtyrgYakoNBHbryrgYaknNBKowyrfYZimNBLv2xqfXYgkMBLx4xqeWWdiMCHt4yqeWVafQECXwyqeWUXcTICMmyqeVSUXYRHLjyqeVSTXdbRSkyqeVSSXgkduuyqeWRRWgsx24xqfWRRVes353wqfWRRUdq252wqgXRRTbp031wrhXSQTamy10wrhXRQSYkvzzwsiXSQSXitzzytjYSQSXitzz0vkZSRSYiu012xmZSRTZktz310oaSRTajmjxYuqbTRTbhVRVRXncTRTakYNKbqodTRSZlrZNpwsdURSXjvyj3zrdURSXiu2330qcTRRXht141yobTQRXhtz2zwmaTQRXitz0yulaTQSXjtz0ytkaTRSWew10ytkaTRTZau32ztjZTRTZfd230ujZTRTYZYz52wlaUSUZYVy64zpdVSTYaTp5oeVSVcmnwdckqiXTVblsz2vqrjaVWcmrgz4zumcWWcnvYUyzxpfYXcmtoTw10tiZXcmhTYy43xkZWcntZt365wkaWbmz2498yrXVVbmy7-98sdTWWbmy7-44epjZXcmy63yg3yqcXcmy1nat84sdXcmwuQQo73seXcnsdJNp62reYcmqTFPp40pdXcmqRFSp2yncXcnpPFUq1wmbXcnpNFVq0vkaXcnpLEVq0ukZXdlkKEWq0ukZWdiWHEWqzujZXcgODIcrztiZWbfNDMtyztiZWZfSKTx4ztiZVXejYu24ztiYUVbnx4850tiYTUZlz555wthYTTYjyzjwbphXSSXissQRblgXSRWgmUNMuogXSRVfhNMfzsgXSRWfkLMkzshXSRWdfOQl0thXSRWbURhq0uiXSRWdaZv01vjYSRWfjs152wjXRRVfqz552wjXRRUdr2663wjXRRUcqy371xjXRRUdnrixhvkXRRUdoeRUTokXRRUdrrOKVaiXSRUcqybMxphYSRTbnz1t0ujYSRTZkv23wsiYSRSYhsyztpgXSQSXgqvwrnfWSQSXgptupleWRQSXgptspldWRQSXhqtspkdWSRTYiqtspkdWSSUakruspkdXTTWcluwtsmfYVUXbdkxvuqiaWUWaaXuymdWTWdo06yytohZUVcmy760vqjcWXdnxz12xtneYYfquhVvzxqhaZgrrOGYuxvkbZholKBKjSplaYgkOFABJDMeZXgoPBAABCHQXXfsoFAABLOcXXgstKAABZliaXgstLAGHztlaYgstLBMi3xlaYgssKCRo3xkZYgrrLCQp2wkZYgqpKBPo1vlaYfqoKCOmzukaYfqqKDQmysjZXepqKFWnxriZXdopLJgrwrhZWdlkKLsxwrhYWcgWHMv2wrhZVaeMENw2wriZVXdQIRw2wriaVVbfWmz1wriaUUYis031xsjaUTWft341ytkaUSUdr242zukbUSUcq2531vlbURTbpy253xmbURSaptfy3yncURSapsYo4yncURSapxcn4zodVRSap32x50qeVRTbp38762sfWSTbp28874tgWSTbp17846vhWSTany04f3yiXSTYkvjaZwzkZUTWgsqWfmwkZVTVdqxh2zujZUTUbny043viYUSTamw211tgXTSTZku0yyqfWTRTYisxuundWSRSXgotqqlcVSRSXelponiaUSRSWdknnlgZURRSWdjmmkfYTRQSWdjmmkeYTRRSXekmkidYUTTVZfjlgfbYWXYadghifdaZZcfijiighfbaceikmijijhebdgiednllxqfWTXgt5851zukZUWeq28631wodWXfr38754zqfYZgs4986sytgZZiu5933HRniZajv6-zcBDOeYZjrx2wWRLPbYYioSWfV4xpgYYisZOwx96xiYZivqSz-73uhYZivuSv962sgYYitsNe351qfXYirmKSt50peXZioaHOp4zpdXZinUEMo3zpeXZjoTDMm3yoeYaiqYEMm2xoeYaineHNm0vmdYZhjPLVnzumdXYdgLMrwytldXXZQJPw3xskcWVYRMYx2wskcWUXcau01vrkcWTVdnz20vrkcVSTbnz1zvrkcVSTany0yvrldVRTany1zwsmdVRTbp020yumdVRTbq2420woeVRTcs4742xpfVRUdt5864zqfVRUeu69750qfVRUeu69811rfVRUeu214SutgWSUdsweXCNmhWSUdqtPGEEPfXUWbmuVEVPRecZYZgqrVwsoidZYXbjtvvxtkcYXWYfotstqiaXVUWckqpqogZVUTVahmnoleXUTSUZgklmkdWTSSTYfjjkibWTRRTYdhijhbVSRRTXcghigaVSRRSXcfhigaVSRRSXcfghfaVTSSUXcfddbYWWXXYabdbaYXXadfgeccbaZXZdilliececaZaflqkkheigdbchotupkikjgdchnuxuol71obTVdr49-984teUUbn18-985wgUUbn19--uxtiXVco2955URSdYWdq295i0jQRWXer39-595scWXfqx4--97yjYXgqiZ5-85xjYXgtnRy-63uiZYgttQo651shYYgtuOaz50qfXXgtuMTs4zpdXXgtuMQq4yodWXgstLPp4yodWYgpnKOo4yodWYhnYHMn3yoeYYhnSEMn2xofZZfkYKSm0wofZYbePRsvyunfZXYTQfy3wtnfZWYaYu11vsmfYUWdoy1zurmfXTUbnxzxtrmfXSTZkvxwtrmfXSSYjuxvtrnfXSSYkuwvusogXSSZlvxwwtphYSTaoyzxywriYSTcq1201ysiZTUdny5351ueYTUekVw554xkXSUenNPvj0ylYSUdqcIXMUqkYTUbotXLiKQcYUVakvzttXVeaXXagox2utnjdaabdhnunrqkdaaaachljmmhcZYYYZdggijgaYXWWXaefhheZWVVUWZceggdYVUTTVYbeghcXUSSSUYbeghcXTSRRUYbeggcXTSRRUYbeggcXUSRRUYbdffcYVTSSUYbdeeaXWWWWXZbdcbYWXZcddccdcaXWYchkigefdaXWZflpnjgjgcYXbhotrnknkgaYciqvuqnrpleadksxxtrutpiddjsy0xuCDJUSVgrZHCBDDHNRUdrwZKDCEINQUdr43nNSJJNRVes48xa1nPORWft59815yaRTXhpw49840nZUYilQa473yocWZknKNy62xnbVZkoKLy61vlbValoKLx5zukaWaloLLx4ysjaWakoLLx4ysiaWalnKMx4yriZVahjJMx4yriZVZdOGLx4ysjaVXaKCLx3xskbWVQJIRw3wsldWVTOSsz2vsldWUWYoz2zurleWTWer0zxtrleWTVdpxxwsrmeWSUbmuwutrnfWSTaltvutspgXSTaktuuutphYSTbltvuvupeYTUcnvwvxwpXXUVdpxyx1zqUSUWfs02053sSPTWgpz54swpSOTWglXt3LMNNPUYhpUQVoOHKRZcirtrovscSVachmqsvptsldaaeikmolpqngaZbegikhkmkeZYZbdegdgjhcYXYZabdbegfbXWWXYZaacfeaXVVWWXYZbedZWUUUVWXYbddZVTSSTVWZbedZVTSRSUWZbedZVTSRSUWZcedZWUSRSUXacedZXVUTTVXbdedZXWVVVXZeefcZXXYYYabhhfbXWYbdeffljfZVVYejllkomhZVVZgorqotpjbVVbjrvuswundWWcluxxwysleYYeox11znkVVYagptuuyRUQYZagomZWYUXiZUamkHCHJmokaUXjsYOQV1wmUSXiw2zyu1wkUSXix7965yuhUSYjsx453xsiWTZknRb12vqhXUajmLPw1vpgXVahdIMv1vpgXVbiVFLv1vpgXVblaELv1upgYValkJNu0togYVahcQbwztogYUXaSVv0zsogYUUPSs23ysohZUUTUx72xsohZTUbly51xspiaTTamy2zwspjaUTYjuzyvspjbUSXhsxxvsqkcUSXgqwwuuskYUTXfpvwuwumVTTXfovwvyvmTSTXfpvxx0ucRQTYgqxzz2uUORUZitz11qqQNUVZkw1yzHMKMWVZksumZPKKOYYakoYTOvrlYcegnvwtortrcYdfltwvvlmokecdiorpoijkkfcbekmlkhiihdaZbfiihfhigcYWYbeffeghfbXVVYacdcegeaWUUWYabbdfeZVTTUWYaacfdZVTSTVXZacedYVTSSTWYZcedYVSRRSVXacdcYVTSRSVXacdcYVUTSTVXbcebYWVUTUXYceecYXWWVWYafggdZXXYXYbcjihdZXYaacefomjdYXZcfiklurlbVVZekpsrzvmbUUZhntyy2yobUUajtz22wwqcUVblw355jXjdVWdnz0x2PNOZVXeqwrSRKdSTVYgnlQHCCOjaWYflXKBBysgWVer0rw32xsjXUbn15321uqiXUZmvz43ztogWTZkqZbyysneWTYkoRQtysmeWTYknMOtysmdWUZknKMtysmdWUZilKLsysmdWUZeYJMsysneXUWUPPVtyrnfXUVSVrwwxrngYTWYnz3zvrnhYTWeq01xuqnhYTVdpy0wtqnhZTUcnwzwtqoiZTVbluyvtrpiaUVbktxvttqjYUVbktxwuvskVUWcktxxwzsiTUXdluzzyuoTQTXdmv132nTNOTWcnx366iSOXUVcny1y1TajdWVbnusWTZrsjYWbmqRKIktvmdZclpRNSutrlfcdlsfnorpnjfbcjsvuvmljhdabgotsrjihfbZaejonmhgfdaXYbgjjjgggdZWVXbfggghgdYVUUXbeffhhdXUSSVZcefggcXTSSTXbdeggcXTRRSWacefgcXTRRSVZbeggcXTRRRUZbeggcXTSRRVZbfgfbWUSSSVacfgfbWUTTUXbdhhgbXVVVWZdfkjhcXWWXZcginmicYXYZbfjlrpldYYacfkopwtneYXbfkptu2ypdWWahqx1162rcUUaiu266yxrcTTakw599kZldTTalz644XWjdUUan06zh3undUUbow10083scUUcorXx673seVVcklPg285wiXVbiXMXwslaSUXclxzwvsodUTWaiuzxvtpfUTWahtzyvupfVTWaht0zxvrgVTWaht10ywriWTWahqwzzvtjXUXbiohesgrlYVXckrhVYWilZVXdkpaSRRahZVXdkjUMNOWcXUXdkkSKKMUaWTWciiQJJKQXWTWcgWMJIJPWWTWbfTIIHJPUWTVbfSJJHIOTVTVbeUKPJHMSUTVadRLPLIMRTTVacQJLJJNRUTVZaRJKILPSUTVZYQKHJMQUUTVYXRNHIQRWVTVXTOOILRTYWTVXTLKILRWaWUWXTMIILTVZWUWXVPJKOVWVVUWXXSKLPWZXVUXabZOMQZZYVUXbfgWUUhgdWVXbgmhdawskZVXbhrxwtxvmaVXbgqy0zvtlZVXagpxyxuskZUWafpxxwurkYUWZeoxxwusmaUVYclvxvuocTSUXgtyxwuqfUSTWdpxxwvrhVSTWcoxyxvrhVSTXdoxyxwsiVSUXepyzyxtjWSUYfqz0zyujXTVahs120zvlXTWbjv3320wlYUXdmx3331wmYUYenz0y21wlXUYfo14x01wjWUZflv2011wkWUZedTbt01wkWUZeXLOp01wjWUadVKRq01vjVUadSJWr10vjVUZdSISq00uiVUZcTHPoz0vjVUZbSHMlyzvjVUYYQILjwyvkWUYYQIMguwukWUYZSKNgsvukXUZdXNOeqtskXUYeiXQcnrrkXUYenqdflztkXUYemxyyw1xmYUXdlx4430xnYUWbjv343zwnZUWahs121yvnaUWZfqy0zwunaUVYdnwyyvtmaUVXcmvxxusmaUUWbkuwwtrlaTTVajtvvtsncTTUYgrvurlaSSUYgswutrndTSUXepvvtrndUSUYeovutrndUSUYeovvtrneUSVZgpwwusoeUSWahrxxvupfUTWckuzyxvqgVUYemw10ywrhWUZfnw31zwshVUZglr220xshVUagjkx30xsgVUagfcn11xsgVUagfagz1xsgVUafdYcu0xsgVUaecWWryxshVUafbSSoxxshVUZeaLQoxxshVUYbUKOmxxthVTXZTJOlvxtiVTXYTLNhuvtjWTXaWPNdqvtkWTXcfeYgpzukXTXcirxyxzwlXTXbcZgx1ywmXTWadaXjvxwmYTWbglgiqxvmYTVaekmosyvmYTVahryyxwumYTVZgrz0zvtmZUVYepxyxuslZUVXdnvwwsrlZUUXcltuusqkZTUWbksutrpjYTTWbkstsqpkaTTVZhrtslfWSUYcksspolhYSTXbirtqolhZSTXbhqtqomiZSTWbhqtrpnjaSTWbiqusqpkbTTXbjswurqmcUTXckuyvtsoeUUXdmx0xvupgVUYeny1zwvrhVUXenyxzyxsiVTXdluvvyytiVTWdhhrrxzujWSWcfZnswzvkWSWcfUgrx0vkWSVbhZdrx0vkWSVblvu00zvkWSVahtz13xvkWSVZbaYiuvukWSVZYTPYnvukWSVZYTRYlutkWSVZbZaclwukXTWagnqssyukXTWckx310xtjWTXcly4yzxtjWTXdmy52yxtiWTXdmy420vshVUXdmw10ytqgVUYdlw1zxspgVUYdkuzxvrogWUYcjsxvuqngWUXbhqvusomfWUXbgptsqnkeWUWagosrpmkdVTWZfnsqomlfWTVYdlrrokfWRTXbjrronkgYSTWahprpnkgYSTWagpspnkgZSTWahpspnkgYSTXbiqtqnlhZSTXcksuromiZTUYemvxspnjaTUZgpyzurpkcUVahny1wsqlcUVahkfzytrmdUVaggWpyvsndTUagZOfvwtndTUZhhNYtwuodUUZgkTVtxupeUTYgneZowvpeUTYfpz0yxvqfUTXenx21zvqfUTXcgkgovvqgUTWbbXXhrwrgVTWaaUUgrwshVTWaddblsxsiVTWbjv0yxxtiWTWbky641ytjWTWbky652ytjWTVajx642xtjWSVajx541wtjWSVaiw430vsiWTVaiu21ztqiWTVZgszyxrphWTVZfqxwupngWTVZeovusomgWTVYentsrnlfWTVYdmsrpmjdVTUYdmrqomkfWSUWbjrrojeWRTWairrnmkgYSSVZfprpmlhZSSUYeorpnlhaSSUYeosqomiaTSUYfotrpnjbTSUYfqvsqokcTSVZhsxurqmdUTVaiu0wtrneVTWbkw2zvtofVTWbly41xupgVSWclz52yvqgVSWcmz53zvqgVTWcm0430vqgUTWcn1730vqfUTXdn1740vpfUTXdn1730upeUTXdn152ztodUTXdkuyuwsndTTYcbXXhrsmcTTYdbTPbnrmcTUZfgebfnqmcUUZgpz0vrqmcUVahq250vqmcUVahq25zvqmcUVahq24zvqlcUVbhq14yuqlcUVahp03yuplcUVagoy0wtnkcUVZfmvxurmjcUUYdktvsplicUUYcirurolicUUXbhptqnkhbUTWafospnjhbUTVZenrpmjidVSUXckrpmhbURUYckrpljhdWSTWahqqmkieXSTWagprnlifYSSWagproljfYSSWagqtpmlgZSSWahrvromiaTTWbitxtpokbUTWbkvzwsqldUTXclx2yurndUTXclz40vtoeUTWcm052xupfUTWcm063zvpfUTWcm073zvqfUTWcm073zvpfUTWcm0740vpfUTWcm063zupeUTWcm063ztoeUTWcju00ytndTTXcfddmusndTTXdhdYgprmcTTYelommqrmcTUYfoz2xtrmcUUZfp14zvqlcUVZgp14zvqlcUVagq14zuplcUVahq13yuokbTVahp02xtnjbTVagoy0vrliaTVafnwxtqkhaUVZeluvrokhaUVZdksuqnigaUUYciqsolifZTUXbhprolhfZTTXagornkhfaUSVZemqnkgbURUXckrpljhcVRTWahpqmjhdWRTWagpqnkieXSSVZgproljfYSSVZgptpmkgZSSWahrurnmhZTTWbitxtpojbTTXbkvzwrplcUTXclx2ytrmdUTXcmz30vsndUTXcm051xtodUTWcm062yuoeUTWcn173ytoeUTXdn173ytndUTXdn162ysndTTXdn062ysncTTXdn061xrmcTTXdlw1zwqlbTTYdhkinsqkbTTYejkgmppkbTUZfpzzuspkbTUZgq14ytpkbTVahq13ytojaTVahq23ytojbUWbhr23xtnjaUWbir12wsmiaTWbiq01vrlhZTVbhpzztqkhZTVbgoxxsojgZTVafmvwrnjgaUVZdksupmigZUUYcirsolhfZTUXbhpsnlhfZTTXagornkigaUTWZemsokfZTSVZdlrojifbVRUYciqpligcVRTXbhpqljgcWRTXbhprmjhdWSTXbiqsokieXSTXcjsuqmkfYSTXckuxsomhZTUYdlwzuqojaTUYdmy2wspkbTUYdn04zurmcTTXdn150vsmcTTXdn161xsndTTXdn172xtndTTXdn172ysndTTXdn062ysncTTXdm062xsmcTTXdm051xrmcTTXdmz40xrlcTTXdkuytuqlbTTYekoorrqlbTTYeoz0vtpkbTUZfp14yupkbTVZgp14yupkbTVagq13ytokbTVbhq13xtnjaTVbiq12wsmiZTWbiq01vrlhZTWbhqz0upkhZTWbhoxysojgZTWbgnvwrnifZUVaeltupmheYTVZdjrsnkheYTVYciqrnkgeYTUYbhprnjhfZTTWafnsokfZTSVZdlrojifbURUYciqpkifbVRUYciqplifbVSUYdjqqlifbVSUZekrrmifbVSVZfmutnjgcVSVagpxvokhdWSWbir0yqlieXTWcjt21tnjeXTXdku42uokfXTWdku54wqlgXSWcku55xrmgYSVcju56ysnhYSVbjt56ysnhYSVbis45ytniZSUahr35ytojZSUZgq24ytojaSUZfp14ytpkaSTYemx1xtpkbTTYekpstsqlbTTYeny1xurmcTUYdn040wrmdUUYdmz40wsndUUYdmz40wsneUUYdmz40wrndUUYdmz40wrndUUYdmy3zvqmdUUYdlx2yuplcUUYdkv0wtnkcUUYcjtyurmjbUUXbirwspkhaUUXbhquqojgaUUXagptpmjgaTTWagotpmjhbUTVZemtqmHJNRSSTVSOLIWRSSSSUXaZXP4xpeWTUbnw0x85wiXTVcp17984ugWTVdp17973tfVTVdq17873sfVSVdp17862seVSUdp17852seVSUcp046y0sfVSVdpzzy1wqfWTWeq1430wpeXVYgqz444yodXWZfljx42zocWXZXSRhyvxnbWWXSLHUlnvnaVUSPIENbgsmaVTPKFCISZolZVUOIDBGMSilZVZRICBDHOdkZVbdLCBCFIWjaVbhSEBDEFPhaVbibHCEEFMcaWbjgMCEEHNWZXcklSEDEKPXXXdlpXGDFPUZXYenthLGHUcZWZfpwsTIKWbYVZhr03oTOicWUZis164phmeVTZis056zsmeVTYis0z1yulfWTYhs24zurleWUXYl275xrkdVUTQTv75ysjdVRRMIQx4xrhbUROKFERvvpeZTQLHDCFWpmbXSQLGCBCMdhZWSPLHCABHWbXVTRLFCABFPWVVTWPGCABFOTTUTYaKDABFORSUUYdRFBBENQRTUXfYKCBFMPQTUXeeQECGMOTTUYdfVJDHMQWVUZhhZMGJSVYVTZjmdRINXZXUTZjojWMQcbWTSZjqocTUcbVSSYjqrkXZdaUSSYjptpfZdaUSSYjnrrmgdaVSSXgkmnpjeaVSRUXdkkihcZVSQPQWgleaZYVSQONRdmiZVWUSROLMVkldXVUTRNJHLYjgZWUTROIFFMYeZWUTRNHEDGNWXWTTRNIDBCHPUUSSROIDBBFMRSRSSPJEBBELPRRSTRKFBBEKPQRSVVPHCBFLOQRRWecUOMNPPPUTXjuyzxsjaVVUYjw4871peYVVYjv3760odYVVZju254xmcYWWaju142ujbYVVaku130sgZWTUZju02ypeXVSTYju02yocVTRSYku01xnbTRRSZkv11wmaTRRTZkv12wlZTRSUalv12xmaTSTVbmw12xmaUTUWbmw12xncWUVWaju130rfXVyrfVRTYiu232ytiXSSWfr032ztiYSSWepz32ztjYTSWepy22zukaUTXeoy22yukaVVYfpy11ytkbXXbiry11ytkcYafmuz11usjbZdjnsvswclhaZeiiXWUaRadYYcbRIFHLPVYWXYSKDBDILSWVXXQIDCCFKQVVYaSJCBCFINVVYeWLDBCEJOWVYgeODCCFMPaXZhkVGCDIMOYYZhndKCDINPVYahplPEEIRUZYbirwcJGJXdaYcks0wWLMfdZXckt15rVXkdWVclu264qjjcUUblu265xqjbUUblu265yrjcUUblu144yrldVVaju111yslfXWZZm263xskfYWVSUq34xrhdXTRMJMbxvpeaWTPJFDIZnmcYVUNHDBDPcgaXVaRHCABLYcZWUdiNCABHTaZWVdpeGBCIRYZXWeqnNCCLRXaYXeppTECJUYbZYepqZIELRZXYYgpqcMGOTWXWYhstgQIMUXVVYhsxoVMRYXTTXhszvdTcZXSSWfqz1pbfaVRRVfnv42mhZURRVejq26xjZURRVegmt2ylZURRVcainoukYURRVaUcliihYTRRTSOWkkcaXTRRQNJOfodWUTRQPLGITnlZUSRQOKFDJXkcVSQPNJECELWaUSQPNIDBCGOUTRQPMIDBBDJPRRQPNIDBACHNQQQPNIDBACGNPQQQNIDBACHMPQQQOIEBACHNPQRRPJEBBDHNPQRTUOGCBDINPQSUXVKECEIOQQSUZYQIEFJNQRSUYaVNJJLOQRSUYaZUQPPQQRTVaffebYVRQRUXfpvtqkcUSSUYgrz1zshWRSTXfrz21uhWRRTWeqy20uiWRRTWepy21uiXSRUWepy21uiXSSUXfqy21vjXTSVYfqz32vjYTTWYgr033wkYUUXZfnuz0wkZUUXYZUVYflgYVVVVTNIILQTUUVWVSLFEGKORUVWWUNFDFINRTVXZYRIEFINQTVXacWMFFHMQSVsmdXYciouwwwmkeZYcipuurrcbZXZeltwunjQUVWZflppgWVLPSUYdfWQKJKILQSXZXQGCDGHKPSXaVNFBDEHJOSWaYPFBCEHKPSXaZSHBBDHLPSXccWKCBDIMPTXdfbOECELORUZfkjXJFGSTWWbhptqbOLfcXWckrz4zialeXVbkt165xplfVUakt165ztleWUakt165zslfWVajr165zslfXWagjz65ztmfYWYXZo55ytlfYVUQOYw4yskfYURMJLbxwridYYSLGFNhrpgbWacOFCFTkmgbVajWGBCMbiebValjLCBGTdcaWalmSEBEPYaaXaknWHBEMVVZXblpcLCEKQUYYclqjSFFLPVXZdmsqcMIMRUWZfnuxpYOPRVUYfpw11qZVVTTWfqy240mbWSRVepz451pcWSRUdmx351pdWTRTXes220pdXTRRRUiz1vndXSRRPNWr3xmcWSRROKMcz0ocWSQPMHGOhvocWSQOKGDGRhjbWRQOKFDDJVcYVRQOJEDCFNWWURQNJEBBDJRUTRQNJDBABGOSSRQOJEBABFMQRRQOKFBABEKPRRRRNGCABEJOQRSTRLDBBEJOQRSWYRICBEKOQRSWbXMFDFKPQRSVcaRIFHMPRSSUZbTLGINRRSTXceWOIKPSSRTYficSLLRTSRSYgmgYQOSTSQRWhnjcWRSSRQRVdlmidXUSRQRTagjkidWTRRSUWdghieYUSSTZcdlifeZVSTVcnpjgddaWUUWdptjedfcWUUWdpvnknmdXVVXer142yqeXVVYfs2772rdWVVYht2772qcVUWZiu3772pcVUUYgqx11ynbUTRSVYabcddXTSRRQOMKLPTUSSSROKGEGLQTSSSROJECEJQTSSSRPJECEJPSSSTTQLFDGLQSTSVVTNIGJSYWTTVXYWSRUaeYUTXbkswwupgYUUXcny440sgWTUXcmy33yqeVSTWZjv23zsgWSThgjddfdZYimndUUbbggdbjmnPLIPYekjfkkcHHFJSaknkjcSGFEIQWelkgRMHFEGOUbiiUNJHGEGNTbjjTLJHGEFMSZhiTLJHGEELQXehTKIHGEEJOTafQJIGFDCGLQXcPJHFEDBEILSYOHGEECBDFIOUMHFFECBCEGLSLHGFECBCDFJQMHGGFDBCEGLRNKHGFDCFHLRWOMIHFEFJOTZdQLJIGFGNRWchSLKIHFHORWcjWNKLIFFMQTahWOMLJGFLQQWcTONIIGFILNPVPLKFGFEFHIKMMIHDDDDEGGHJIGFDCCDEFGFEEEDCCCCDEFFEDDDCCCBCCEFEDCCBBBBCDDEECCBBBBBCDDEFCBBBAABDEEFFCBBAAABDDEFGCAAAAAACDEGGCAAAAAACDEFGCAAAAAACDDEFCAAAAAABCCEECAABBAACDDFGCBABBAABBCCDCCBBBAABBBBCBBBGFKRUUSTSPLJIFIPTUTTTROLIFHNSTTTUTOMGFIOTUTTWUOKJFKTWVTTWVONKJOXbXUUVVSNRPXfeYUVXXUSZYcjfYUWbcaYhcfmgXUWdfggmjgjfXTWefijruqmeWTWgplmwxypdVSVgttr41zpdVSVgu2264zpdWTVgt3655zodWUXirv3x4yndWVahmboizyncWWbfSNTYrxmbWXaYLFLSivmbWWXOGEIQdtmbVVRKEFIQbtmaVVSIDGJNZsmaUWVJDEHKUllaUWZMEDFJReiaUWcSGEFKReeZUWfdLGGMTeeaWXgoYLIOTadaXZhuqVNQTaaYYbjw1jTZUXZXXclx4zilYWZWWblw44xvibYVVakwx23yqjZUUZjx3x0xumaTTYjw54y0vmaSSXhu5641xnaSSWai065zvnaSTVRRgz3vvnaTTUOJOgtptnbTSRNHIVhjrmbUSQMHGQafomaTRPKFFMVammaSQOKEDIPUjmaSQOJECFKNblbSQOJECFHIUiaSQOJEDEFELZZSQNJEDCCDHPVSQOJEDCCDGKPRQPKFDCBDFJNPQQMFDCBDGJNPRRNHDDCEHKNPSURJFEDEHKNQSXYRJFEGHKPRTWcbRIFIKLOQTWbfYNHKLNPQTVZdcSLMLNPRTWYacWPPNOQRUYccdaTRPPQQTZfgeaUSSQQQSYfkfcVUUSRQSWckjcXWWUSQSUWchhZbbZTRRSSVbeccdaUSSRPRVZbccaVTTRNMSYbccZWUUTOKPXZefaWWXXSKMVaiicWWbhfWUactmdWWclu00xtvodVWcmx6851todVVbhpx10zjkcUVZWQOUbkdfaUUXTKFIRZZaYUTTPJFIQWXZXUTROJEGOUUWVTTQNIEFLRSUUUURNJFFKOWWWUWXUSPOQQkdXVYflqutpjmfXUZhpy33xskeWUZhqy43wridVTYhqy31uphbUSXgpx30tnhdVSVdmv21vn40reWSUany4541thXSTYjw3541thXSSXjv3541sgXSSXiv3541sgWSSXiv2441sgWSSXiu2430sgXTTXiu24yyrgYUVaiqx2hmnfZXYbfcekZegdZZbbTOPVWdeaYabTLGIOQcfYXZXPGCDIMYgZVYYOFBCELYhZVYaPFCDDNYjbUYcRHEFFUaicVYeUJJLKagebWYgbMOUSggdYWZhkTSfelgeYWZhqaUgmjheZXaitwZZifgcZXbju3zedfedYYcku36zkrgdYXckv364zvodXWbku3520upeVUaju152zvodUTYiu3520tncUSYfr363ztncUTYcZt42zsncUUXZOSozyqlcVUWQJHVotokbVUQLGFPhpliaVVOIEDKbkkiaVWPIECIYhiiaUWRIDCHUedhbUVSJDCFOXTfbUURKECEINNVZUVTKFCEHJLQTTVVLFCEGIKORSVXOFCEGHJORSWbUHDCEGKOQSWdbOEDFGJORSWekZJDEFKORSWfppUHFGKNRSVcpzoOGHKORSWYhy0ZKIPQTTXaao1mQLSWTSXddgtsYOUYUSWeihkqcSWYURWfnmkoiXcZTRWfnronmffaTRVelmomlkdaTRWdhcilmieaTSXcYUZikjdaUSWaTNQehgcZUSUSNIMXffXXUSROJGKSabVUTSQNIFHQUXUTSSQMHDFNSUVUTSPLFCELSUVVTSPKFCCHPUTTSSOJFBBGLRRSSROJFBBEKOPQRRPJFCCGJMSRRRPKFCCIMPQRRRQMGDDINPVSRTWVRMMRSTcXUYiqvupojdcYWakv263vnhaYXcmv252ukfYXXdnw241rhcXVWdmv13zpfaWVWdnv12xneZUTVdnv01wlcXTSVdow11vlbWTSUdow11vkaWSRTcow11vkaVTRTcox10ujaVTSUdpx10tiZVTTVeqy21ujaWUUXgs032ujaWWVYit142ujbXWWYfr043xmcY20sgYTTXhs0231ujZUTXfrz230ujaVVZit02zysiZWXcksx1dkkfYWYdigdjJNSVWVYbZPKMEHMRTUVUPHDDDGMRTUVTNFBCDGLRTUVUNFBBHJMQTTVVPGDDNNMPSTWYRLHKIJMPRTYbWQVMMLORSTZfcWYSQQTVVWalpgaUXWZZYZepzyjZidfaYbhr14zkuphaXbit243yvqhYWajt242zvqfWUZit242zupeVTZit241yupeVTYht241ytoeVTYis140ysmdWUahos20xrlcWWaeYarzwqkbWWZWONeuvpjaWWSNHHVotoiZWXOIEEOiqmhZWYOHDDMfnmgYWZQHDDKalmfXVaUIDEJVikfXVaXLEFKTfbeXVaaPGHNTYYZWVbcTJIOUXWXWWdgYMIMSVTVVXekfSIJOSSUVXfooaKHLPSTVXgqxoRIMPRTUXgq01fNMOSUUXgpy3wXOPVVTXgot0ziUTXVTWgqwwxnZXZVSWgrz2zpebYUSVfqy32uidYURVfrwy1vleYURVfrwrwuleYURVfqunstmfZURVgonemrlfaVSWfjZVgolfaWSWbWNOZkkgZVSSSNHIUghfYURQNIFGQdieYURPLGDEMYfeYVROKGDDHSacWUROKFCBENUYSSQOJFCBCHPSQRQOJFCBBFKOOPQPLGCBBEJMNPQQNHDBBEJLNOQROJFCBEILNOQTRMHDCFILOPQUWSMFEGJLOPQVaZSKGILNPPRUabXPKKNORQRTWYYVRQRQWUTVWYZbbaaXWUUZgjjkkhdaUTUbmvzyulcYTSTblv11wmbXTRSbnx22wlbWTSTbox22wlbWUSTcoy22wlbWUTUdpy32wlbXUTVeqz33wlbXUTWgs153wlbWUTXhu364wkaWUTVdnvyxriZWTTTSPOOQUWVUSTTQKFDFLQSSSTTRLGDFLQSSSTTSMHDFLRTSTTUUPKGHMRTTTTUVUPKJNSUUkgbcgiiknhjllkfdijfbZSYiZjjjlkZSMIKUMWjmneWQIGHKJMZkgbUOHGHIIKRgeZTNHFGIIKRfdXSNGFGHHJQgdXRMGEGHHIPedWRMGEFGHIOdaVPLFEFFGHMaXSNIDDEFEFKXUOKGCCDEDEITQLIFCBCDDEISOJGEBBCCDEHRNJGDBBCDEEISPKHEBCCDEFKYVPLHCBDDEFMedXSNGCDDFGOihcYSJEEEGHPjjeaUKEFFIIPihcYTKFFGHJOcaWTPJFFGFGJSRONLGEEEEFHMLJJIFDEEEEFHIHHGEDDEDDEGGGFEDDDDDDDEEDDECCDDCCDEDDCCCCCDCBCEDCCCBBCCBBDFEDDCBBBBBCDGFEDCBBBBCCDFEDCCBBBBCCDGECBBABBCCCDECBBAABBBCCDDCBBAABCCCCDDBBAAABCCCCDECBAAABCCCCDDCBAAABCCDDDDCBBAABCDoZirqccorddosedosfdpmfdpneeqqfdqugervhftwiftwiftwiftviftvieswieswjdrykdryldpzmco0ocn2rcn4udm50eloajrrddprddntfdptgdqqfdqqfdqugdqvhdrvhesvhesvhfsuhftuhftuhesvieswjerxkdryldqzmco1ocn3rcn5vdm61floalurdersdeqsedqsferqeesqeestfesugesvhetvhftvifuviftwietwjesxkdryldqzmdp0ndp2pdp3rdo5udn7xen83gmlZnwnbgtobgtpcgtqegtqegtrfftsgesvifsxjftykeszlerzldqzmdpzmdp0mdp0ndo0ndo0ndo1odo2pdo3rdp5uep61eokZnwmbgtnbgspdgtreftsfersgervherxjgsykfszler0mdr0mdpzmdpzmdpzmdpzmdpzmdq0neq0ndq1odq2rdq4ueq60fonaoypcgurdfstedrtfamvhcoxjeqzlfrzlfr0mfr0lerzlerzlerylerxkdqvkdnwjdmxkerxlftymft0ofs2rfs2ter2yfonaioqdfosggprggnvifrojakcgVTUbTNVWSQUVRPWUQPVVRPUTRSUTQQZWQOhdUQxlZdtmZhSVSULNOPHMNLEJNJDHMJFGMKnaioqegpsghqrhiqthcqeeSQYaPJXaQIWXRNYXQMbXRPcaSQaXSQXTRRaUQRbaSQohXWslZfQURTGKNLHKMKFKNJDHMIBEMJobhmrefnthhpshiqthdqecSPYWPIYWPJYVQKjYQMjbSPeZSTaXROaVRSVWRRXYSQjfWUiiYbKQRSHJNNFKNLDINKDHNJCEMKnaiorefouhhqtihosicobbRQZbQIYZQIWWPIWWPIXVQKTYQLOVRKORQLQRPNUWROYZTQSVTUKOPMHLMJFJMIEJMIEHMIDFLIoahnreenuhgoxjgpwkcogeVVYYQMWWQKWVSNeWUWbZTaTWRQNQQNNPQMSRROSTRRRTSUHNQRFJNMFJMMEJMKDIMIDGLHDELInaioqefotghquhhptidpecTUZXRMcXRMdYQMbXQMRSRONNPQMMPQMMPSILOOLNQQOPRUGLOOFIMLDILJDHLICGMICFLHDELHobjprfgpthirrhfqgdVcdZSScYQRaYQOUWRQPRRTMNQVKLPTNLNPIKNKIKNJHLOLGKOMEJNLEIMJFILIDHLIDHLHBFLHBDKHpckrsfhquhisshfrbaRYXYOIUYOGTYOGQXPGLSOHJONHIKMHLKMIKKMKHJNLJINOGJMMEIMMDGLKCGKICFKJBFKHBEKHCDKHqcjptghpviirqigrWZVZaXPQUXNHLUNFGOLFEKLFEJLGDJLHDHLHDHLIDHMICHMICHMKCGLLCGLJCFKIBFKIADJHADJHBCJHmcjppfgprfgrufftufdsseYlrdXiqcVipbUdobTaobTXpcTZmcTZndTYoeUWofTSpgVQuhWcqgVckbUZodVZ0qZgwrYbonYXlcmsoeirpejusejxtegwsebrsdZnseaoseZntfWisgVapgVamfVZpgVZohUXniURtjXVzmaivmakkcWfjaUbsiXbyraiqoacmckrqfgqugfqxhfrwhcpvgYkugXitfXhtfVgreUYqeVZoeVckdVckdVZleVXofWWviZcykcovkcpibZnZVVifVVe0qZjyvcelcouoektsflvvgkxwhhwwhfuwhcrwhanxhYkxiXisiXfofYhfdWcedVWedUUfdTQhgUPliYX0mbkxnbmjcZklaXj1ralyvchlcmtoehrsfirwghuwhetwhcqwibpxiZlyjZkzkZiukYfadWbTXUWVXVUbZUWhdUVkeUWriYZ1mcmuncoZWYlbVWimdXhwqYhmbnupegqoghqgdaYZbabYaaZkddevgfruhcruiXnadTWSWSSQVSTRVSSTVRRUXQNVaRLYaSMbbTQjeXY2pclsqdnUUZkXUUgmbltpeeorgktqfjwtfhvvhhvvhgvwhfuviftsibqVaTWMTROKRRNKSRPOSRPPTRPKPPMJOQNLLSWQMTZfZXiNOWjHHSfHHPckbmtoehsrfjtvgjvxihvujdrcfagZcYYUcYWPWVVJTSOHPQNFORNFMRQGMSRKORRMPQOOQRNRRTWcXXdtlbmcZancSWkxoYlrdhnuhdmwiemykeo0ldo1mdpxldpkZYmMPSYGLQRFJOOFJNMFJMLFILKEHLJCGKIBEKIBDIIBDIIACIIBCHIBCHIACHHABGHufkrxkfp0nfosmclNTVXFJQTEIPQGJPPFJOOEJOOFJONFINLEHLJEILJFHKIDHKHDGKHBEJHADIIACHHACHHACHHACHGABGHtekrwifpykgp0lfqtldoMUXdFKRUHJQSJJPTFINMEHMLDHLKCGKICGJICFJHBEIGBDIGADHHACHGACHGACGGACGGACGFABGGtflsxjhqzmhqqjdnIQSSDINLCHMJCHMJCGLICGLICFKICFKICFJHCFJGBEIFBEIGADIGACHGACHGACGGACGFACGFACGGABGGpbWZsgVZuiWYxkWZznXa2qZb2rZbtoYZUaWXLPTUJMSVIKSWHIRVHHPUFGMPEGLMDFKLEFJJEFHHEGGECFGDCFHDBEHEBDHEqcVYshVYujVXxlWY0oYa2rZawrZbWfWVMRUUIMSUGKRTEIQTDHPSEGPQEGOODGNMCFKKCEIICEGGDFFECFGEBFHDBDHEACHErdWZuiWYxlXYzpYYvqZZZfYXNRTUJLQTIIPRGIPSFHORFHPQDHOPEGNMEGLKEGKIDFKIDFJHDEGGDFFECFFDBEGDBDHDACHEsdXbuiWaxmXapmYaOVVWJMRTGIPSGHNSEFNRDFNRDGNQCFNPCFMNCFLLCFKICFKIBEJHCEHGDFGEDFFDDFFCCFGCBEGDBCGEjZqxlajvmaiunaiuobhupchvqdhvrehvrdgurdgusdfusdftseesseesseesreesreesrefsqefsrfftrgftshfttjftuodsnZmuobgspbgrpcgsqcgtqdhtqdhvqeivpdkxpdkyodkyockyocjypcjxqeixrehwsegvtffuugftvieswjeryldr0odq2vdokZqylajwmajvnbjwociwpdiurdjwsejxsfixtfiwtfiwtfhwufgvuggvugguugguuffuugftuhguuhguuhfuvjftwmftxsesmZowobiunbiuobivocivpcivpdjwpdjxqdkypdkyqdkyqdjyrejysfixsfixrffujedjfbentdfswifuykfu0nft2rfs3xfrkZpwmajvnbjunbjvocivpcivpdjwqdjxrejxrejxrejyseixtfiwtfhwufhvuggutgesofdndcdlscerxjftymft0pft2wfskZqxmajvlajvmajwlbivnbivqdjvsfjxsfjxsfjxtfjyufixughwugguogdoUaaaPVZXOUZXMTZZOTbedYdmvhfszogu1vfsgbryjcnxmdnyneoxjdkxQXfeYTeeSSZfTRVaPQUVNPTVJPTUJOUVKOUWMPVYQRYbVUdijZjvhZctQSORKONIJMMHHKLHGILHiaovmcjupekvqfluoekwWXgpYSakXTXeUSWaQRUXLQTVJPUWKPVYMPVZQRXdRTbdXVgjfXguUTRXMPMKLOMHIMMGFJMIFHMIfbsyibnxmdoyoeozldkxYYceZXceUVegRSYgQRUYKPUUJPWXIOXZKOWdQQVaSSXZaVdkYWahQRPPNPNJKNLHJNMHHKLGGILGgaryjblxnemxpfnxndjxXZaiWUZfVTXcRSZcNSYcJQXbJPWYJOVVKOTTOQTSNRURRSXURRTVNOLMLNLIJMKGILKGHKKGGILGhbrylcmxoenylejtTXabUTYbWUWZWUVWSUVVNRUTHPVQHNUPIOTOJOTPMPTSORSPNQTPOOQSMOKJLNKGJMKFHLLGGKLGFHMGgbsyibmxldoynepzndlyfYciaXXdWVWZUTVWTSSTMPSPKPROMPRQNPPMOQPLNRSMQQPNNPLJJMKFKMJEHMJEFKLFFIKGEGKHhbszkcnyoeoyleiuUWVVQSTUNTVSKSWQKPTMKPRLMOOJLOQPINPNINOLKNNHLPOHLPOILNLHKMJEJMJEIMJEHLKEGJKGFHKGhcu1kdnzmepxldkxSVWYJRVPKQTOLPSMHNRLGNQKGMQJGMOIGMOIHMNHHLMHIMKGILJEILIEILIDHKIDHKIEGJJEFIJFEGKFhbqxjcmwmdnxoeozmdkybYZgWUVaUSTVSSQLMROHJOMFINLFIMKEIMKEHMLEHLKEHMKEHLJFHLJEGKIDFJJEFIKFFIKGEGLGmcmspejstekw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FKMHEFKNHEFJNIEEHNKFuutsrqonlnopponmnoqsrrqqrrqqqqomopnnmjfcbafklhdcehkklkihggkkknoopqqppqpqqrssqopqrqrrtuuttrqonopqqpppoqsuutssstttttrqrutsssrtusuyzvomkmnppomkjilnompqqqrrqqrrtsttsqqrrrrrvvutuutrqrstssrtstvwxwwvwxxxxxwwxyzyz1355556641wsrtuwvsqppprtrqttssttttuvuuuutrrssttwwwwwvvuuuuvvvvvvwxyyyyzzz0z001112322468767887640zz011zxwutvwwvvvvvwvwwvvwwvvuuuuuuvwxxxxxwwvwvwxxxyyzz00z0011221112234213541z177787533344421zyyzzzzyxyxxxxxxxxxxxwwwwwwyxxxyyxxyyyyzzz00011111223333211zyzxvvwvmjq1688754455655431101110zzyyyyyyyyyyxxxxxwwyyyyyzzyzz0000001122222334444431zwxwuqmjghpw3676654445555432222110zzzzzzzzyyyxxxxxwwzyyzzzz000000111122223334455554444331xtqpqty256766655555543222211000zzzzyyyyxxxxwxwwzzzzzz00000001112233333445555666677764211124456776666555443221111000zzzyyyyyyxxxwwwwzzzzzz00000001112223334445555666677777655556666777665554433322111100zzzyyyyxxxxxwwwwzzzzzzz0000001111222334444555666666777776666766666665544443322211000zzzyyxxxxxxxxwwwzzzzzzzzzz0011111112223344444555666666677666666666655444443322111000zzyyyyyxxxxwwwwvzzzzzzzzzz000011000111222333344455556666666665565555444344332210000zzyyyyxxxxwwwwvwwyyzzzzzzzzzz00000000001122222334444555555555555555444333333322100zzzzyxxxxxxwwvvvvvvofeosrjentsjgqvrifqwfgafifeaadnhcjkxkdtz1mcw52ocv62ocu53pct53qct53qcs43qbr43qcq33rcr33qbq32qbp23rbp24sZn14uYhz4xbbupgdnrrjemstlfouulcnxkjXWiUfWNMWeWRNkgZcdxkcrw1ncv52nbv62nbu52obt52pbs43pbs43qbq34rbp34sbp25tbo25uam16vahz7yaex73fZtpedquridousjepvujZmxpjVUnXgWOOffZZWykcqv2obt43qbt54qbr44qbq44rbq34rbq34sbq34rbp34rbp34rbp34rbp24sam24tZj04uYfw60caupddqurhcousicovriYhshhWUeUdVQOadWTSlhaee0mcry3pct53qbr44rbq44rbq34sbp34sbp35tbo25tbo25tbo23sbn12qZky4tZiy5vZew60cYtqebpusjcmttlcltnlZemXhZaWOZXXOSaWXOggYdavmZhq2pbnz3pbr32pbs42oct42obt52oct42pct43pbs42qbq31qap13rZm12rYix1tYcutubUiqdbqvsibnuukbmuokYcnWfXVUNYWWMOXTSMXcTOPdgVPThjVRXeiWUUxlZfp2pbq02pbs42pbs42pbs43pbr42pbq32pao23rZl11qYhxxtXXqlnaRcqdbqvsibnvtkaitjjXXhRcWSPLUUSKNUSPJXaUQOhhXZZmkZiivmaks2obq12pbs42obs42pbs42pcs42pbs42obr32qap31pZm0zqXfwooWVjgiZRYqdbrwshanvqiWdrcgTOXSbSJKOYRIGPYSKGVYSPNgdVVYoiYgkzlZlx2obr23pbr44qbq44rbq34sbp35tbo25tbm25ubk04uZiyxtYXrchXRXabXRVkgoqmhnsngltkdhohbehnbfsseetvgesxjfszler0ndq1odq2odp2pco3qco4scn6wen72fmjhoqmhmrpgfndcXaWZWXxjag4qbj4sci5tcj6ucj6wdh6weh6weh6wdi7xdg8zef81gg75jfkgrtlgoukfktWZchdZactfdnyjerzkeq0mer1neq3qdo3rdm4rdm4scl5tck6vcj6yej62gjjfrulfovnfmurfitqfepugdrxidqzkcq0lco1ncn1ncm2oco2pco1pcn2pbm3rbm5vcm61elkeqtmemtmegnkcZdbaZVgafmrcftugfuvgftxjeszlerzmdq0ndp0oco2pcn4scm6wdm62fmkfqsmfnsnfmukdgrhcdjsddqvgZnwhdoxjdrzldq0ndp0ndo0nco1oco1pco3scm5vdm61fnjflokghlfcehWYZVmadjtedquhesvifszlfr1ofr2odq2pdo2pep1peq2pdp3rcn4ucn50eljfqslgntogmuqgiskedmtedqwhcqyjdqykdpzldpzldpzldqyldpylcpzmbo1pco3tdo4zenkgprmhmrnglshddlebaXvgdnykerzkdp0mdp1ndp1odo1odn1odo1pdo2pco3rcn5vdn61enjgpslfntnejrjddmYcYbabbavgepzkdq0lcq0mco0nco0nbn1obm2pbl3rai4ubf6xcg72fhkdqumchskcUZhcVTjcXWndaaugepvhdryjdqzldq0meqzmerzmeszmes0nes1per4tdq50enjfqslfntnfjroegmjdejpefmuggtwhetzkes0mes0merzmerzmerzmdqzmdp0pcp2sdp2ydnkformglqlfgnZZUUUVVPrdbjwhdqzkdqzmeq0ner0neq0neqzmfrzmes0ndq1pbo2scn3ydkkfpsmdjribTaUYQKQVSKWXZTsdepwhesyjdrzldq0meq0mdqzmcpzmcpzncp1pbo2sdo3ydoleormflrkeeldcWXVYXRkabitdcqufcsuhfswihvykguzlftzmes0ndq2pco4scm6wdm72fkjerumeovpelvsfhuvgfuwgcrxiZpxjcnykdpzldp0meqzmeqzmdqzmdqzmbo0oco2sco4zeokfqtmflsledkhdYbidagvgcoxiaoxjbnxkepykfrzleryldryldryldrzmbp1pbm4tbk50djkequmemuqfitvheqyjcpyianyjYkyjajxkclykfpylfsylesylesylerzmdq1pcp3scn4zdmjfqtlfmtgcbiTXROUUVPsdbkyjdqzleqzmfr0nfr1neq0neqzmerznfs0ndr1pcp3sco4zdmkfoqmflqndgnrecmufcqvganugepuhhuviivxjhvzlguzmfs0ner1oeq2qdp4sdn6wdm72gljfrukfouneksrefnufervfcrwgZnxhZoyjZlzlco0mdp0nco0nbm1obl2pbl3rcm4vdl51fnleosnflspfhqnecknebjugdqwherwigtwjhvxkhvylguzmftzmfs0ner2pdp4scl6wdl72fjjfqtlfnunejrodcmjdaduffqwietxjcrykdp0mfq0neq0ndq0ndqzndq0oeq1per2seq3yepkhnplhlqkfflVZYWXYaatedoxierxjerykfszmfs0ner1odq2pco3qbl4sbi6vbg7ydf73hfjioplinqneiqdbZancbgwgcozkcozmdn0ncn2pcm3rck3rck3rcl3rcl3sck5ubh7xdg73ggkformglqkeflVZUUXWYRpbfoufetvgdrwiesykeszlerzmdq0nco1ocm2qbm3rbj5ucj61flkgrtlgoukfktVZcgUXaYpbepvhetwidsykerznfp0nfq1oep1odp1pdo2pdo3rdo4uep50fojhprmhospggpZdXYabXVxiai2oai3pbh4qcj5sck5udj5udj5udi5udi5vci7xce7zeg73hfkhnolinplfhoTYSRVVVNsccnwgZpwibmxkfrzlfs0meq1odp1odp1odp2qdo3rdn4vdo50fnkepsnflsmfisdbclnfaixjcm0mcn0mcm0mdo0meqzmeqzmerylerymerzmdq1pbn4tcm5zenkfrtngouleirUZZbWXYVsedmxieszkdr0meq1ndp0nco0ncn0ncn1obm1pcl3rcn5vdl61fmkforngmsoghqedahdcYYwhbk0lcozmdpzmfr0mfr0merzmfszmfszner1ocp3rbl6wdk72fllhoqnilqjeemSXXccbYdxiZi0mXdzlZdzlbk0ncn1ocn1pcm2pcm3rcl4tbi5vch6yeh63igkdrvnemurejuvgfrxicnzjamzkZjykdlxkgrxkhuxkguvjhuuihvuiiwujhwwlgvyogv0veskepsmekrmdjrjceomdfoufguvhftwiftwjfszlerzmeqzmeqzmeqzndq0odp1qdp3tdo50eoxqdZbnwxrrgabjuxWYaYZeijGLSVYYLMEISUYaHBHMTVXbICKSUVXbJEaZeWXcSN6ykYXhhp-5nYXl1395nYXk4994nYXj3984mYWi3884mYWh2774mYVg1773mXVez663mYVey563nYUey453mXUcx453mXTcw353nXTbv353mXTau253mXSZu253nXSZu263nXSav2y1mXSZs0fjjXSWkmZbeWSUdeXacVSTXYfdeVSWcZ4xkWSasw74oXSaw474pXSaw475rYSZv466xbSVr3yrcXanyzxtfYZky0mldXXfqwPYaWVSLQRcaWWSFBVofWWYIBYtjWWbSHbvmXXbRMkxmXWbTS51mXWebo95mYWiqx94mYXj2584mYWj3884mYWi2884mXVg1774nXVf0673nYVez663nYUey563nYUdx463nYUcw353nYTbv363nXTav364oXTav253oYTav2x0mXSZrzbheWSYjjVVZUSWdcUVYURTZYTTYVRSWWZWYVSUZYddbVSVddiecWSWig3xlXTZsx75sZTZu376ycTVq30sbVYn011wfXXiz2wtfXXhu1cifXWcgiScfXWYOMaoiYWaTJixnZWedUmzpaWgtifupaWfuhftpbWfvgszqbWfzr73qbWf1695qbWf1885paVe0785paVd0785pZVdz674pZVdz674oZUdy564oYUdy563oYUcx463nXTcx463mXTcw311mXTbu2kmiWSaqsbXYUSYmlYUVTSYjhWSTTRWfeXTUTRUccVVWURUbZUSVURTZYXVWUSTZYbbYUSUcccaZWTVedpkdXTWkl0yrbVUkv1taUXm122xfWWiz2ywgXXiz3lifXWdrzPVeYWcYURgiZVflPRimaVfrWTgnbWevebWlcWevrRTgcWdsiOQhcWdtefWjcWcwp0rmcWdy174qcWdz585rbVdz685rbVcy675rbVcy575qaVcx575qaVcx564qaUcx442pZUbw4zukZTav2vobXTat0phWUSYrvleTTSXprjbTTSXmpeYQRSWklcWQRSWiibWRSSVghYVSTSVfeYVTUTUedZWWWUUddbYVVUUdeidWVUUfhomdWVUdl2sZUXn233xeVWi044yfWXhy4yygWWcjxUngWVXLOMegWVVJDMYgWVdPEUfhXVhrSehjXUhyqUYhYUgvlNSfYVfueRRfZUfufaZgZUdwlrjjZUbyw3znaUcy375qaUay586rbUax576scVZw576tdWav465ueWav365veWZt255ueWYs141pZVXr02xcVTWqz0vYRSWpyxqWQRWoxumSQQVnvqjROQVmtngQPQUkqlePPRUjoicPQQUilhaPQRUhkicQRSVhkkgYWVVgknkcYWVfl1rZUYp233wdVXj045yfWXk150zhXWes2ZoiXWYTaIUgXVcSILPfYVfmQabhZUfxhpklaVe00pekbVd04nXdbVcz4oVaaVbx4oZaaVav1sfebWZu0tkgcWZt0vkjdWZu12spfXYt264ugXYs266xhYZt256xhYZs155xiYYs155yiYYr145yjYYr045zjZYrz45zjYYr043vdVXrz3zhVSWqz0uYQQWqzxqUOPVpxumTQQVnuskRQRVntpiQPRVmrpiQPRVlqqkSQSVkqspZSTUhq1rZUYp132vdVVj035yeVVh1560gWVh06uyjXWbkzKXhYVYQQNRfZVbUJghjaUevgskiaUd03meeaUbxzgWYZVavvhUWZVZuwhYaaVXstncdbWXqttngcXXpvuojdXXpxrlkfYXqysgmhZWoz1rriZXny54xkaYqz460laYq0460mbYpz361nbYpy351ncYox351ocYpy362odYox352pdYox352pdYpy352peYoy340mcXox21qaTVnw1ziTPUmw0yeQOTlv1zgQOUlv11qVPShu1sZTXo133wdUUgz35zfVSax440hWTZv3pykXVZmqVjkYVXXXNZjaVVQLUdkbVTOKopmcVXYa0ribVbvxzmdbWby7viabWaw5rcXaXZu2ocYaXYszpbabXXrytigcYXpxvmddYYrzvlgeZYr0ypkgZXq0ysoiaXpzyuqjaXoxwutlbYovwvvmcZqwzyxncYpw450ncYpy462odYpz462pdZqz463peZqz463peZpy363qeZoy264qfZnx254sganw255tibmv156vkclv137yndiu3uaTVl243yfVUfx33zhWUdw252kXTYu2qzmZUWosUhmbUUcdHNhcVUYRFKccVQPMMNbcVPNJWbacWRQOedabWSZbWXXbXRWYVSTbXSVWURRZXSWYQMSYXTWWRMTYXTVWPQXaXUZTVTYcYWdaVSXdYVedVSadZUccXUbeZUYcXUdeaVZbVWghbUXZTTfhbVVWYXijcVaZgflkdVadlnoleWahikpnfWZgceikfXYaefhigYbanomojagjpqvsmchmoswvodflfktvpeafVYhrqhWVmdhstoffrutierwvmcpxolbfrLUZaTILWdRTMVibwZWlv6uakz6ydkz6ydkz6ydjy6xejy6xdjy6xdjy6xdjy6xdjy6xdjy7yciy7ychy6wZfx5zbZtodfsuqgdqvtidqxriboxhZYkqMRVeWGLUaPIMUZNLPWfRURWkbscXou3qap24sbp25tbn25ubm15vcm16vcl06wckz6xciy6ychy6xbgxxuZbtkiYVfmcgtupfesvshesxricpwZcaihKQXeUHMUcQIMUdRNNVfWZPVjhwbWlw5talz6wdlz6wdkz6wckz6wdkz6wdkz6xdkz6xcjz6wbiz1tZgxmhWbocZTWcnbftvpfdswrgdsymebnuVYXgdLQWcUMOUbRTXWeViZYjlzhYlx6vblz6xdkz6xdkz6xdkz6wdkz6wdkz5wckz6wckz6wckz4ubjztmYeuXXUYcTRRWXpcdswshcpwtjdpxpganvZXWfiMRTXSJPUXNIPUZNKPTXONSUZPSUVbVZWWhdkbXlnugYov2oap13rbp34rbp34sbp35san2xrZjycaWdjRRSYXOOQWUpccswrgbpwqgbowgYYjoRUUdYKRTWPJQTVMJRUWMJPVZNMRVbQTSVfXdYXkhkbYnpveYox3oZp14sbo25tbn25tbm12tbl0pjYftVVUabQPRXWQPQUUpbcswrgbpwpfbnwdXXinNPUcWKPTaRKRTYOJSUYNJRVZOMRUbQOTUaSUTVdXdZWgeieYijjdYmmxhYpy3pap21pao2ujYjxbbVdgRTTZXMPSXSMMQVSpactxpebqxlaZnvXTWijKMTbUFISZOEHRZOEHRYOEHRYNFIRXNHJRXOOLRZUXQSbbdVUdheVVgjeXWjjjXWlqiXVjpZYVffUVUbaPRTYUNPSXSLMQWRkfpsmfnsmfntjcmtgZjuoaiwpagvsdfuuffuvhgtuggusfhurfgvsggvqfgvpfgvtjfvwretlepsnfmsofmtkdjsbYegdXfgdahqgaiqqdjwtfjxugixuhhwvhgvvifuwietxlesznes2wdqkformgmrmglrgcilZXeircfruddqvhdqwheqykfqxkgsvigtvifuwjftvjftvkftxnftyterjgoqjgnqjflrUYccNTVOQUZPVWebhZhprdhvtfhvtggvuggutgftpeetmbdteYbsXVYkXWVcleoqmfmrmeltjafpiZgpianyjZn1lbm0mcm0ndlzpem0pel0pekzqejyqfixpghxphgwsneukgnpmhmpjfjpRWXVcVdYmahrnchvreiwreiwpejxmdkyjbmzkbm0jbm0hbl0eZkzbYgxWWbnlfnpngmqngntkcmuhalxlakyjZjweYiteYiumajxpdjyqejysfhwsfgvrgfumddtdabrXWXmjdqumdnunemvpdlxqcjxtehwuggvvhguxjgtwkiuviiwvhhwvigvviguvjguvkguwmfuzteskfprngnsnfoulblwlbhvqdjxsejxtfjxsfjxpekyodkznckzndlzmdkzjbkzibiyeagwZYbpkgprmgosofovnckuqcgtsehvughvvhgtvhhvuhiwtgiwsfiwsghwthhwthhvtjgvtkgvvqetkdrumenuicktRYehOTbZaVefrbgtugfuuhguvihuuhhuviguvifuviftuiesujesvlesytdrlfnqkfkpUZgiLUaYNTcZYWenmbfsugftvihutijwsgkxsfjxsfixsgixshiwqhgwrjfvrndsldoroflrofksdbisYXfrpafusegurehvrfiwsgkxrglyrfkzsfjytghwvigvwkfuznes1vdqlglnlhlomelrcZfinahrnahvlZgvnbhwpejxoekxmdlznckzpdjyqeixndgwndfvnfdumiarkfpsmgnshekqXYhhbWirpbhwrcgvvffuwjgtvjjvthjxtgiwthhwthhwshhvpfgvmgfvifbskgoqkgmrabknSWgiSVfmkZgqufhtvhhvvhhutggusfgusfgusfgurfguoegvkcfuiceuhearlepsngmskfkrYZdhNTZUOSYWhYdctdgrvggvughvsfhvrehvrfhvqfhvpegvpggvqhfvuodtkformgnrhfkpaZfdeXfencitsehwughwugivtgiwsfiwsfhwrfhwrghwqghwofgwqhfvupetmeornfmrjckqYZhoaXismaivqejxrejyrejyrfkyrejysehwuhgvvifuuiettidrukcrxrbpkhmnjinocdlpOVXVPSaSbWfgqcivvhiwwjiwuijxuhiwvhhvvigvuigurgfupgfujeeufdaqlfnpmhmqmfmthZcpZWUcZWaUjZmuncm1ocm0ockzncjypdiwqehwodhvjbgvjbevkdevmictmgmnmiknaehjMUYVKQVPMRWPUVebnajuqejypdjyodjxocixodiwlcixhZgwjaevndeurlbskfprmgptldpxjajxcZkvYXjwcXjwobjyrejxpejynckymckymckylckyjckygbjyeZiygdewjfprlfnsmeouhakumagurdhvtefvtfhuuhiwuhjwuhjxtgiwtghwrghvpegvnefvqhfvuodtkepslfnrnenvlbiulbitnclyocl0qdkzrejysgjxsfixtghwuhguuhftthesthdswldsztdrkgmomhmpjeipRWTUMSSLTUaRnajssfjysgkyrfkzpekzpdkzoekyndjyldjyjciylehxpkevkepslfnslemtYZhhOVghWUgmdWfpmZfsvhftwkhuwjivxiguxjftwjfswjesxleszpfs1werjeqtlensneltibciYYaZiagojagsmaetteesvhfsuhhtugguuhguthftuiftvjftxnftytesldptnelsqejspddiodfhrdiupciwobiwpcixodjxmcjylbjymcjyndjxodixpfhwtjgwwqeulepsnfnsmdjrdYYZaXZacYjncYlxfYkypckzrflzrfkzsfjytghwthgvrffurheuukeuwrdskfpsmgoskeltUYaeYXbZqcgrvgeswifswjhtvjjvthjwtghvuhhvthhvtigvujgvxnguzuftkgoqjgnredotVWjtiXgtfYfsjYdssedrxkgrxlitxjiuxjgtxkgtxkftxlftxmes0pet2werkeqtmfntnfmujbdlWYWWgYdXqchstfhvuhivuhiwvhiwwiguwjgtwjftwjesymes0qfs1werlgopngmrlcenWXUSVVYUeYggbYjsiYjvqdjyqfkyrfkztgixvhhvvifuthesuidszndr3xdpkdqunemtkdksYagnRWfijYgrscfuvfftwjgtwjiuviiuvihuviguvjguwjfuxmft1qft3xer0sbXany0wvfYahrxZldYZbWaKVZWTPJIIRXUQKECKRXVRJDEMRXWVMEGPSXXccOJdZXXftwa5ubXev7681eXdt7-80eXds697zdWcr696zdWcq586ydWbq485ydVbp373wcVap352vbUZo241ubUYm131uaTYm131uaTXm131taTXl141uaTXl031uaSWl132uaSWl24wtaSWk02ghXSWjvqbaUSWiojhaTRWkrjymVRVk102uYRVj252vaRTi252vbRRd052wbRQay42yfSPUs2zqZXcq01zucYakv0kqcYabakSeaXbbLLTgaWbfKEYodWcjQHcseWcmWMatfWcpfOgtgWbrzb5zhWap6593hWZn5-93hWYm4993hWYl3982hWXk3872hVXk2771hVXj2750gVWk165zeUWj164xdUWj053xdUWiz43wdTWj042vbTWk142vbTXl140vaTXl03rraTXivwgiXTWbejbdVTVZXZZbUTWXVXYYTTXaWWaYTTYdaZicUUZhhfulWVcoxtzrZVcq22ztaVcp230wfVam131rXVbq12yubWZjv0hocXZcahQbZWZXLNOVWVZYHDThYVabHCVncVadJDWodWcfLEYqdWdiMFZrdWdmTHmteWcokZ1xeWbowv70eVao0480eVZn3771eVZn4870fVYm486zeUYn375ydUXm374ydUXl264xcUXl253xcTXl152wbTXm14xubTWjy0xraTWemwtpXTVbhpkkXSVYahghWTVWYbdeVTWXWZccVTWXWZacUTWXTWaaUUYcXWgcUUYeiejgVUYchkkhYVZfghtncWbjtr3uZTXn032yeUWhw2ptfWXchrSdbWXZSUIPXVYeSIOTWVZkeLXmaVakdPZreWbiTNYqdWciMHYqcWbgMGZqcWbcMHhqcXbbOPvtcWbcRd0ubWcdUk2uaWdjXn2taWdphq3taWds2z2tZWds561tZWds451sZWdt450sZWdt340sYVcq23yrXVZlx1xqXUWbsxupXTVXmurnWSSUhppmXTSTemmlXTTTahjiWTUTYeggVTTRXceeVTURVbccVUXWVZcbVUXZXYfdWUWZacgfYUVWZd2rXUaq233vaUZm143xcWZjx4tvcWZbcqWmbWbdLNScZWcgKEenaWchQM0vdWchUi0ydWcfSiqwcWbfRYwvcWadTe3xdWaaUl6zdWZaUp7zdVZcWq7zcVZgcr7zbVZkow6ybUZn146ybUZo485xbUap484xbVaq474wbVbq463wbVbq352vaUZp352uZUXg040tYTUbu2yrXSSYszwqXRSTnwvpXSSTlurmWTSSiqpkWUURgnojVUUSemliWVVTdkjgVVWVdijgVUVWeikiXUVVej3sXUZp245ycVYl044yeWZkz4wxeWZgmvTndWZfQQPXZVagLEamaVahQIqueVagVYxxeVafUf2zeVZeVk40eVZcTm3zeVYZTl5zcVXWSn6ybVYWSo6xaUZYTo6xaUZbVp6xZUagZq4wZVcnkt4uYVds213uZWfu572tZYgv560sZYhw550rZZix54yqYajy43xpYbly42woWXlz42vmVRbx31umVPTj0ztlVQQdxyslVRQXtxrkVRQVqvqjVSSUntpjVVUWnspjWWWYnrqmYWYamr2sXUaq244wbVYm155xcWZn260xcWbkv1etcWbgUYaobXbdMJlqbXaZUT3vaXaYfr6xbXaWZv6xaWaVat6xZWaVXt6wZWaVSq5wZWZVSo3vZWaWTn3vYWaYVn3vYVaacr4vZVbccs4vYWcecs3vYWenjt3uZXfu203uaYgv672uZYhw671sZZiw661sZajx550rZaky55zqZblz54xpYdn053woYeo142vnZfq141umYgq130tlXep13zskVVfw2yrkVTZn0xqjVTZlywqmXUblyx3tYUYo244xcUXk143vbVZm152vaVajv4msbWbgVjNbYWchLHIOUWciPFVNRWchcVpZSWbeinslVXaWdm2sWXbTZr4uXXbSWs4uXWaRTq3uYXZRSo0tXXaSRm0rXXbZVn1sYXaYcq2tYXbZcs1tZYdbbryrYZfgeqwoYZhmjqwpYajqkrxqZakvss1sZbly411sZbly660sZcn065zrZdo175ypZeo164xoZfq253voZgq252vnZgr351unZhs341slZit23zslajt33ytoagr15z3uYTXn133wbTWj045xbUWj156yaUYl26xxcVZir0RjZVbgQRHTWVciLEMLSWcjUJkUSWbfjkmcTXbbgoieUXcXbgefUYcWXcZZUYbSSYUUTYaOMSQRSYaPHMOSSZZQKJYTTZbVWThdVZcZaegeWacYZedcWbdYYbaaVceYWYdbVcfZUYcdWcfaTXdcXehbTYaZWelgVXcZWelkZZicWejlfhcaWeghheeaXfggggccXgjedccbXgjfabebXgkgccheYhmkefdcZhmkddZZXflkbZwwyy0z21548799y6WdXWbcjf6089786724wxrupnzxxyuwmqZfQSTQcYkhpoopmnkkjkiighhhjjllmmnnooppqqwwyxzz106487-938cpea6z--99997846xzsudeldzwy0xysvekTWTSdYnlppnomnkljjiihhhhkjmlnmooppqqrrwwyx0032658799-9----999999887725rvfiaZlj0xw0ekRURPTWMOUOnissrsoqkmijhihhiikjnmooppqqqqrrxwyy103265879999999937msXbRROPMNMMNNSOUSYVbaVXPROONOOOTRXSgaqopqlmijhihhihjimlnnooqpqqrrxwzy1102uvvuyxxysuopikacXXYXZYgchiXaTVWTiersVdPQRPRQYTaYUVaVqlrrnpkljjiijjmlonooppqpqqrrxxzy11z1strqqqmnjifeYZQSNNNNNNMMLLKJMKNMLLLMJKJIJJJIKJLKLLQPbUrnqrmnjkkjlkmlnnonppppqqrrttuuxwzy104355666666665555454433333333323343444433221200yzwxtuqrnplmklkkkkllllmmmmnnnnnnttuuxw0z21436577777857x1mpdfXYWXaYfdbckd1vz2rp2x43232212z0wxuvrspqnolmllklkkllmmmmnnnnnnttvuxw0zz0ww20543400xxnqeeefabWWVSlZ0w0x4113rrigaZSTQOPPQPZSuovwtuqroonnmmmmnmnnoononnnnutvvyx0zvzhkefabVXQRMNLLIJHHGHGHHHIHIIIIIIIIMKQOQSNOJLIIIIQLndvutuprnomnlmllmmmmnnnnnnnnssttwvzy21546666666666555545442311z0zzyzxyxxwwvvvvwvvwuvstssqroomnllkkjjkkllnmooqqrrrrsrttutwvzy3154666666565555554434231201zzzzyyxywwwwwwxxxxxxvwtustrrppnonnnmnnnnpprqsrssssssttuuww0yuzZecYrjvstqljaaQRMNMMRPaWbYORONONMMIIJIIIIIKINMOOROfYroqropnomnmmnnpoqqrrssssssttuuwwzyuzdgffabYYYYVXOQMMMMONRQWTaXfbvorwYcVVRRTRVVTUPQPPRPgXsprsppnonnnnnnppqqrrssssssrrssutwvzy2143444444445455554544332322111100z0zzzzyyxywxtursqropmnkkijiijikkllnmonppqqrqsrtsutxwswfgtm5266666666665655443423121111z0yzyyzzyyxxvwtussqropmnklijiijikjllnmooqpqqrrsstsuuxw0z315466666666666666565545442322221111111101yztujlZbeZqnpqmnllkklkllnmooqpqqrrrrsstsvuxwswbgVWQRNNNNJLHIGGGGIHLKMLMLNMRPPQNNOOaTwspvdgWXYWeaqnrropmnkljjkkkkmlonpoqpqqrrsrtsvuyxxyvv52w3WdQRRQTSUTPQOORPVUcW0tw0ejbbgbytz0twjlmjrrgldcpmpqnolmllllllnnpoppqqrrsrsrtsvuxwyyxy42y3gkcbpguptqrqqnvvtvikcdijlmilljzwz0vxqrwvwxoscgfcpmoplmllllllnmonppqprqrrppqqrrutwvzx0001000000000000zzyzyyxyxxxxxxxxyyzzzz0000zzyyyyxxvwtursppnonnooppqqqqqqrrrrqqqqrrutwvzy11222222221122222211uzmk0vvzgjYaeZ1v23x0tt1zz1ptjjtpvvtuqrpqppppqqqqrrrrrrrrqprqssuuxwzy32v1XeQSMNLLLKPNSRYVegXaYWdbggnk0x12yzvv0yy0tuqrppwuvwstqrpqppppqqqqrrrrrrrrppqqssuuxw0z2123ryciaZaddZztz110y0vvzy000000112112vyloqmxvwyprnnqottssqrqqqqqqrrrrrrrrrrnnoopprqutxw0z2122223343444444444444343333333323z0xxzyzzxyuvtustpqmnkljkjjjjlkmlmmnnonooooooqqssvuzy32y2elUXOQNNONVReekg0xtxutyxyy0z32232211z0xxxxuvtustprnollkkjjjjlkmlmmnnonpooopoqqtswuzy314435qzml2y234444332312222222222233v0dibaedgeeeddhfmkoonnmmllllmmnnonoopoppoopprqtswvzy2133333333222222121100zzzzzzz0xznrgiabSTWScZeebccbhfmjnnmnlmkkkkllmmnnnnooppppqqrrssvuyw10324445444444332201z0yzxxwxwwxwxxxxxxxxwwvwuvttttssqropnommmmnnooqprqrrssssppqqrrtsvuyx20435555554544332201yzxxwwvvvvwwwwwwxwxxwxwwwwvwvvuussqrppoonoooqprqssssttttqqqqrrtsvuyx2143545555554444332211z0zzzzzzyyzzyzpsYbTTUTXVYYYXaZfckipoppppppqqrrssssttttqqqqssutxw0z2243443433333333121100zzyzyyyyxywwqtYdRSQQSRTTVUXWZXhcpnppppoopoqprrssssttttqqqqssutwvzy213233332322121101z0yzxywwxxvwprhkZdQTLMLKMLONPOQPRQUSeZpmqrqqqqrqssssssttttqqrqssutwvzyy0vv102222111212x0nqijeeeeddZaWXUUWVSWLOIIKJLLNMQPSRYVgcmkpoppppqqrqsrsststtppqqqqrrttwv0z213344444433231201zzyyxyxxwwxxyyyyzzyzyzyyxyvwvvtussqropnnnnnnooqprqrrssttqqqqrrtsuuxw10223344333322120100zzyyxxwxwxwwxxyyzzzzzzzzwxqqggZZbYgdlipoopppqqrrssssttttqqrqsrutvvyx102122333323333312twgjbcaaaZXXUVRSMNJKHIHHHHJIKKMLONSQaWmjqpppppqprrsrssttttqqrrtsuuwwzyzzvxqrtq0yxzsqttjmabYXXXVVVUUUSTSRQQOOPNSOWWPQONPNRPYUfbqnrrpqppqqsrssssttttqqqqrrssttuuwwyyzzzzzzzzyyxxwxvwvvvvuvuuuuvvwwyyzz0z00001100yzyyyyvwtuttrsrrrrtsttutuuuuqqrrrrtsutvvxxzyzzz0zzyzyyxyxxwxwwvwvvwwwwxxzywyllUXPQJLIIJIIIJINLZTsnuuttttutuuuuuuuuuuqqrrsrutvvxwyyyy101111wzppnncfUWRSRRSSRSQQPPOOJKHHGGFFGGGGHGJIKJRNgatquuttssttuuuuuuuuuuqqrrsrttvuxwwxrsnnsptukmhgfeXZUURRPQPPPPPONOMMLKNKQOMNHIGGGGGGHGNKeXuquvtuttuuuuuuuuuuuurrrrrrssttuuwvxxyyzzyzyyxyxyxxwxwwvwvvvvvvwvxwyy0z10112222221100yzxyvvttsssststtttuttuttrsrssstsutvuwwxxxxyyyyxyxxxxxxwxwwwwvvvwwwwwxxzz00112212swUaKLJJOMcVuqvwtuttuuvvvvuutuqrssssssttuuwvyxzz0000z0zzxyvwordfYYXVUVQRPPQPPOLLHIFGFFFFEEFFGGGGNKbUupvvtuttuuuuuuuusupqsssstsuuvvxxtwgjgejhijbdXYWWTTQQQPZSkcsovuxwzyzytwggTWLMKIIJIHJJNLcUvqvwuuttuuvuvvvvsuopssssssttvvxwvxoopnonnmhibcUWQRNOMMMMMMLMKLKKIJGHFGEEFEEFEEFFEFFEJGZRvqwxvvvvvvvvvvvvsunpssssttuuwvxxrwXcTTSSQQQPPPOOLMKKKKJJJJIJHIIHIHHHHGGGHHIIKJKKLLKLNMbUvqwwuuttuuuuuuuusuoprrssssssutvvxwzy000010111111222211010000zzzz002122333322zzxvywyxvwtsuuttrsrrsrssssssttttssssssttvuxwzy00111111111110112222120100zzzz00212232vzaeLOJJJJIJJIWOuowwuuttutuutttsutuussssttutvvyxyynsWaTTSTPQMNJKJJIIHHHHHHHHGHGGGGFFEEEEEEDEDDEEEEFFGGUMunwwuvttttttqsontrttsststtuuwwzy1021333333334413ywyw0x0zwwqqnjheeabXWUXUhYunptQXKLIJLJXPuowwuvuuuustnplksqttppopoonoonpopprqsrttuuwvxxyyzz0z111111112233546555pxIREDGHFFDEDDEEMHjaxuwxuvtuprjkpopqppppppoooopprqssuuwvsvgiWXPRKLIJHIGGFFEFEEEEEEDDDDDCCCCCBBBBBBCCCCEDHFYPwqxyvwtuqsmnqpqqppppppppqqsrttosWbRRQQOOMNKLIIIIGHFFFFEFEEEEEEEEEEDDDDDDDDCCCCCCCCDCEDSKwoyzpuYcVUdYpmqqpqppppppqqsrutmsOVMLLLJKIJIIGHFFEEDDDDDDDDDDDDDDDDCCCCCCCCBCBBCBCCDDFEMHiYvsnsXbZVokrrqqpqlkpnvtxwwxvvturspqnolmjjhhggggihkjmlonqpqqqqppopnommmmmmmmlkpnvtxwwwuvstrsqqopmnkkhigghgiilknmqptsuuttrsqqppnnmmmmnmlkqnrsllxuyzxywxvwtursoqkmjjjjlkonrqutvuvvstrsqqopnnmmmmmmlkqoosSYKLIIMJfTtovvtuoqkliijilkonoojlebqnmmrprrpqnomnmmmmllqopsYdVWbXngnkgdWWWTfdkjijdfXZTUPQNNMMRPZXfcqnpqnomnmmmmmlrpnsNVIIHHGGHGGHIHTMmhkmhiadVWSSPPQPUQfZifrorrppnnmmmmmmlkpnvsyxzzzzzzyzxyvwstpqmnklkkllmmonpprqrrqropnonnmmmlmmmmlkpnwu0y2033231200yzvwqsmoklkkllmmooqqssttttqrppoonnmmnmnnlkqnvulqNTIJKJNKLLKKTNkennmmklegbcYZYXYWgbsprspqoonnmmnmnnlkrortZhJNGHHGGGHGJHRMgamljkfhacVXUUSSUSfZrorsppoonnmmnmnnlkpnutwwxxwxvwuuttrsqropnnmmmmnnporqtswvxxxyvwuustrsqqqqqqlkpnvtxwzyyzxywxvvuuttrrppooooqptswvzyyzyv0zyzwxtussrrqqqqlkqnwuouQXLMLKLKMKNMYSrmqroooonnkmljvrtwkkxtxyuvttssqrqqqqllqowuouRXONNMROTRTRaVnkoommlmhiceWYRSSQdWxsxyvvttssqrqqqqlkomusyw0z1111221111z0wxtussssttuuvuwvxxyyyyxxvvtussrrrrsslkpnxu1z435556553412z0wxtursrrssttuuwvxwyxyyxxvwuuttsssrsslkpnwu0z42556656553412xzuvsstsutwvxxzzxzwt0zz0xyuvtusssrsslkqnxuwykmYcNPPOPRKMVOuotvrrrrtsvuxwyyyzzyzzyzwwuuttsssrssllqoxurwVbNOJKLKONYSoewustqqqqrrsrwvyytxjkyuz0wxuvttsssrssllqowutwafNQKKQOOQMNXQsnrsppopnokmiipiqshgxsyzwwuustrrrrssjinlsqwuyxzz0000000000zzxyxxyy0z2133545555443301xywwtustssjjnlurzx31u0WcRRUTWWfazuz0yyzy102243556655453301xyvwtustssjjomvszy31s0TZYTaXeagbxswxuuwvyx10325504gnga1v12yzwxuvttsskjomuszxwzdlKPGGGGHGUMtnstqrrrpprpzx32x1ml2x3401xyvwtustsskkomvs0y3233332212111100zzzz10213243546666776656342201zzyylkpmvt0z434444343333332211113254668715jmdcbZWZbV0t2311z0yylkpnwu1054u2PYJJMKROeWytzzzy0z214365z4hlZZWWdX2w442301zzyyllpnwt0z32u1VcQQSQUTdXvqvwvvwwzy1043t2SYTTYT2u55342201zzyylkomvs307688888877776645444455666677777777776614ww2023w0nolkomws3086888888786756342333445565777788888877z4inUXZVihablkomvs30769899998988775644446577888888988977w1bhWVgZvrjoUYlkpnwt3076v4PYXN1q76674522324365667777877725ptcffb0ux1flSVllpnwt2065x4afaXidnivp1z0000224465v3QYNMNONMMMLLXO0sw1djSUllpnwt1z43w2VeLNKJMKZRvpwwwwxxzz2154v2UbQPQQRRXTqg2z23rxZdUTUUVVWWYXbaecgfhhhhffcdbbdcgeihkjjlWbOQPPPOQPSRSSTSSTSSSTUTUUVVWVXWYYbadcedddcdbbaacbedggjilknmoomnklijdfZbaaWYUVVVUUUUVVVVVVWWXXYYYYYYYYXXXXYXZZbaecgfjikkkkjjghcfYYXYUVUUWWUUVVWWVVUUVUVVWWXXXXXXXXWWXXYXaZcbedhgiijjhighdfZaYZWXVWWXTTTTUUVVWWYXaZccccbbZaYYYYaZdcgejilljlagUXVXRTQQRQSRSSRSQQTTTTTTTTUTVUXWYYZZZZYYXXXXYYaadcgfkinmpoopmnjkhiadTVSSRSQQTTTTUUTTTTUUVUVVWWWWVVVVVVWVXXYYbadcgfihjjjjiighdfWZTTRSQQTTUUVVUUTTTTUTUUUUUUUUUUUUVUWVYXaZdcgfihjjjjhifgacUWTTSTQRzz10z1rszyntIQEFEELGcWWXSRVRka0xltbeaabbUWNPIKGHIHJJKJJKMLTQYWSWOOPPMNKKIIIHHIFGDDzz00wzpqmoUbGJFFEEDDFEIHIILKQNgWys32v0emabYWMPGHGGKIKKJKKKNMTPYWSWHLGGFFEEDDDDDDDD00z0twZgTUSTSTPPOMLLMNIIHGJHIJHHKIMKOMQOXVcYZcWYVWZaVXTUPQSPQQQRTQRSLNKKKJLLHIEFDD0z11szTZLNKKJJJJJIIIIHLJMMRQVUUTVUUUUVYWXWWWZWaaYZVXVXRTTRPQOONNMNLKJKHIIHHIFFDFCDuvvuxw0z0000uzgkihfiWaUVjewukqacQUIKFGDECDBCuvvuyx1011uzehdcecsl618825pucgTVMPHJFGDDCCBCvvwvrvVcNPONROZWZYje1w45txgjWYSTNPLLIJEFCDCCvvvvtvfjTWPSPOVUZYng1yrwdhVXQRMOIJHHHHFFCDCCttssutwwyxyyyyzzyyyymtbappWcNPIKHHJIKKKLHKDEttstutwvxxxxyyzzyyzzrxigstTaJLFHEECCCBBCABAAttttvuxwxyptXcTSXUhbprQYONMMKKKKKKHIIIIKBDAAtuutwvpuXaXVUWTSeZnjxuvwekRVLNLLKLIIHHFFBCAAttttvvrufjZaVWQRQQTSRSMNJLIIGFEFDDEEEEDDBCABttttvuxwovOUJJLKPPQQRRTSSSRQOOKLLKLMLLONJMDFddeeeebdSWKMGHEFCDBCCBCCCCDDDDDDFDEGCDCCCCBCBBBBBBBBeeffhhehSXKMGHEFEDGFJJFFEDDDDDDDCCEDDECCCCBCDCDFBCBBfehgkkejNSJJHIFGDDCCDCDDDDDDDDCCDDDDEDEDEDDDCDBCBBBBfehgdiOSMMNMONNNMMLLLKNMPNSQVUYXZZTWNNKLKKFJEEFFCDBBbbccccbbdcjhqowu1z323302pwYeSUQRPPQQOOPPILFGFFFFFEEEbccccdccfdkiqowt20343333221100z0wymqVaQSLMKLGHEFDDCCccddefefhglkrpwu203333221200yyvxkpcdUWPQQNKMEFEEDDCCccddefeehfljqovtzyuxhkcdaadbhfigdfYZUWQRKLNLMQFIFGEEwwxx0zx0hnccifomrrttqsimYcQTKNHIHHHJFFFFGGEFEFDDDDDDDDEEHFMLaT0u12z0xxvwuvvvwwxwxxyyzyzzxwyx1043769899999999898868u2biSVPPTRQSMMbRvtWfLOLMVPnnUdVPyp544412yzwxvvuuvuwwwwxxyyzz00xxyy1043658899885630868888887725mtZdYWog5115hodZssTdKLRMmd3z3412zzwxvvuuttutvvwwxxyyzyzzxxzy2143667788787777665655543412z0vwrsus31454423tydjYYeZzt2211zzxxvvtusssstsutwvwwxxyyzzvvxwzyryRYMMPOSRUUZXbbZaTWNPJKHIFGEFFEKHOPGJFEFEHGIIIJHHIHJIYP0t23z0xywwvvvvwwxxxxyyyyzzwvxx0zvzgjkhwr6488888878777777778888888877v3PZIJHHIHJIIIIHWN1t4412z0xxvwvvvvwwxxxxyyzzzzwwxx0z315487887777676666555565766665667688888888888877777756442300xyvwuuttuuvvwwxxyyyyyywwyx0z32546666554544443323121121222222224455656666666655443312z0xxvwuuttssttuuvvwwxxyxyyvuwvyxrxSaLMLLONSRZXedceXZSUPQNNMMNMTQbXdhXZaacbedggihkjhjYbeY1v12z0wxvvuuuuvvvvvvwwxxxxvuwwyyqxRYMMNNRQaYllsunsbhWaRUOQZSwsopvswzgjhehggeeegeefXaUTgbut00z0xyvvuvvvwvwwwwxxxxyyvvwwzyuyahZWvr75786766666666677777668777w4WfQRRRRUQRPRMNMLMMYR0t12yzwxuvuuuuvvvvwvxwxxyxvvwwzy215477776766555555555566667667677776777777777777776756442301xyvwuuttutvuvvwwxwxxxxvvwwzy2054767756554433333333444444445555555555667777777766553401yzvwuustsststtvuvvwwxwxxvvxwzy21435555443323222212222222113333334444445455555555444423z0xyvvtussssssttuuvvvvwwwwuuvvxx0ztyVdMOOMVSbZfecdbaZZYYXXaZecggiikivp4166674500tuwu4244442301yywwvwvvvvwwwwxwxxxxuuwvyx0zsySZRPWUecnlssmrfiXZVWVWVVfasryzlpnkyt536603qsur0ywzkl1w2301xywwvvwwwwwwwwxxyxyyvuwvyx1z437687776645443343544544556655455566v2VcUTaXdbgekjlj2x3401yzwxvvuuuuvvvvvvwwxxxxvuwvyx1032545534221111111111111122323322333344555544555544343312zzxyvwuuttttuuvvvvwwxwxxuuuuwwzy2101yv425544333333334413zy315534110111txqp0xuv0z5413suzy221200zzyyxxyyyyzz000000uuvuxw0zw0ekUWZWfdjjllkmihhhefbbfdghgfhhpmxuzzxywx21555602ruvt102211zzyyxyxxyxyyzzzz0000uuvvxw0z1211757756443333333233343243545414vuyu536614rtsrwv0zzx322301yzxxwxxxxxyyzyzz0z00uuvvyx0z325456342201z0zzz0yzyyxyyyzzzzzz10222233445544554544332201zzxywwvvvvwwxxyxyyzzzzuuvuwwzy205445335444333332333334334455555413mtUaLOIKGHGGIIMLNOQPZVmiwtzzzzzzzz0z10110000uuvvxwzy2123zy646755454444444433333322435423qvbgRUOPOPMNNNRPWTbYli0x01zzyyyyzzzz00110000uuvvxwzz3165775655453333332233332222222233444454z4bmPTNOURdcabcbnj0x11zzyyzyzz0z10110000vuvvxw0z01zzxztr4145342200000y0020334433333333445555556656y2mqrn2z1201yzxyyxyyyyzz000000uuwvxx0z325466453312010000111111001111112232334354556556555545342301zzxyxxxxxxyyzy000000uuwvxxzz21435544231100zzzzzzzzzzyyzyyyyy0z101122334344545544443311z0xywxwwwwwwxxyyzzzzzzvvvvxwzy21y2oo4z6656554454656666w3WePPQPQQOOONPQJMJLIJIIIHIJIIKJPOZVojxvxxwxwwxwyxyyyyyyvvwvxx0z21y2kmxr434433333333445455555534rxagQTJKGHEFDDDDDDHFLJOMYTpjusxwwxwwwwxwyyyyxyxxvvwvxxzy2143666755443322222222223333223333445455v2UcPPNOQPWUbZcbkhyvyzwxvvvvvvwvxxxxxxxxvvwvxxzy10324444231201z0zzzzzz000011111111212243556666666655443412zzxxuvtuuuuuuuwvwwwwwwwwwwyx0z32657746wx5256v1gmagPTKMIIHHIIHIHHFFFEFFFFHHIJKJOMOQJMJINMYTqkyxyyxyxxxxyyyyyyyywwxwyx0z31z3rs516755555555z3jpZdUXNQKLJJJJJJIIGHDECDCCBBCCDDFEIGNLZTrlyxyyxxxxyxyyyyyyyywwxwyy0z2143666645332222111122223333444434u0YhOQKLHHEFFDXN1s765614swrrwvwwwwwwxwxxyyyyyywwxwyxzy002143442311z00000000000000000101122435576888888776756442301yywwvvuuuuvvxwxxxxxxyyyyzz103224mvNTMLONPQNPMMKKHIGHFGFFFFFFFFDECDCCBBCBEEEEDDEDFDGFKHcT1u342212111111110100yyyyzz1032x1ml1yxy4255t0VdOQLMIJHIIHJHKKIIGGFGEEEFGFLLOPLMJKKINKRPgZ0v332212111111110100yyyyzz103224x0535655443344w1cjRUMOKKKKIJGHFGFFDECDBBBBBBBBCBCCEDHFWPsl202211111111110100yyyyzz00214365664523221111213333334354556655y3aiNQHKDEEDGEJHMMKMNNYUqk0y11000000101100z0yyyyzz001122333311z0zzzzzzzz001122334455555566668799-9------997804qutr0z01000000000000z0yyyyzz0z1021222201yzxyxxxxyxxxyyyyyyzz0010214365779899-99-99887867552301zzzzzzzz0000z0zzzyzz00113265u3MUJJJKIIGGFFFFEEFEHGGHFGEEEDEDFFEFDDEDIGRNRROOMMJKJHXP0t3312010000zzzzxyvwzzzz0011326505np5z7777878747ixJTEFDECCCCCCCCCCCCBBBBAAAABBBBBBDCGFWNzr2312000000zzzzyzxyzzzz00113254667766554454556556431zzvwrsollcbZZQWFICCCCCCDDFDGFHFOKXStk0z00zzzzyyyyyyyzyyyyzz001021223344332222223233545565666666766666777788998935xu417767452301yzxyxxxxyyyyyyyy0000112243w1VcGJFEFFEFEEEEEEJJJOGLHIHIJIJKJKKJJJIKKJYNvjzvppVYMMIIWN2u5645343322vzgjlioo001011224365t2LUIHKKJJIIGGHHFGGFIGKJLJMKMJKJIIHGHHFGCDCCBBBBBBBBCBSI2t5645343322v0ilnkrq000010113254667766555555666677777777t3MVFGEEGFJHGGBCBBBBBBBBCBDDFEVL1s4533222211z1swoprq00000000112122222211112132334465556677667688889899-99-x4SaLLKJLLROhc2x442311110100yztvst2233334465y4UgCHBBCCBBBCBBBBBBAAAAAAAABABBCCCDBCCCBBABAAAABBBBCBCCDDFETNnljrRYONUSfdomts223333446577v3QZLKIIEFDDCCCCBBAAAAAABBBBBBAAAABAAABAABAAAAAAAABABBBBPGun4303grPTTQdZqmuu223333445576t3HSDDEEEEDECDBCABBBBBBBAAAAAABABBBBBBABAABACBEDKHIIHHJHYN2u5534v0bjZYebpmvt223333445566879967z0knUbIMJIOLRQVRYVYXOTJLJJKJIJGGEFEFDDCCCCDCEDCDEDUL1s453423qxWaeZqmvu22333343546587988877778826grPTKKGHFEFFEECDCCCCCCCCCCDDCCDCGFKMGJFFNJkd2y342322vzglgfqnut2222223233435455554444546677777777888888888888889999------7-r0qqwxrutr30332222y0lqjispuurqxtqxIRCCCCBCBBCCEDSKskrtmpbgPTJLGHEFIGQQcXxsyzvwttsssrssrqxtsxNWFGQKmlnvXjKPOLfYronqdiTXNPLMLLPNfcvtyyxyvwtusssrssrqwtwynn4z877777675634y0suqqsrwu0z3344453401yzwxuvssrrrrsrrqwt204344444344443301uxproopotrwvzy101101zzwxuvstrrrrrrrrqptsuuipIPDDCCCCCCDCKGcVroprfkSXKNGHEEGEYO0t2300xyvwuuuuuupousuwYgWRzs879989885602tvoqeiTWOPKLHHTK1s452300xywwuvuuuupouswwtt40666666665634z1tvrrsrvu0y426677673411zzxxvwuuuuuupourzxzzyyxxxxxxxxyyxxuwrsppqptsxv0z32554523z0yywxvvuuuuuuonsqzxpwLUDFCCBBBBCCKGfXtqqsimWaMQHIFFTK1s452300yywxvwvvwwnnspzwuziiorHRCCCCDCKGeWspqsjmYcQSNNLLVO2t452300yzxxwwwwwwonsqzw3265u2MVHGEEEEMIgZtrrtloehXaRUaUrrff1v2301yzxxwwwwwwnnrpyw104376877766554401vxttttwv0y437687774512z0yywxwwwwwwonsqxv0z11223233333323z0uwssssvuyx205466664512z0yywxwwwwwwonsqxv0z0000zzzzyyyyxxvwstrrrqtswvzy2143442301yzxxwwvvvvwwmlqoyv3165s2GQBBDCEENIhasqprhkbdUXOQUOhjda2v3412z0yzyyyyyymmqoyv2154qzGQBBCCEESJwpwyuuttutzx437657w153562301zzyyyyyymmqoxu1z5376989988775613xzvvvvxw0z32547677563412z0yyyyyyyymmpovtzx21435566664523y0vwttttuuxwzy214355452301yzxyxxxxyylkomvs1z54q0GQBBBBDCSJwpvxstoplmol3z65x4gg4x67453312111122lkonvs1y64t2ISGEURli0y23yzwxxx0z316587x5QZWN3u563422111111lkomus0y4376989988886735z1xyxxzy10436587888867453312111111llonuszx2154666655442301xyvwwvxwzy214355666655442311011011jjmkspzw42t1NWEFEEFFULyqz0xyyy103265x4SdEHEDTK2t5645444444jimksqzw53s2GRBBCBDDTJ2t462311225476v4MWEFGFVM2t5544334344jimktqzx53w3RcMNSPbZnj4034120021436536krKRGGTKzr5555444454jjmktqzx4387-9--999989785533223344668799--48ov1w5555444454jjmlsqzw53767777665545342201001022446687998978675645444454jjmlsqyw214455554544331200yzyyzy00214466878878675644334344iilkspyw42s2HRCBDDEETK0s13zzzz104376t3HSCCEDFFUL3t77666666iimkur1y64x5eh5x----895713z0zz103365t3ISDDDDEDEFSJ2s666666jimktq0y649899999999897845232233547698------w5PbVO3u676665jjmktq0y32444455555545341200001022546688999968x3xv63776666kkomur1y75t3HREDFFEGDETJ4u9999-9w5PYPQQVQQNPNNNMMNKKJKJKIIkjnlurswhf6y_-__8-u0TaXP5v999999--------9-68s1djXbNRKLKKJJkknmur2z7588999999999988787788989999--------998846nwUbMOJKlkomur1y4344444444333322121122334465778899997835txgkXZPTKMkknmur2z76u4JUCDBCABCBUL5v----07VfCGAABACBDDDDDEEEFFGGIIIIkknlurovISBCAAAAAAAAAALEpe84----v5VXvp979-27lwWdSUNPJJJJIIkknlurpvMTLKIKHHFGCDDCWL5w9---8902wr94__--68txdfTUMPILJJIJkknmur2z86u4KUDEBCBBGDcQ5x998935wvokxn6298--9-8825jrUaLOKKlkomvs2z6566778788888888788888999999----------8967v1ahORLMllonur1z436566767766665555556576778888673320100z0zvxjnXcQS0z11rzOWGICDCCBBCCCCBCCCCCCCFDGFGFHHFGIIMLMMMLMMJLJKHJGFCDDCGFGGDECCCCCCBCCBBBBABB0z00sxefghTWXUaaUUbXZZNRKJPNQOVTTSTTUSYYXZSTUUSVMPKLKJKKIIIIIHKJJJEEDDDDFFDECDCCBB0011uyklvrv1PYKKIIIIJJKKKKLLKLLLMLROQSSRTROPMLKKNLROWUVVSSRRJLFGDEDDCCEDFFCDDDCDBB002133116467qwLTGGHGGHNJhb508857x0tumoiiffZcQTQOTRUSWVUUTUVURRTQRTJLJHMLKLMMHJCEBCmmpokqMTIIKINNIKCEBBABBBBBAABBBBBBBBBBDBGFDFDDDDCFBCmlpntskqRWKLFHDDBCBBAABBBBBBFDHJIKEGIGKIGICDDCGGBDAAllontsnsUZKMHHFFDDCCBBAABABBBBBBBBBBBBBBBBBBBBCBDCCCllonrqlpTZKMGHEFBCBBBBBBBBBBCBCCECGFIJFIFGEIHEEFBBBBllnnophlVaOQLNJKHJJHNLPONNMNKKKIIKJJKKJJFHCCBBBBBBAAlknmoojmcfWZSUQRLOLKKJLKKKKJLKOMOMNMOOLONMMMNLeZQWFIooinMUHIHHHHIIKILKPNOPHJIHMLRPXWXXTVRSOPIJGGGGFFBCBBoosrxwyyxx0z21437699998877564433x0jqVZRSNPJJLILLCEBBoorqvvwwxxxxzy21657777665534120000txlodgRVMNHJCDBBBBonqpssrsssutwv0y22yyspplhiggfgefffdebcZaUVVUSTLMJJEFzzzz0z1022rySaMOHJEFCDBCBBABAAAABBBBBBBBBBCCCCDDEEGGLJUQhbzv01zzyyyyxxzzzz000021v0YhORKLHIGGFEEEEEDDCDBCBBBBBBBBBBCCDDFEHGKJOMbTxs00zzyyyyxxzzzzzzzz001132u0XdOQKLHIFGDECDCCBBBBBBCCDDEDFEIHLKMMRPVTgazu01zzyyyyyyzzzzzzzzzz001022x1cjWXUSUSXTXTWTTSSQPOKMLKLLKJKJLKPNSRcWxs1100yzyyyyxxyyyyzz0z00213244342175w4PZGHEFFFGGHIIJIJJJJKIJIIKJQNZVnh0x00yzxxwwvvvvyyzyzz000021435566778888999989898888786704ouhlaeYYjd2x442301zzyywxvwvvyyyyzzzz00103244556576777777777777776666564523z1vxtursss0y01zzxyxxwwvvyyyyzzzzzz00001122333312104344343333444444331101wyvv30342301zzyyxxwwvvwwwwvvwwxxyy0z212223w0hoUZQROPPQPROQMOKLIJIILJONTQbYkionywyzwxvvuuuuttwwwwwwwwyxzy002133546566776745w1jqcfZbXYWXaXslpteggenkvuzzyzwxvvuuuuttwwwwwwwwyxzy0z112243545565665634z1vypsmphkfgnl4014yz113312yzxxvwuututtwwwwwwwwwwxxzy00112233444454554444545555656666556655453301yzxxvvuuuutuwwwwwwwwwwxxyxyyzz0z00112222333343443402zz1043444355442301zzxxvwuvuuttwwwwvwvvwwwwxwxxyyzz00000000000011111122323344344344342201yzwxvvuuuuttssssssssutwvyxzz00uympehjfrpgnQVKNIJHIKJVRlfyxpq0wy2qqywxywwuvstrrrrrrssssssttuuvvxwzy1022y1rvqsqrts40y3cjWYVVaXrkwzhkwpz1rsywxyvwuvstrrrqrrssssrssstsutvvxwzy002143445555555555666656553501323311z0xyvwuvstrrrrrrrrrrrrsrsssstsutwvyx0z11223333333333434433333333332311yzwxvwuustrrqqqqrrqqrrrrsrtsvuxwzy0zzzwwptgkig0vu1RaMMONaS2u666666554422z0wxuvstrrqqqqrrqqqqqqrrsrttvuxwzy10212233224313pvhlfgoj3z556666554422z0wxuvttrsqqqqrrqqqqqqrqrrssttvuwvxxzy00111122223233334444444444443301yzwxuustrsqqrqrrqqqqqqqqqqqqrrsrttuuvvwvxwyyzy0z0010212232333333222201yzwxuvttrsqrrrqqqqrrsrttvuxw0z11tzYgSTeX2w555555t0SZRQeX0u22111100z0xyvwttrsqqppppooqqqqrrsrtsuuwwzy1012qyaelg3z455545z2rxipml0x22221100z0xyuvstrrqqppppooqqqqrqrrssttvuwwyy0z213344545545443302yzxy0z010000zzyzwxuvstrsqrqqppppqqqqrqrrsstsvuwvyx0z112233332222221211010000zzzzzzyyyywxuvstrrqqppppooqqqqrqrqrrsstsuuwvyxzz00100000zzyzyyyyxxxxxxxxxxxxxxxxwwuussrrqqqqppppqqqqqqqqrrsrssttuuwvxxyyyyyyyyyyyyyyxywxwwwwxwwxwwwwwwwwuvstrrqqqqppppnnoopoqprrutwvzy103334442354665655v1XdYVng0x11110100yzwxuvssrrpqoonnmmonoopoqprqssutxwzy103243445555554544333322121100zzzzxyvwturrqqppoonnmmnnoooopoqprqsrutwvxxzy00111122221111110100z0zzyzyyyywxuvstrrqqppoonnmmooooooppppqprqsrutwvyxzyzzzzyyyyyyxxxxwwwwwwwwwxwwvvvvtursqqppoooonnmmnnoopoqprrutwvzy102243555555554444x1djdZys0000zzzzzzxyvwtursqqppoonnonnnooooppqqsrvuxwzy103243444444332322111100zzzzzzyzyywxuvstqrpqopoonnoonnnnooooppqqsrtsvuxwzy0z1111110000zzyzyyxxxxxxxxxxwwvvuustrrqqppoonnoonnnnooooppqqrrssutvvxwxxxxxxxxxxwwwwvvvvvvuvuuuuuuuuttssrrqqpqopoonnoommnmnnooqpsrvuyx0z214355555555454423sxjjzu110000zzyyxxwwuvssqqopnonnnnmmnmnnpoqqsrutxwzy1032434444444434z2mrkizv110000zzyyxxuvstrrppnonnnnnnmmmmnnnnpoqptsvuxwzy1022323322222211110100zzzzzzyyxywwuustrrppoonnnnnnmmmmnmnnonpoqqsrvuxwzy00111111110100zzzzyyyyyyxxxxwwuvtussqropnnnnnnnnmmmmnnnnonpoqqsrutvuxwyxyyyyyyyyxxxxxxxxwxwwvvvvvvuuttssrrqqopnonnnnnnmmmmmmmmnmnnonporqssutwvwwwwwwvvvvvvvvvvvvvvuuvvvvuuttssrsqrppoonnnnnnnnmnnnnnonppsrutwvxxzy00111111112101rwjj0v333322222201zzxyvvstrrqqppppmmmmmmmmnnnnporqtswvxxyyzyzzzzzzzzzzxyxx0z111111111101zzxyvwstqrpqppppmnmmmmmmmmmmnnoopprqssutuuvvwvwvwwwwxwxxyxyyzyzzzzzzzzyywxuvstqrpqppppmnmmmmllllllllmlmmonpoqprqsrssttuuvuvvwwwwxxyxyyyyyyyyxxwwuvstrrqqpqppIHXO4v8888887756qyWdHLCDBBAAAABABBDCUKxqy0ssywxypuZfRTLMKKLKMMQPVSecefbdbbbcVXWVYYVXQSPQOORPaXbbZaWXTUSSRRSSUTVVIHZP3v668837wy6357mwNVFHCDABAABBCCGEPKhavsuvxwwxqtgjWbPRPPPOQPXUcbfeeeddddccXYVVXWWXTUQRQQTRZXaaYZVWSTRRRRTSUUVVJIYP4w888847twur6236jsTZGKCDBBBBEDSJvnxxwwuvttssoqmnkljjkklmhjiighefddccccbcYZWWVVVVUVSTTTUTZXaaYZVXTURSRRSSUTVVJIZP4v8877775634335566768899x5SacUxswyuuttttrspqnommllmlmlllmmjkghefdeccbbbbabZYYZWWVVUUTTUTZXaaYZWXTURSRRSSUTVV5544443333qzJSCDBBBBAABACBGEWOwqzzzzzzyzouUbNPKLKKMLPNUTVVXXXXWXVWTUTTTTRRQQPPQPQQQQQQQQQQQQQQRQRRSSSSTTUUUUTTTT5544443333qzKUCEBBBBABBACBHEWOvpyyyyyyxypuaeUXOQOOPPTQbZYZWXWWWWVWVVTUTTSTRSQQQQQQQQQQQQRQQRQQRQRRSSTTTTUUUUTTTT5544443333qyLUFGBCBBBBBBDCPInivuvvvvwwuvrsppmnmmlmfjXYZZXYVWVVWVVWUVTUTTSTQRQQQQQQQPQQQQQQRRQQRRRRSSTSTTUUTUTTTT5544443333t0SbJLEFCCECHFJJUPrmvvuuvuwvtvoqklijffffghabZaXYVVVVVVVVUVTUSTRSQRQQQQQQQQRRRRRRQQQQRQRRSSTSTTUUUUTTTT444444333402msXaMOJKJJJIKJWPtnsurrrrssrspqmnklhighghdeYaVWUVUUUUUUUUTTSSRRQQRRRRRRRRRRRRRRRRQQRRRRSSTSTTUUUUTTTT44443433333344u1dhfdtqwzikwstvpqooooppopmnlljkjjjjhiefZbWXVVUUUUUUUUUUUTTTTTTTTTSSTTTTTTSTRSRRRRRRSRSSTTUUTUTTTTJJLKONRQWUcakhyu5324kqHPCDDDDDCCDCRIxn54z3sr5177w3UdJMFGDDCDABAABABBECLHWTZZWXYXcbYbTUSSZTzsoxRXPONOKLVOtnuvrsrrIIIIHHJIRObXkiok40y4WgFKDDEEEECDCCKFfV3x25vv5266w3WfORIKEFCCBBBBCBCCFDJINLSQWWXWYXbabcWYcW0tx1biSUOPMMWPtnuvrsrrIIIIIILJSPaWmkrp3z66y4XjJMHHGHEFEDHGPMYVng3z344423x0nsZeOUEHCCBBABBBCCEDHGMKRQSSZWfhZbZZgb1v24owVbOQMNWQtnuvrsrrKKKLJJLKSPaVliur314465778888x5WdSQTSVUYWcZmius0zz0vxstopkmWbPOQMPNSOVRVTVTYUbZebjenneijf0v4333w0ciWYUTdXuquvrsrr5555444434qzMVEFBCDBMHcVjkfe1v4433333423uzbiRVKMHHFFEEEEEEFFKHZTifmlnnhjccYaVVSTMOJKIIJIRNhdijefbcZaYYXYXXYXZZZZ5555555545s0PXFHBCDCKGbUjkih2w4523222201svgkadQUJLGHGGGGFFFFIGSOZXgeihiihhegVXVUPRKMIJKJVPjghjdebcZZYYXYXXYYZZaa5555555555t0VcMPFHEEKHYRnkhkfeoj0x1100zzxyvwvvzynwJRFEGGFGGGRKojttttttrsnojmYdTUTTQRLMNLXSjghidebcZZYYXXXXXXZYZZ5555444444w1fjccgekmikggjilkpnywzzyzxyvwuvvvvvywtxbdYVZWaXaYictqttssssssqrkmcfbbcbbaXZVVbYkihjefbcYZXYXXXXXXZYZZ"],[13,"down","wxxxxwvttxxyyyxwuuzzz00zxwv11012zurt44444zoff677773oZVx38996taUhm1997vbTXao594sYRcfq380iSNooz56xbMJ00583qVJG6687yfPGF7885uYJFF5662oVIEE341wjSKFEzzulbQIFEutmcVPHEEqphWQOIEEpplcROIFEstvrcRLGEqsuvoZOHFlpmigYOHEglmcTQLGEadgfTLJFEXXVVVNJGEZYTPOMKHFdcaXTOLJGghjlkaQLJgjnruqaRNfhmrvxsgYegkoswzxrdfimptxz0dehknquwycdgilpsuwcdfilortucdgjmortuefilnqsuufgjnpstvvhilortvwxjkmpsuwxyklortvxyzlmpsuwxzzmmpsuwxzzeiotwxxxxfintwyyyyhjpuyz00zgkrw02232fjsz24555imu157887mpwyz4999nrwtjq599mqvpcf09-lpwrijz8-jowwpt29-ilv0w1689gkt246744dis16870uXdpz564woVYjw23yoiUXfqzyqgcTVcltthYYSUbjopeTSRTZionkYQRTYhquunbRSXfotvupRSVclokilRRTYfkdVWRRTVYccSPRRTUUTTRNRRUWWTPNNQRUYbbYWRQRUZeilmjQRUZfkptuQRTYekptvQRTYdinqtRRUXcgkoqRRUXcfilnRRUXbehklRRUXbehjkRSUXbfiklRSUYcgkmmRSVZeilopSTWbfjnpqSTXchlorrTUYdimqssTUYejorttTUXdjnrtutuuvvutssuuvwwvvutwwxyyxxvuzz00zyxxw2221yuppt4453wmeYb6666znaRP77771oYOM77760kVMK7774vePJI775zmWLHI663tdPIGH66zlVKGGI65xfQHFHJ55xcPHGIK44wcOHGJM42ucMGGKN42qaLFGKN42qXLFGLO43tZMHHMP34zhRLJMP20vnWLLOQ2wiYRKKPS2zhQLILRU21pRJILTX11tVJJNWbz1wbLJOWcy0yjPJMUZvyynTKMRWtvytdTPRTqtxzwqhbWoquy01zvqlorvy0222kmpsvxz12iknqtvxz0ijmpsuwxyijmprtvwxijmortvwxjkmpsuwxxjknqtvxyyklortvxzzlmortvyz0lmprtvxz0lmortvxy0stuutsrpottuuutsqpwvwwwvtrqzyyyyxvus21xtrrtuu54xiaZclr562lUOQYj665uYNMRX566ydOMRU5660hQMRU4560iQLPT3560iQKNR3450hPJLO2353mPJMO1355rSKMOz146wXMMPx0351gPNOwy24zmSMNvx13vcRNMtw03xbNOPsvz2xiPLOsuy1taPLLrtx0rVLNNqsxzqULQSqswzpUOXdqswzqVRbjpsxzqWRZgorwzrXQVanpuyrYQTXmotwtdUUWknrwwogebjlpuxxvvrijnsvyz11hjmqtwyz0gilpruwyzhilortvwxijmprtvwxjknqsuwxxlmortvxyynnqtvwyzzppruwyz00qqtvxy011qrtvxy011rrtvxy011rstttsrqpsstuutsrquuvvvvusrvvwxxxwutxursvyyxv1ugcit00y40iTVkz2154tWPXs2355xcPSgv155xeQRbpw55wbPQYmt54vYNPYls54uWMQYls44uXMRbmt44vXNSept33vZOThtw22wbPUhtx12yfRTeqv011oVSbntz13vdVcouy02wfYfrwwz1veZhswvy1uedmuvux1yllv11uw01yy134twzywz200tvywpqwxwruxunnsz0psvumpvy2nquumjpsvlosvtlkmnjmquxwtqohjnrvyzzwfhlpsvy00fgknrtwyzfgjmpsvxyghknqsvwxhiloqtvxxijmpsuwyyklortvxzzmmpsuwyz0noqtvxz01opruwyz11oprtwxz01moqrssssrnoqrstttsoprtuuvuupqtuwwxwwrsvxyzzzyuvyz02232vw00wz455vx01tku36vx02vdcpzuw02wdUcmuw02wfTWctwz1vdSUatvz0tdUXbtvyxocYfktvyvjadnssuyxibivzruyxnfpz2rtyynfmy2rty0tkny2suxyunu03suxvnnv23suyvmnv24uvzxrqx45vw020y157vwz220y47vvvxyvrw2vutvwvqnpvvuyzywqmuwwxzy0yttuvuvwz0zsuvsswxwuqsvwwyxtqnquxz01zwlorvx0121jmptvyz11jkoruwyz0iknruwyz0jkoruwyzzklpsuxy00lmpsvxz01lnqtvxz11mnqtwyz11noruwyz11noqtwxz01WYdjmprrsWXchmprssWXcimqsttWYcioruvvWYdkpuwyxWZelrwz10WZfmty100WYemty1yuWYelsy1yrVYdlsy1ysUWdlsy1xrTVbksy0woTVajsx0vnTVajrx0vmTVajrx0vmTUajqw0vmTUZiqwzvnTVZhpwzwnUVZhpw0yrTVahpvyxvTVaiqvvonSUaiqwvkgSUbjryzqiTVcksz21wTWclsy133UWdmsvxz0UXemstuwxUWdmsuxyyUWdlsvxyxUWckrttstUWckqussqTVbipuwwvSUZgnswyzSUYekquwySTXdinruwSTXchmqtuSUXchmpstTUXcimqstTUYdinrtuTUYejoruvTUYekosuvTUYekpsvwTUYflptvwTUXdjpsvwkloprrsssklnprsssslmprstuutoprtuwwwvrsuwxyzyyvvxz12221yy024555400yy2676611vlr377610tegx6660xoacs3660vgXdu3660ufZix4661ufes15661vijx46660vmoz4666zvnu14566zvnt24545zyrt15542yyxy25665xxwz25556xyyy341y1xz1244wkjwx0244veXvwxyyvnWQuwyxrfWOJsvxwobPIHrtwwreQJGorvwukVLImptvunbPKlnrtrldTNilqsqmgYTgjossplgaeglpturokcejnruvuscdhlpsvxxcdhloruwxcehloruwxdfimpsvxyegjnqtwyyfhkoruwyzhilpsuxzzijmqsvxzzijmpsuwyzpqrsttsrrpqrstttsrqrstuvutsssuvwxwvuuuwxyzzywyyz012210112343233334565223334666555332466777342256778344446778235556778124556778013456644y023453xuxy12440qkvxz134zmeuwz1340mctvz1232sgsuy120wpisuy11wjaZsuy10rcQNsuy0wmXMJstvvpaPIGrssmgRHEErsqhaOFDDrspgYOGDDqrpfXOIFEprpfWPKIGpqpgXQNMKoqqkaTQQOmornibWVTlnqspoifckmptuutrojlosvwxyxjloruxz00klpsvxz01mnqtvyz11ooruwy012pqsvxz122qrtwy0123rsuwy0123rsuwy0123norstuuuunoqstuvuuoprtuvwvvpqsuwxxxwrsuwyz0zzuuxz02221xy01123110023301xs1134543wn1245565yn1245565yp0234563ulz134563pfyz23553sfwy1342wngvx022wkZXuwz10scQOsuy0zrZNKrtxzxnYLIqswzyoXLHprvxvnWKGprvvoeSJGprvtjXNHFprvrdRKGEprvqZNIFDorvqYLHHForvpXKHHGorvpXKIHGnqupXKIHGmptpYMIHGmospaQKIHlnrpbRNKIkmqqeURQNilprkdcdahjnrqopsrgimqtuwz0gimqtwy01hjmqtwy01jknruxz11klpsvy012mnqtwy022noruxz123opsvxz122opsvxy012opstvvvvvoprtvvwwvopsuvwxxwpqtvxyzyyqruwy0000rsvy01222tux011ywzvwz130sfgwx0243uaSwx0244yeSwx0234xiXvxz131sbUuwy120nVOsvy02znTLrtxzztgRKqtwxtjWLHqsvvmaPHFprutjVLGEoqutiUKFEoqutjUKFEoquukUKFEprvtiTJFEqsvtfQHEDstwsbNFCCtutnYKDBBuupcRHCBBtsmWLFCCDtpfUJECCEupbSLECCEtqbRNGCDEsqeSOHEFFsqhVQKGIIsrkZWROOOqroihhgeaprsrtvxwtoqtvy0233npswy0234npsvy0234opswz1344pruxz1344qruxz1344rsvxz1344rsvxz1233rsuxz0121WZfkortuuWYdjnqsuuWYdjnrtvvWYdjosuwwWYdkptwxyWYelquxzzXZfmswz11Xagotx033Xahpvy134WZhpvz134WZgpvz133VYgouy023VYfmtx023UXelrwz12UXdkqvz12UWcjpuxxzUWcjptwtqTVaiotwsnSUZgntwsnSUZgmswtmRTYfmswtmSTYgntxtnSUZhouwtmSUaiqvuojTVbjruqdaTVbkrrjYRTVckrobRNTWdlrnXMJTWdlrmWLHTVclrmWLIUWckqnXNJUWckqoaQMUWckqpfXQTVbiprlhdTVahosrrqTVagnsuwwTUZgmruxyTUZflquxyTVagmruxyUWbhnsvyzUWciotwyzUWcjptwyzUWckquwyzUVaiptwyzrsuwxxxwvrsuvxyxwvrsuwxyyxwstvxyz0zytuwy01110uvyz12222vxzywutuywy0xncWVcxy0ykVLIJxz10oWKGGxy0yqYLGFwyyuiVKGFwxxqcQIGGvwwoZNHFHuwukWLFEFuvsgSJEDDtvtfQIEDDsuvjQHEDDsuwoSHECCsuwpUIECCsuwpUIDCBtuxqVHDCCuvwpWHDCCwwukUHCBBwwqbOFCBBwtkVIDCCCvpaOGCCDDqmVIECDEFlfRHDCDFGkbNGDCCFGjbMFDCDGHhZNHEEFIIjbRNLKLONoidbZZbdarqrstuvwtrsvy12444qsvy13455rsvy03455rtwy13455stwz13555tuxz13456tuwz12334uuwxyz001uuvvvwxyyrsvxyzzyxrsuwyzzyyrsvxy00zystvyz110zuvxz12221wwy023443xxyvtuy35yxtkaXct2zxoaPJOiwzxoXMHLdryvlWLHOhsytfSJGPnyytcOHEMl0ytdNGDIdvxraMFDFWoxpWKFCESiwpUIEDEQgvoUIEDFOduoUIEEFKVuoVJEEFGMupYLFDEEGvteOGDEDDwwlRGDDCCxwnTHDDCBwtjRHEDCBwpaNFDDCBtmVLFDDEDnhSKECDGGhaPIECCGIfWNHECCEHhWMHECCDFjZNHEDDDEkcQKHGGFEojbXVUTTNrrrrssttnprvy13455oquy13567oqux03567prux03466qrvy01103rsvxyyxusstvxxvwwustvyzzz11stvxz0133ikoruwy00hjnqtwyz0gimqtvy00gimqtwy01hjnrux012ikosvy023jlptwursykmqtsmZTYmnstmZPIHnptrjUKFDpqtpbPHEDrssnWLFDCstqfSIECBttoXMGDBBuunTIECBAtrjRGDBAAtnZNFCBAAunUIEBBAAumSHDBAAAtlRGCBAAArkQFCBAAAogOECBAAAkcMECBAAAgXKDBBAAAdSHDBBAAAVPFCBAAAAKJDBBAAAAIGDBAAAAAHHDBAAAAAHGDBAAAAAIGDBBAAAAJHDCBAAAAOJFDBBAAAaSLHECBBBmhaVSMFCBqrrrrmVIDprvy0xlTKnptvupeRMlnrqkaSLIjloneVQNKikmokebaXjlortsstqjlpsvxz11jkoruxz12jlortvxyxmmpsuwyzzqqrqppqrxqstkZTRQXpswtYJEDEnqwzoOCAAlouzxbGBAjmsy0oNCAhkqw0tVFBgjouytZJDehmrwugTLdfjostplgcehlnpqqrcdgjlmmnpcdgjlkgfideilokaWXegkoqkWQPgimqphTMLijosoaPJIklqvtaNJHlmrvvmVOLkmquupibVkmptwxwvqjloswy011jknruxyz0ikmqsuwxyjkmprtuvwkknprsuvvkkmpqstuvVXbfjmprrVXbgkorttVXciorrqtVXcjpusifUWbiouxpbTVZgntyyoSUYelrx10STXcjpv02RTWbhnuz1RSVaflrx0RSVZejpuxRSVYdhmqtRSUYcgjmpRSUYbfikmRSVYbfillRSVYcgknnRSVZdimqqSTWafkpstSTWbgmrtuTUXciotvsTUYdjpuwvUVZejotutUVZejosvvUVZeinruwUVZdimqtuTVYdhlorsTVZdhloqrTVZeiloqrTUXdhloqrikmprtuvummprtvwxxqrtuvvvvxsuuqljgcgtvwjUOLJLtvzpQECBCsvzvXFBAAruzzhJBAApsx0pOCBAnqvzsTFDBlosxucROJilptuojjfgimprrqqrfhkmoppopfgjmonkikfgjnpmeYZfhkoroaQPfhlqtqbNKgimrvrcNIhjnswsdQKikotxwlcUijoswyxuphjnruxz11himpsvy01hiloruwyzhiloqtvwxiiloqsuvvjjmoqstvvjkloqstvvlmoqrstssooqsuvwwustvwxyy0ztvxvqoopvtwzveTQPWtvz0jMEDEruz2rSEBAqty1wZICAprw1ygNDBnqvz0nSGCmptxztcSKlnruxxsnhlmprtuutslmoqrrrrrlmoqqpnmonnqrpkfacopstofWQQqruwrdQKJtuxzxiPJGvwzywoVMJwx0zsnfZSwx020xvuouvy012211stwyz0100rsuwxyzyyqrtvwxxwwpqsuvwwvvpqsuvwwwvqqstvwxxwlmnoppppoooqrsttsquuwxxyyywxy00vrrsw012zoZTUa123veOGFI134sVHCBC024tTFBBBz13uUGCBBx03yaLFEDvx11pYSQLtvxzysnlhrsuvwvussqrstttsrrpqstutsqqprtvvurljqruwyxtjdqsvy021virswz23550rtx00zyz2stx11vpnnsux132zxtrtw023433qsvy01223prtwyz000pqsvxyyyzppsuwxyyyqqsuwxyyyqqsuwxyzzgiklmnnnmjjlopqqqpnnqtvwxxvqrvy01221tuy024422uwzyutsqsvx0ueURQUwy0tXJEDDxz1uYHCBByz2wbKFEDyz20kWRQLyz11xqnlhxyzzywussxxyywvusryyzyxwusrzz000zwroz022320tmz0345553xz13567776z03420014y030sllorxz21rjiqsvx131ywz0svy133334qswy12333oquwz0122npsvxz011noruwy011mnqtwxz01UWZdgjlllUWZdhknonUWaglpsutVXciotxzyWYdkrw022WYelsy1z0XZfmtz2voYagou02vjZbhpv02vjaciqw11tjbdkrw11tjcelrw01zudfmswyzzzdgmswyyxxdgmsxyzyxdgmtx000zdgmty1222dgmty2454dgmsy2566cflsy2445bekrx240wadjqw131tZchouz241Yagmsw023WYdjpux01UXbhnsvyzTVagmquwxSUYflqtvwRSWcjosvwklmmmmlkjnnoppppnlssuvwwwuswwz12221zyz2444444y0351vuu0xz35xdTRYwy251eJDEvx155qOCBvx146vVGCwx1450hTLwx0232wpixy0110ywuyz111zxvuz02320zxv12454310y2356654323466665554563xvuw1456ziXVZg455xdOKQV444vbNLSV330sfXWeh220snrsuu0120y0211y02334321xy1234432wxz134443vwy023444llmllkjhgooooonmkivuuvvutqo101110zxu5566543205685zutty5686rXSSZ46890XFDF35797pLBB24788yXGD135773mVM024554yqj0134420xv0145420xw02566420y125776531136887654246884zz4347880kcn35788ycMN45786vWIF45672pTGE3453vfPHF121wlWMJIvxtmeZVUQoojeelqrmpmiegovz0wusnjhhltxxwrjbWXcVUTTSSSSSWVUTSSSSTYWVTSSRSSaYVTSRRRRdaXUSRQRRhdZVTRQQRlhcXUSRQRokeZVSRQQomgaWTRQQkkgaWTRQQhhfaWUSRQgfdZWUSRQhfcZWUSRQjhdaXUSRQnkgcYVTRRqojeaWTSRsqmgcYUSRkpojeZWTSRcllgbXUTJPckgbXUTKNWgfbXUTMOUcdaWTTOPTZbYVTSQRTVYWUSSRSUVVVTSSSSUVVUTSSSSTUUUTTSRSSTUUUTTRRSTUUUTTUUTSSSSSSVUTSSSSSSWVUSSRRSSYWUSRRRRRaYVTRQQRRdaWTSRQRRhdYVSRQRRjgaWTRRRRkhbWTRRRRigbXTSRRRfeaWTSRRRdcZWUSRQRecZWUSRQQgeaXUSRQQkhdZWTRRQolgbXUSRRrpjeaWTSRlqnicYVTSUholfaWUTJTkmhcXVUINckhcYUUILVggcXUTKLSceaXUTLMQXbZWTTNOQTXXVTSOPQSTUUTSOPRSTTTTTNOQSSTTTTNOPRSSSSTecZWUTSSShebXVUTSSmjeaWUTSStpjdYVTSSyuogaWUSRxztkdYVSSctxphbWTSKbuskdXUTFNksleYVTNOamkdYVTebgihcYVTrnljfbXVUvtojfaXVUywrlgcYWUyzvpkfaXVhtxtoidZXLWlrrmgcZCFNYmpkfcABDIWmnifAABEMdnkhAABEIUikiABCEIReiiBBDFJPafgBBDHKOVbdBCEIMPSVZCDFJNQRTUCDFJNQSTTCDFJNPRSTCDEILOQRSSSSSSSSSSSTSRSSTSRRRVTRQRXUSRRbXSRRdZURRfbURRebVRRcaVRRbZURRcZVSReaVSRhdXSRkgYTRmjbVSikeXUbjgYVTegZWNVcZWMRYXVNQWWUOQUUTOQUUTPQTTTPQSTTOPRSSOPQRSpomjiqpnljtsqnlwtrropmistfWVlueQKYneQITgfQITffSJTfbUPXgcWVjncXYpvYXZqxWYerxTaowyQUnz0QPVmvROLPZSPKHITQMIGUSOJHcbbaadcbaagfedbmlkjgqrttqrsz20vsz56yxx47xxst1uulZdrrgQMnmcNHkhVKFifRHFecQHFZWNGFXTLGESQKGEQOKGEPNKGEONKHFOOLIGWXXXXXXXXXYYZYYaabbaedffeggikjegknoVZfmpRUajoRTZhmRTYhlRTZhlRTZglSUZeiSUZbaRUXXWRTVTSSTURPUVYWSWXcfdWYchjWXafizz00zzxwwzzyyyyxwwwwtpnoopsurlbUSSTYxriYNHFFHkkZVNFCBCNROOMFBAAHGHKJEBAAJGFHJEBAARKFGJGBAAbSIIKHCAAaVLJMHCAAcULJMICAAjXLKNJEBAtfPMQMGDCwtaRVQIEEltnYZVLFEdgjbYXNFDecaYYWNFCacaYaZRHDQUYZceXLGMMOUZbWLHJJJNXZWLGJHGIQWXOIIHGGMSUOJIIGHKRSNJJJIJMQSPLJJJKMOPOLJKLLMNMKJLLNONMKIHLNQTRMLJHLMPVWPMLKLLMSWRLLLJKJNTQKJJGHHINMIGGFFGHJJGEEFFFGHHFDDEFEEEEDCCDDDCCCBBBCCCCBBBBBCCCBBBBBBqsuwyyzzyqruxyyyzzrtwyzxtrvsuyyvqfXbsuywmbRKKqruthULGFmnllcRKIHiigeaRNLLfhigdWRQQZemqnhddZQVgw0wrqpQTds10ummcckrtqiaaoopojcUPPknlhYQKHHZcbYQKGDDPRRQLGDCCJJKJHECBBFGFFEDCBBDDDDCCBBBCCCCCBBBBCCCCBBBBBstvwxxxwwstvwxxxwwtuwxxyyyxuvxvstwz0uvwrgbelutuumYQMOVsspgVPIEFsqiaSOIECrqjbWOIFDqrojfVJFEgoqnkZMEDTYcZWSKECQQRRNKIFDOPNLKHGFEIKJIIHGGFFGGGGFFFFHGGFEDFGGEHGFECDGGBCEDDCCDEAABCCBBBBAAAAAAABBAAAAAAAABbeilprtuucdimpsuwwbeinnmnpuYbehgWRQWRTUUSOHEELMMLJIGDCHIHHGFEDCFFFEEDCCCDDDDCCBBBCCCBBBBBBCCCBBBBCDDDDCBBBCEDDDDCBBBCCDDEDCCBBCCDDDDCBBCCCCDDDBBCCCCDEECBCDDDCDDCBCDEDCCCCCCCCDCCBBBCCCCCBBBBBBCCCBBBBBBBCDBBCBBBBCDCBBCBBBBCCBBBBBBBBBBBBYaehlorssXZdhlpsrrWYchmrsolXYchnsunfaaeiotxxrhgjmquz11onpsux012vuwxz130y0z12454xr1124661rj223456xeY223454uWN023441pUJsz123wfQIhtz0zsaMHWkwxtjWLHPZosmaPKINSdieULHIMPVXVQJGFKMQQNKHEEHJLLKIFDDFGIIIIGEDFFFFFGGEDEEEDCDDCCDDDECCCBBDDDDDCCBBZdjnpZbehmacaTVcebNJfgeOHllgPHrqkQHxwoSI10rUI11sUJ00sUIz0vZKtyymThtxqdUkwrgJWppgFMdjeEISZZDGLQRDFJKKCEHKIDDGKKDDFHICDEFGCCCDDCCCCCeimqrehmnpcgkljbfjdfcelhXfgmmdkkpslqorwuutuz0wvwy0wwwuttuvqkmsuoffpuoebmtpgUhpnhNXjgcKSeaVJPZWRKPXTOMPUQMPQQMKMNNJGGHGFEBCCCCAAABDYcioqXbfinWafbZXahiZadjnliimnlonqqlrrtsmttvsmtusojtupbYutpYRttnXPrslTMkpkTLWhhTLMUbRLJNROKGKNKJFIMKIDGJJICDHHGCCEGGFDCCECDBBBBBBBAwxyyzyxwvxxyzzzyxw0011110yxz2344320zsz5666421rw5888643z168998646687568658883uu4657893lhy554797ugu34v4883pv13hw6873001Th07863zyLUo3752xuHMat341urIKSfu0yspILPWitupmGJOTakpljHHMUeilkiJKRakrqnkHKVkqttpmEGNaknpnlEEFNXelkjEEEIQXeedFEEHNSVWXGFGHLPSUUHGHJPUYZZJJJPaijhgOQUZmssombcnruwuqossxzywsonzz0zxuqnl00yxurnlkyyxuspliixxvtqnkhgxwvtqnkigxwvtroligyxwuspmjiyywusqnkizyxvtqokj0zywtrolj0zywuspmk00zxvtromvwwxxwvuuwwxyyxwvuwxyzzzyxwlqtx010zxRYeox221zMQZly3431QTfs16653TYmz57765Vbp277765Ycq377654beq267644Ydp266543SYl155432MShz55321JNcy54310IKYv4420zHJVu4420zGHUt441zyIHRr441yxMLQk241ywORYiz41yxMOXkw42zxMKKTj02zxOLHIXu20yQMHHUs10yRNIHTq10yROJITr0zyROJITq0yxPNKLVpzxwSPPTdrxwugaahntwutzutuwwusr2210ywtqp110zxuronzzyxvsqnlyyxvtrolkyxwusqnljyxwvtqnljzyxvtrolkzzxvtromk0zywurpml10ywuspnl10zxvtqom110ywurpncgmrvwxxxdflrvxyyxegmrvyz0zdehlpsvz1caXVXbisydZSOPVgrxeZRORamx1hbTPUgu35ifXRViy57jgcXYkz67jhebcl067hgcbak067fcYVWfy56eaUQQbw56eZTNLXv56eaSMKVu56hbSMJTs56jfVMJQo46jhYPJMf16kibSNNZw4iicTQUew4hhcTNQgv3ihdVMJPeujieXOIHPdijgZRKGJQijhbTLILNiihcULIPXhigbTLHMYghfaSLJNShifZTOPVaiknjdZbjkilswvusuvjmty110zyjmsy01zyyjmsxzzxwwkmswyxwuuknswxxvttlnswxxvutnpuxyxwutoqvyzywvuprwz0yxvuqsx00zxvvqty110ywvprx120zxwvvvvvtsqpwwwwwvtrqwxxyxwvsrmqtxzzxutTYfq010xvNQZoz32zxOTgv24310SYp055421Wcv465421cgx554321fky554310dky553200Yev45320zUYn25420zSTgz5420zRRbw542zzQQZv552zySQYu552zyZVZs4520ydcdp3530yecfly530yeZUXm130ykbROZt10yqgTOSjyzyskYPRcuzyplaTSasyyqlcVXdsyxsmbVYhtxwokZTWesvvgdWTagqttkeabiprrrzuoqstspo32yxwtqml11zxurokjzzxvsplihxxvtqnkhfxwuspnjgfxwusqnjgexwvsqnkhfxxvsqnkhfyxvsqnkhgyxvtroligzywurpmjhzyxvsqnkivvuutrpnnwvvvutronyxxxwuspoyyzzyxurpnruy1zxtrWado01zwuRUZmy21ywUVes031yxbbhw220yxhhlx220xwjjnx21zxviimw21zwvighr01zwvgecmz1zwvdaXgw1zwvdZVbt1zwvhcXdq0zwujfakv00wukielw10wujhemw10xuoieir01yvwrjddr0yw31wiXevyx553saarxw552vebrxw22zqgdrxwyxvpihrwwtvvsmltwwvwyvnmtvu0zxtllstsyyvoknrsrvuvvssspo1zyyxurnm11zyvsokj0zywtqmihyywurokgfyxvtqnjgeyxvtqnjgeyxvtqnkgeyxvtqnkhfyxvtqnkhfyxvtrolhfzywurpmigzyxusqnkhttuuutsqquuvvvutrqwwwxwwusrzyyzyywutzyywwyyxvvupnmryzxvqgbgqy0z3xnbguz0z40pfiv0zz41qilw0yx32vnpwzxw30topxywv3zqjnvxvu31sjjuxvu20tkhswut0wnihswus0vkegswts1xmgiswtr3zpkpvwtr3zpkrxwtq20tklwxtr11ztntxvsyz11xtwvtwwy330xvu1ww241ywuyzx11zxvutvyzyuuvuzzzwtstuv220ustvvuvzywvwxvumsxz0zxvuqry11zwts0z020yvrq2210ywtpo110zxurom00zxvspmlzzyxvspmkzzywuspmk00yxvtqnl10zxvtqnm110ywtrom210zxurpn210yxvsqo220zxvtrpvvvuusqoovvvvutrpoxxxxwuspo0zzyxwurp2110yxwtrz10zwvxwuuxytvwyxwzz1xryzyw4320vxzxw553yyyywv4430zzxvu4320yzxus331xxxwtr331wvxvsq332zwxvrp330zxxuqo42zuwwuqo430wwxupn4320yxtpn4420yxtom443zxxupn0220xxvqnouyzyxvrobktwxxvrpVctyxxvspRUmyyywsqPPYowywsqPOVjvyxtrRQYpwywtrUSapwwwsqXVYiquusqaXahpstrpgdfmsuspornotvurnmywvwvtpmk0zywvsokj00ywurnki00ywurnki00yxurokj10zxvsplj210ywtpmk210ywuqnl110ywurom110ywuspngjpsuvvuugiosuvvvuikpuwxxwwkmswyzzyxnpuy010zyqrtwz00ywuutruyuuvyz1zy0xruz14543zst025654ztt0245540uu0244430vv024432zuv1244320vv1355430yx1255430wx025542zvv125542zvv1255420xwz255431yysw25531xyljpy221yykcYhrwzzzocQSdpvxytjRLTlxxxvoVLMYszyvqYMLRftyupaOMQcqwtobROTiuxrnZSRVhuyokYSSWdmtmiZUUYekonkebbekprpqqnmosvvpswwvvwxxpswzzyxwvqswz0zxvuqsx00zxvuqsx00zxwvrty010ywvruy121zxwsuz221zxxsvz210zxwsty220zxwvvutsqnlkwwvutromkyxxwusqnl0zzywuspn1111zxurpvy0320xussqrz331xv4zvw132zy76422220y6654321zy6543321zy6543210yx6643210yx4653210yxw354210zyt154310zyeu44310zyRdw3311zyMWr2310zyKSo1320zyINew220zyHKTjw00yxFHMWjuzyxDEINXkwyyDDEIPbryyDCDFLTitwEDCEJQbotFEDFKQamrFEEHMUcnrEEGKRagorFFIOXfkoqIIKRahmooPOSXfknnmaYainonlkqmlnppmjizwusqokgf0zwtqnjfezywtqmjfdzywtqmjfdzywtqnjfe0zxurokhf0zxusplig0zxuspmjhzzxvsqnkhwwvuspnkjxxwvtroljyyxwuspmk10zywurnm3210ywtpn52zz0zwsq64wux0zvt0530010ywty44320yx3134310yx355320zxws04320zxwnq1310yxwjkw320yxwfbm031yxwcVcw31zwwYSUq22zwvRNOdw1zxvLJKWozzwvJIJTlxzwvHGIPetzxvFFGMXmxxwDEFJRftyxCDEHLWmwxBCDFHOdtxBBCDFKYqwBBBCEJWpvCBCDFJVouCCCEGNYntCCDFJSgorDDEHLUlqqGGHKPYlppNLMPVemonbXXXcjnmltomkjlmji0yvtpnlhg0zxurnjge0zxuqnjfd0zwtqmjfd0zwtqnjfd0zxurokhf0zxusplig0zxuspmigzzxvtqnjhzyxwurolkzzywuspmk0zyxvspmk110ywtqmk1210xurnlrx01zwsomfmu00xupneox11yurognz20yuqpptz1zxtqouy20zwtpngu10yvsomSfx0xvspmMVqzxuromJPhwyvromHLZrxvrnmGJSlwvsomFHObqvsomFGMVjttomFGKSertpnEFIQdruqoDEGNbrvrpDDFJVpwtrCCEHOhvwtDCCFKYsxvFCCEIRkwxFDBCGMatxGECCEKWpwIFDDFIUovJHEFHKUnvIHFGJNYnuKHFHMQcotQMJKOUgpshaXVWajpr0vsnkjmop431zvrpnm4320xtqml431zwtplj331zwsokj331ywsolj320ywtplj210yvtpmkz0zxvtpmkxxyxvtqnl0zxvtqnkj00yxusolk10zywtpmk221zxurnl4321zwtpn45431yvrpnv0330xtrNWix31yvtGMcv21yvtHLew20xutHJZw20xutIIUt20xutKHPo21xutNIJcy1yvtOIFPo0zwuNIEIavzwuNIEGSoyxvLIEFNevxwJHEFLXpwwGFDFKVitvFEDEIRervEDCEHObqvEDCDGNcrwDDCCEKbsxDCBBDGVqxDCBBCENiuECBBCDJYnFDBBCDHTfGECDEEHSdFEDEGGIRcEDDFJIKTbEDDHLLOYdJGHKOOTchcVUVXVXgjzurpnhehj431yvqljj431yvrmih320xtqlhf21zwspkge21zwsokge11yvsplhf00yvspmigwxxvsqnjhtvvvtqokiosxzzywvuorwz0zxwvprwz00yxwqsx0210yxrtz23320ztvz344421vwvtux243wxqaVdq14xyrVLVq03xzvZLVt23wzyfMTs23vy0lPPn23ux1pRKby3tw0qSHQq2rvzqSGJbtquypSFFPfptwoSFEKRpsvmRFEINprtjQFEHMpsreNEDHLqsqcLEDGKrspZJDDFJstpXIDCEGstoVHCCDEuuoUGCBCCvvoVGCBBCwwqXHCBBBxxsZJCBBBxxsbKDCDCvunXKEDFFtqfRHDDGHokYMFDEHIkgXNIHIKJolfaWVUUQwwwwusqoiz034420xvz14542zxw014531yvv024530xvt024430xutz2442zxutwz231zwutsvyzyxvutrsvxwwvut11zxvsoll210yvtpml220ywtqml331zxuqnl4431yvromz2320wtpnflsx0yuqoJOUgvyvrpEGLZrxvsqEFKYrxvrqEFJXrxvrpEFITpyvrpHGGNhwwsqKKHJXswtrIKIHSowusGIHGMgvvtGGGFIWrvuJGFEGSnvuOJGEFNiuvVMHEFJYqucPHEEIUoufSIDDIUovgTIEDIVowgTJEDIUkugUKEDHScoiUJECFMVfmXIDCEJNUqbJCBDIJMreLCBCGIIncLDBCEGHfXJDBCEHITQGCCDFKNQMGFGHIOUeWSSTSSVZ1vtrqolji76430xuqp76530xtpo6641yvrnm4530xuqmkryzywtpljagossroljdceijlmkjmjiiiijjiqpnlkjjii321ywtplk431zxuqmk4420yvrnl5431zwsom45430xtpnpw032zvroNWdpx0xtqCFJQetyvsBCDIShuutBCDHQfsutBBDGNdsutBBDFKYqvtABCEHQituBBCEHLYpuABBDGJTmtAABDGIQirAABCFHMbmAABCEGLWhAABCDGKWfAABCDGKVfAABCDFMWeAABBDGPdiAABBDGRkpAABCDFRnuAABBCFQnvAABBCENjvAAABBDJcpAAABBDIWjBBBBBDIVgBDECCDIUeBDHECEKUcCEIGDFNbgCFJGFHQekEGLKILTglLNVVTUahlZcnqnljjjmqwywsnjijszyvrnigTeqvuqmhfORYkpplheVTUYejigegcbabddddpmkjhfdccsrpnkifecxvsqnkhfezxvtroliflqqqrrqmjJPSXgorqnBCFPeqtsqAADRnxxurAADSs2zvsBADRs30vtCBDQr31wtGEEOo10wtWQOQiyzvtpmidhsvtrqrrpoqrpplnopopommZdfhjlnlkNQSVagmmkGIJNUdmmlDEFJTfnnmCDEJUjpomFFGMXmromKKNTdoromQQWdkppmkebgnqqnkivrrssplihyxvtqnkhfwwuspmjgeuusqoljgeutsqomjhfutsqomkigtsqomjheevutrpmjgfrssssqnjheggkpspljIPWgrtqmkCGTowwrmkBFUs0xsmkBFWt1ysmkBFWu1ysnkFFTt1ysnkPNTp0xsnlgccmwwsnlpoopstqnllopqrrpmlafhkoqomlOSVbjqpnlHJMSdpromEFGMYourpDDFJTkutrIGIMVhtvtbVWZgpuvuxttttvwutz121zxusr0010yvtqpzzzywtqonxxxwurpmlwwvusqolkvvutrpnlkvvutrqolkqrtutrpnmssuvvusqoknpstsstsVUVdigkqsYNGINUerucPEBEQkwzcPEBDRq12cPEBDRs34dQFBDQs34iUHDENo24ofRMKOfy2nmfbaaftzklmmnnorvjjklmoqrskkiddgjnqmmhVSUZglnoiRKLQXdonhPGGJPVolbNFEGLOpmZNIHKPQoniZVVXcfonlqstttsopqrz2100lotwy10zzjmrwyzyxxilquwxwvvikptvvutthkptvvtssgintvvusrqpomkigeevsrpnligezyxvspmjhnuyzwtpljObpzzvqmkEMfu0xrmkBDNfwxsmkBBHWrwsnkBCHWqwsnkDDJYrwsnlNKObswtolfaciswtomqoprtuspnnqrtutrondimqtsqonRWdlstrpnJNUgsvtqoEHMasxvsqGFIWrzxusXPNUp0zvtxqidly0wu330wvxzwv23210yxut0100zxusryzzyxvsqpxxxwvtqonxxwvtspnlxwwutrpmlxxwvtrpnlonmlkigfesqponljgfzxwutqnki4210ywspm444320wsqmstv02zvsMQSZmz0wuGEFOhx0xvEDDOky0xvHFFQp11xvVRRXr21xvkloqw10xvqsvyzzywuoruwxxwutgmsvwwvtsZgqvxwvsrScpxyxvsrMVpz0yvsrNTiz2zwtrRXlx20xtrfbiu10xtr0vvy00wsq33321yvqp2221zwtpn000zxurnmzzyxvtpmkyyxwuspljyyxvuspljyyxwusqnkllmllkjihpoooonmkjvuuutsrpn1000zyxvs0233431zxjpsu05420NQQUh1632GFEIXv542FDDLcw542JGFQn1542YTSXs4542pnoqx4532rsvy02322nruxz0110inuxyz0zzhmvz000zzlrz2210zzmv354310zks466520zlotz3530zZYYdq230zmcXZkx20y2yutvz0yx344321zxw233320yvu11210zwts1110zxvsr1110zxvsr2210zxvtrijkklllkklklmnnnmlrqrstttsqxwxyzzzxwz01234421kqrty4654JPRUev454BCFMat344BBERnz543FDHVu5542XRSdw6632urru16531yz2456421xy1345310yz023431011234431043445532065556642140wy46532qpder4643XXQTj1654WQLOey554odXWfw4440xuuv0443013444432z13555421z02444310113443210123444310Yacfijkkkaadgjlmmmcdhloqssqfglquxyyxijouy1232klmnprtv0mkgVQQUbhniXLEEIWgmhTHCCLalkgSIEFQmtjhaTRRZu2jkmnprt06ikosx0356jjnsw0245mlotxz134ppqwz1234rtwz24454suz345566ruz31xx26oqtwrgbmymkhgaQOankkgbUMLVhjloogYVZegjpvwvtusehnuz2454cflsy2456beksx1345adksy2344aciqx2444ijkklkkjimlmnnnmlksrsttsrqnyyz00zyvt12456520ylt1787520LUi398632GOfz89742JTq399743RZw899853eiz8-9864uu1799865vy1578765uwz357765wxz246766zz1346776223567777134678888lrtx49988NRRWm4988GFEHXx888HFDFPp577LIFFLcy56ZQJHKTlz3wnbVUYhrx43zvtstvw5555421zy6665420yx6665420ywkllllkjhhonnnnmljisrsttspnllnpuyyvroWWZkv0yurGKToy2zvsBERs43zvsCFTu53ztrCJaw53ysqCJfy53xrpFHYu42xroYTZn01wqn1vvx11wqn887641wqn999862xro899963ytq3699740vsy079852xuo079863zwiw89973zxap69973xuSez8862vqMUn3750rmIMYt33xniGIOduyulgEGKSenplhFGJNUbgijFGJMQUZcfFGILORVYaijklllkkjllmnonmlkqqrsttrpnklmptxxvsXURWgu0ywIIFJZr00yBCBCKdx0yAAABESryxAAABDOmutAAABDLfpmECCEGMaljYPLOUXfnk0tmiqtstq7751241xv8872x240x54yqek01zpshWSbv31QWRNShx43LPRVdt254LUgrx3765KUp389876HOi399866DHUu78755CDJdz6533CCEOk020zCCDHUnwwuCDEHMXjopDDFHLQXehDDFHKNTYckmruviknsvihgkskfXZlohSOZrjQGJrkQGFkhRMLdXSVaeVWlpfYbs0haft1haerygYamtdWWgoVSSbiMMOVcIILRWHHJOSIHILOHHHJLGGHIKefggfffhhgiijjionopnwtqtu0wpnu1xlgo2yldk2ylcj2zmbi00ncgqsodgfacdgcRObiXPJTfKKIPZIGIOVVMLPSoeVWXpogbaadaXXSTTRRYYXWWZYYXWbaZYXedcaZkigecpnlignpmihYilfdQYieaNVgeaLTfebJRedbJQddaJPbcZKPaaYLPZZXMPXYWPQVWVVUVVUbZXVTaZWTSYYVTSzz0010zxwxyz0000zxjpsuxy0zzNTaiqwz00DGMZksy11BCGMVajw0ABGLKLQjvBCGMJGJWmBDHLIFITfBEJMHFITeCFLNHFJUeCFLOIGLVfDGLLIIPahDFKJHKVjnEFIHIObpuGHJIJTiruGKMKLUkqqGKQMNVfloHLSPPVdeiJNWTRYdbaKOWYTXaZXLNTWSTTSTMOQSOONLMNPPPNKKIJMPOOOKIHHLLNNPMHGGKLKLPQLHGIJKKOTQLIGHIKNRSPMEFHJLORQPEEGHJMQRREEGFGJNQQEDEEFILMOCDCCEIKJKBBCCDGJIHCBBCEFHGGBBBCEFFFEBBBCDEEEEBBBBCEDDDBBBBBCDDDCCBBBBCCCpnkheaXVVrqnjfbYVUkppkgbXUTSbihdZVTSKOUWUTRQRIKLMMMMMOFGHHIIIIJCDEEFFFFGBBCCDDDEEABBBCCCCDAABBCCCCCAABBCCCCCAABBCCCCCBBBBCCDDDCBBBCCDEEDBBBCCDEFDCBCCCCEFBBCCDCCDECBBDEDCCDECBCDDDEEDCBCCDEFGBBBCDEDDEBBBBCEFCBBBBBBBCCBBBBBBBBBBBBBBBBAAArqpolhebbhlmnnkgcbMTahnmhdbFJUionidbFLZnrokfcFPkuvrnjhGQozzvspmFQq22zxvsDLn45320yEGZ06541zFHVv5541yGMau443ywIRny331tmKTs221vmfMVs21yqZUPXs1zukSLPWmxwpbOIMSbnrjWLHJNSZgeTKHIJMRWYSLIGHJNQRQMJEFGKNNMKJFEFGILIGGEFFEEFECCDDDCCCBBACCCBBBBBAlnqrrqpnmfijkllnpoSUSRSVdorKKHFGOansJHECEQjrtIHDCEQowwIGDCFSqzzHGDCFUs22HFDCEUt45LGEDDOp57WKFGFOk26VNGHKUq26JJFHPfv35EFEGSp033DDEGSs222EDEGPn110DDDFLbtyyCCDEJThruCCDFIOWflDDCEIMQUaEDCDGKMPSDDCCFKKLNBBBCFJJHIBBBCDGGEFBBBBCDDCCBBBBBBCBBomgbZgjhdaNVacbHOacbJPegdNUhkhUampmbksusfryyxes0zyXoyvvPdsplOWkjeUYeXUZggRLWeePIRWUMHNQOIFJLKGEGHIFDGGGEDFGEEDEEDDDCDCBBCCBBBCBBBBmidYWolfaXongaYmnhZWlniaWhnldXgopibhprnihqtroXmurqMZqsqLTmsrRVmssSYlpqOViljNQaedJNSVVILPPOJKMLLIJKJJFGHJJEFFGIDEFFFDEEEECDFEECCEFDfokecglmfcnnlfcwsmfczvnfczwogdyvohdyvpieyvpifywofd0yoaX30pWQ41qUN2ymTLqnZSNYVSVXGJQikBDPowACPpzACOoyACOnwACOnvBCOmvJEOluhRRluzqdnuzzusuuxxvtqtutsmprqqjlopogjmnnfhlnnegkmnegkmnfhknnhimopklprqpqsutuvxxwxy10zz0321zzyy1rrmeogaTNPYQIGGRLGKKUMMWaJPWloFPktwEQpyxFQpxwEPowvCLkwuBEYtvhhjebvqmhcyzsjflxvmhhtxqlnv0up112xs863vs63woirrgaYXWVYaIPXlmEQmwyEQr11FQr11HRrzzJTqxxLWqwvMXrvtNYrusRarusahsushrwurnvzuq000uq551uqpz1uqLYqspDIXnoEJVimFNelmHPkpnTWmqoinsrouxztp431uq662vry22vrnnwvrebksrQQWnqRMQippZVdl3ypml22yspzzxrowwupnuusnlutqmjutplivtpkiwupkiyvqliwxsmjqwvpllx542sx553w1554hpttysgZUY82pYO287ymZw874HZ065ERt33EQr10EQqzzEQqyxEQqywEQqxwEPpxvGQpxvSWpwvfmuvuotyvtzyxus20xtr0zwsqzyvrqyxvrqzxvsq0yvtr20xus02zwvo02zxUp32zFSt22IFTpyhOGNbypQGIvxpVMmruqigkpssdfknpadhkmZbfijZaehiZaehiYaehiYaehiYadhiZadghbbdfgedddehfeddkigedomjhfrpnljutrqowvutruzzvu10zvu02ytsmxxrqgsvqoeqvqnYnvqmTfsqnZgqqnkotqoywvro1zvro0zvrpzyuqpzxuqpzxurpyxurqzyvtr0zxut21yts42wmi30pYUrpeUNZWUXaILRjnGKUnwWUgpvrmnqrtspnnopnkjkkjihghhhgdfghhbdfhhZbeghYadghYZdfhYZcfhYZdghZadghbcehheegiihhjkkklmnmpprrpwvwvt3110y65zx050pemtqZPPfeZSNXeprkTjz31Kaz54GPr5510ywtpmji10zxurnkj110yvsplk210zwtqnlx010xuromhptxywspoXXZhruurpYSPSakrsrQPLMRYgnqJJHIMRYejHGEFINUacEEDEGKRXaBCCCFIPWYAABCEHMUWAAABDFLRUAAABCEJPSAAABCEHMPAAABCEHLMAAABCEHLMAAABCEILNAABBDFIMNAABCEGJMOBBBDFHKNOCBCEHKMPQEDEGLPPQRIGGINSSTTNKJLPVVVVWSPPTYZZYhbYYbffgfsnjjnqponyxvtuvurqzzyyxvtrqzzyxwusqpzzyxwusqozzyxwusqp00zywuqnm00zyxurom00zzxurom100zxurnm110zyvrom3210ywsom4331zwtpn45430xuqou1441yuqphn042zuqokjx43ztongjx43ztnmQcw43ztnlMXu43ytnlPZv32ysnkScw32xrmkVgx31xrmjXiz31xrljYkz31xrljYk031wrliZjz31wrliahx31wqmjYes11wqljWZlwzwqkhVWfrxwrkhbZdmtvrlhojjlrtrnk1yvsstspn221zwvtqo0100ywtqpzzzyxvtqpxyyxwvsqpxxwwvusqpwwvvutrpowwvuutsqoxxwuspmjixxwusqnjixxwuspmjiyxwuspmihzyxvtpmig0zywtqmig10zxvrnjh320ywsokh431zwtoki5430xtoki6541xtoki3541ytokhu242yuojhqz42yuojhoy42yuojhmw32yupjhht32yupkhbo12zupkhYiy2zvqkiWev1zvqljVap00wrmjZZkx0xsnknilvzxtoljqvz0xtpmbgs01yupmfelw0yuqnmlovzxuqossvxyxtqozxyyywtpozzyxwvspoxyxwvtronwwvutsqnmvvutsrpnmvvutsqpmlvuutsrpnlsrpnkhdaZssqnlifbZtsqolifbattrpmjfcavusqnkgdbwvuspmiecyxvtrokgd0zxvtqmifz0zxvsojhtx0zxtpljnsz1yvrmkknx10wsolpmu11xtomqqt11yupncnv12yuqnOZr12zuqoIOfy2zuqoEIVq0zuqoEGQkyyuqoFHOgwyuqoMNTfuxuqnbahnuxtpnjlpuwwsonVZemsurnmaZdjqtqmliinqttplkmlorsrokjxuttsqnjhyywvspmigxxvurplhguvusqnkhftsrqomjgfsrqonljgfrrpomligerrqonljgftsrpmkhffttrpnkifettrpnkhfettrpnkhedutspnkhedwusqolifdywurpmjfe0ywtqnkge20xurolhf32zwtpmig011yuqmjhqx0zwsnjheoyzxtokiWfuzxtpliegszyuqljwuy0zvqmkpv02zvrnkUalz0wsnlOQZt0xsomPQXpzytpneaenxyuqo2wwxzyvrp98642zvrp99852zvrp88752zvrq55542yvrq42010yurp4310zwtqo221zxuronzzywvspnmxxwusqomlvvusrpnlkutsrpnlkjtsrpomljissrponljisqomkhecbsrpnlifcbtsqomjgdcttrpmkhecvusqnlhedxvtrpmjgezyvtqnkhf00yvspligsxzwtqmjhcjtxvrokiRYjvwtpljMSeswupljKRftwupljMSlwxupkjaalxxtokitsuxxtojhux0zwsmigclsxvqlhfPWitupkgeQTeqtojfdgciqsoieczuttrniec42zvrmidb32zvrmhdb32yuqmhdb21yuqlhcb00xtplgcayyvsokgcavvtqnkgdbttrpmjgdbssqnljgdbrrpnligdcqqomkigdcppnmkigecppnmkjhfdpoljhebZYqpmkifcZYrpnligdaZsqomjhebZtsqnkiecawurpmjfcbyxurnkhec1zwtpmjfe21zvsokhft01yuqmigbozzwsnjhWgw0xtokiiiv0yupki2yz1yupli8642yupki8752ytpki6641xtojhqx00wsnihUcmvvrmhgSUeruqlgfiejrtpkge0wuusokfd430wsojfd430wrniec32zvrmiec21yuqmhdb10xtplgcbyyvrnjfbavvspmiebatsqnkhebZrrpmjhdbZqpnljgdbapomkigdbaonljhgdbannljigecaqpmkhebZYrqnlifcaZsqomjgdaZtrpnkhebautrolifcbxvtqnjgdbzyvsplied20yurnjge420xtplig642zvrmjh4540xsokiq041ytpkilp02yuplj2y01yupkj8742ytpki8751xtoji6640wsnjhsyzzvrmigZfmvuqlgfechqtpkgextrssojfd42yvrnjed43zvrniec32zvrmidc32yuqmhdb21yuplgdb00wsokfcayxurnjfbawvspmiebZutrokhebasspnkhebarqomjgebappnligebapomkigecaponljhfdbomkhebYWVonlifcZWVpoligdaXWqpmjgdaYWsqokhebYXuspmjgcZYxvsolhebZ0yurnjgca20xtplhec53zvrnjfd651xtpkge663zvqlhf5530vrmhf7640wrmhf8640wrmhf7630vrmhf663zvqlgex00yuplgehnrvtpkfdjilrsojfdzvtsrniec42yvrnidc32zvrmhdb32yuqmhdb21ytplgca10wsokfbazzvrmieaZxwtplhdZYvurokgcZXtspmjgcZXrqolifcZXpomjhebZXonljgebZXonligebZYnnljhfcaYonkifcZXWonlifdaXWonlifcZXWonlifcZWVpolifcZWVrpmifcZWVtqnjgdZXVvtplheaXWxvrmifbYWzxsojfcYX1zuplgcZX20vrmhdZX31wsnidaY32xsojeaY42ytojfbZ42yupkfbZ42zvqlgca32zvrmhcawyxvrnidbsstusnjec2zxvsojfd641xtpkgd652yuqlhe652yuqmhf652yvqmig652yuqmhf541yuqlhf330wtpkge11yvrnjfezywtpmiedwwurnkhecuuspmjgdbssqnlifcbrrpnkifdbrrpnligdcNLKIJKLLLeXWVUVVVQ1wwwvvtrm66788641z66899741077898630y6788863zx5677652yw2233221yw3zwvxzzxw640utwxwv4762ywvuto07640xtsUhz652xtrIQhz42xsqDHTm12xspBDKYs0xrpABFOhxxspAACIXrxspAABEOiutqAAACHUnsqAAABEKXlpAABCEIPYhBBBDGKQWZBBCFJPVbcDDEHNUbdeJGHMUbdccbRMRcedZYypdZfgbXW31unjgbWV01ytnhbWVxxwtohcXV1zwsnicYW21xsnhcYX10wrmgbXWzzupjeaWVoutnhcYVUXiolgbXUTNUeifaWTSINVbdaWTSHJQWZZWTSGINSWYWTSGILPUXWUTHILOSVWUUIJLPSUVUUKLORUVUUUNQUXXWUTTUVabZWUSSbcecZVTSSfgfcYVSRRiigbXUSQQfifaWTRQQeffaWTRQQifeaWTRQQhhdaWTRQQZcbYWTSRQWWWWVTSRRZXWVUTSSRdaXVUTTSSedZWUUTSSYaYWUTTSSSUVUTTTSSPQSSSSSSSNOQRRSSSSNNPQRRSTTNNPQRRSTTTRQRRRSTTdZWUTSSUUgeaXVTTUVfeaXVUUVVddaXWVVVWbbZXVVVWWYYXVVUVWWWWVUTTUVWUUTSSSTUVTTSRRRSTUSSRRRRSUUSSRRRRSUVTSSSSSTUVUTTTTTUVWVUUUUUVWXVVVUUVVWX55431yvsr44431zwsr44431zwsr33431zwsr23331zwsr22321zvsr11221yvsrywvxzyvrqikegpttqpKPNOWelnnBDEGKQZeiABBCFKRYcAABCDGNUYAAABCFLSXAAABCEJRWAAABCEIRXAAABCEHOWAABBDFIMQABBDFHLPQCCDFINRUWKGGJOUZbbfUOPWcddc1sgbfgeba64xplieZX651wpjdYW551xrkeZX231xrlfaY430wrmhca430vqlgcbz2zuojeaahtwsmgbYXRcopkeZWVJPckicYUUGJTdgcXUTFHPZebXUTFHNXdcYVUGHMUccZWVIJNTZbZXWMMPTWXXXWRRTWWWVVWZWXXWVUUVgcZXUTSTTheaWTSRSSgeZVSRRRRfdZVSRQRRfdZVSQQRRfdYVSRQRRecYVSRRRSbbYUSRRSSYYXUSRRSTXWVTRQQRSYXVTRQQPQYXVTRQPPPVWUSRQPPOSSSRQQPPOQRRRQQPPOPQQQQQQPOPQQQQQQQPPPQQQRRRQPPQQRSTUTPPQQRSUWWPQQRRSUWXQQQRRSTVWQQQRSTUVWQQQRSUVWWRQRRSUWYYRRRRSUXaaRRRRRTWZbRRQRRTWZbSRRRRTVYaSSRRSTVYZSSSSTUWYZTSSSTUWYaTTTTUVXZaTTTUVWYabTTUUVXYabUUUVWXYZaTUUVWWWWWTTUVWWWWVSTUVWXXXWSTUVWYZZZSSTVWYZabOLIGECBBBOMJGECBBBROJHECBBBSPKGECBBBSQLHEDCCCUSOKHFEEDYWTQMJHHHcbZYUPLLLddfggbVRPfeglpplfZkjjlqvxvpvrsstw020001332343wz4676544lmu277644XVWjz6643IJIOey554DDEHQi044CCDGLXr24CCEGLShy3CCEHLQbs0BCDFJPXkuBBCEHMUdkCBCDFKRYdFDDEGKQXaPIGGIMSYbjWNKLOSYb2teTOPRVY65ylZSQRU3551rcTRRx0242sbUT2yxz2zncY752z01vmg776421yto366642zwtkv2431zwvPZlw11yvuGLThuzyvtEGLVjvyvtCDHOaowwuBCEIRgtwvBBCEJVmvwBBBCFLZpuBBBBDFMYlBBBBCDGKSAAAABDFHIAAAABCFHHAAABBCEGHBBBBCCEGGCBBBCDFGGFDCCCDFHHNIFDDEGIIYRKGFFHKKgbTMIHJLLeeZSMKLMMZaZVQNNONaYXWTRQQPecYWVTSSRigcXVUUUTihfaXXXXWceecZZaccVXacaacdeOSVZbbcddKMRVZbdddIKOSWbeeeIKQWadgggUSZkoomkiadiqvuqmkJPVfqtqmkEGLSckmkjFGKPVbeghGHLPTWZbdFGKOSUWXZFGJMPSUVWGHJMORTUVIILPSUVWWPPSWbedcaebfijkhfduqppnlhedywtqnkgdcxwtpmifcbxwtpmjgcb235665432134665432124565422024555321014555310z13554310y0234310znsuwwwwvxUadfikmnqILOSXdghiDEGKQZghhBBCFKTekkAABCGObmoCBBCFMYlrFEDEGMWenMKKJJMUYcVVWUSRUWWcdijgbZXVYfjpplfbYVVagmmifdofaaehhff3ztlfdefg653zsjghh6542ztnkj6542zwrml6542zvrnl6541yvrmk4541yuqmkv130xupmkcnxzwsoljQZmvvrnjiKQbnsqmihHLUfppmigGIOWiomigFGKPXjmjhEFHKOVfhiDEFHJMRWcCDEFHJMPSCCDEGJLOPCCCDFIMOPCCCEFIMPPDCDEGILPQEDDEGILPQKGEFHJNQQXOIGIKOSTpcPKJMQUWypaQMOSWXyvkXRSWYYuuoeXXZZYrspibZbZYoppkfcbZYlnnlhecZYjkllifdaYeghiifdaYZbddeecaYUXYZZZZZYQTVWVUVWWMPTVVTTTUILQTVVUUUFHLPTVVVVEFHLORUUVDEGILNQTTDEGIKMORSFFGIKMOQQIIJLNOPQQNNQRSTTSSaXbcbZXVUpljifcZXWrqlhebYWWonjfbZXVVlkgcZXVVUjiebYWVUUhgcZWUTTTgfbYVTSSSfdaXVTSRRdcZXUTSRRdbZWUTSRRcbYWUTSRRdbZWVUTSScbZXWUUTTcbZYWVVUUdcaYXWWVV"],[14,"metal","qq04sqv3mpw0ypfimu00umijsy0wrnmrwxxupoquwwvdgmpogXbemssnfeenuvtnljmsvurommqtutnqx20pflow44wnnnw572vtrw5861xuw2785"],[15,"metal","hhlquwwurjbefjqwz0yuoiedhqx232zsnkhjqx2321wrqnnrw0111yvtrqrvy000zx"],[16,"metal","rs15trx4oqx11silov12yqmlsz0xuompvxwupnnrvvuginqqjbfgnrtqjihntvtqljnruusnmmpstsfinrrkbefnrtqjgfmsutpjhmrtsrljlqsrqdgmonfYefmrsoghgntvupkilrttslkkoqqq"],[17,"metal","kloswyzyunfiilsx010xsmhgjqy1330vqkijqx1332xsqnnrw0111yvtrqsvz000zx"],[18,"metal","@asset(couriers/12.dat)"],[19,"metal","BBBBBCCDEEEEDCBBBAAAABBCDEEFEDCCBBAAAAABCDFGGFEDBBAAAAAABCDFGHGFDCBAAAAAABCDFHHHFDCBAAAAAABBDFHHHGECBAAAAAAABDFHHHGDCBAAAAAAABDFHHHGDCBAAAAAABBDFHHHFDCBABBBBBBCEFHIHGECBBJGGGGGGHJLLLKIHGDdXWWWWVUVWWWXXWWP0vvvvutrolkklorto54444431yurqqtx01"],[20,"metal","gorsrrrqqpponlkjihffedcddccccddeddeefghihhjmoprqhZfkprrqqpoonnljihhfeddcbbbaaabbbcccdddefggghjlmnnjdeiloqponnmmlkihggfedccbbaaaaabbccddddeeffghijkkjfcchknpponmmllkjhhggfeeddccccccccddeeeeefgghijjkkjeZbgimpponmlllljihhhggffeedddddddeefffffghhiijkkkjeYafilnonnmllllkjjjiiihggfffffffffgggggghhijjjjkjieYZeiklmmmmmmmllllllllkjjjiiiiiiijjjjiijjjkkkkkkjidYcgklmmmnnnoooopqqqrqqppppppooooppoonnnnnooonnnnlfYmorsssttttuuvwwxyyzzzzyyyzzzyyyyyyxwwvvvvvvvvwvtndqw0122223333445556666666666666666655554343333332vnpw3688888888889999999999999999999999999888888875zrouz69--------9-9999999999999999999999------99985zsptx59----------9999999999999999999999---------85zsrx049-------999999999988888888899999999-------860try35899988988888777666666666666667777788888899860tow1244444444433221000z00zzzzzzzzz0001122223456662vhsyzz0000000zyyxxwvuttttttssssttttttuvvwwwxz01343xngZdpvjgYWenedWSWbbbWRSWYaWRPRVZXRNOVZaUOMZbebTPhgjlfZnjlstonkksxxnjjqwxokhmuwogahtxkhaclrgeZafjedZYcecdaYZacdedaYigimkeqmmrvsqnnsxyollrwxmjjqvwlihouvmjfksuNMHECBORLGDBORNGDBRUOHDBUYQHDBVZSIDBWbTIDBWcVIDBWcWJDBWcWKDBVcWKDCVbWKDCVbWKDCUbWLECTaWMECTZWMECUZWMECUaWMFCTaWMFCTZVMFCTYVMFCTZULFCTYULFCTYUKECUZUKECTZULGDWYUNLIfaUQTTphWUaeslYXelrmaXelhkbTWeZdcSPUACGMJEABFLOIABFLOLABFNQLABGOTOBCGPVQBCHRXSCDITZUCEJVcWEFMXeYGHOagZILRciaJNUfjcJNVgkcKOVgkcMQWhldORXhleOSXhleOSXgleMRWfkdKOUejcHMScibFJQbgaEIOZfZEGNXeYDFLVcXEFLUbWGFKVdYNHLWigUMMZmoXQPampVTSZilTSSUbdmZLMbjqfOKWhtiQKVhqkRIPdZeRHHOOSOIGGMNNNOKOLLRbXPLJOZeLKHJQWHHGGILLJHHGGLOKHHGFJJFDEFGHFCCOKKJIFWVPPPPUUSRQPZXVXXUmaLMbjpfPLXimeQPajdXPSfmOOLPafPMJLSUYVMIMPbZOIMRSTMHJQHJHFEIDEEDCDGFEEDCRLGGJIZVKHMTLPKFHMCFFDCEDDEECBRMMMLGdZWWYVnaTbryqfUXlvriWWhrpkZVcmijdVWdZedWTVUZcWRRQVaVQOMRXVQNKOUTPMIMSSOLGJQSOKFIPSOKEHOROKDGORNKDGNRNJDGNQNJCFMQMICDJPOJ22010246ouvwwvv0RZehheaeHKORSQMMFGJKLKHGGHIKKKIFJJLLMNLILKMMMONL4442yz23pxyyvttyRafiheadGKPSSQMMFGJLLJGFHIKKKJGEKLOMMMIFLLOOLMKH4532xuvvryyyvqpsTchjhdYbHMQTTQMLFHJLLJGFHIKKKJGELLMMNNJGMLMMMONK2113320zqwwxywuwSbgjjgbeHLQTUSONFHKLMKIHIIKLMLIFLLNOPQMINMNOPSRN0z034433ntuyzxvyRZejjgbeHKOSTRNMFGIKLKHGHHIKLKHFLKMNNOLHONOONONKurmkgflooromkiknXfijifbeMSYaZXRRKNSTSRLJOPSRQQLHSTUQOPNJTTUSNMNLtromgeikorpplffiYfjlicXZNTYaaUPOKNRTTPKINNQQQPKHTRPOOPNKUTQNNPPNrkehkhjjnnijmljkXegikhccMRWZbZTRJMQRUTOLMNPPRTOKRQPNPUTOSRPNNSVTmigilosuikjllmpsUZfjkhegLPUZcZTTIKOSVUOMMLNPSUPLSQPNPVUPUTROMSWUqnijilqskmllkjmpUbgijfceLPWZaYSRILQTUSOLKMPQSSOKMNQOOSRNNNQPMORQqmgfefijnoligfgiZgjjgcZaOUabaWRQLOTTTRMKOPRQQQMJUTSPNPNLVUTQMNONpkfghggfmnjjkiffYfijjgcbOUaccYUTMPUWWTOMPPRRUTPLTSQORVTQUTQNPTVUnkhgilopmnlklmnpYfjlljegPUaddbUTOQVWWUPMRRUTVVQLVUUSSVUPVVUSQTUTihhhfgnpfgikjhknVafjjgcdNRWbdZTRLNRUWUOLOOQRSTPLUSSQQSSPXWVSPQSRpmifcgnplmljhgkoXdgihfdgMSYaaYUUJMTVVUPMMNSSSUQLQRTRNQSPQRUSMMQQxwspjikkpttrokikXgklkgbbMSYZaXSQKNSTSRNKOQWWTSOKVUZdYWSOYXYcbWUQrqpojktwknopmkotUbfijgcfKPTXZYTSIKNPRSNKLLNNNQNJPPPOMOOMQQQPMMNMsojmppsumolmpporUbfikhdeJOTXZXRQGKPRSRMKIKOPRRNJLLPOPSQMNMOOMPRQvsmlpsvxnspnopqtVejjhgdfKQXZXVRRILRRRQLJLNRRPQMIQQSQNPOLRRSQLMOM1yqomnsvrvspnjkpYfjkicYaMRWYYUOOKMQRQNJHNNPPPNIGQPOMNPLIPPOLLOOLplfegillnokijjkmZgijjhdfOUabcaUTMOTUWVQNNORRTVRNQPPPSWVRQPONPTWUkhgfdhmnhiijiiknWbeiigceNSWabYSSLORTUTOLOPRQQTPKTTUQNQROVVVSNNQQnkhgddikikjjhgikUafhhgdeLQVZaaVTILQSUURNJLPPRSQNNNQONQQOPPQPLMPPrnifdeikpqnkifgjaikkidZbOUZaaXRQLOSTSSMKNORQRQMIPPPONPNKPPPNLNNMokefhfhilnjijhfgXeiiheaaMSZcbWSSKNSVWSNMOOQRTSOLTSQPRTSOTSQNPTUSgglrvwvqiaggltxyxtngkjow010ytnnpsy12320viqvy123431efkprsrohZffjquvvtohnknty0zyvqqrsvz1210xjqtvy12210cchnqrpmfYecgotutrmfmiksxzzxuppqquz111zwjqsux02210"],[21,"metal","bdinqrpmeXcchotutrleifiqvxwvsnjklpttuttsdjloqqqqqqgfimoppnhahgiorsrqnhljkqvwvusolnoruvussrelpqstsqqqijmquwwuqibfhlrwz0xtmghglsy342xqkpmov03542wrsuvy134442ymuyz1234443hhjnqstspibgginsvwvsnhjikrwz11xsnqoquz0220xssuvxz00111zmuxyzzzz011cfimoomjeYTadjorrqmgaXdfntvwvrkdajkqwzzyvqkfnruxzzzxusoiqwyyzyxwvukjlpsuwvsldjilptwyyvqkmknswz120uptrsw01233zvvxy01222321nw011111233cgknopmhcXSaflprsqkdYVdgpvxxvqibYkmty00zvqjeosxz000yvrnirxz0zzzxvu"],[22,"metal","WdkgYUVborgYWZltmdWZfjidVYfkhdTTRVaaRRMLSUQOKKQSROIJPRQQJJQRQOKKRSTTOMSTVXZTUUVYbZXVWahjfZWZgifbVamqicTYjrkeSUcjicVageYUUXeidXVWXYYYXZccaXWYeifbSSPQTWRQJFJNRQIEGKRQIDGJRQIDGJTRJEGJTSLFHKTTOHIKVXXRPNWahjdXWahjgcVbnrjcTYjrleSUbiid"],[23,"metal","@asset(couriers/13.dat)"],[61,"cloth","@asset(couriers/14.dat)"],[62,"metal","@asset(couriers/15.bin)"],[63,"cloth","@asset(couriers/16.dat)"],[64,"metal","@asset(couriers/17.dat)"],[65,"cloth","20yvsqpqsvy0xo630wrnlmpuy23z873xqjeflsy477984yqicciqy489663yrkeeipw268231xtokikoty24z0zxurommorvy0"]]]
 const packet=records[F?1:0]
 if(packet){
    const list=[]
    root.traverse(o=>{if(o.isMesh)list.push(o)})
    const tags='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
    const rank=new Float32Array(128)
    for(let i=0;i<64;i++)rank[tags.charCodeAt(i)]=i/63
    const intensity={skin:.532,hair:.971,down:.59,metal:.659,neck:.73,cloth:.896}
    const fit=packet.every(([slot,tag,bits])=>list[slot]?.geometry.attributes.color?.count===bits.length)
    if(fit)for(const [slot,tag,bits] of packet){
      const o=list[slot],g=o.geometry,ca=g.attributes.color
      const k=intensity[tag],skin=tag==='skin'||tag==='neck'
      const shaft=tag==='hair'||tag==='down'
      const occlusion=shaft?new Uint8Array(bits.length):null
      for(let i=0,j=0;i<bits.length;i++,j+=3){
        const h=rank[bits.charCodeAt(i)]
        const a=Math.min(.92,Math.max(0,(h-.013)*k))
        const mask=a*(1.036-.108*a)
        ca.array[j]*=1.-mask*(skin?.806:1.013)
        ca.array[j+1]*=1.-mask*(skin?1.014:.997)
        ca.array[j+2]*=1.-mask*(skin?.97:.954)
        if(occlusion)occlusion[i]=Math.round(255*h)
      }
      ca.needsUpdate=true
      if(occlusion)g.setAttribute('strandOcclusion',new T.BufferAttribute(occlusion,1,true))
    }
 }
}
// Facial materials for the live camera. Coordinates are sampled in the rest pose
// so that the pigments and microscopic ridges follow all expression keys.
if(rich){
  const complexion=skinSurface.onBeforeCompile
  skinSurface.customProgramCacheKey=()=>'portrait-v4-'+(+F)
  skinSurface.onBeforeCompile=shader=>{
    complexion(shader)
    shader.vertexShader='varying vec3 paintPos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n paintPos=position*1000.;')
    shader.fragmentShader='varying vec3 paintPos;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
       vec2 fixedFace=vec2(abs(paintPos.x),paintPos.y);
       float access=smoothstep(51.,85.,paintPos.z);
       float ridgeEye=bellEllipse(fixedFace,vec2(38.,141.+.136*(fixedFace.x-36.)),vec2(19.,6.4));
       float rootNose=bellEllipse(fixedFace,vec2(8.8,122.),vec2(4.8,20.));
       float upperBrow=bellEllipse(fixedFace,vec2(32.,146.+.11*(fixedFace.x-33.)),vec2(28.,9.8));
       float bags=bellEllipse(fixedFace,vec2(31.,121.+.033*(fixedFace.x-30.)),vec2(13.8,2.4));
       float glabella=bellEllipse(fixedFace,vec2(0.,138.),vec2(12.,14.));
       float cheekWarm=bellEllipse(fixedFace,vec2(38.1,108.),vec2(26.8,17.));
       float facePlane=bellEllipse(fixedFace,vec2(57.,74.),vec2(18.,25.));
       float philtr=bellEllipse(fixedFace,vec2(0.,73.),vec2(2.01,6.26));
       float cupid=bellEllipse(fixedFace,vec2(3.61,72.),vec2(2.4,4.8));
       float alarAO=bellEllipse(fixedFace,vec2(13.8,83.7),vec2(7.,3.76));
       float facialZone=smoothstep(0.,.5,1.-abs(paintPos.y-112.)/136.);
       vec3 shadows=vec3(.146,.155,.156)*rootNose+vec3(.041,.067,.051)*bags;
       shadows+=vec3(.076,.101,.083)*philtr+vec3(.087,.113,.090)*alarAO-vec3(.059,.071,.084)*cupid;
       #ifdef SILVERFACE
        shadows+=vec3(.041,.032,.029)*cheekWarm+vec3(.042,.076,.103)*facePlane;
        shadows+=vec3(.079,.106,.091)*upperBrow+vec3(.156,.229,.18)*ridgeEye;
        shadows-=vec3(.045,.037,.023)*glabella;
        float lx=paintPos.x/23.75;
        float lineY=60.2+1.54*lx*lx+.8*lx;
       #else
        shadows+=vec3(.058,.092,.106)*cheekWarm+vec3(.161,.184,.166)*facePlane;
        shadows+=vec3(.148,.179,.193)*upperBrow+vec3(.184,.153,.164)*ridgeEye;
        shadows+=vec3(.059,.076,.092)*glabella;
        float lx=paintPos.x/24.67;
        float lineY=59.8-.22*lx*lx+.34*lx;
       #endif
       diffuseColor.rgb*=1.-access*facialZone*shadows;
       float lipsAt=abs(lx);
       float archN=exp(-pow(abs(lipsAt-.28)*3.9,2.));
       float lipN=paintPos.y-lineY+.51*exp(-lx*lx*25.)-.11*archN;
       float topLip=(6.46+1.19*archN-.77*exp(-lx*lx*28.))*max(0.,1.-lx*lx);
       float bottomLip=8.8*max(0.,1.-lx*lx);
       float brush=(1.-smoothstep(topLip-.56,topLip+1.75,lipN))*smoothstep(-bottomLip-1.84,-bottomLip+.48,lipN);
       float fall=1.-smoothstep(.64,1.096,lipsAt);
       float lipTone=brush*access*fall;
       float wet=bellEllipse(vec2(paintPos.x,lipN),vec2(-.53,-3.5),vec2(11.,1.65));
       float crease=exp(-lipN*lipN*.96);
       #ifdef SILVERFACE
         vec3 stain=mix(vec3(.426,.124,.146),vec3(.652,.207,.233),1.-smoothstep(-1.43,.83,lipN));
         vec3 glimmer=vec3(.084,.065,.062);
       #else
         vec3 stain=mix(vec3(.379,.124,.113),vec3(.548,.195,.156),1.-smoothstep(-1.6,1.11,lipN));
         vec3 glimmer=vec3(.066,.046,.034);
       #endif
       stain*=1.-.647*crease-.139*lipsAt;
       stain+=glimmer*wet*(.34+.69*lipThreads);
       diffuseColor.rgb=mix(diffuseColor.rgb,stain,.461*lipTone);
       diffuseColor.rgb+=vec3(.016,.008,.003)*lipTone*lipThreads;

       float sideEye=bellEllipse(fixedFace,vec2(48.7,129.4+.211*(fixedFace.x-46.)),vec2(10.8,4.61));
       float orbitalFall=bellEllipse(fixedFace,vec2(29.,137.29+.081*(fixedFace.x-26.)),vec2(23.3,5.57));
       float wetLid=bellEllipse(fixedFace,vec2(32.88,125.87+.063*(fixedFace.x-28.)),vec2(13.44,.913));
       float eyelidPocket=bellEllipse(fixedFace,vec2(32.2,121.17+.036*(fixedFace.x-28.)),vec2(18.8,1.47));
       float browFold=bellEllipse(fixedFace,vec2(21.3,144.09+.115*(fixedFace.x-21.)),vec2(13.1,3.214));
       float clWing=bellEllipse(fixedFace,vec2(17.33-.134*(fixedFace.y-85.),86.7),vec2(2.323,4.381));
       float shineN=bellEllipse(fixedFace,vec2(2.2,92.71),vec2(4.4,3.9));
       float bridgeN=bellEllipse(fixedFace,vec2(1.4,112.48),vec2(2.87,17.97));
       float fineTopLip=bellEllipse(fixedFace,vec2(5.1,67.39-.17*(fixedFace.x-5.1)),vec2(6.44,.857));
       float laughLine=bellEllipse(fixedFace,vec2(20.8-.312*(fixedFace.y-76.),76.1),vec2(2.946,11.85));
       float smilePlane=bellEllipse(fixedFace,vec2(27.57-.24*(fixedFace.y-76.),78.43),vec2(6.61,14.83));
       float chinValley=bellEllipse(fixedFace,vec2(.91,47.64),vec2(15.8,3.51));
       float chinH=bellEllipse(fixedFace,vec2(5.53,37.41),vec2(10.13,5.648));
       float nearHair=bellEllipse(fixedFace,vec2(59.1,167.),vec2(21.3,31.));
       float cheeks3=bellEllipse(fixedFace,vec2(40.24,115.55),vec2(20.4,8.73));
       vec2 uvRest=paintPos.xy+vec2(-.026,.158)*paintPos.z;
       float dry=featureNoise(uvRest*.134+vec2(.748,12.928));
       float fragment=featureNoise(uvRest*1.246+vec2(11.13,-7.832));
       float root=featureNoise(uvRest*.039+vec2(32.819,3.214));
       float textureSkin=(.982+(dry*.18+grain*.41+fragment*.41)*.036);
       vec3 makeup=vec3(.0);
       makeup-=vec3(.128,.193,.126)*sideEye+vec3(.098,.163,.141)*orbitalFall;
       makeup+=vec3(.142,.128,.123)*wetLid-vec3(.051,.065,.049)*eyelidPocket;
       makeup-=vec3(.082,.097,.087)*browFold+vec3(.145,.192,.159)*clWing;
       makeup+=vec3(.084,.097,.094)*shineN+vec3(.052,.058,.046)*bridgeN;
       makeup+=vec3(.081,.082,.076)*fineTopLip-vec3(.117,.131,.091)*chinValley;
       makeup+=vec3(.052,.047,.039)*chinH+vec3(.072,.072,.066)*cheeks3;
       makeup-=vec3(.189,.202,.19)*nearHair;
       makeup+=vec3(.029,.041,.046)*(dry-.5)+vec3(.028,.037,.031)*(root-.5);
       makeup+=vec3(.032,.037,.028)*(fragment-.5)*fineWeight;
       #ifdef SILVERFACE
          makeup-=vec3(.033,.057,.051)*laughLine-vec3(.052,.061,.059)*smilePlane;
          makeup+=vec3(.046,.044,.042)*cheekWarm;
       #else
          float facialHair=bellEllipse(fixedFace,vec2(16.24,42.87),vec2(35.11,20.9))+
            bellEllipse(fixedFace,vec2(15.34,72.28),vec2(12.47,5.737));
          makeup-=vec3(.105,.115,.099)*laughLine-vec3(.068,.071,.057)*smilePlane+.043*chinValley;
          makeup-=facialHair*(1.-lipTone)*vec3(.094,.054,.033)*(.331+grain*.782);
          makeup-=vec3(.067,.093,.087)*orbitalFall+.07*browFold;
       #endif
       diffuseColor.rgb*=max(vec3(.414),vec3(1.)+access*makeup);
       diffuseColor.rgb*=mix(1.,textureSkin,fineWeight*access);
       diffuseColor.rgb+=vec3(.011,.003,.002)*(dry-.5)*cheekWarm;
       #include <metalnessmap_fragment>`)
      .replace('#include <normal_fragment_maps>',`
         roughnessFactor-=.013*wet*lipTone;
         roughnessFactor=clamp(roughnessFactor-.066*access*(shineN+.56*bridgeN+wetLid+.49*cheeks3+.26*smilePlane)+.025*access*orbitalFall+.043*(fragment-.5)*fineWeight,.264,.79);
         #include <normal_fragment_maps>`)
      .replace('outgoingLight=visual+vec3(.039,.015,.011)*pow(curvature,2.4);',`
         // Gentle cool edge from moonlight, strongest at the temples and jaw.
         vec3 peach=vec3(.024,.013,.011)*pow(curvature,2.23);
         vec3 edgeFill=vec3(.06,.081,.121)*pow(curvature,3.9)*(.55+.45*facing);
         float skinEdge=(1.-smoothstep(.38,.89,facing))*(.31+.69*curvature);
         float thin=upperBrow*.126+cheeks3*.37+.146*smilePlane+.179*shineN;
         vec3 redEdge=vec3(.037,.0098,.001)*skinEdge*thin;
         vec3 v=visual;
         vec3 shadowTint=vec3(.729,.762,.82)+.277*smoothstep(.058,.349,dot(v,vec3(.31,.55,.14)));
         v*=mix(vec3(1.),shadowTint,.556*access);
         vec3 dome=reflect(-gazeDir,normal);
         float broadPanel=pow(max(0.,dot(dome,normalize(vec3(-.42,.71,.83)))),10.5);
         float finePanel=pow(max(0.,dot(dome,normalize(vec3(.25,.939,.529)))),46.);
         vec3 wetRadiance=(.89*broadPanel+.27*finePanel)*(.371+.384*fragment)*vec3(.049,.042,.043);
         v+=wetRadiance*access*(.24+cheeks3+.4*cheekWarm+.66*ridge+.15*shineN+.33*lipTone);
         outgoingLight=v*(1.-.034*access)+peach+edgeFill+redEdge;
      `)
  }
  // The tiny highlight is camera-space, while the limbus and tear shelf move with the gaze.
  const lensBase=iris.onBeforeCompile
  iris.customProgramCacheKey=()=>'iris-v4-'+(+F)
  iris.onBeforeCompile=shader=>{
    lensBase(shader)
    shader.fragmentShader=shader.fragmentShader.replace('r.x*=1.035;',F?'r*=.908;r.x*=1.017;':'r*=.916;r.x*=1.024;')
      .replace('vec3(.741,.629,.602)','vec3(.617,.542,.517)')
      .replace('vec3(.647,.448,.429)','vec3(.501,.323,.308)')
      .replace('smoothstep(.376,.457,d)','smoothstep(.424,.513,d)')
      .replace('#include <opaque_fragment>',`
        vec2 across=vec2(r.x*sign(pHead.x),r.y);
        float upperWindow=1.-smoothstep(.046,.102,length((across-vec2(.139,.304))*vec2(.629,1.216)));
        float lowerRing=exp(-pow(abs(d-.697)*10.1,2.))*smoothstep(.212,.71,-r.y)*inter;
        vec3 gleam=vec3(.118,.079,.033)*lowerRing*clamp(.54+ray,.03,1.);
        gleam+=vec3(.142,.164,.196)*upperWindow*inter;
        float upperShade=smoothstep(-.45,.382,r.y+.087*(.5-abs(r.x)));
        float outsidePink=exp(-dot((vec2(abs(pHead.x),pHead.y)-vec2(16.,131.))/vec2(4.91,2.6),(vec2(abs(pHead.x),pHead.y)-vec2(16.,131.))/vec2(4.91,2.6)));
        vec3 lowerIris=vec3(.094,.031,.015)*inter*(1.-smoothstep(-.64,-.097,r.y))*smoothstep(.467,.598,d)*(1.-smoothstep(.694,.94,d));
        outgoingLight=outgoingLight*(1.-.184*upperShade);
        outgoingLight*=mix(vec3(1.),vec3(1.01,.671,.629),outsidePink);
        outgoingLight+=gleam*.893+lowerIris*clamp(.516+ray,.179,.96);
        #include <opaque_fragment>`)
  }
  fadePatch(softShade,'brows-v4-'+(+F),`
    float browspace=smoothstep(129.,142.,pHead.y)*smoothstep(41.,64.,pHead.z);
    float browcomb=.5+.5*sin(pHead.x*7.-sign(pHead.x)*pHead.y*4.14);
    float lightening=1.-smoothstep(12.5,25.,abs(pHead.x));
    diffuseColor.rgb*=1.+browspace*(.17*browcomb+.171*lightening);
    float edgeLip=(1.-smoothstep(62.,70.,pHead.y))*smoothstep(89.,99.,pHead.z);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.168,.039,.046),edgeLip*.261);
  `)
  const lids=headMeshes.children.filter(o=>o.name==='眼睑 · 眨眼')
  renderUpdates.push((t,dt,state)=>{
    for(const o of lids){
      const m=o.morphTargetInfluences
      const relax=(F?.041:.085)+.039*sat(state.focus||0)
      const old=1-m[0];m[0]+=old*relax
      if(m.length===3){m[1]*=1-relax;m[2]*=1-relax}
    }
  })
}
// Return a reversible pose for the frozen actor. No change to animation time or gameplay state.
if(rich){
  head.userData.photoSession=function(){
    const savedLook=gaze.value.clone(),savedRot=head.quaternion.clone()
    const parts=headMeshes.children.filter(o=>o.morphTargetInfluences)
    const orig=parts.map(o=>o.morphTargetInfluences.slice())
    const local=V(),angles=new T.Euler()
    function restore(){
       head.quaternion.copy(savedRot);gaze.value.copy(savedLook)
       for(let i=0;i<parts.length;i++){
         const pose=parts[i].morphTargetInfluences
         for(let j=0;j<pose.length;j++)pose[j]=orig[i][j]
       }
       head.updateWorldMatrix(true,true)
    }
    function act(mood,look,camera){
       restore()
       if(look){
         head.worldToLocal(local.copy(camera))
         local.y-=F?.1292:.1322;local.z-=.093
         const yaw=Math.atan2(local.x,local.z),pitch=Math.atan2(local.y,Math.hypot(local.x,local.z))
         const softLimit=1-ss(.926,1.798,abs(yaw))
         angles.set(-sat(abs(pitch)*.501)*Math.sign(pitch)*.47*softLimit,
           Math.max(-.173,Math.min(.173,yaw*.515))*softLimit,0,'YXZ')
         head.quaternion.multiply(new T.Quaternion().setFromEuler(angles))
         head.updateWorldMatrix(false,true)
         head.worldToLocal(local.copy(camera));local.y-=F?.1292:.1322;local.z-=.093
         if(softLimit>0){
           const x=Math.max(-3.99,Math.min(3.99,Math.atan2(local.x,local.z)*9.79))
           const y=Math.max(-2.56,Math.min(2.56,Math.atan2(local.y,Math.hypot(local.z,local.x))*9.18))-.094
           gaze.value.set(mix(savedLook.x,x,softLimit),mix(savedLook.y,y,softLimit))
         }
       }
       if(!mood)return
       const [sm,fc,bl,left,right,press,sad]=[
          [],[F?.746:.484,.024,F?.136:.147,.071,.141,.095,0],
          [0,F?.488:.654,.196,.036,.171,.396,.155],
          [F?.36:.226,0,.067,.504,.126,.047,.057],
          [.125,.09,1,0,.014,.03,.044]
       ][mood]
       for(const part of parts){
          const a=part.morphTargetInfluences
          if(part.name==='眼睑 · 眨眼'){a[0]=bl;a[1]=a[2]=0;continue}
          if(part.name==='齿弧 · 发声'){a[0]=sm;a[1]=fc;a[2]=0;a[3]=press;a[4]=0;a[5]=sad}
          else if(a.length===8){
            a[0]=sm;a[1]=fc;a[2]=0;a[3]=left;a[4]=right;a[5]=press;a[6]=0;a[7]=sad
          }
       }
    }
    return {act,restore}
  }
}
// Close-camera flyaway groom. Fine fibres are grown from the primary
// ribbon guides. This light-only detail layer is absent from gameplay passes.
let filaments=null
if(rich){
  let hseed=F?518629:88113
  const vari=()=>((hseed=Math.imul(1664525,hseed)+1013904223|0)>>>0)/4294967296
  const vary=w=>w*(2*vari()-1)
  const pts=[],axes=[],shades=[],uvs=[],tris=[]
  let count=0,inTail=false
  const drawGuide=(path,tone,opacity,width,loose)=>{
    const n=path.length-1,off=pts.length/3,phase=vari()*6.28319
    if(fitLacquer&&!inTail)for(const v of path)v.y=1000*fitLacquer(.001*v.x,.001*v.y,.001*v.z)
    const rgb=tone.isColor?tone:new T.Color(tone)
    const rd=.452+.548*vari()
    count++
    for(let j=0;j<=n;j++){
       const D=path[j],A=path[j?j-1:0],B=path[j===n?n:j+1]
       const dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z
       const inv=1/Math.max(.0001,Math.hypot(dx,dy,dz))
       const t=j/n,thin=Math.min(1,t*11+.01,(1-t)*4.31+.014)
       const k=(.534+.412*ss(.018,.29,t))*(1+.1*s(t*16+phase)+.103*s(t*4.1+phase*4))
       for(const side of [-1,1]){
          pts.push(.001*D.x,.001*D.y,.001*D.z)
          axes.push(dx*inv,dy*inv,dz*inv)
          shades.push(rgb.r*k,rgb.g*k,rgb.b*k,rd)
          uvs.push(side*width*thin,opacity*thin,phase,inTail?-1-loose*t*t:loose*t*t)
       }
       if(j){
         let p=off+j*2
         tris.push(p-2,p-1,p,p-1,p+1,p)
       }
    }
  }
  if(!loaded){
  for(const H of softGrooms){
    const {o,centre,bin,wid,taper,steps,tone,depth,w,weight}=H
    if(o!==tresses)continue
    const front=centre[0].z>16
    const pieces=front?15:6
    for(let a=0;a<pieces;a++){
      const theta=(-1+2*(a+vari())/pieces)*1.636,plume=vari()<.146
      const phase=vary(3.142),twist=vary(.31),outer=plume?3.21+vari()*7.72:.84+2.27*vari()
      const curve=[],end=Math.min(steps,Math.round((.731+vari()*.41)*steps))
      const cnt=Math.max(14,Math.min(27,Math.round(steps*.77))),gain=vari()
      for(let j=0;j<=cnt;j++){
        const v=j/cnt,u=v*end,lo=Math.floor(u),hi=Math.min(steps,lo+1),w1=u-lo
        const q=theta+twist*v+.117*s(v*7.961+phase)+.024*s(v*12.4-phase)
        const shell=outer*(.09+.91*s(P*v)**.74)*(.72+.28*s(v*7.1+phase))-.383*(1-v)**4
        const r=mix(taper[lo],taper[hi],w1)
        const x=(r+.41+shell*.893)*s(q)+.393*s(v*9.3-phase)
        const z=(depth*r+.439+shell)*c(q)+.239*s(v*10.1+phase)
        const sample=i=>centre[i].clone().addScaledVector(wid[i],x).addScaledVector(bin[i],z)
        curve.push(sample(lo).lerp(sample(hi),w1))
      }
      const h=new T.Color(tone).multiplyScalar(weight*(F?.714+gain*.824:.846+gain*1.827))
      drawGuide(curve,h,(plume?.262:.366)+.36*vari(),.057+.091*vari(),plume?1:.15)
    }
  }
  // Short rooted hairs over the parting, then two longer sweeps across the temples.
  for(const side of [-1,1]){
    for(let j=0;j<154;j++){
      const h=j/153,fringe=j%8===0,flare=j%7===0
      const a=vary(2.9),b=vary(2.3),lift=F?1.28:0
      const path=[
        [vary(4),186.147+9.6*h+a*.78,97.32+vary(2.32)],
        [5+h*6+vary(2.1),189.19+12.961*h+a,109.01+b],
        [19+h*6+vary(2.43),189.13+20.96*h+a+lift,113.137+b*.763+(fringe?2:0)],
        [39+h*12+vary(3.47),183.56+26*h+a+lift,108.61-3.921*h+b*1.174],
        [58+h*8+a,174.61+20*h+vary(4)+lift,97.61-5*h+b*1.819],
        [68+h*9+a*1.8,153.45+13*h+vary(8.37),82.41-5*h+b*2.71]
      ]
      if(flare){
        path[3][1]-=6.21;path[4][1]-=14.22
        path[4][0]-=10.04;path[4][2]+=9.31
        path[5][1]-=16.16;path[5][0]-=16.23;path[5][2]+=16.47
      }
      const spline=centredCurve(path.map(([x,y,z])=>[side*x,y,z]))
      const color=new T.Color(hues[j%6]).multiplyScalar(F?.624+vari()*.772:.593+vari()*1.232)
      drawGuide(spline.getPoints(25),color,.286+vari()*.453,.055+vari()*.083,flare?.423:.051)
    }
  }
  // The shallow reverse sweep between the parting and the plait runs across the skull.
  if(F)for(let side of [-1,1]){
    for(let j=0;j<103;j++){
       const f=j/102,dy=side<0?2.62:-1.472,slip=vari(),k=18.1*f
       const ox=vary(1.74),oy=vary(1.43),oz=vary(1.36)
       let A=[[-2.32+ox+side*(3.26*f-1.24),200.6+.61*k+dy+oy,104.73+oz],
              [.21+ox+side*(6.31*f-1.81),204.14+.74*k+dy+oy,106.41-.31*k+oz],
              [8.7+ox+side*2.94*f,213.1+.83*k+dy+oy,109.75-.40*k+oz],
              [19.81+ox+side*1.71*f,217.2+.87*k+oy+dy,112.08-.56*k+oz],
              [36.86+ox,213.96+.89*k+oy,109.24-.37*k+oz],
              [51.09+ox,202+1.05*k+oy,99.22-.24*k+oz]]
       const spline=centredCurve(A.map(([x,y,z])=>[side*x,y,z]))
       const tint=new T.Color(hues[(j+2)%6]).multiplyScalar(.549+slip*.772)
       drawGuide(spline.getPoints(24),tint,.449+.277*vari(),.081+.074*vari(),.037)
    }
  }
  // Ponytail guides are in their own bone's frame. The attribute sign
  // sends these strands through that transform without an extra draw.
  inTail=true
  for(const strand of softGrooms){
    if(strand.o!==tail||strand.steps<21)continue
    const {centre,bin,wid,taper,tone,steps,depth,weight}=strand
    const strands=F?20:21
    for(let i=0;i<strands;i++){
      const theta=(i+vari())*2*P/strands,ripple=vary(1.16)
      const loose=vari()<.126
      const phase=vari()*P*2,width=.054+vari()*.083
      const extent=loose?3.2+vari()*7.25:.32+vari()*2.33
      const path=[],e=steps*(.795+.19*vari()),pieces=35
      for(let j=0;j<=pieces;j++){
         const u=j/pieces,z=u*e,lo=Math.floor(z),hi=lo+1
         const a=theta+u*ripple+.12*s(phase+7*u)
         const lift=extent*(.89+.16*c(phase+u*18))*ss(.04,.22,u)*(.45+.55*s(u*P))
         const r=mix(taper[lo],taper[hi],z-lo)
         const x=(r+lift)*s(a),y=(r*depth+lift)*c(a)
         const at=k=>centre[k].clone().addScaledVector(wid[k],x).addScaledVector(bin[k],y)
         const pt=at(lo).lerp(at(hi),z-lo)
         if(tieRadius){
            const l=tieRadius(pt.y,pt.z)
            pt.x*=l;pt.z*=l
         }
         path.push(pt)
      }
      const tint=new T.Color(tone).multiplyScalar(weight*(F?1.02+vari()*.61:1.18+vari()*2.26))
      drawGuide(path,tint,loose?.28+vari()*.16:.34+vari()*.3,width,loose?.91:.246)
    }
  }
  }
  const tailOffset={value:new T.Matrix4()}
  const geo=new T.BufferGeometry()
  for(const [name,arr,k] of [['position',pts,3],['fiberAxis',axes,3],['fiberColor',shades,4],['strand',uvs,4]]){
     geo.setAttribute(name,new T.Float32BufferAttribute(arr,k))
  }
  geo.setIndex(tris)
  geo.computeBoundingSphere()
  const phaseU={value:0},footprint={value:.00038}
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{breeze:phaseU,pixelPitch:footprint,tailMatrix:tailOffset},
    vertexShader:`
       attribute vec3 fiberAxis;
       attribute vec4 fiberColor;
       attribute vec4 strand;
       uniform float breeze;
       uniform float pixelPitch;
       uniform mat4 tailMatrix;
       varying float edge;
       varying vec4 albedo;
       void main(){
         bool isTail=strand.w<-.5;
         float slack=isTail?-1.-strand.w:strand.w;
         vec3 localPos=isTail?(tailMatrix*vec4(position,1.)).xyz:position;
         vec3 axis=isTail?mat3(tailMatrix)*fiberAxis:fiberAxis;
         float swish=sin(breeze*1.64+strand.z)+.492*sin(breeze*3.94+localPos.y*31.+strand.z*.731);
         localPos.x+=swish*.00284*slack;
         localPos.z+=.00129*slack*cos(breeze*2.21+strand.z);
         vec3 pos=(modelViewMatrix*vec4(localPos,1.)).xyz;
         vec3 view=normalize(-pos);
         vec3 dir=normalize(mat3(modelViewMatrix)*axis);
         vec3 shift=cross(view,dir);
         float inc=length(shift);
         float halfWidth=.001*abs(strand.x);
         float target=max(.00001,pixelPitch*abs(pos.z));
         float expand=max(.776*target,halfWidth+.42*target);
         float energy=clamp(halfWidth/expand*1.53,0.,1.);
         float distFade=1.-smoothstep(.001,.0033,target);
         edge=sign(strand.x);
         pos+=shift/max(.0001,inc)*(edge*expand);
         gl_Position=projectionMatrix*vec4(pos,1.);
         vec3 l1=normalize(vec3(-.63,.74,.46)+view);
         vec3 l2=normalize(vec3(.58,.811,-.86)+view);
         float h1=dot(dir,l1)+.082*(fiberColor.a-.5);
         float h2=dot(dir,l2)-.071;
         float glint=pow(max(0.,1.-h1*h1),61.);
         float back=pow(max(0.,1.-h2*h2),35.);
         vec3 warm=vec3(.983,.911,.923);
         vec3 cool=vec3(.629,.733,.923);
         float sky=smoothstep(.026,.249,localPos.y);
         vec3 base=fiberColor.rgb*(.39+.418*sky)*warm;
         base+=cool*(.029+.282*glint+.214*back)*fiberColor.a*(.51+.49*sky)*${F?'1.47':'.36'};
         albedo=vec4(base,energy*distFade*strand.y*smoothstep(.01,.31,inc));
       }`,
    fragmentShader:`
       varying float edge;
       varying vec4 albedo;
       void main(){
         float a=albedo.a*(1.-smoothstep(.04,1.,abs(edge)));
         if(a<.009)discard;
         gl_FragColor=vec4(albedo.rgb,a);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`
  })
  mat.name=F?'银丝 · 边光':'玄丝 · 边光'
  mat.forceSinglePass=true
  filaments=new T.Mesh(geo,mat)
  filaments.name='近景额发、浮丝与尾发'
  filaments.userData.curves=count
  filaments.renderOrder=3
  const size=new T.Vector2()
  filaments.onBeforeRender=(renderer,scene,cam)=>{
     tailOffset.value.copy(filaments.matrixWorld).invert().multiply(tail.matrixWorld)
     renderer.getDrawingBufferSize(size)
     footprint.value=2/(size.y*Math.max(.1,cam.projectionMatrix.elements[5]))
  }
  renderUpdates.push((t,dt,state)=>{phaseU.value=t;filaments.visible=!state.detail||!!state.close})
  tresses.add(filaments)
}
// Secondary light response for the two close-up subjects.
if(rich){
 root.traverse(o=>{
    if(!o.isMesh)return
    const {position,color}=o.geometry.attributes
    if(o.material===fibre||o.material===ribbonHair){
       if(!o.geometry.attributes.strandOcclusion){
          const z=new Uint8Array(position.count)
          o.geometry.setAttribute('strandOcclusion',new T.BufferAttribute(z,1,true))
       }
    }
    if(color&&/颈部/.test(o.material.name)){
       for(let i=0;i<position.count;i++){
           const y=position.getY(i),x=Math.abs(position.getX(i)),z=position.getZ(i)
           const h=ss(.526,.603,y-.29*x)*(.803+.197*ss(-.042,.041,z))
           const tendon=Math.exp(-(((x-.026-(y-.566)*.122)/.011)**2))
           const k=.994+.068*tendon-h*(F?.323:.393)
           color.setXYZ(i,color.getX(i)*(k+h*.048),color.getY(i)*k,color.getZ(i)*(k+h*.026))
       }
       color.needsUpdate=true
    }
 })
 for(const [m,card] of [[fibre,false],[ribbonHair,true]]){
    const orig=m.onBeforeCompile
    m.customProgramCacheKey=()=>('raking-'+Number(F)+'-'+Number(card))
    m.onBeforeCompile=shader=>{
      orig(shader)
      shader.vertexShader='attribute float strandOcclusion; varying float nest; varying vec3 hairRoot;\n'+shader.vertexShader.replace('tHair=uv;', 'nest=strandOcclusion; hairRoot=position; tHair=uv;')
      shader.fragmentShader='varying float nest; varying vec3 hairRoot;\n'+shader.fragmentShader
        .replace('float span=1.-smoothstep(.22,1.57,fwidth(hn));',`
          float span=1.-smoothstep(.145,.994,fwidth(hn));
          float smallStrands=1.-smoothstep(.114,.38,fwidth(hn));
          float longAxis=groomST.y+groomST.x*.0021;
          float sweep=.367*sin(hn*1.93+sin(hn*.51))+.21*sin(hn*3.07-longAxis*4.3)+.126*cos(2.84*hn+2.2);
          float breakLight=sin(hn*8.36+.86*cos(hn*.418)+longAxis*2.61)*.5+.5*sin(hn*11.27+sin(hn*2.93)+.73);
        `)
        .replace('max(.262,1.+fine*span*.951+clump*.689+wispy)',`max(.24,1.+fine*span*.73+clump*.477+wispy*.556+.252*span*sweep+.21*smallStrands*breakLight)`)
        .replace('float shift=.078+.029*sin(.553*hn)+.14*span*fine;',`
          float shift=.084+.044*sin(.553*hn)+.13*span*fine+.04*smallStrands*breakLight+.036*sin(longAxis*12.91+.019*hn);
        `)
        .replace('float skylight=.2+.61*smoothstep(-.78,.78,Np.y);',`
          float skylight=.2+.61*smoothstep(-.78,.78,Np.y);
          float exposure=1.-.78*nest;
          float front=smoothstep(.048,.093,hairRoot.z)*smoothstep(.101,.209,hairRoot.y);
          float rootlit=smoothstep(.007,.058,abs(hairRoot.x)+.015*smoothstep(.227,.242,hairRoot.y));
          vec3 bounce=mix(vec3(1.),vec3(.864,.796,.794),front*(1.-rootlit));
          vec3 mainBefore=outgoingLight;
          grain*=exposure*(.937+.234*span*sweep+.33*smallStrands*breakLight);
        `)
        .replace('#include <opaque_fragment>',`
          float dusk=pow(max(0.,dot(normalize(vec3(-.718,.431,.331)),normal)),2.27);
          float ripples=.537+.34*span*sweep+.19*smallStrands*breakLight;
          float fabricLine=max(0.,1.-abs(dot(h2,a)));
          vec3 rimGlow=vec3(.412,.571,.927)*exposure*dusk*ripples*(.18+pow(fabricLine,6.1));
          vec3 spec=outgoingLight-mainBefore*${F?'.948':'.914'};
          vec3 roots=mainBefore*bounce*${F?'vec3(.934,.931,.961)':'vec3(.953,.922,.962)'};
          outgoingLight=roots*(1.-.215*nest)+spec*${F?'1.09':'.87'}+rimGlow*${F?'.267':'.061'};
          #include <opaque_fragment>`)
    }
 }
 const base=skinSurface.onBeforeCompile
 skinSurface.customProgramCacheKey=()=>'satin-face-'+Number(F)
 skinSurface.onBeforeCompile=shader=>{
    base(shader)
    shader.fragmentShader=shader.fragmentShader
      .replace('float textureSkin=(.982+(dry*.18+grain*.41+fragment*.41)*.036);',`
         float diagonal=featureNoise(uvRest*mat2(.574,-.817,.817,.574)*2.337+vec2(.176,9.873));
         float cold=featureNoise(uvRest*mat2(.649,.264,-.264,.649)+vec2(6.341,-.101));
         float textureSkin=.998+(.049*(diagonal-.5)+.023*(cold-.5)+.018*(fragment-.5));
      `)
      .replace('float skinHeight=(.2*blot+.24*grain-.14*pores+.36*lipThreads*isLip)*fineWeight;',`
        float skinHeight=(.17*blot+.112*grain-.093*pores+.20*diagonal+.12*cold+.317*lipThreads*isLip)*fineWeight;
      `)
      .replace('outgoingLight=v*(1.-.034*access)+peach+edgeFill+redEdge;',`
         float socket=bellEllipse(fixedFace,vec2(36.6,${F?'136.76':'139.76'}+.152*(fixedFace.x-34.)),vec2(21.,6.6));
         float lowerLid=bellEllipse(fixedFace,vec2(31.77,${F?'121.53':'124.53'}+.056*(fixedFace.x-34.)),vec2(15.19,1.84));
         float nasalWing=bellEllipse(fixedFace,vec2(11.81,93.31),vec2(4.82,6.61));
         float philtrumSoft=bellEllipse(fixedFace,vec2(1.,73.8),vec2(2.5,6.6));
         float cheekArch=bellEllipse(fixedFace,vec2(46.1,114.3+.133*(fixedFace.x-46.)),vec2(17.02,9.74));
         float hollow=bellEllipse(fixedFace,vec2(52.44,91.3+.496*(fixedFace.x-52.)),vec2(20.03,15.23));
         float lateral=bellEllipse(fixedFace,vec2(49.,62.9+.757*(fixedFace.x-49.)),vec2(21.24,18.91));
         float blush=bellEllipse(fixedFace,vec2(45.33,107.6),vec2(19.03,12.46));
         float ear=bellEllipse(fixedFace,vec2(79.61,107.),vec2(9.42,29.98));
         vec3 tint=vec3(.04,.047,.038)*philtrumSoft+vec3(.075,.054,.047)*cheekArch;
         tint+=vec3(.018,.014,.012)*nasalWing;
         tint-=vec3(.142,.191,.128)*socket+vec3(.011,.044,.05)*lowerLid;
         tint-=vec3(.036,.045,.017)*chinValley;
         tint+=vec3(.035,.052,.041)*(cold-.49)*fineWeight;
         #ifdef SILVERFACE
           tint+=vec3(.041,-.059,-.037)*blush;
           tint-=vec3(.061,.087,.069)*hollow+vec3(.052,.061,.049)*lateral;
           tint+=vec3(.04,.007,.031)*lipTone;
         #else
           tint+=vec3(.036,-.043,-.022)*blush;
           tint-=vec3(.139,.176,.158)*hollow+vec3(.122,.158,.116)*lateral;
           tint+=vec3(-.021,.048,.063)*lipTone;
           tint-=vec3(.058,.113,.146)*socket;
           v-=min(v*.04,specL*.213)*lipTone;
         #endif
         vec3 cheekBounce=vec3(.052,.041,.03)*pow(max(0.,dot(normalize(vec3(.63,.371,.892)),dome)),9.)*cheekArch;
         v*=1.+access*tint;
         v+=cheekBounce+vec3(.057,.018,.009)*ear*curvature;
         v*=vec3(.993,.993,.981);
         outgoingLight=v*(1.-.024*access)+peach+edgeFill*1.23+redEdge;
      `)
 }
 const eyePaint=iris.onBeforeCompile
 iris.onBeforeCompile=shader=>{
    eyePaint(shader)
    shader.fragmentShader=shader.fragmentShader
      .replace('float gloss=exp(-pow(abs(r.y-.259)*6.3,2.))*exp(-r.x*r.x*1.33);',`
         float gloss=exp(-pow(abs(r.y-.259-.093*r.x+.153*r.x*r.x)*5.6,2.))*exp(-r.x*r.x*1.34)*.398;
      `)
      .replace('#include <opaque_fragment>',`
           vec3 skyPane=vec3(.049,.068,.113)*exp(-pow(abs(r.y-.267+.16*r.x*r.x)*4.05,2.))*inter;
           float falloff=smoothstep(.347,1.409,abs(r.x))*smoothstep(.26,.829,r.y+.341);
           vec2 localEye=vec2(r.x*sign(pHead.x),r.y);
           vec2 windowXY=mat2(.91,.33,-.33,.91)*(localEye-vec2(-.277,.187));
           float smallCatch=exp(-dot(windowXY*vec2(10.3,18.1),windowXY*vec2(10.3,18.1)));
           float scattered=exp(-pow(abs(d-.703)*9.64,2.))*(1.-smoothstep(.078,.52,r.y+.382));
           float threads=.38*sin(ang*145.+d*5.+sin(d*11.+ang*16.)*1.14)+.612*sin(ang*79.+d*2.88);
           vec3 fire=vec3(.048,.025,.005)*scattered*clamp(.417+threads*.413+ray,.0,.82);
           outgoingLight=outgoingLight*(1.-.194*falloff)+.218*skyPane;
           outgoingLight+=fire+smallCatch*inter*vec3(.276,.233,.188);
           #include <opaque_fragment>`)
 }
}
// Secondary specular response from barb shafts and embroidered silk fibres.
// The feather material sits on its own pivot. Isolate it from the other atlas cells.
if(rich){
 root.traverse(o=>{
    if(!o.isMesh||!o.geometry.attributes.uv)return
    if(!F&&o.parent.name==='鸦羽披肩'&&o.material===snMat){
      const m=o.material=o.material.clone()
      m.name='沈砚 · 鸦羽'
      m.customProgramCacheKey=()=> 'raven-vanes'
      m.onBeforeCompile=shader=>{
         shader.vertexShader='varying vec2 plumeUV;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n plumeUV=vec2((uv.x*2048.-1540.)/504.,((1.-uv.y)*1024.-4.)/504.);')
         shader.fragmentShader='varying vec2 plumeUV;\n'+shader.fragmentShader
          .replace('#include <color_fragment>',`
             #include <color_fragment>
             float off=abs(plumeUV.x-.50)*2.;
             float sweep=plumeUV.y-.169*off+.062*off*off+.0063*sin(plumeUV.y*18.215+off*2.96);
             float zeta=103.*sweep+.044*sin(27.6*plumeUV.y+off*1.331);
             float vane=1.-smoothstep(.192,.95,fwidth(zeta));
             float tile=sin(zeta*6.283+1.641*sin(zeta*1.31))*.225+sin(zeta*11.67)*.094;
             float growth=sin(zeta*1.964)*sin(zeta*1.121)*.181;
             float rachis=exp(-off*off*1216.);
             float dryEdge=smoothstep(.79,.98,off);
             diffuseColor.rgb*=1.+growth*.49+vane*(tile+.21*rachis)-.23*dryEdge;
          `)
          .replace('#include <opaque_fragment>',`
             vec3 eye=normalize(vViewPosition);
             float thin=1.-clamp(dot(normal,eye),0.,1.);
             vec3 barb=normalize(dFdx(sweep)*dFdy(vViewPosition)-dFdy(sweep)*dFdx(vViewPosition)+vec3(.0000001));
             vec3 halfVec=normalize(eye+vec3(-.51,.843,.29));
             float lit=1.-abs(dot(halfVec,barb));
             float iridescent=pow(max(0.,lit),7.3)*smoothstep(-.45,.82,normal.y)*(.855+.59*vane*tile);
             vec3 glimmer=mix(vec3(.035,.061,.093),vec3(.071,.053,.084),thin);
             outgoingLight+=glimmer*(iridescent*.53+thin*thin*.232+.18*rachis);
             #include <opaque_fragment>`)
      }
    }
    if(F&&/绡纱|藤萝纹缎/.test(o.material.name)&&!o.material.userData.sheenSet){
       const m=o.material,translucent=m.transparent
       m.userData.sheenSet=true
       m.customProgramCacheKey=()=> 'wisteria-silk-'+(+translucent)
       m.onBeforeCompile=shader=>{
          shader.vertexShader='varying vec2 silkUV;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n silkUV=uv;')
          shader.fragmentShader='varying vec2 silkUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
             vec3 eye=normalize(vViewPosition);
             float thin=1.-clamp(dot(normal,eye),0.,1.);
             vec3 weft=normalize(dFdx(silkUV.y)*dFdy(vViewPosition)-dFdy(silkUV.y)*dFdx(vViewPosition)+vec3(.0000001));
             vec3 hv=normalize(eye+vec3(.41,.759,.386));
             float glossy=pow(max(0.,1.-abs(dot(weft,hv))),4.79);
             float lum=clamp(dot(diffuseColor.rgb,vec3(.381,.526,.093)),.0,1.);
             vec3 silk=mix(vec3(.557,.615,.923),vec3(.96,.719,.403),smoothstep(.041,.357,diffuseColor.r-diffuseColor.b));
             float roll=.037+.129*thin*thin;
             outgoingLight+=silk*lum*(glossy*roll+.146*pow(thin,3.12))*${translucent?'1.72':'.978'};
             #include <opaque_fragment>`)
       }
    }
 })
}
  if(options.restore)options.restore(root)
  if(!options.unposed)tick(0,.016);
  return {root,tick,filaments,head,chest,base,pelvis,prop,legs,arms,cloth,tail,panels,knot,hair:typeof tresses==="undefined"?null:tresses,crown:typeof crown==="undefined"?null:crown};
}
})();
;window.FordBrocade=function processWeave(rgb,w,h,silver){
      const n=w*h,s=Math.sin,c=Math.cos,P=Math.PI;
      const hmap=new Uint8Array(n),satin=new Uint8Array(24*24),brocade=new Uint8Array(24*24);
      const orm=new Uint8ClampedArray(n*4),nm=new Uint8ClampedArray(n*4);
    for(let y=0;y<24;y++)for(let x=0;x<24;x++){
      const i=x+24*y,bias=((x>>2)+(y>>2))&1;
      let h=bias?x:y,l=bias?y:x;
      satin[i]=128+Math.round(12*c(P*.5*h)+6*s(P*.5*l)+5*c(.25*P*(x-y)));
      brocade[i]=128+Math.round(15*c((x+2*y)*P/3)+6*s((x-y)*P/4)+8*c(P*x/2));
    }
    for(let y=0,k=0;y<h;y++){
      const row=y/h>.5,iy=(y%24)*24;
      for(let x=0;x<w;x++,k++){
        let off=k*4,r=rgb[off],g=rgb[off+1],b=rgb[off+2],a=rgb[off+3],l=(r+2*g+b)>>2;
        const cell=(x*4/w|0)+(row?4:0),dry=!silver&&(cell===4||cell===6),feather=!silver&&cell===3,plain=!silver&&cell===0;
        const p=iy+x%24,thread=(silver?satin[p]:brocade[p])-128;
        let ridge,metal,rough,shade;
        const grain=(((Math.imul((x&63)+281*(y&63),73939133)>>>22)&63)-31)*.14;
        if(silver){
          const veil=a<205;
          const gilt=Math.min(1,Math.max(0,(r-b+19)*.016))*Math.min(1,l/178);
          const motif=Math.min(1,Math.max(0,(b-g-21)*.022));
          let silk=veil?.5:1;
          ridge=(l-178)*.23+47*gilt+thread*.67*silk+2*grain+10*motif;
          rough=(veil?147:169)-71*gilt-18*motif+thread*.62;
          metal=1+88*gilt+6*motif;
          shade=1+(thread*.00175+grain*.004)*silk
        }else if(feather){
          ridge=(l-44)*.69+grain;
          rough=184-57*Math.min(1,l/106)+grain*4;
          metal=5;shade=1+grain*.007
        }else if(dry){
          const gilt=Math.min(1,Math.max(0,(l-50)*.017));
          ridge=(l-43)*.35+grain*3+gilt*45;
          rough=147+grain*4-gilt*49;metal=1+119*gilt;shade=1+grain*.013
        }else{
          const gilt=plain?0:Math.min(1,Math.max(0,(l-55)*.012))*Math.min(1,Math.max(0,(r-b+32)*.017));
          ridge=(plain?(l-232)*.21:(l-35)*.13)+gilt*27+grain+thread*.67;
          metal=1+91*gilt;rough=(cell===5?169:178)+thread*.79-82*gilt;shade=1+thread*(cell===5?.0045:.0022)+grain*(cell===5?.018:.008)
        }
        hmap[k]=Math.min(235,Math.max(12,128+ridge))|0;
        orm[off]=255;orm[off+1]=Math.round(rough/4)*4;orm[off+2]=Math.round(metal/4)*4;orm[off+3]=255;
        rgb[off]=r*shade;rgb[off+1]=g*shade;rgb[off+2]=b*shade
      }
    }
    for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
      const l=x===0?k:k-1,r=x===w-1?k:k+1,u=y===0?k:k-w,d=y===h-1?k:k+w;
      const du=(hmap[l]-hmap[r])*.0115,dv=(hmap[d]-hmap[u])*.0115,q=127/Math.sqrt(1+du*du+dv*dv),off=k*4;
      nm[off]=128+Math.round(du*q/2)*2;nm[off+1]=128+Math.round(dv*q/2)*2;nm[off+2]=128+Math.round(q);nm[off+3]=255
    }

      return [rgb,orm,nm]
    };
}
FordActorsSource()
