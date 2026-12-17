/* Wuyin Mountain · Two hand-saddled mounts. Offline geometry, gait solver and fitted tack. */
(function (root) {
  'use strict';
  const design = {"joints":[{"n":"torso","p":null,"b":[0,1.204,-0.027],"tail":"rib"},{"n":"rib","p":"torso","b":[0,1.259,0.277],"tail":"neck"},{"n":"croup","p":"torso","b":[0,1.252,-0.382],"tail":"tail"},{"n":"saddle","p":"torso","b":[0,1.619,-0.067],"tail":[0,1.627,0.236]},{"n":"grasp","p":"saddle","b":[0,1.938,0.329],"tail":[0,1.812,0.269]},{"n":"stirrupL","p":"saddle","b":[0.407,1.055,0.078],"tail":[0.407,1.226,0.078]},{"n":"stirrupR","p":"saddle","b":[-0.407,1.055,0.078],"tail":[-0.407,1.226,0.078]},{"n":"neck","p":"rib","b":[0,1.387,0.506],"tail":"crest"},{"n":"crest","p":"neck","b":[0,1.707,0.736],"tail":"poll"},{"n":"poll","p":"crest","b":[0,1.891,0.95],"tail":"muzzle"},{"n":"muzzle","p":"poll","b":[0,1.561,1.223],"tail":[0,1.413,1.444]},{"n":"tail","p":"croup","b":[0,1.411,-0.847],"tail":"tailMid"},{"n":"tailMid","p":"tail","b":[0,1.032,-1.111],"tail":"tailEnd"},{"n":"tailEnd","p":"tailMid","b":[0,0.622,-1.165],"tail":[0,0.182,-1.254]},{"n":"maneA","p":"neck","b":[0,1.561,0.393],"tail":[-0.154,1.359,0.307]},{"n":"maneB","p":"neck","b":[0,1.743,0.561],"tail":[-0.141,1.507,0.474]},{"n":"maneC","p":"crest","b":[0,1.931,0.779],"tail":[-0.123,1.726,0.681]},{"n":"forelock","p":"poll","b":[0,1.991,0.986],"tail":[-0.044,1.817,1.165]},{"n":"earL","p":"poll","b":[0.071,1.955,0.945],"tail":[0.122,2.133,0.962]},{"n":"lidL","p":"poll","b":[0.113,1.796,1.13],"tail":[0.131,1.825,1.142]},{"n":"strapL","p":"saddle","b":[0.247,1.636,0.722],"tail":[0.176,1.815,0.532]},{"n":"fringeL","p":"saddle","b":[0.319,1.217,-0.393],"tail":[0.34,0.956,-0.406]},{"n":"bladeL","p":"rib","b":[0.172,1.399,0.424],"tail":"foreL"},{"n":"foreL","p":"bladeL","b":[0.172,1.138,0.673],"tail":"armL"},{"n":"armL","p":"foreL","b":[0.172,0.899,0.478],"tail":"kneeL"},{"n":"kneeL","p":"armL","b":[0.172,0.549,0.574],"tail":"wristL"},{"n":"wristL","p":"kneeL","b":[0.172,0.216,0.574],"tail":"hoofFL"},{"n":"hoofFL","p":"wristL","b":[0.172,0,0.637],"tail":[0.172,0.018,0.744]},{"n":"hipL","p":"croup","b":[0.17,1.266,-0.605],"tail":"stifleL"},{"n":"stifleL","p":"hipL","b":[0.17,0.878,-0.394],"tail":"hockL"},{"n":"hockL","p":"stifleL","b":[0.17,0.536,-0.708],"tail":"ankleL"},{"n":"ankleL","p":"hockL","b":[0.17,0.209,-0.682],"tail":"hoofHL"},{"n":"hoofHL","p":"ankleL","b":[0.17,0,-0.639],"tail":[0.17,0.018,-0.533]},{"n":"earR","p":"poll","b":[-0.071,1.955,0.945],"tail":[-0.122,2.133,0.962]},{"n":"lidR","p":"poll","b":[-0.113,1.796,1.13],"tail":[-0.131,1.825,1.142]},{"n":"strapR","p":"saddle","b":[-0.247,1.636,0.722],"tail":[-0.176,1.815,0.532]},{"n":"fringeR","p":"saddle","b":[-0.319,1.217,-0.393],"tail":[-0.34,0.956,-0.406]},{"n":"bladeR","p":"rib","b":[-0.172,1.399,0.424],"tail":"foreR"},{"n":"foreR","p":"bladeR","b":[-0.172,1.138,0.673],"tail":"armR"},{"n":"armR","p":"foreR","b":[-0.172,0.899,0.478],"tail":"kneeR"},{"n":"kneeR","p":"armR","b":[-0.172,0.549,0.574],"tail":"wristR"},{"n":"wristR","p":"kneeR","b":[-0.172,0.216,0.574],"tail":"hoofFR"},{"n":"hoofFR","p":"wristR","b":[-0.172,0,0.637],"tail":[-0.172,0.018,0.744]},{"n":"hipR","p":"croup","b":[-0.17,1.266,-0.605],"tail":"stifleR"},{"n":"stifleR","p":"hipR","b":[-0.17,0.878,-0.394],"tail":"hockR"},{"n":"hockR","p":"stifleR","b":[-0.17,0.536,-0.708],"tail":"ankleR"},{"n":"ankleR","p":"hockR","b":[-0.17,0.209,-0.682],"tail":"hoofHR"},{"n":"hoofHR","p":"ankleR","b":[-0.17,0,-0.639],"tail":[-0.17,0.018,-0.533]}],"ivoryGrip":{"gripL":[0.129,1.948,0.272],"gripR":[-0.129,1.948,0.272]},"anchors":{"seat":[0,1.619,-0.067],"heelL":[0.407,1.055,0.078],"heelR":[-0.407,1.055,0.078],"gripL":[0.129,1.938,0.329],"gripR":[-0.129,1.938,0.329]}};
  const encoded = [[{"skin":{"length":1226244,"z":"@asset(steeds/01.bin)"},"tack":{"length":957060,"z":"@asset(steeds/02.bin)"}},{"skin":{"length":300996,"z":"@asset(steeds/03.bin)"},"tack":{"length":102492,"z":"@asset(steeds/04.bin)"}}],[{"coat":{"length":76641,"z":"@asset(steeds/05.bin)"},"tack":{"length":962820,"z":"@asset(steeds/06.bin)"}},{"coat":{"length":18807,"z":"@asset(steeds/07.bin)"},"tack":{"length":102492,"z":"@asset(steeds/08.bin)"}}]];
  const textures = {"pigment":"@asset(steeds/09-pigment.webp)","relief":"@asset(steeds/10-relief.webp)","surface":"@asset(steeds/11-surface.webp)"};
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
      if (!pair) throw Error('Invalid mount code');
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
      } else throw Error('Invalid mount block');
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
    if (offset!==record.length) throw Error('Mount stream length mismatch');
    return out;
  }

  const linear = Float32Array.from({length:256}, (_,i)=>{
    const c=i/255; return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
  });

  /* The Blender actions and live solver share the same rest centres and phase law.
   Coordinates are Y-up, positive Z forward. The rider's left is positive X. */
