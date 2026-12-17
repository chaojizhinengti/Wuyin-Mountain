/* 雾隐山 · 听潮溪 / Local meshes, pigment sheet and continuous poses. */
(function(host){
'use strict';
const forms={"stag":{"n":5690,"faces":10868,"bone":[{"name":"body","parent":-1,"p":[0,0.806,0],"tip":[0.38,0.838,0]},{"name":"chest","parent":0,"p":[0.1,0.815,0],"tip":[0.415,0.873,0]},{"name":"neck","parent":1,"p":[0.415,0.873,0],"tip":[0.563,1.147,0]},{"name":"nape","parent":2,"p":[0.563,1.147,0],"tip":[0.664,1.347,0]},{"name":"head","parent":3,"p":[0.664,1.347,0],"tip":[0.988,1.181,0]},{"name":"tail","parent":0,"p":[-0.568,0.942,0],"tip":[-0.718,0.814,0]},{"name":"earR","parent":4,"p":[0.618,1.394,0.064],"tip":[0.558,1.562,0.208]},{"name":"FRa","parent":1,"p":[0.344,0.837,0.116],"tip":[0.274,0.598,0.123]},{"name":"FRb","parent":7,"p":[0.274,0.598,0.123],"tip":[0.375,0.327,0.116]},{"name":"FRc","parent":8,"p":[0.375,0.327,0.116],"tip":[0.346,0.121,0.12]},{"name":"FRp","parent":9,"p":[0.346,0.121,0.12],"tip":[0.389,0.032,0.119]},{"name":"HRa","parent":0,"p":[-0.398,0.861,0.116],"tip":[-0.261,0.574,0.122]},{"name":"HRb","parent":11,"p":[-0.261,0.574,0.122],"tip":[-0.489,0.335,0.125]},{"name":"HRc","parent":12,"p":[-0.489,0.335,0.125],"tip":[-0.451,0.121,0.118]},{"name":"HRp","parent":13,"p":[-0.451,0.121,0.118],"tip":[-0.409,0.033,0.119]},{"name":"earL","parent":4,"p":[0.618,1.394,-0.064],"tip":[0.558,1.562,-0.208]},{"name":"FLa","parent":1,"p":[0.344,0.837,-0.116],"tip":[0.274,0.598,-0.123]},{"name":"FLb","parent":16,"p":[0.274,0.598,-0.123],"tip":[0.375,0.327,-0.116]},{"name":"FLc","parent":17,"p":[0.375,0.327,-0.116],"tip":[0.346,0.121,-0.12]},{"name":"FLp","parent":18,"p":[0.346,0.121,-0.12],"tip":[0.389,0.032,-0.119]},{"name":"HLa","parent":0,"p":[-0.398,0.861,-0.116],"tip":[-0.261,0.574,-0.122]},{"name":"HLb","parent":20,"p":[-0.261,0.574,-0.122],"tip":[-0.489,0.335,-0.125]},{"name":"HLc","parent":21,"p":[-0.489,0.335,-0.125],"tip":[-0.451,0.121,-0.118]},{"name":"HLp","parent":22,"p":[-0.451,0.121,-0.118],"tip":[-0.409,0.033,-0.119]}],"morph":false,"mesh":"@asset(wildlife/01-mesh.bin)","portrait":{"n":45956,"faces":62424,"offset":0,"stride":25,"bytes":1523444}},"hind":{"n":4314,"faces":8228,"bone":[{"name":"body","parent":-1,"p":[0,0.806,0],"tip":[0.38,0.838,0]},{"name":"chest","parent":0,"p":[0.1,0.815,0],"tip":[0.415,0.873,0]},{"name":"neck","parent":1,"p":[0.415,0.873,0],"tip":[0.563,1.147,0]},{"name":"nape","parent":2,"p":[0.563,1.147,0],"tip":[0.664,1.347,0]},{"name":"head","parent":3,"p":[0.664,1.347,0],"tip":[0.988,1.181,0]},{"name":"tail","parent":0,"p":[-0.568,0.942,0],"tip":[-0.718,0.814,0]},{"name":"earR","parent":4,"p":[0.618,1.394,0.064],"tip":[0.558,1.562,0.208]},{"name":"FRa","parent":1,"p":[0.344,0.837,0.116],"tip":[0.274,0.598,0.123]},{"name":"FRb","parent":7,"p":[0.274,0.598,0.123],"tip":[0.375,0.327,0.116]},{"name":"FRc","parent":8,"p":[0.375,0.327,0.116],"tip":[0.346,0.121,0.12]},{"name":"FRp","parent":9,"p":[0.346,0.121,0.12],"tip":[0.389,0.032,0.119]},{"name":"HRa","parent":0,"p":[-0.398,0.861,0.116],"tip":[-0.261,0.574,0.122]},{"name":"HRb","parent":11,"p":[-0.261,0.574,0.122],"tip":[-0.489,0.335,0.125]},{"name":"HRc","parent":12,"p":[-0.489,0.335,0.125],"tip":[-0.451,0.121,0.118]},{"name":"HRp","parent":13,"p":[-0.451,0.121,0.118],"tip":[-0.409,0.033,0.119]},{"name":"earL","parent":4,"p":[0.618,1.394,-0.064],"tip":[0.558,1.562,-0.208]},{"name":"FLa","parent":1,"p":[0.344,0.837,-0.116],"tip":[0.274,0.598,-0.123]},{"name":"FLb","parent":16,"p":[0.274,0.598,-0.123],"tip":[0.375,0.327,-0.116]},{"name":"FLc","parent":17,"p":[0.375,0.327,-0.116],"tip":[0.346,0.121,-0.12]},{"name":"FLp","parent":18,"p":[0.346,0.121,-0.12],"tip":[0.389,0.032,-0.119]},{"name":"HLa","parent":0,"p":[-0.398,0.861,-0.116],"tip":[-0.261,0.574,-0.122]},{"name":"HLb","parent":20,"p":[-0.261,0.574,-0.122],"tip":[-0.489,0.335,-0.125]},{"name":"HLc","parent":21,"p":[-0.489,0.335,-0.125],"tip":[-0.451,0.121,-0.118]},{"name":"HLp","parent":22,"p":[-0.451,0.121,-0.118],"tip":[-0.409,0.033,-0.119]}],"morph":false,"mesh":"@asset(wildlife/02-mesh.bin)","portrait":{"n":38069,"faces":47573,"offset":1523444,"stride":25,"bytes":1237163}},"crane":{"n":3644,"faces":5312,"bone":[{"name":"body","parent":-1,"p":[0,0.763,0],"tip":[0.208,0.766,0]},{"name":"neck0","parent":0,"p":[0.208,0.766,0],"tip":[0.312,0.975,0]},{"name":"neck1","parent":1,"p":[0.312,0.975,0],"tip":[0.246,1.241,0]},{"name":"neck2","parent":2,"p":[0.246,1.241,0],"tip":[0.36,1.423,0]},{"name":"head","parent":3,"p":[0.36,1.423,0],"tip":[0.595,1.401,0]},{"name":"rudder","parent":0,"p":[-0.185,0.76,0],"tip":[-0.457,0.694,0]},{"name":"thighR","parent":0,"p":[-0.033,0.731,0.054],"tip":[-0.108,0.365,0.069]},{"name":"tarsusR","parent":6,"p":[-0.108,0.365,0.069],"tip":[0.036,0.034,0.069]},{"name":"toesR","parent":7,"p":[0.036,0.034,0.069],"tip":[0.188,0.013,0.069]},{"name":"wingR","parent":0,"p":[0.088,0.817,0.116],"tip":[-0.064,0.855,0.453]},{"name":"ulnaR","parent":9,"p":[-0.064,0.855,0.453],"tip":[0.094,0.854,0.745]},{"name":"handR","parent":10,"p":[0.094,0.854,0.745],"tip":[0.135,0.804,1.236]},{"name":"thighL","parent":0,"p":[-0.033,0.731,-0.054],"tip":[-0.108,0.365,-0.069]},{"name":"tarsusL","parent":12,"p":[-0.108,0.365,-0.069],"tip":[0.036,0.034,-0.069]},{"name":"toesL","parent":13,"p":[0.036,0.034,-0.069],"tip":[0.188,0.013,-0.069]},{"name":"wingL","parent":0,"p":[0.088,0.817,-0.116],"tip":[-0.064,0.855,-0.453]},{"name":"ulnaL","parent":15,"p":[-0.064,0.855,-0.453],"tip":[0.094,0.854,-0.745]},{"name":"handL","parent":16,"p":[0.094,0.854,-0.745],"tip":[0.135,0.804,-1.236]}],"morph":true,"mesh":"@asset(wildlife/03-mesh.bin)","portrait":{"n":30326,"faces":49712,"offset":2760607,"stride":29,"bytes":1177726}},"koi":{"n":874,"faces":1524,"bone":[{"name":"body","parent":-1,"p":[0.09,0,0],"tip":[0.326,0.0,0]},{"name":"mid","parent":0,"p":[0.083,0,0],"tip":[-0.114,0.006,0]},{"name":"tail","parent":1,"p":[-0.114,0.006,0],"tip":[-0.243,0.002,0]},{"name":"caudal","parent":2,"p":[-0.243,0.002,0],"tip":[-0.392,0.012,0]},{"name":"finR","parent":0,"p":[0.187,-0.033,0.069],"tip":[0.076,-0.062,0.16]},{"name":"finL","parent":0,"p":[0.187,-0.033,-0.069],"tip":[0.076,-0.062,-0.16]}],"morph":false,"mesh":"@asset(wildlife/04-mesh.bin)","portrait":{"n":23182,"faces":36180,"offset":3938333,"stride":20,"bytes":680720}}};
const pelt='data:image/webp;base64,@asset(wildlife/05-pelt.webp)';
// Continuous pose functions shared by the Blender action baker and runtime.
// Rotations are local deltas in game axes, xyz radians. Position units are metres.
function riverMotion(rig) {
 'use strict';
 const {sin,cos,sqrt,hypot,atan2,acos,PI}=Math,TAU=2*PI;
 const sat=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+t*(b-a);
 function smooth(a,b,x){let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
 const safeAcos=x=>acos(Math.max(-1,Math.min(1,x)));
 const diff=(a,b)=>atan2(sin(a-b),cos(a-b));
 const turn=(a,b)=>atan2(b[1]-a[1],b[0]-a[0]);
 const len=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
 const joint={},angle={};
 for(let b of rig.bone){joint[b.name]=b.p;angle[b.name]=[0,0,0]}
 const pose={angle,lift:0,fold:0,feet:[],reachError:0};
 function rot(name,x=0,y=0,z=0){let a=angle[name];a[0]=x;a[1]=y;a[2]=z}
 const limbs=[];
 if(joint.FRa){
  for(let sign of [-1,1])for(let front of [false,true]){
   const name=(front?'F':'H')+(sign===1?'R':'L');
   const a=joint[name+'a'],b=joint[name+'b'],c=joint[name+'c'],p=joint[name+'p'];
   const ab=len(a,b),bc=len(b,c),cp=len(c,p);
   limbs.push({name,sign,front,a,b,c,p,ab,bc,cp,L:ab+bc+cp,
    aa:turn(a,b),ba:turn(b,c),ca:turn(c,p),toe:(front?.389:-.409)-p[0]})
  }
 }
 const flat=()=>0;
 const period=speed=>mix(1.044,.372,smooth(.23,4.73,speed));
 function deer(o){
  const time=o.time,phase=o.phase||0,speed=Math.max(0,o.speed||0),h=o.ground||flat;
  const body=o.body,curve=body?.turn||0;
  const pivot=smooth(.43,2.64,Math.abs(curve));
  const active=Math.max(smooth(.015,.36,speed),.82*pivot),run=smooth(1.08,3.64,speed),gait=phase*TAU;
  const fx=cos(body?.heading||0),fz=sin(body?.heading||0);
  const dt=body?time-(body.footTime??-1e7):0;
  // Photo mode can render many views at one simulation time. Retain the
  // posed limbs as well as the anchor history throughout a paused exposure.
  if(body){
     if(dt===0&&body.poseX===body.x&&body.poseZ===body.z&&body.poseHeading===body.heading)return pose;
     body.footTime=time;body.poseX=body.x;body.poseZ=body.z;body.poseHeading=body.heading
  }
  const graze=(o.graze||0)*(1-active),alert=o.alert||0;
  const gaze=(o.gaze||0)*(1-.66*active),breath=sin(time*2.492);
  let beta=atan2(h(.39,0)-h(-.41,0),.8);
  beta=Math.max(-.389,Math.min(.389,beta));
  beta+=active*(.014*sin(gait*2+.23)+run*.068*sin(gait-1.16))-.048*graze;
  const rootY=.806;
  let lift=.002*breath-.009-.024*graze+active*(-.027+.012*cos(gait*2+.76)+run*(.041*cos(gait+1.47)-.012));
  const cb=cos(beta),sb=sin(beta);
  const stride=Math.min(2.39,speed*period(speed));
  const duty=Math.min(mix(.65,.245,run),.537/(stride+.0001));
  pose.feet.length=0;pose.reachError=0;
  // Position each foot in the local terrain frame. During stance the horizontal
  // component travels exactly opposite the body at the current gait speed.
  for(const leg of limbs){
   const {a,p,sign,front,toe}=leg;
   const start=mix((sign>0?.5:0)+(front?.233:0),(sign>0?.121:.009)+(front?.451:0),run);
   const u=(phase-start+2)%1,air=u>duty?sat((u-duty)/(1-duty)):0;
   const arch=sin(air*PI)**1.53;
   let dx=(u<duty?(.5*duty-u):duty*(smooth(0,1,air)-.5)-.29*(1-duty)*air*(1-air)*(1-2*air))*stride;
   dx+=graze*(front?.097*sign:-.031*sign);
   let step=active*arch*(.098+.158*run);
   const neutral=p[0]+toe;
   let forward=neutral+dx,lateral=p[2];
   // Editor actions remain in-place. In the live scene each planted hoof
   // remembers its last world position through turns, changes of gait and
   // short pauses. A resetting hoof actually steps, rather than sliding.
   if(body){
      const id=pose.feet.length;
      const lock=body.stance[id]||(body.stance[id]={x:0,z:0,height:0,reset:0});
      if(dt>0&&dt<.14&&lock.valid){
         const ux=(lock.x-body.x)/body.scale,uz=(lock.z-body.z)/body.scale;
         const x=fx*ux+fz*uz,z=fx*uz-fz*ux;
         const error=hypot(forward-x,lateral-z);
         const nearLimit=Math.abs(x-neutral)>.273||Math.abs(z-p[2])>.115;
         const stopped=active<.075&&error>.051;
         if(lock.height<.00045&&step<.00045&&lock.reset<=0){
            if(!nearLimit&&!stopped){
               forward=x;lateral=z;step=0;
            }else{
               lock.duration=stopped?.197:.109;lock.reset=lock.duration
            }
         }
         if(lock.reset>0){
            const q=Math.min(1,dt/lock.reset);
            forward=x+(forward-x)*q;lateral=z+(lateral-z)*q;
            lock.reset=Math.max(0,lock.reset-dt);
            step=Math.max(step,.043*sin(PI*lock.reset/lock.duration));
         }
         const move=hypot(forward-x,lateral-z),rate=dt*(1.41+3.42*speed+.57*Math.abs(curve));
         if(move>rate){
            forward=x+(forward-x)*rate/move;lateral=z+(lateral-z)*rate/move;
         }
         dx=Math.max(-.318,Math.min(.318,forward-neutral));forward=neutral+dx;
         lateral=p[2]+Math.max(-.157,Math.min(.157,lateral-p[2]));
         if(Math.abs(step-lock.height)>4.91*dt)step=lock.height+Math.sign(step-lock.height)*4.91*dt;
      }else lock.reset=0;
      lock.valid=true;lock.height=step;
      lock.x=body.x+body.scale*(fx*forward-fz*lateral);
      lock.z=body.z+body.scale*(fz*forward+fx*lateral);
   }
   const ankleAngle=-active*arch*mix(.61,.973,run)*(1.3-air*1.59);
   const tx=leg.tx=forward-toe*cos(ankleAngle)-p[1]*sin(ankleAngle);
   const surface=h(forward,lateral)+step;
   const ty=leg.ty=surface+p[1]*cos(ankleAngle)-toe*sin(ankleAngle);
   leg.lateral=lateral;leg.forward=forward;leg.surface=surface;
   const ax=leg.ax=cb*a[0]-sb*(a[1]-rootY),ay=leg.ay=rootY+sb*a[0]+cb*(a[1]-rootY);
   const reachable=sqrt(Math.max(.09,(leg.L-.004)**2-(ax-tx)**2));
   lift=Math.min(lift,ty+reachable-ay-(body?.017:0));
   leg.dx=dx;leg.swing=arch;leg.footPitch=ankleAngle;
   pose.feet.push([forward,surface,lateral,step])
  }
  lift=Math.max(body?-.382:-.179,lift);
  pose.lift=lift;
  rot('body',0,0,beta);
  rot('chest',0,body?0:.009*active*sin(gait),0);
  // Analytic inverse kinematics. Constrain the proximal arc first, then choose
  // opposing solutions of the remaining triangle for a carpus versus a hock.
  for(const l of limbs){
   const {name,ax,front,ab,bc,cp,aa,ba,ca}=l;
   const ay=l.ay+lift;
   let tx=l.tx,ty=l.ty,roll=0;
   if(body){
      const ox=l.forward-ax,oy=l.surface-ay;
      const y=cb*oy-sb*ox,z=l.lateral-l.a[2],rest=l.p[2]-l.a[2];
      const flatY=-sqrt(Math.max(.001,y*y+z*z-rest*rest));
      roll=atan2(rest,-flatY)-atan2(z,-y);
      tx-=sb*(flatY-y);ty+=cb*(flatY-y);
   }
   const dist=hypot(tx-ax,ty-ay),heading=atan2(ty-ay,tx-ax);
   const range=safeAcos((ab*ab+dist*dist-(bc+cp-.0015)**2)/(2*ab*dist));
   const wish=aa+l.dx*2.06+beta*.27+l.swing*(front?.31:.22);
   let offset=diff(wish,heading);
   if(body){
      // Tight folds at the peak of a gallop need a minimum elbow angle
      // as well as a maximum reach. This excludes the inner dead zone.
      const minimum=Math.abs(bc-cp)+.003;
      const inner=safeAcos((ab*ab+dist*dist-minimum*minimum)/(2*ab*dist));
      if(inner>0&&Math.abs(offset)<inner)offset=offset>=0?inner:-inner;
   }
   const A=heading+Math.max(-range,Math.min(range,offset));
   const ex=ax+ab*cos(A),ey=ay+ab*sin(A);
   const reach=hypot(tx-ex,ty-ey),bearing=atan2(ty-ey,tx-ex);
   const B=bearing+(front?1:-1)*safeAcos((bc*bc+reach*reach-cp*cp)/(2*bc*reach));
   const C=atan2(ty-ey-bc*sin(B),tx-ex-bc*cos(B));
   rot(name+'a',roll,0,diff(A-aa,beta));
   rot(name+'b',0,0,diff(B-ba,A-aa));
   rot(name+'c',0,0,diff(C-ca,B-ba));
   rot(name+'p',0,0,diff(l.footPitch,C-ca));
   pose.reachError=Math.max(pose.reachError,Math.max(0,reach-bc-cp,body?Math.abs(bc-cp)-reach:0))
  }
  const sniff=.011*sin(7.36*time)+.022*sin(2.9*time);
  const nod=active*(.045*cos(gait*2)+.088*run*sin(gait-.77));
  rot('neck',0,gaze*.21,.022*breath+.082*alert-.147*active-1.924*graze+nod*.56);
  rot('nape',0,gaze*.164,.022*sin(2.44*time-.92)+.028*alert-.13*run-.391*graze+nod*.51);
  rot('head',.015*sin(time*1.82),gaze*.665,sniff+.137*active+.097*run+1.584*graze-.576*nod-.63*beta);
  for(let s of [-1,1]){
   const flick=Math.exp(-((sin(time*(s>0?1.57:1.331)+1.3*s))**2)*97)*sin(time*21.8+s);
   rot('ear'+(s===1?'R':'L'),s*(.162-.357*alert+.21*active+.27*flick),s*(.196*alert-.41*run+.129*sin(time*2.32+s)+.69*flick),.1*sniff)
  }
  rot('tail',0,.139*sin(time*3.03)+.22*active*sin(gait*2+.27),-.33*alert-.49*active-.108*sin(4.29*time));
  return pose
 }
 function crane(o){
  const time=o.time,flight=o.flight||0,spread=o.spread??flight,probe=(o.probe||0)*(1-flight),watch=o.watch||0;
  const stroke=(o.stroke??time*1.42)*TAU,beat=o.beat??1,step=(o.phase||0)*TAU,pace=o.pace||0;
  pose.lift=(1-flight)*(-.016+.0041*sin(2.43*time)-.036*probe-.013*pace)+flight*.025*sin(stroke-.23);
  pose.fold=1-spread;
  rot('body',0,0,(1-flight)*(-.066*probe+.028*watch)+.033*flight*sin(stroke-.7));
  const sway=sin(time*1.696)*.045*(1-flight);
  rot('neck0',0,0,mix(sway-1.56*probe+.037*watch,-1.039+.024*sin(stroke+.52),flight));
  rot('neck1',0,0,mix(-.51*sway-1.17*probe,-.738+.009*cos(stroke),flight));
  rot('neck2',0,0,mix(-.031+.713*probe+.033*watch,.859-.03*cos(stroke),flight));
  rot('head',0,(o.gaze||0)*.91*(1-.74*flight),mix(-.077+.986*probe-.071*watch+.054*sin(time*2.64),.899-.024*sin(stroke),flight));
  rot('rudder',.112*flight*sin(stroke-.53),-.17*(o.bank||0),-.096*flight*cos(stroke-.36));
  for(let s of [-1,1]){
   const sd=s===1?'R':'L';
   const wing=spread*(.055+beat*(.951*sin(stroke)-.053*sin(stroke*2-.43)));
   const elbow=spread*(.021+beat*.231*sin(stroke-1.13));
   const hand=spread*(-.064+beat*.336*sin(stroke-1.98));
   rot('wing'+sd,-s*wing,s*spread*(.077+.031*cos(stroke)),0);
   rot('ulna'+sd,-s*elbow,s*spread*(-.073+.061*sin(stroke-.46)),0);
   rot('hand'+sd,-s*hand,s*spread*(.051+.131*cos(stroke-.57)),0);
   const footPhase=step+(s>0?PI:0);
   const rise=Math.max(0,sin(footPhase))*.076*pace;
   const thigh=joint['thigh'+sd],hock=joint['tarsus'+sd],foot=joint['toes'+sd];
   const a=len(thigh,hock),b=len(hock,foot),dx=foot[0]-thigh[0]-.108*pace*cos(footPhase);
   const dy=foot[1]-thigh[1]+rise-pose.lift,d=hypot(dx,dy);
   const ang=Math.atan2(dy,dx)-safeAcos((a*a+d*d-b*b)/(2*a*d));
   const A=ang-turn(thigh,hock),B=atan2(dy-a*sin(ang),dx-a*cos(ang))-turn(hock,foot);
   rot('thigh'+sd,0,0,mix(A,-1.214+.035*s,flight));
   rot('tarsus'+sd,0,0,mix(B-A,-.731+.031*sin(stroke-.74),flight));
   rot('toes'+sd,0,0,mix(-B,-1.073+.043*sin(stroke+.8),flight))
  }
  return pose
 }
 function koi(o){
  const t=o.time,a=(o.phase??t*1.7)*TAU,s=.71+.37*(o.surge||0);
  rot('body',.036*sin(a*.5),.098*sin(a),.017*sin(a*.5-.42));
  rot('mid',0,s*.278*sin(a-.84),0);
  rot('tail',0,s*.435*sin(a-1.82),.054*cos(a-.27));
  rot('caudal',0,s*.561*sin(a-2.78),.027*sin(a));
  rot('finR',.18+.31*sin(a*.54),.18*sin(a*.5),0);
  rot('finL',-.18-.31*sin(a*.54+.41),-.18*sin(a*.5+.16),0);
  return pose
 }
 return {deer,crane,koi,period,pose}
}
/* Inflate just once, before ready. Original gameplay meshes are immediately
   usable. A portrait swaps only geometry, retaining the water shader, all
   skin matrices, scene identity, pose and any active camera target. */
const collection='@asset(wildlife/06-collection.z)'
async function portraits(T){
 let zip
 if(typeof Uint8Array.fromBase64==='function')zip=Uint8Array.fromBase64(collection)
 else{
  const chars=atob(collection)
  zip=new Uint8Array(chars.length)
  for(let k=0;k<chars.length;k++)zip[k]=chars.charCodeAt(k)
 }
 const stream=new Blob([zip]).stream().pipeThrough(new DecompressionStream('deflate'))
 const raw=new Uint8Array(await new Response(stream).arrayBuffer())
 const models={}
 let cursor=0
 for(const kind of Object.keys(forms)){
  // Loading screens can remain responsive between the four mesh decodes.
  if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
  const record=forms[kind].portrait
  const {n,faces,stride,bytes,offset}=record
  if(offset!==cursor||bytes!==n*stride+faces*6)throw Error('Invalid portrait header '+kind)
  const output=new Uint8Array(bytes)
  const lens=[2,2,2,1,1,1,2,2,1,1,1,1,1,1,1]
  if(stride===25)lens.push(2,2,1)
  if(stride===29)lens.push(2,2,2,1,1,1)
  let col=0
  for(const length of lens){
    let v=0,q=col
    if(length===2){
     for(let j=0;j<n;j++){
      v=(v+raw[cursor+j]+(raw[cursor+n+j]<<8))&65535
      output[q]=v&255;output[q+1]=v>>8;q+=stride
     }
    }else{
     for(let j=0;j<n;j++){
      v=(v+raw[cursor+j])&255
      output[q]=v;q+=stride
     }
    }
    col+=length;cursor+=length*n
  }
  const hi=cursor+faces*3
  let a=0,dst=n*stride
  for(let i=0;i<faces;i++){
   a=(a+raw[cursor+i]+(raw[hi+i]<<8))&65535
   const b=(a+raw[cursor+faces+i]+(raw[hi+faces+i]<<8))&65535
   const c=(a+raw[cursor+faces*2+i]+(raw[hi+faces*2+i]<<8))&65535
   if(a>=n||b>=n||c>=n)throw Error('Portrait triangle outside mesh '+kind)
   output[dst++]=a&255;output[dst++]=a>>8
   output[dst++]=b&255;output[dst++]=b>>8
   output[dst++]=c&255;output[dst++]=c>>8
  }
  cursor+=6*faces
  if(cursor!==offset+bytes||dst!==bytes)throw Error('Portrait length mismatch '+kind)
  models[kind]=decode(T,kind,output)
  models[kind].userData.portrait=true
 }
 if(cursor!==raw.byteLength)throw Error('Portrait data has trailing bytes')
 return models
}

const {sin,cos,abs,sqrt,hypot,atan2,PI,floor,min,max}=Math,TAU=2*PI;
const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+t*(b-a);
function smooth(a,b,x){let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
function delta(angle){return atan2(sin(angle),cos(angle))}
const table=Float32Array.from({length:256},(_,n)=>(n/=255)<=.04045?n/12.92:((n+.055)/1.055)**2.4);
function decode(T,kind,expanded){
 const record=expanded?forms[kind].portrait:forms[kind],n=record.n,cervid=kind==='stag'||kind==='hind';
 let a=expanded
 if(!a){
  const bytes=atob(record.mesh);a=new Uint8Array(bytes.length)
  for(let i=0;i<bytes.length;i++)a[i]=bytes.charCodeAt(i)
 }
 const v=new DataView(a.buffer),g=new T.BufferGeometry();
 const p=new Float32Array(n*3),uv=new Float32Array(n*2),c=new Float32Array(n*3),normal=new Float32Array(n*3);
 const indices=new Uint16Array(n*4),weights=new Float32Array(n*4),gloss=new Float32Array(n),mantle=new Float32Array(n*3);
 const fold=forms[kind].morph?new Float32Array(n*3):null,foldN=forms[kind].morph?new Float32Array(n*3):null;
 let k=0;
 function vector(i,pos,norm){
  for(let j=0;j<3;j++){pos[3*i+j]=v.getInt16(k,true)/12000;k+=2}
  for(let j=0;j<3;j++)norm[3*i+j]=v.getInt8(k++)/127
 }
 for(let i=0;i<n;i++){
  vector(i,p,normal);
  uv[i*2]=v.getUint16(k,true)/65535;uv[i*2+1]=v.getUint16(k+2,true)/65535;k+=4;
  for(let j=0;j<3;j++)c[i*3+j]=table[a[k++]];
  indices[i*4]=a[k++];indices[i*4+1]=a[k++];
  weights[i*4+1]=a[k++]/255;weights[i*4]=1-weights[i*4+1];
  gloss[i]=a[k++]/255;
  if(cervid){
   mantle[i*3]=v.getUint16(k,true)/65535;mantle[i*3+1]=v.getUint16(k+2,true)/65535;
   mantle[i*3+2]=a[k+4]/255;k+=5
  }
  if(fold)vector(i,fold,foldN)
 }
 if(k+record.faces*6!==a.byteLength)throw Error('Invalid riverlife buffer '+kind);
 const tri=new Uint16Array(record.faces*3);
 for(let i=0;i<tri.length;i++,k+=2)tri[i]=v.getUint16(k,true);
 for(const [name,array,size] of [['position',p,3],['normal',normal,3],['uv',uv,2],['color',c,3],['skinIndex',indices,4],['skinWeight',weights,4],['gloss',gloss,1],['mantle',mantle,3]])
  g.setAttribute(name,new T.BufferAttribute(array,size));
 g.setIndex(new T.BufferAttribute(tri,1));
 if(fold){
  g.morphAttributes.position=[new T.BufferAttribute(fold,3)];
  g.morphAttributes.normal=[new T.BufferAttribute(foldN,3)];
  g.morphAttributes.position[0].name='resting';g.morphTargetsRelative=false
 }
 g.computeBoundingSphere();return g
}
function skin(T,texture,kind,tint,fade){
 const mat=new T.MeshStandardMaterial({map:texture,color:tint,vertexColors:true,roughness:.82,metalness:0,side:T.DoubleSide});
 mat.name='听潮溪 · '+kind;
 mat.customProgramCacheKey=()=> 'ford-riverlife-v3';
 mat.onBeforeCompile=s=>{
  s.uniforms.faunaFade=fade;
  s.vertexShader='attribute vec3 mantle;\nattribute float gloss;\nvarying vec3 vMantle;\nvarying float vGloss;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMantle=mantle; vGloss=gloss;');
  s.fragmentShader='uniform float faunaFade;\nvarying vec3 vMantle;\nvarying float vGloss;\n'+s.fragmentShader
   .replace('#include <map_fragment>',[
    'if(faunaFade<.999){',
    'vec3 fa=fract(gl_FragCoord.xyx*.1031); fa+=dot(fa,fa.yzx+33.33);',
    'if(fract((fa.x+fa.y)*fa.z)>faunaFade)discard;',
    '}',
    'vec3 fur=texture2D(map,vMapUv).rgb;',
    'fur=mix(fur,texture2D(map,vMantle.xy).rgb,vMantle.z);',
    'diffuseColor.rgb*=fur;'
   ].join('\n'))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-vGloss*.66,.125,.86);')
   .replace('#include <opaque_fragment>',[
    'float softRim=1.0-abs(dot(normal,normalize(vViewPosition)));',
    'outgoingLight+=diffuseColor.rgb*(.079+.06*softRim*softRim);',
    '#include <opaque_fragment>'
   ].join('\n'))
 };
 return mat
}
function puppet(T,root,geometry,texture,kind,tint,scale){
 const info=forms[kind],fade={value:1},mat=skin(T,texture,kind,tint,fade);
 const m=new T.SkinnedMesh(geometry,mat),bones=[];
 m.name={stag:'梅花鹿 · 雄鹿',hind:'梅花鹿 · 雌鹿',crane:'丹顶鹤',koi:'锦鲤'}[kind];
 m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;
 for(const b of info.bone){
  const bone=new T.Bone(),parent=b.parent>=0?bones[b.parent]:m;
  bone.name=b.name;bone.position.fromArray(b.p);
  if(b.parent>=0){const prev=info.bone[b.parent].p;bone.position.x-=prev[0];bone.position.y-=prev[1];bone.position.z-=prev[2]}
  parent.add(bone);bones.push(bone)
 }
 const skeleton=new T.Skeleton(bones);m.bind(skeleton);
 m.scale.setScalar(scale);m.visible=false;root.add(m);
 const solver=riverMotion(info);
 function apply(pose){
  for(let i=0;i<bones.length;i++){
   const bone=bones[i],a=pose.angle[bone.name];
   bone.rotation.set(a[0],a[1],a[2],'XYZ')
  }
  bones[0].position.y=info.bone[0].p[1]+pose.lift;
  if(info.morph)m.morphTargetInfluences[0]=pose.fold
 }
 return {kind,m,solver,apply,scale,fade,faces:info.faces,dispose(){skeleton.dispose();mat.dispose()}}
}
function habitat(land,trees){
 const ground=land.height,water=land.water??0,pools=new Map(),cell=4;
 const key=(x,z)=>floor(x/cell)*8192+floor(z/cell);
 function add(x,z,reach,ob){
  for(let i=floor((x-reach)/cell);i<=floor((x+reach)/cell);i++)for(let j=floor((z-reach)/cell);j<=floor((z+reach)/cell);j++){
   let id=i*8192+j;if(!pools.has(id))pools.set(id,[]);pools.get(id).push(ob)
  }
 }
 for(const [x,z,r] of trees||[])add(x,z,r+1.6,{x,z,r});
 for(const [x,z,a,b,w,d] of land.levels||[])add(x,z,w+d+2,{x,z,a,b,w:w+.48,d:d+.48});
 for(const p of land.hard||[])add(p.x,p.z,p.w+p.d+1.7,p);
 function clear(x,z,rad=.55,grade=.52){
  const g=ground(x,z);
  if(!Number.isFinite(g)||g<water+.45||land.path(x,z)<2.66||x*x+z*z>(land.radius-4)**2)return false;
  if(land.camps)for(const site of land.camps)if((site.x-x)**2+(site.z-z)**2<83.2)return false;
  const pool=pools.get(key(x,z));
  if(pool)for(const p of pool){
   const a=x-p.x,b=z-p.z;
   if(p.r!=null){if(a*a+b*b<(rad+p.r)**2)return false}
   else if(abs(a*p.a-b*p.b)<p.w+rad&&abs(a*p.b+b*p.a)<p.d+rad)return false
  }
  const dx=ground(x+.5,z)-ground(x-.5,z),dz=ground(x,z+.5)-ground(x,z-.5);
  return dx*dx+dz*dz<grade*grade
 }
 function find(x,z,others){
  for(let j=0;j<775;j++){
   const r=sqrt(j)*.371,u=x+r*cos(j*2.39996),v=z+r*sin(j*2.39996);
   if(!clear(u,v,.77,j===0?.387:j<122?.257:.368))continue;
   if(others.some(a=>hypot(u-a.x,v-a.z)<1.97))continue;
   return [u,v]
  }
  return null
 }
 return {ground,water,clear,find}
}
function contactMesh(T,root){
 const pixels=new Uint8Array(32*32*4);
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const i=(x+y*32)*4,q=Math.max(0,1-((x-15.5)**2+(y-15.5)**2)/230);
  pixels[i]=pixels[i+1]=pixels[i+2]=255;pixels[i+3]=Math.round(q*q*255)
 }
 const tex=new T.DataTexture(pixels,32,32);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const g=new T.PlaneGeometry(2,2),mat=new T.MeshBasicMaterial({map:tex,color:0x231a12,transparent:true,opacity:.47,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 g.rotateX(-PI*.5);
 const m=new T.InstancedMesh(g,mat,36);m.count=0;m.frustumCulled=false;m.name='兽迹 · contact';
 root.add(m);
 const tmp=new T.Object3D();
 function mark(x,y,z,w,d,yaw,slope=0){
  if(m.count>=36||w<=.001||!Number.isFinite(y))return;
  tmp.position.set(x,y+.014,z);tmp.scale.set(w,1,d);tmp.rotation.set(0,-yaw,slope,'YXZ');tmp.updateMatrix();m.setMatrixAt(m.count++,tmp.matrix)
 }
 return {m,mark,dispose(){g.dispose();tex.dispose();mat.dispose();m.dispose()}}
}
// The wildlife simulation reads the two travellers only. It never displaces
// a hero, edits the level collision map or needs to query a rendered mesh.
// Coordinates are metres on the XZ plane. Heading zero for a deer is +X.
// A mount uses the game actors' +Z heading, including its nose and tail.
function meadow(world,herd,camera){
 const exp=Math.exp,clamp=(x,a,b)=>min(b,max(a,x));
 const radial=Array.from({length:32},(_,i)=>[cos(i*TAU/32),sin(i*TAU/32)]);
 const traces=Array.from({length:4},()=>({live:false,x:0,z:0,dx:0,dz:0,u:0,v:0,
    vx:0,vz:0,r:0,front:0,rear:0,warp:true,speed:0}));
 const party=[],nearby=[],fallback={x:0,z:0};
 function trace(j,point,yaw,mounted,dt){
   const p=traces[j];
   if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.z)){p.live=false;return}
   const x=point.x,z=point.z,dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;
   p.warp=!p.live||mounted&&!p.front||d2>(dt*17.45+.23)**2||dt===0&&d2>.0001;
   p.live=true;p.x=x;p.z=z;p.dx=p.warp?0:dx;p.dz=p.warp?0:dz;
   const f=p.warp?1:1-exp(-dt*26),vx=dt>0?p.dx/dt:0,vz=dt>0?p.dz/dt:0;
   p.vx=mix(p.vx,vx,f);p.vz=mix(p.vz,vz,f);
   p.speed=hypot(p.vx,p.vz);
   p.u=sin(yaw||0);p.v=cos(yaw||0);
   p.rear=mounted?1.08:0;p.front=mounted?1.29:0;p.r=mounted?.716:j===1?.704:.632;
   p.cx=x;p.cz=z;party.push(p)
 }
 function sample(x,z,dt,tale,mounts){
   party.length=0;fallback.x=x;fallback.z=z;
   const on=!!tale?.state?.mounted;
   // When the early camera test supplies only the observed animal's
   // coordinates it has no corresponding player. A real party is always live.
   const spectator=!tale&&camera?.userData?.observe;
   for(let i=0;i<2;i++){
     const actor=i?tale?.q:tale?.p||(!spectator?fallback:null);
     const root=mounts?.[i]?.root,horse=root?.visible&&!tale?.state?.loading?root:null;
     const colocated=actor&&horse&&(horse.position.x-actor.x)**2+(horse.position.z-actor.z)**2<.0036;
     trace(i,actor,colocated?horse.rotation.y:actor?.yaw,on||colocated,dt);
     trace(i+2,colocated?null:horse?.position,horse?.rotation.y,true,dt)
   }
 }
 function gap(p,x,z,r,lead=0){
   let dx=x-p.cx-p.vx*lead,dz=z-p.cz-p.vz*lead;
   if(p.front){
     const d=clamp(dx*p.u+dz*p.v,-p.rear,p.front);
     dx-=p.u*d;dz-=p.v*d
   }
   return sqrt(dx*dx+dz*dz)-r-p.r
 }
 function lane(p,x,z,r){
    const eta=clamp(((x-p.cx)*p.vx+(z-p.cz)*p.vz)/(p.speed*p.speed+.0001),0,3.71);
    return gap(p,x,z,r,eta)
 }
 const radius=a=>1.236*a.scale+.051;
 function room(a,x,z,others=true){
   let d=1e3;
   for(let p of nearby)d=min(d,gap(p,x,z,a.radius));
   if(others)for(let b of herd)if(a!==b){
      const dx=b.x-x,dz=b.z-z;
      if(abs(dx)<4&&abs(dz)<4)d=min(d,sqrt(dx*dx+dz*dz)-a.radius-b.radius)
   }
   return d
 }
 function terrain(x,z,rad=.69,grade=.513){
   return world.clear(x,z,rad,grade)
 }
 // Enforce only the separation that cannot be obtained by steering. A jump
 // to another campsite is discontinuous: choose free ground before the first
 // draw. During ordinary motion use the smallest lateral correction found.
 function clearOut(a,jump){
   let closest=99,ax=0,az=0,warp=false;
   for(const p of nearby){
     const d=gap(p,a.x,a.z,a.radius);
     if(d<closest){
        closest=d;warp=p.warp;const x=a.x-p.cx,z=a.z-p.cz;
        const k=clamp(x*p.u+z*p.v,-p.rear,p.front);
        ax=x-k*p.u;az=z-k*p.v;
        if(ax*ax+az*az<.00001){ax=-p.v;az=p.u}
     }
   }
   jump=jump&&warp;
   const margin=jump?.992:.003;
   if(closest>=margin)return false;
   const angle=atan2(az,ax),u=cos(angle),v=sin(angle);
   let best=-Infinity,bx=a.x,bz=a.z;
   const need=max(.027,margin-closest);
   for(let ring=0;ring<16;ring++){
     const d=need+(ring<4?.102*ring:.306+.521*(ring-3));
     const step=ring<6?1:2;
     for(let i=0;i<32;i+=step){
       const [c,s]=radial[i];
       const x=a.x+d*(u*c-v*s),z=a.z+d*(u*s+v*c);
       if(!terrain(x,z,.595,.552))continue;
       const k=room(a,x,z);
       if(k<(ring<3?.002:-.00001))continue;
       const slack=room(a,x,z,false);
       if(jump&&ring<6&&slack<.72)continue;
       const fit=(jump?.49:.022)*min(1.62,slack)+.19*c-.64*d+.13*min(1.3,k);
       if(fit>best){best=fit;bx=x;bz=z}
     }
     if(best>-Infinity)break
   }
   if(best===-Infinity)return false;
   const mx=bx-a.x,mz=bz-a.z;
   a.x=bx;a.z=bz;a.graze=0;a.alert=1;a.defer=0;
   a.wait=0;if(jump||a.planIn<0)a.planIn=0;a.flee=true;a.track.length=0;a.shelter=null;
   if(jump){
     a.heading=atan2(mz,mx);a.speed=0;a.relocated++;a.flightTime=0;
   }else{a.pushed++;a.correction+=hypot(mx,mz)}
   return true
 }
 function sense(a){
   let closest=99,warning=0,rapid=0,near=99,track=null,look=0,clearLane=1e3,velocity=0;
   for(const p of nearby){
     const u=a.x-p.cx,v=a.z-p.cz,d=sqrt(u*u+v*v);
     const dot=u*p.vx+v*p.vz,closing=dot/max(.1,d);
     const delay=clamp(dot/(p.speed*p.speed+.001),0,1.92);
     const clearance=gap(p,a.x,a.z,a.radius);
     const pass=gap(p,a.x,a.z,a.radius,delay);
     const charge=smooth(1.07,4.65,closing)*smooth(5.34,.89,pass);
     if(p.speed>1.44){
       clearLane=min(clearLane,lane(p,a.x,a.z,a.radius));
       velocity=max(velocity,p.speed)
     }
     const alarm=(1-smooth(2.6,9.6,clearance))+.67*charge;
     closest=min(closest,clearance);near=min(near,d);rapid=max(rapid,charge);
     if(alarm+.011/(d+.16)>warning){
       track=p;warning=alarm+.011/(d+.16);look=atan2(-v,-u)
     }
   }
   a.lane=clearLane;a.moving=velocity>1.44;a.threat=track;a.gap=closest;a.charge=rapid;a.near=near;a.focus=look;a.approach=track?((a.x-track.cx)*track.vx+(a.z-track.cz)*track.vz)/max(.1,near):0
 }
 // Evaluate reachable fans in the local grass patch. The first steps must
 // clear the travelling pair as well as the mate. A fast rider is predicted
 // in the time frame of each candidate so the best route breaks *across*
 // the rider's path instead of trying to outrun a horse along that path.
 function plan(a,t,run){
   const b=a.mate,p=a.threat,home=a.home;
   const distance=hypot(a.x-home[0],a.z-home[1]);
   const together=b?hypot(a.x-b.x,a.z-b.z):0;
   const regroup=!run&&(together>5.8||distance>6.9);
   const base=run&&p?atan2(a.z-p.cz-.58*p.vz,a.x-p.cx-.58*p.vx)
     :regroup?(together>5.8?atan2(b.z-a.z,b.x-a.x):atan2(home[1]-a.z,home[0]-a.x))
     :a.heading+.94*sin(t*.842+a.seed*29.7);
   const ux=cos(base),uz=sin(base);
   const count=run?32:16,span=run?19:regroup?8:3+floor(2.51*(.5+.5*sin(t+a.seed*9.7)));
   const bx=b?.shelter?.[0]??b?.x,bz=b?.shelter?.[1]??b?.z;
   const along=!!(run&&b?.flee&&b.track.length);
   const bxv=along?bx-b.x:0,bzv=along?bz-b.z:0;
   const bstep=along?1/max(.01,hypot(bxv,bzv)):0;
   let best=-1e6,gx=0,gz=0,score=0;
   const prev=a.track[0],drift=prev?atan2(prev[1]-a.z,prev[0]-a.x):a.heading;
   for(let j=0;j<count;j++){
     const [cs,sn]=radial[j*32/count];
     const vx=cs*ux-sn*uz,vz=sn*ux+cs*uz;
     const ang=atan2(vz,vx);
     const align=cos(ang-a.heading);
     const match=prev?cos(ang-drift):0;
     let edge=3.5,mate=3.6;
     for(let k=1;k<=span;k++){
       const r=.547*k,x=a.x+vx*r,z=a.z+vz*r;
       const hx=x-home[0],hz=z-home[1];
       if(hx*hx+hz*hz>19.2**2||!terrain(x,z,run?.646:.751,run?.561:.374))break;
       if(b){
         const relay=min(1.,r*bstep*(b.speed>2.?.861:.64));
         const dx=x-b.x-relay*bxv,dz=z-b.z-relay*bzv,d=sqrt(dx*dx+dz*dz)-a.radius-b.radius;
         if(d<.089)break;
         mate=min(mate,d)
       }
       const eta=run?min(2.36,.30+.117*(1-align)+r/5.17):.31;
       let free=34,predicted=31,safe=9;
       for(const o of nearby){
         free=min(free,gap(o,x,z,a.radius));
         predicted=min(predicted,gap(o,x,z,a.radius,eta));
         if(o.speed>1.44)safe=min(safe,lane(o,x,z,a.radius));
       }
       if(free<.23||!run&&predicted<3.61)break;
       // Once on a safe verge never step back into an approaching rider's
       // swept path. Wait there if the hillside offers no other exit.
       if(run&&a.lane>.238&&safe<.216)break;
       edge=min(edge,predicted);
       if(k<2)continue;
       const nest=sqrt(hx*hx+hz*hz),pull=b?hypot(x-bx,z-bz):0;
       if(run){
         score=.25*min(12.,free)+.315*min(13.,predicted)+.549*r+2.41*edge
           +4.26*min(5.8,safe)-4.1*max(0,.841-safe)
           +.724*align+2.04*match+.27*cs+.45*min(2.,mate)
           -.91*max(0,nest-12.6)-.158*max(0,pull-4.3)-1.79*max(0,3.14-pull)*(b?1:0);
         if(b?.flee&&b.shelter)score+=1.37*cos(ang-b.route)-.275*max(0,pull-5.);
       }else{
         score=1.57*cs+.612*r+.73*align+.34*min(2.,mate)-.347*max(0,nest-4.47);
         if(b)score-=.443*abs(3.82-pull)
       }
       if(score>best){best=score;gx=x;gz=z}
     }
   }
   if(best===-1e6){a.planIn=.257+.091*a.seed;return false}
   a.route=atan2(gz-a.z,gx-a.x);
   const dest=a.dest;dest[0]=gx;dest[1]=gz;
   a.track[0]=dest;a.shelter=dest;a.planIn=.329+.153*a.seed;
   return true
 }
 function settle(a,t,after){
   a.track.length=0;a.shelter=null;a.flee=false;a.notice=0;a.relay=0;
   a.wait=(after?3.77:4.78)+1.54*cos(1.93*t+a.seed*8.51);
   if(after){a.defer=1.17;a.watch=2.48+a.seed}
 }
 function step(a,t,dt){
   const b=a.mate;
   a.wait-=dt;a.defer-=dt;a.planIn-=dt;a.watch-=dt;a.retry-=dt;
   const pass=a.moving&&a.lane>.238&&a.gap<7.81;
   const urgent=!pass&&(a.gap<.92||a.charge>.281);
   const attention=a.near<a.sense+(a.charge*3.67);
   const warning=b&&b.flee&&b.flightTime<.75&&hypot(b.x-a.x,b.z-a.z)<9.27;
   const start=urgent||a.gap<4.3&&a.approach>.21||a.near<a.sense-3.51&&a.notice>.661+.29*a.seed&&a.approach>.434;
   let risk=a.gap<3.17&&a.approach>.4;
   if(!risk&&a.track.length&&a.charge>.17){
      for(const p of nearby)if(p.speed>1.44&&lane(p,a.dest[0],a.dest[1],a.radius)<1.38){
          risk=true;break
      }
   }
   a.notice=attention?a.notice+dt:max(0,a.notice-1.76*dt);
   a.relay=warning?min(1,a.relay+dt):max(0,a.relay-1.5*dt);
   if(!a.flee&&!pass&&a.retry<=0&&(urgent||a.defer<=0&&(start||a.relay>.18+.193*a.seed))){
     a.flee=true;a.flightTime=0;a.planIn=0;a.track.length=0;a.relay=0;
     a.watch=2.65;a.wait=2.63;a.blocked=0;a.sprint=.089+.152*a.seed
   }
   if(a.flee){
     a.flightTime+=dt;
     if(a.planIn<=0&&(!a.track.length||risk||a.blocked>.009)){
       if(!plan(a,t,true)&&(!a.track.length||a.blocked>.041)){
         settle(a,t,true);a.defer=.38;a.retry=.218
       }
     }
   }else if(a.track.length&&attention&&a.near<11.18){
     settle(a,t,false)
   }else if(!a.track.length&&a.wait<0&&a.near>11.65&&a.distance<37){
     if(!plan(a,t,false))a.wait=.91+a.seed
   }
   const listen=a.flee||warning||attention&&(a.near<10.72||a.notice<3.0)||a.watch>0;
   a.alert=mix(a.alert,listen?1:0,1-exp(-dt*(listen?6.92:1.29)));
   let want=0,rate=0,turn=0;
   if(a.track.length){
      const dx=a.dest[0]-a.x,dz=a.dest[1]-a.z,r=sqrt(dx*dx+dz*dz);
      if(r<.288){
        settle(a,t,a.flee)
      }else{
        turn=delta(atan2(dz,dx)-a.heading);
        const pivot=a.flee?mix(6.54,2.83,smooth(.2,4.8,a.speed)):1.84;
        rate=clamp(turn/dt,-pivot,pivot);
        const cruise=a.flee?(a.kind==='stag'?5.62:5.32):.648+.117*a.seed;
        const stop=sqrt(max(0,2*(a.flee?7.87:1.37)*(r-.157)));
        want=min(cruise,stop)*smooth(1.61,.263,abs(turn));
      }
   }
   if(pass){
     for(const p of nearby)if(p.speed>1.44){
        const g=lane(p,a.x,a.z,a.radius);
        const h=lane(p,a.x+.612*cos(a.heading),a.z+.612*sin(a.heading),a.radius);
        if(h<g&&g<1.13)want=min(want,sqrt(max(0,14.6*(g-.15))))
     }
   }
   const forward=cos(a.heading),right=sin(a.heading);
   const ground=world.ground;
   if(want>.16){
     const pitch=ground(a.x+forward*.41,a.z+right*.41)-ground(a.x-forward*.41,a.z-right*.41);
     want*=1-min(.27,abs(pitch)*.61);
   }
   const acceleration=a.flee?(urgent?13.24:9.49):1.361;
   const decel=a.speed>1.?10.31:2.48;
   a.sprint=max(0,a.sprint-dt);
   if(a.flee&&!urgent&&a.sprint>0)want=0;
   a.speed+=clamp(want-a.speed,-decel*dt,acceleration*dt);
   a.heading=delta(a.heading+rate*dt);
   a.turn=mix(a.turn,rate,1-exp(-dt*13.4));
   const nx=a.x+dt*a.speed*cos(a.heading),nz=a.z+dt*a.speed*sin(a.heading);
   if(a.speed>.00001){
     let secure=true;
     if(a.moving&&a.lane>.238){
        for(const p of nearby)if(p.speed>1.44&&lane(p,nx,nz,a.radius)<.234)secure=false
     }
     if(secure&&terrain(nx,nz,.581,.589)&&room(a,nx,nz)>.024){
       a.x=nx;a.z=nz;a.blocked=0
     }else{
       a.blocked+=dt;a.speed=max(0,a.speed-21.2*dt);
       a.planIn=min(a.planIn,.129);
       if(!a.flee&&a.blocked>.07)settle(a,t,false)
     }
   }
   a.phase+=dt/a.solver.period(a.speed/a.scale);
   const scan=.344*sin(.59*t+a.seed*17.54)+.178*cos(.99*t+a.seed*3.62);
   const look=attention?clamp(delta(a.heading-a.focus),-.998,.998):scan;
   a.gaze=mix(a.gaze,look,1-exp(-dt*3.82));
   const browsing=sin(.781*t+a.seed*8.72)+.248*sin(.311*t+1.98*a.seed);
   const wish=listen||a.track.length||a.speed>.059?0:smooth(-.17,.498,browsing);
   a.graze+=clamp(wish-a.graze,-dt*(urgent?4.37:listen?2.18:1.23),dt*.749);
   a.state=a.flee?'bound':a.speed>.055?'walk':a.alert>.49?'listen':a.graze>.27?'graze':'rest';
 }
 const packs=[];
 for(const a of herd){
    const group=packs[a.site]||(packs[a.site]=[]);
    if(group.length){a.mate=group[0];group[0].mate=a}
    group.push(a);
    Object.assign(a,{radius:radius(a),dest:[a.x,a.z],watch:0,flightTime:0,turn:0,
       charge:0,relay:0,planIn:0,sprint:0,retry:0,stance:[],relocated:0,pushed:0,correction:0})
 }
 function update(x,z,t,tick,range,tale,mounts,stats){
   sample(x,z,tick,tale,mounts);
   for(const group of packs){
     if(!group)continue;
     let minDist=Infinity;
     for(const a of group){
       a.distance=hypot(x-a.x,z-a.z);
       minDist=min(minDist,a.distance)
     }
     if(minDist>range+7){
       for(const a of group){a.awake=false;a.elapsed=0}
       continue
     }
     const leader=group[0],awake=leader.awake;
     leader.elapsed+=tick;
     const interval=minDist>37&&group.every(a=>!a.flee&&a.speed<.056)?.1:0;
     if(awake&&leader.elapsed<interval)continue;
     const seconds=leader.elapsed;leader.elapsed=0;
     nearby.length=0;
     let jump=false;
     for(const o of party){
       if(group.some(a=>(a.x-o.x)**2+(a.z-o.z)**2<41*41)){
         nearby.push(o);if(o.warp)jump=true
       }
     }
     const n=seconds>0?max(1,Math.ceil(seconds/(minDist<22?.024:.069))):1;
     const dt=seconds/n;
     for(let k=1;k<=n;k++){
       for(const p of nearby){
         p.cx=p.x-p.dx*(1-k/n);
         p.cz=p.z-p.dz*(1-k/n)
       }
       for(const a of group){
         const changed=clearOut(a,jump&&k===1);if(changed&&jump)a.stance.length=0;
         if(dt>0){
           sense(a);step(a,t-seconds+k*dt,dt)
         }else if(changed)a.state='listen';
       }
     }
     for(const a of group){
       a.awake=true;a.y=world.ground(a.x,a.z);a.distance=hypot(x-a.x,z-a.z);
       stats.stepped++
     }
   }
 }
 return {update}
}

function deerPose(a,t,world,shadows){
 const c=cos(a.heading),s=sin(a.heading),size=a.scale;
 const ground=(u,v)=>(world.ground(a.x+(c*u-s*v)*size,a.z+(s*u+c*v)*size)-a.y)/size;
 const pose=a.solver.deer({time:t+a.seed*5.73,speed:a.speed/size,phase:a.phase,alert:a.alert,graze:a.graze,gaze:a.gaze,ground,body:a});
 a.apply(pose);
 a.m.position.set(a.x,a.y+.001,a.z);
 a.m.rotation.set(0,-a.heading,0,'YXZ');
 if(a.distance<46){
  shadows.mark(a.x,a.y,a.z,size*.94,size*.43,a.heading,pose.angle.body[2]);
  for(const [u,h,v,step] of pose.feet){
   const x=a.x+size*(c*u-s*v),z=a.z+size*(s*u+c*v);
   shadows.mark(x,world.ground(x,z),z,.154*(1-smooth(.014,.18,step)),.082,a.heading,pose.angle.body[2])
  }
 }
}
function shallows(world,x,z){
 let best=null,score=Infinity;
 for(let i=0;i<=260;i++){
  const v=z+.058*(i-130),y=world.ground(x,v)-world.water;
  if(y>-.048||y<-.39)continue;
  const fit=abs(y+.19)+.035*abs(v-z);
  if(fit<score){score=fit;best=[x,v]}
 }
 return best
}
function cubic(a,b,c,d,t){
 const s=1-t;
 return a*s*s*s+3*b*t*s*s+3*c*t*t*s+d*t*t*t
}
function craneTick(a,x,z,t,dt,world,ripple){
 const distance=hypot(a.x-x,a.z-z);
 // The pair glide in together from the lake. Their wings are visible above the
 // southern cut bank before the first landing, even from the raised village path.
 if(a.intro){
  a.age+=dt;
  const i=a.index,life=4.69+.592*i,u=sat(a.age/life),[dx,dz]=a.perches[0];
  const point=q=>[cubic(-5.62-i*3.33,-4.41-i*3.24,-4.35-i*3.44,dx,q),cubic(51.45-i*2.91,55.32-i*2.33,61.2-i*1.21,dz,q)];
  const [u0,v0]=point(u-.004),[u1,v1]=point(u+.004);
  [a.x,a.z]=point(u);
  a.heading=atan2(v1-v0,u1-u0);
  a.flight=1-smooth(.78,1,u);a.spread=1-smooth(life-.067,life+.932,a.age);
  a.y=world.ground(dx,dz)+(5.61+.54*i)*(1-smooth(-.073,1,u));
  a.pitch=-.168*sin(PI*u);a.bank=.168*sin(PI*u);a.beat=.3+.669*smooth(.33,.781,u);
  a.stroke+=dt*(1.21+.27*u);
  a.state=u<.91?'flight':'land';
  if(u>=1&&!a.landed){a.landed=true;ripple(a.x,a.z,.36)}
  if(a.age>life+.932){a.intro=false;a.landed=false;a.age=0;a.airborne=false;a.flight=0;a.spread=0}
  return
 }
 if(!a.airborne){
  a.idle+=dt;
  if(distance<9.18-.38*a.index||a.idle>35.5+1.11*a.index){
   a.wait-=dt;
   if(a.wait<=0){
    a.airborne=true;a.age=0;a.source=a.perches[a.perch];a.dest=a.perches[1-a.perch];
    a.idle=0;a.wait=.287+.497*a.index;
    ripple(a.x,a.z,.38)
   }
  }
 }
 if(a.airborne){
  a.age+=dt;
  const duration=8.35+.65*a.index,u=sat((a.age-.32)/duration);
  const take=smooth(.14,1.09,a.age),land=smooth(duration+.27,duration-.72,a.age);
  a.flight=take*land;
  a.spread=smooth(0,.652,a.age)*smooth(duration+1.11,duration+.13,a.age);
  a.beat=mix(1,.152,smooth(.345,.48,u)*smooth(.811,.662,u));
  const prog=u*.63+.37*smooth(0,1,u);
  const [sx,sz]=a.source,[dx,dz]=a.dest,reverse=a.perch===1;
  const bendA=[-9.4-2.12*a.index,49.3-1.72*a.index],bendB=[-39.1-1.14*a.index,39.7+2.53*a.index];
  const p1=reverse?bendB:bendA,p2=reverse?bendA:bendB;
  const point=u=>[cubic(sx,p1[0],p2[0],dx,u),cubic(sz,p1[1],p2[1],dz,u)];
  const [nx,nz]=point(prog);
  const [ax,az]=point(prog-.005),[bx,bz]=point(prog+.005);
  const dir=atan2(bz-az,bx-ax);
  a.heading=delta(a.heading+min(dt*3.94,max(-dt*3.94,delta(dir-a.heading))));
  a.x=nx;a.z=nz;
  const y=mix(world.ground(sx,sz),world.ground(dx,dz),prog);
  const altitude=(.713+(2.73+.56*a.index)*sin(u*PI)**1.45)*a.flight;
  a.y=y+altitude;
  a.pitch=.191*mix(1,-1,smooth(.31,.87,u))*a.flight;
  a.bank=(reverse?-.213:.213)*a.flight*sin(PI*u);
  a.stroke+=dt*(1.46+.27*(1-a.flight)+.086*sin(.81*t));
  if(a.age>duration+.29&&!a.landed){ripple(a.x,a.z,.62);a.landed=true}
  if(a.age>duration+1.13){
   a.perch=1-a.perch;a.airborne=false;a.landed=false;a.idle=0;a.flight=0;a.spread=0
  }
 }
 if(!a.airborne){
  a.y=world.ground(a.x,a.z);a.pitch=a.bank=0;
  if(t>a.ring){ripple(a.x,a.z,.129);a.ring=t+3.7+.77*sin(t+a.seed)}
 }
 const dip=!a.airborne&&distance>9.48?smooth(.19,.793,sin(1.09*t+a.seed*5.84))*.912:0;
 const previous=a.probe;
 a.probe=mix(a.probe,dip,1-Math.exp(-dt*4.28));
 if(!a.airborne&&a.probe>.82&&previous<=.82)ripple(a.x+.564*cos(a.heading),a.z+.564*sin(a.heading),.204);
 a.state=a.airborne?a.flight>.64?'flight':'takeoff':a.probe>.4?'forage':'wade';
}
function cranePose(a,t){
 const pose=a.solver.crane({time:t+2.32*a.seed,flight:a.flight,spread:a.spread,stroke:a.stroke,beat:a.beat,bank:a.bank,probe:a.probe,gaze:.45*sin(1.16*t+a.seed*2.15),watch:a.distance<10?1:0});
 a.apply(pose);
 a.m.position.set(a.x,a.y,a.z);a.m.rotation.set(a.bank,-a.heading,a.pitch,'YXZ')
}
function koiTick(a,x,z,t,dt,world,ripple){
 const d=hypot(x-a.x,z-a.z);
 a.cool-=dt;
 if(a.jump<0&&(a.cool<0||(d<6&&a.cool<4.76))){
  a.jump=0;a.cool=8.35+4.91*a.seed;ripple(a.x,a.z,.49)
 }
 if(a.jump>=0){
  a.jump+=dt;
  if(a.jump>.728){a.jump=-1;ripple(a.x,a.z,.66)}
 }
 const u=a.jump>=0?a.jump/.728:0,speed=a.jump<0?.567+.14*cos(1.44*t):1.97;
 a.theta+=dt*speed/a.r;
 const s=sin(a.theta),c=cos(a.theta);
 a.x=a.home[0]+a.r*c;a.z=a.home[1]+a.r*s*.72;
 a.heading=atan2(.72*c,-s);
 a.y=world.water+(a.jump<0?-.107+.043*cos(t*2.13+a.seed*9.4):-.177+2.59*u*(1-u));
 a.pitch=a.jump<0?.026*cos(2.4*t):.895*atan2(3.56*(1-2*u),1.97);
 a.phase+=dt*(a.jump<0?1.49:2.49);
 a.state=a.jump<0?'swim':'leap'
}
function koiPose(a,t){
 a.apply(a.solver.koi({time:t,phase:a.phase,surge:a.jump<0?0:1}));
 a.m.position.set(a.x,a.y,a.z);a.m.rotation.set(.126*sin(t*1.73+a.seed),-a.heading,a.pitch,'YXZ')
}
host.FordWildlife=function FordWildlife(T,scene,land,opts={}){
 const root=new T.Group();root.name='听潮溪 · 野生动物';root.userData.wildlife=true;scene.add(root);
 const stats={triangles:0,portrait:0,batches:0,visible:0,deer:0,cranes:0,koi:0,running:0,airborne:0,stepped:0,reachError:0};
 const image=new T.Texture();image.colorSpace=T.SRGBColorSpace;image.anisotropy=3;
 let detailed=null,disposed=false
 const imageReady=new Promise((resolve,reject)=>new T.ImageLoader().load(pelt,im=>{
  if(!disposed){image.image=im;image.needsUpdate=true}
  resolve()
 },undefined,reject))
 const geometryReady=portraits(T).then(pack=>{
  if(disposed)for(const g of Object.values(pack))g.dispose()
  else detailed=pack
 })
 const ready=Promise.all([imageReady,geometryReady]).then(()=>{})
 const models={},herd=[],birds=[],fish=[],animals=[];
 const world=habitat(land,opts.trees||[]),shadows=contactMesh(T,root),ripple=typeof opts.ripple==='function'?opts.ripple:()=>{};
 function make(kind,scale,tint){
  const model=models[kind]||(models[kind]=decode(T,kind));
  const p=puppet(T,root,model,image,kind,tint,scale);
  p.seed=(.663+animals.length*.38196601125)%1;p.phase=p.seed;p.distance=Infinity;p.state='rest';p.elapsed=0;p.awake=false;
  animals.push(p);return p
 }
 const sites=[[11.81,15.1,0],[14.83,13.84,1],[-54.44,107.31,0],[-50.1,106.91,1],[95.16,-17.38,1],[98.25,-20.93,0],[-99.41,-33.6,1],[-102.64,-31.84,0],[64.44,-115.19,1],[67.11,-116.25,0]];
 for(let [i,[u,v,f]] of sites.entries()){
  const home=world.find(u,v,herd);if(!home)continue;
  const a=make(f?'hind':'stag',f?.899:1.049,f?0xfff5ed:0xfffcf4);
  const h=herd.length<2;
  Object.assign(a,{site:i>>1,x:home[0],z:home[1],y:world.ground(...home),home,heading:h?(f?-.751:2.86):a.seed*TAU,speed:0,flee:false,track:[],shelter:null,alert:0,gaze:0,notice:0,wait:3.9+2.92*a.seed,defer:0,blocked:0,graze:f?.89:.091,sense:h?17.91:15.52});
  herd.push(a)
 }
 for(let i=0;i<2;i++){
  const near=shallows(world,-5.61-2.56*i,66.86),west=shallows(world,-42.16-3.13*i,69.7);
  if(!near||!west)continue;
  const a=make('crane',i?.989:1.073,i?0xf4f4fa:0xfffaf1);
  Object.assign(a,{x:near[0],z:near[1],y:world.ground(...near),perches:[near,west],perch:0,index:i,heading:-1.98-.68*i,spread:0,flight:0,probe:0,beat:1,stroke:a.seed,wait:.194+.409*i,ring:2+1.41*i,idle:0,age:0,airborne:false,landed:false});
  a.intro=a.airborne=true;birds.push(a)
 }
 for(const [x,z,r] of [[-6.3,59.9,1.779],[-8.56,57.32,2.16],[-41.42,51.81,3.019],[-44.3,54.7,2.41]]){
  let valid=true;for(let j=0;j<16;j++)if(world.ground(x+r*cos(j*PI/8),z+r*.72*sin(j*PI/8))>world.water-.47)valid=false;
  if(!valid)continue;
  const a=make('koi',fish.length%2?.88:1.086,fish.length%2?0xffbb80:0xfff5ef);
  Object.assign(a,{x,z,y:world.water-.2,home:[x,z],theta:a.seed*TAU,r,heading:0,phase:a.seed,cool:3.27+6.39*a.seed,jump:-1,pitch:0});fish.push(a)
 }
 const camera=opts.camera,direction=new T.Vector3(),visible=[];
 const meadows=meadow(world,herd,camera);
 let last=null;
 function update(x,z,time=0,quality=1,dt,tale,mounts){
  if(disposed)return
  const q=max(0,min(2,quality|0)),tick=min(.105,max(0,dt??(last==null?0:time-last)));
  last=time;
  for(let k of Object.keys(stats))stats[k]=0;
  shadows.m.count=0;visible.length=0;
  let cone=-1;
  if(camera?.isPerspectiveCamera){
   camera.getWorldDirection(direction);
   const half=Math.atan(Math.tan(camera.fov*PI/360)*sqrt(1+camera.aspect**2));
   cone=cos(min(1.738,half+.14))
  }
  const range=[42,57,74][q];
  meadows.update(x,z,time,tick,range,tale,mounts,stats);
  for(const a of animals){
   const bird=a.kind==='crane',koi=a.kind==='koi';
   let d=hypot(a.x-x,a.z-z);
   const far=bird?range*1.31:koi?range*.42:range;
   a.m.visible=false;a.distance=d;
   if(d>far+7&&!a.airborne){a.awake=false;a.elapsed=0;continue}
   if(bird||koi){
    a.elapsed+=tick;
    const interval=d>38?.1:d>24?.046:0;
    if(!a.awake||a.elapsed>=interval){
     if(bird)craneTick(a,x,z,time,a.elapsed,world,ripple);
     else koiTick(a,x,z,time,a.elapsed,world,ripple);
     a.elapsed=0;a.awake=true;stats.stepped++
    }
   }
   if(a.flee)stats.running++;
   if(a.airborne)stats.airborne++;
   if(d>far)continue;
   const chosen=camera?.userData?.observe===a.m;
   if(camera?.isPerspectiveCamera&&!chosen&&d>8){
    const u=a.x-camera.position.x,v=a.y+.81-camera.position.y,w=a.z-camera.position.z;
    if(u*direction.x+v*direction.y+w*direction.z<cone*hypot(u,v,w)-2.25)continue
   }
   a.priority=chosen?-1000:d+(koi?14:0)-(a.airborne?9:0);
   a.fade.value=chosen?1:smooth(far,far-8,d);
   visible.push(a)
  }
  visible.sort((a,b)=>a.priority-b.priority);
  // Charge the ordinary cost to the crowd budget. The selected subject has
  // its own single, shared portrait mesh at the very same skeleton and pose.
  let gameplay=0
  for(const a of visible){
   if(gameplay+a.faces>35860)continue;
   gameplay+=a.faces
   const close=!!detailed&&camera?.userData?.observe===a.m
   const mesh=close?detailed[a.kind]:models[a.kind]
   if(a.m.geometry!==mesh)a.m.geometry=mesh
   if(close)stats.portrait++
   a.m.visible=true;
   if(a.kind==='crane'){cranePose(a,time);stats.cranes++}
   else if(a.kind==='koi'){koiPose(a,time);stats.koi++}
   else {deerPose(a,time,world,shadows);stats.deer++;stats.reachError=max(stats.reachError,a.solver.pose.reachError)}
   stats.visible++;stats.batches++;stats.triangles+=close?forms[a.kind].portrait.faces:a.faces
  }
  shadows.m.visible=shadows.m.count>0;
  if(shadows.m.visible){shadows.m.instanceMatrix.needsUpdate=true;stats.batches++;stats.triangles+=2*shadows.m.count}
 }
 function dispose(){
  if(disposed)return
  disposed=true
  root.removeFromParent();for(const a of animals)a.dispose();
  if(detailed)for(const g of Object.values(detailed))g.dispose()
  for(const g of Object.values(models))g.dispose();
  shadows.dispose();image.dispose()
 }
 update(opts.x??0,opts.z??78,0,opts.quality??1,0);
 return {ready,root,update,stats,dispose,animals}
};
})(window);