function equineRig(T,design,index){
  const {sin,cos,abs,sqrt,min,max,hypot,PI,exp}=Math,TAU=PI*2;
  const sat=t=>max(0,min(1,t)),lerp=(a,b,t)=>a+(b-a)*t;
  const clip=(t,a,b)=>max(a,min(b,t)),frac=t=>t-Math.floor(t);
  const fade=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
  const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),qua=()=>new T.Quaternion();
  const root=new T.Group(),bones={},rest={},absolute={},rig=[],names=design.joints.map(j=>j.n);
  root.name=index?'玉骢':'骊马';
  for(const {n,p,b} of design.joints){
    const bone=bones[n]=new T.Bone();
    bone.name=n;
    rest[n]=vec(...b);
    const offset=rest[n].clone().sub(p?rest[p]:vec());
    absolute[n]={p,offset,x:rest[n].clone(),q:qua()};
    bone.position.copy(offset);rig.push(bone);
    (p?bones[p]:root).add(bone);
  }
  const attach={},adjust=vec();
  for(const [n,b] of Object.entries(design.anchors)){
    const o=attach[n]=new T.Object3D();o.name=n;
    const anchor=n.startsWith('heel')?'stirrup'+n.slice(-1):'saddle';
    const point=index&&design.ivoryGrip[n]||b;
    o.position.copy(vec(...point).sub(rest[anchor]));bones[anchor].add(o);
  }
  let stirrupHeight=index?1.146:1.055;
  let held=1,goal=1;
  function setRidden(riding,immediate=false){
    goal=riding?1:0;
    if(immediate||!Number.isFinite(lastTravel))held=goal;
  }
  function setStirrups(height){
    if(!Number.isFinite(height))return;
    stirrupHeight=clip(height,.988,1.175);
    for(const id of ['stirrupL','stirrupR'])bones[id].position.y=stirrupHeight-rest.saddle.y;
  }
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(rig);
  const euler=new T.Euler(),iv=qua(),tmpq=qua();
  function put(n,q,worldPos=null,worldRotation=false){
    const b=bones[n],g=absolute[n],parent=absolute[g.p];
    if(!parent){
      b.position.copy(worldPos||g.offset);
      g.x.copy(b.position);
      b.quaternion.copy(q);
      g.q.copy(q);return;
    }
    if(worldPos||worldRotation)iv.copy(parent.q).invert();
    if(worldPos){
      b.position.copy(worldPos).sub(parent.x).applyQuaternion(iv);g.x.copy(worldPos);
    }else{
      b.position.copy(g.offset);
      g.x.copy(g.offset).applyQuaternion(parent.q).add(parent.x);
    }
    if(worldRotation){
      b.quaternion.copy(iv).multiply(q);g.q.copy(q);
    }else{
      b.quaternion.copy(q);
      g.q.copy(parent.q).multiply(q);
    }
  }
  function angle(n,a=0,b=0,c=0,pos){
    put(n,tmpq.setFromEuler(euler.set(a,b,c,'ZXY')),pos);
  }
  const feet=[],legs=[];
  for(const fore of [true,false])for(const s of [1,-1]){
    const suffix=s>0?'L':'R';
    const chain=(fore?['blade','fore','arm','knee','wrist','hoofF']:['hip','stifle','hock','ankle','hoofH']).map(v=>v+suffix);
    const h=fore?1:0;
    const jt=chain.slice(h);
    const pivot=jt.map(n=>rest[n]),dirs=jt.slice(1).map((n,i)=>rest[n].clone().sub(pivot[i]).normalize());
    const lengths=jt.slice(1).map((n,i)=>rest[n].distanceTo(pivot[i]));
    const r=pivot[4];
    const leg={fore,s,suffix,chain,jt,pivot,dirs,lengths,r,active:false,anchor:vec(),contact:false,reach:0,phase:0,lift:0,
      early:1,shift:vec(),takeOff:0,settle:0,previous:vec(),lag:NaN,toe:0};
    legs.push(leg);
    const o=new T.Object3D();o.name='sole'+(fore?'F':'H')+suffix;
    bones[jt[4]].add(o);feet.push(o);
  }
  const inverse=new T.Matrix4(),p0=vec(),p1=vec(),previous=vec();
  let walk=null;
  function sample(x,z){
    if(!walk)return 0;
    p0.set(x,0,z).applyMatrix4(root.matrixWorld);
    const h=walk(p0.x,p0.z);
    if(!Number.isFinite(h))return 0;
    p0.y=h;
    return clip(p0.applyMatrix4(inverse).y,-1.25,1.25);
  }
  // Planar inverse kinematics in a freely turning vertical plane. A folding
  // radius/cannon pair is shortened by the bend of the carpus or hock.
  const v0=vec(),v1=vec(),axis=vec(),forward=vec(),foot=vec(),fetlock=vec(),joint=vec(),knee=vec(),hip=vec();
  const spin=qua(),hoof=qua(),aim=qua(),pastern=qua();
  function solvePoint(dst,start,end,a,b,side){
    axis.copy(end).sub(start);
    const dist=max(.012,axis.length());
    axis.multiplyScalar(1/dist);
    forward.set(0,0,1).addScaledVector(axis,-axis.z).normalize();
    const projection=clip((dist*dist+a*a-b*b)/(2*dist),-a,a);
    dst.copy(start).addScaledVector(axis,projection).addScaledVector(forward,side*sqrt(max(0,a*a-projection*projection)));
  }
  function solveLeg(leg,offset,lift,fold,swing,toe,lock,lean,ground,tier,recovery,continuous,dt){
    const {fore,s,chain,jt,dirs,lengths,pivot,r}=leg;
    const [a,b,c,e]=lengths;
    const lateral=fade(1.06,2.23,state.speed)*(.069+.034*fade(.15,.622,offset*(fore?-1:1))*fade(.026,.435,fold));
    foot.set(r.x+s*((fore?-.86:1.15)*lateral+.005*abs(lean))-.036*lean,0,r.z+offset);
    if(continuous&&leg.active){
      p1.copy(leg.anchor).applyMatrix4(inverse);
      if(lock&&state.speed<.159&&hypot(foot.x-p1.x,foot.z-p1.z)>.088){
        leg.settle=.231;
        leg.shift.copy(p1).sub(foot);
      }else if(lock){
        foot.x=p1.x;foot.z=p1.z;
      }else{
        leg.shift.copy(p1).sub(foot);
        leg.takeOff=recovery;
      }
    }
    if(leg.settle>0&&continuous){
      const t=1-leg.settle/.231,blend=1-fade(0,1,t);
      foot.x+=leg.shift.x*blend;foot.z+=leg.shift.z*blend;
      lift+=.067*sin(PI*t);
      leg.settle=max(0,leg.settle-dt);
      lock=leg.contact=false;
    }else if(continuous&&!lock){
      const blend=1-fade(leg.takeOff,min(1,leg.takeOff+.491),recovery);
      foot.x+=leg.shift.x*blend;foot.z+=leg.shift.z*blend;
    }else{
      leg.shift.set(0,0,0);
    }
    if(continuous&&dt>0&&!leg.active){
      // A rider can stop abruptly or cut across a gait transition. Complete
      // the airborne recovery with a bounded world velocity before planting.
      p1.copy(leg.previous).applyMatrix4(inverse);
      const d=hypot(foot.x-p1.x,foot.z-p1.z),rate=(2.1+1.92*state.speed)*dt;
      if(d>rate){
        foot.x=lerp(p1.x,foot.x,rate/d);
        foot.z=lerp(p1.z,foot.z,rate/d);
        lift=max(lift,min(.071,(d-rate)*.48));
      }
      const change=(1.86+.384*state.speed)*dt;
      lift=clip(lift,leg.lift-change,leg.lift+change);
      const rotation=(6.74+state.speed*1.211)*dt;
      toe=clip(toe,leg.toe-rotation,leg.toe+rotation);
      if(lift>.000001||d>rate||abs(toe)>.0001)lock=leg.contact=false;
    }
    if(!lock&&continuous&&state.speed>1.1){
      const other=legs[(fore?2:0)+(s>0?0:1)];
      p1.copy(other.previous).applyMatrix4(inverse);
      const dz=p1.z-foot.z;
      if(abs(dz)<.178){
        const space=sqrt(.178**2-dz**2);
        const target=fore?max(.082,min(s*foot.x,s*p1.x-space)):min(.31,max(s*foot.x,s*p1.x+space));
        foot.x+=clip(s*target-foot.x,-.046,.046);
      }
    }
    leg.previous.copy(foot).applyMatrix4(root.matrixWorld);
    leg.toe=toe;
    const h=sample(foot.x,foot.z);
    if(lock&&!leg.active)leg.anchor.copy(foot).applyMatrix4(root.matrixWorld);
    leg.active=lock;
    const pitch=tier?clip(-Math.atan2(sample(foot.x,foot.z+.068)-sample(foot.x,foot.z-.068),.136),-.59,.59):ground.pitch;
    const bank=tier>1?clip(Math.atan2(sample(foot.x+.052,foot.z)-sample(foot.x-.052,foot.z),.104),-.39,.39):ground.bank;
    hoof.setFromEuler(euler.set(pitch*(1-.843*fold)+toe,0,bank*(1-fold),'ZXY'));
    foot.y=h+lift;
    leg.floor=h;leg.lift=lift;
    // Raked pasterns rotate with the hoof in flight and yield under load.
    pastern.setFromEuler(euler.set(.718*toe+.204*pitch-.081*offset,0,.31*bank,'ZXY'));
    fetlock.copy(pivot[3]).sub(r).applyQuaternion(pastern).add(foot);
    const parent=absolute[fore?'rib':'croup'];
    hip.copy(pivot[0]).sub(rest[fore?'rib':'croup']).applyQuaternion(parent.q).add(parent.x);
    const reach=foot.z-r.z;
    if(fore){
      hip.z+=.151*reach+.021*fold;
      hip.y+=.018*fold-.033*reach;
      const scap=absolute.rib;
      v0.copy(rest[chain[0]]).sub(rest.rib).applyQuaternion(scap.q).add(scap.x);
      v0.z+=.097*reach;
      v1.copy(hip).sub(v0).normalize();
      spin.setFromUnitVectors(axis.copy(rest[jt[0]]).sub(rest[chain[0]]).normalize(),v1);
      put(chain[0],spin,v0,true);
    }else{
      hip.z+=.085*reach;hip.y+=.021*fold-.012*reach;
    }
    // On steep transitions, follow the planted hoof with the scapula instead
    // of stretching a straight cannon. Limit compression close to the barrel.
    const total=a+b+c;
    let d=hip.distanceTo(fetlock);
    const excess=d-(total-.007);
    if(excess>0){
      v0.copy(fetlock).sub(hip).normalize();
      hip.addScaledVector(v0,min(excess,.306));
      d=hip.distanceTo(fetlock);
    }
    const minDist=fore?.235:.316;
    if(d<minDist){
      hip.y+=minDist-d;d=hip.distanceTo(fetlock);
    }
    const flex=fore?.006+fold*(.062+.132*swing)*clip(.724+.614*toe,.575,1.39):.064+fold*(.046+.021*swing);
    const k=clip(b+c-flex,max(abs(d-a)+.001,abs(b-c)+.006),min(d+a-.001,b+c-.001));
    solvePoint(joint,hip,fetlock,a,k,fore?-1:1);
    solvePoint(knee,joint,fetlock,b,c,fore?1:-1);
    const links=[hip,joint,knee,fetlock,foot];
    for(let i=0;i<4;i++){
      v0.copy(links[i+1]).sub(links[i]).normalize();
      aim.setFromUnitVectors(dirs[i],v0);
      put(jt[i],aim,links[i],true);
    }
    put(jt[4],hoof,foot,true);
    leg.reach=reach;
  }
  const body=vec(),tie=vec(),bit=vec(),hand=vec(),tip=vec(),floor={pitch:0,bank:0};
  const state={speed:0,phase:0,walk:0,trot:0,gallop:0,duty:1,stride:0,lean:0};
  let lastTravel=NaN,phase=0,banking=0;
  function update(t,dt,travel,speed,turn,detail,terrain,cycle){
    t=Number.isFinite(t)?t:0;dt=clip(dt||0,0,.18);
    const v=clip(abs(speed||0),0,13),u=clip(turn||0,-1,1),tier=detail==null?2:detail;
    const moving=fade(.113,.89,v),trot=fade(1.95,3.62,v),gal=fade(4.79,7.54,v);
    state.speed=v;
    const stride=lerp(lerp(1.508+.136*v,1.628+.334*v,trot),1.656+.368*v,gal)*lerp(.49,1,moving);
    const duty=lerp(lerp(.628,.418,trot),min(.321,1.085/stride),gal);
    walk=typeof terrain==='function'?terrain:null;
    root.updateWorldMatrix(true,false);
    inverse.copy(root.matrixWorld).invert();
    const dist=Number.isFinite(travel)?travel:0;
    const first=!Number.isFinite(lastTravel),step=first?0:dist-lastTravel;
    const here=p1.setFromMatrixPosition(root.matrixWorld);
    const displacement=here.distanceTo(previous);
    const reset=first||abs(step)>1.5||displacement>1.66||dt>.169||abs(step)>.168+dt*17.67;
    if(cycle!==undefined)phase=frac(cycle);
    else if(reset)phase=frac(dist/stride+.031*index);
    else phase=frac(phase+step/stride);
    const locking=cycle===undefined&&!reset&&(abs(step)<1e-6?displacement<.003:displacement>abs(step)*.39&&displacement<abs(step)*1.67+.009);
    if(!locking)for(const limb of legs){limb.active=false;limb.early=1;limb.settle=0;}
    lastTravel=dist;previous.copy(here);
    held=reset?goal:lerp(held,goal,1-exp(-11*dt));
    const Z=.635,X=.176;
    const fl=sample(X,Z),fr=sample(-X,Z),hl=sample(X,-Z),hr=sample(-X,-Z);
    floor.pitch=clip(-Math.atan2((fl+fr-hl-hr)*.5,2*Z),-.612,.612);
    floor.bank=clip(Math.atan2((fl+hl-fr-hr)*.5,2*X),-.38,.38);
    const floorY=clip((fl+fr+hl+hr)*.25,-.476,.476);
    const turnTarget=u*(.017+.168*fade(.59,10.6,v));
    banking=reset||cycle!==undefined?turnTarget:lerp(banking,turnTarget,1-exp(-9.1*dt));
    const a=TAU*phase,breathe=sin(t*1.716+index*.898),walkBeat=sin(a*2-.87),sway=sin(a+.23);
    const surge=-cos(a+.427),toeBeat=cos(a*2+.632);
    const bob=moving*lerp(walkBeat*lerp(.013,.045,trot),surge*.064-.018*cos(a*2-.314),gal);
    const pitch=moving*lerp(.017*toeBeat,.085*sin(a+.448),gal);
    const lateral=moving*lerp(.027,.011,trot)*sway-.185*banking;
    body.copy(rest.torso);
    body.x+=lateral;
    body.y+=floorY+bob+.0056*breathe-.016*gal;
    body.z+=.011*moving*toeBeat;
    angle('torso',floor.pitch+pitch,.017*moving*sway+.131*banking,.55*floor.bank-banking+.015*sway*moving,body);
    angle('rib',.006*breathe-.013*moving*toeBeat,.009*sway*moving,.013*moving*cos(a));
    angle('croup',-.006*breathe+.032*moving*lerp(sway,cos(a-.44),gal),-.027*moving*sway,-.017*moving*cos(a));
    angle('saddle',.006*breathe,.0,-.004*toeBeat*moving);
    adjust.copy(rest.grasp);adjust.z-=.062*(1-held);adjust.y-=.199*(1-held);
    if(index){
      adjust.z+=(design.ivoryGrip.gripL[2]-design.anchors.gripL[2])*held;
      adjust.y+=(design.ivoryGrip.gripL[1]-design.anchors.gripL[1])*held;
    }
    adjust.sub(rest.saddle).applyQuaternion(absolute.saddle.q).add(absolute.saddle.x);
    angle('grasp',0,0,0,adjust);
    angle('neck',.023*sin(t*1.429+index)+moving*lerp(.051*sin(2*a+.85),.131*cos(a),gal)+.076*gal,.231*banking+.027*sway*moving,.018*sin(t*1.06));
    angle('crest',.011*breathe+.026*gal-.032*moving*toeBeat,.32*banking+.01*sin(t*2),-.004*breathe);
    const idle=1-moving;
    angle('poll',.026*sin(1.322*t+.97)+.041*moving*lerp(walkBeat,sin(a-.92),gal)-.038*gal,.059*idle*sin(t*.973+index*.81)+.58*banking,.024*sin(t*.881+3*index));
    angle('muzzle',.005*sin(t*2.9)+.009*idle*Math.pow(max(0,cos(t*.991)),5),0,0);
    const toss=moving*(.064+.107*gal);
    angle('tail',.097+.258*moving+.271*gal+toss*sin(a+.696),.088+.089*sin(t*2.056)+.084*banking,.116*sin(t*.747));
    angle('tailMid',.063+.16*gal+toss*sin(a-.336),.168*sin(t*1.971-.611),.067*sin(t*1.261-.418));
    angle('tailEnd',.082*gal+toss*sin(a-1.329),.178*sin(t*2.345-1.157),.144*sin(t*1.543-.941));
    for(const [i,id] of ['maneA','maneB','maneC'].entries()){
      const w=.026*sin(t*1.33+i*.747)+.11*moving*sin(2*a+i*.836);
      angle(id,-.46*w+.083*gal,.27*w,.646*w);
    }
    angle('forelock',.049*sin(t*1.97)+.117*moving*sin(a*2-.897),.047*sin(t*2.403),.019*sway*moving);
    for(const s of [1,-1]){
      const v=s>0?'L':'R';
      adjust.copy(rest['stirrup'+v]);adjust.y=stirrupHeight;
      adjust.sub(rest.saddle).applyQuaternion(absolute.saddle.q).add(absolute.saddle.x);
      angle('stirrup'+v,0,0,0,adjust);
      const flick=Math.pow(max(0,cos(t*1.72+index*.87+s*.731)),31);
      const blink=Math.pow(max(0,cos(t*1.55+.98*index)),302);
      angle('ear'+v,.074*sin(t*2.01+s)-.345*flick-.229*gal,.127*s*sin(t*1.57+s),s*(.047+.158*flick));
      adjust.copy(rest['lid'+v]).sub(rest.poll);
      adjust.y-=.0426*blink;adjust.x+=.0046*s*blink;adjust.z+=.0024*blink;
      adjust.applyQuaternion(absolute.poll.q).add(absolute.poll.x);
      angle('lid'+v,0,0,0,adjust);
      angle('fringe'+v,.108*moving*toeBeat+.294*gal,0,.03*s+.084*moving*sway);
      const head=absolute.poll,saddle=absolute.saddle;
      bit.set(s*.116,1.481,1.279).sub(rest.poll).applyQuaternion(head.q).add(head.x);
      hand.set(...design.anchors['grip'+v]).sub(rest.saddle).applyQuaternion(saddle.q).add(saddle.x);
      hand.add(absolute.grasp.x).sub(absolute.saddle.x).sub(adjust.copy(rest.grasp).sub(rest.saddle).applyQuaternion(saddle.q));
      tip.set(s*.116,1.481,1.279).lerp(vec(...design.anchors['grip'+v]),.5);
      tie.copy(rest['strap'+v]).sub(tip).applyQuaternion(saddle.q).add(bit.lerp(hand,.5));
      tie.y-=.012*toeBeat*moving;
      angle('strap'+v,0,0,0,tie);
    }
    for(const leg of legs){
      const {fore,s}=leg;
      const lag=fore?(s>0?0:lerp(.5,.174,gal)):(s>0?lerp(lerp(.25,.5,trot),.355,gal):lerp(lerp(-.25,0,trot),.489,gal));
      const tick=abs(step/stride);
      if(!locking||!moving||!Number.isFinite(leg.lag))leg.lag=lag;
      else leg.lag+=clip(lag-leg.lag,-.738*tick,.83*tick);
      const p=frac(phase+leg.lag);
      // An accelerating body may reach the limit of a planted leg before
      // the nominal stance ends. Begin the recovery early and carry forward
      // the measured release point until the swinging hoof catches its arc.
      if(p<leg.phase-.5||!moving)leg.early=1;
      if(leg.active&&locking&&moving){
        p1.copy(leg.anchor).applyMatrix4(inverse);
        if(abs(p1.z-leg.r.z)>.696||abs(p1.x-leg.r.x)>.261)leg.early=min(leg.early,p-.0001);
      }
      const boundary=min(duty,leg.early),support=p<=boundary||!moving;
      const t0=sat((p-boundary)/(1-boundary));
      const smooth=t0*t0*(3-2*t0+(1.936+1.506*gal)*(1-t0)*(1-t0)*(1-2*t0));
      const fold=moving*Math.pow(max(0,sin(PI*t0)),1.157);
      // The stance derivative is exactly -1 metre per metre of travel.
      const dz=(duty*.5-p+smooth)*stride*moving;
      const dk=gal*(fore?.044:-.061)*moving;
      const h=lerp(lerp(fore?.153:.136,fore?.232:.201,trot),fore?.439:.369,gal);
      const lift=h*fold*(1+.213*sin(t0*TAU));
      const toe=fold*(lerp(.513,1.03,gal)+lerp(.453,.916,gal)*sin(t0*TAU+.683));
      leg.phase=p;leg.contact=support;
      solveLeg(leg,dz+dk,lift,fold,gal,toe,support&&(locking||reset),banking,floor,tier,t0,locking,dt);
    }
    Object.assign(state,{speed:v,phase,walk:moving*(1-trot),trot:trot*(1-gal),gallop:gal,duty,stride,lean:banking});
    root.updateWorldMatrix(true,true);
  }
  update(0,0,0,0,0,2,null,0);
  lastTravel=NaN;
  return {root,bones,rig,skeleton,feet,legs,state,update,setStirrups,setRidden,...attach};
}


  function library(T) {
    if(groups.has(T))return groups.get(T);
    const cache=new Map(),surfaceBytes=[];
    function geometry(index,lod) {
      const key=index*2+lod;
      if(cache.has(key))return cache.get(key);
      const entry=encoded[index][lod];
      const body=surfaceBytes[lod]||(surfaceBytes[lod]=unpack(encoded[0][lod].skin));
      const coat=index?unpack(entry.coat):null,tack=unpack(entry.tack);
      const bodyView=new DataView(body.buffer),tackView=new DataView(tack.buffer);
      const n=bodyView.getUint32(0,true)+tackView.getUint32(0,true);
      const count=bodyView.getUint32(4,true)+tackView.getUint32(4,true);
      const p=new Float32Array(3*n), uv=new Uint16Array(2*n);
      const normal=new Int8Array(3*n), color=new Float32Array(3*n);
      const ids=n>65535?new Uint32Array(count):new Uint16Array(count);
      const skinIndex=new Uint8Array(4*n),skinWeight=new Uint8Array(4*n);
      let base=0,cursor=0;
      function append(data,view,shade) {
        const length=view.getUint32(0,true),total=view.getUint32(4,true);
        for(let i=0; i<length; ++i) {
          const at=12+i,k=base+i;
          for(let j=0; j<3; ++j) {
            const off=at+2*j*length;
            p[k*3+j]=((data[off] | data[off+length]<<8)<<16>>16)/12000;
            normal[k*3+j]=data[at+(10+j)*length];
            color[k*3+j]=linear[shade?shade[i+j*length]:data[at+(13+j)*length]];
          }
          uv[k*2]=data[at+length*6] | data[at+length*7]<<8;
          uv[k*2+1]=data[at+length*8] | data[at+length*9]<<8;
          for(let j=0;j<4;++j) {
            skinIndex[k*4+j]=data[at+(16+j)*length];
            skinWeight[k*4+j]=data[at+(20+j)*length];
          }
        }
        for(let i=0,a=0; i<total; ++i) {
          const k=12+24*length+i;
          const v=data[k] | data[k+total]<<8 | data[k+total*2]<<16 | data[k+total*3]<<24;
          a+=(v>>>1)^-(v&1);
          ids[cursor++]=base+a;
        }
        base+=length;
      }
      append(body,bodyView,coat);append(tack,tackView,null);
      const g=new T.BufferGeometry();
      g.name='YunAn / '+(index?'ivory':'midnight')+(lod?' / far':' / close');
      g.setAttribute('position',new T.BufferAttribute(p,3));
      g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
      g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
      g.setAttribute('color',new T.BufferAttribute(color,3));
      g.setAttribute('skinIndex',new T.BufferAttribute(skinIndex,4));
      g.setAttribute('skinWeight',new T.BufferAttribute(skinWeight,4,true));
      g.setIndex(new T.BufferAttribute(ids,1));
      g.computeBoundingBox();g.computeBoundingSphere();
      cache.set(key,g);
      return g;
    }
    const coat=new T.MeshStandardMaterial({
      name:'YunAn / coat, embroidered silk and polished leather',
      vertexColors:true,roughness:.63,metalness:.051,side:T.DoubleSide
    });
    function texture(key,srgb=false) {
      return new Promise(resolve=>{
        if(typeof Image==='undefined'){resolve(null);return;}
        const image=new Image();
        image.onload=()=>{
          const t=new T.Texture(image);
          t.name='YunAn / '+key;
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
      coat.map=a;
      if(b){coat.normalMap=b;coat.normalScale.set(.619,.619);}
      if(c){coat.roughnessMap=coat.metalnessMap=c;coat.roughness=1;coat.metalness=.812;}
      coat.needsUpdate=true;
      return !!b&&!!c;
    });
    function create(index=0) {
      index=index===1?1:0;
      const o=equineRig(T,design,index);
      const mesh=new T.SkinnedMesh(geometry(index,0),coat);
      mesh.name=o.root.name+' / 云鞍';
      mesh.bind(o.skeleton,new T.Matrix4());
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.037,-.044),2.565);
      mesh.boundingBox=new T.Box3(new T.Vector3(-1.22,-1.422,-2.681),new T.Vector3(1.22,3.39,2.47));
      o.root.add(mesh);
      o.mesh=mesh;
      o.index=index;
      const drive=o.update;
      o.update=function(t,dt,travel,speed,turn,detail,walk) {
        const lod=detail===0?1:0;
        mesh.geometry=geometry(index,lod);
        drive(t,dt,travel,speed,turn,detail,walk);
      };
      return o;
    }
    const kit={ready,create};
    groups.set(T,kit);
    return kit;
  }
  root.FordSteeds=function(T,opt){return library(T);};
})(window);
