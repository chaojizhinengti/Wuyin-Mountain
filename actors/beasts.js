// 雾隐山 · 伏魈 / 白面 / 鸣铃. One shared sculpt per type, one articulated skeleton per actor.
(function(T) {
  'use strict';
  const PI=Math.PI, TAU=2*PI, {cos,sin,abs,min,max,sqrt}=Math;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), C=(n)=>new T.Color(n);
  const X=V(1), Y=V(0,1), Z=V(0,0,1), cache={};
  let count=0;
  const chest=V(0,1.25,0), skull=V(0,1.425,.805), chin=V(0,1.302,.929);
  const limbs=[];
  for (let side of [-1,1]) {
    limbs.push({s:side,arm:true,base:V(.529*side,1.47,.273),joint:V(side*.982,.955,.004),end:V(side*1.068,.26,.587)});
    limbs.push({s:side,arm:false,base:V(side*.28,.942,-.61),joint:V(side*.444,.506,-.219),end:V(side*.45,.173,-.735)});
  }
  for (let l of limbs) {
    l.axisA=l.joint.clone().sub(l.base);
    l.axisB=l.end.clone().sub(l.joint);
    l.a=l.axisA.length(); l.b=l.axisB.length();
    l.axisA.normalize();l.axisB.normalize();
    l.mount=l.base.clone().sub(chest);
  }
  function sculpt(type) {
    let seed=81447;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const boss=type!=='small', white=type==='mask', bell=type==='bell';
    const pos=[], rgb=[], ind=[], bi=[], bw=[], emit=[], grain=[], tuft=[];
    let bone=0, origin=V(), light=0, rough=0;
    const start=(i,p=V())=>{bone=i;origin=p;light=0;rough=0};
    function vertex(p,col,v) {
      pos.push(p.x+origin.x,p.y+origin.y,p.z+origin.z);
      rgb.push(col.r*v,col.g*v,col.b*v);
      bi.push(bone,0,0,0); bw.push(1,0,0,0); emit.push(light); grain.push(rough);tuft.push(0);
    }
    // Swept elliptical loft. Width follows the projected guide, height follows the local binormal.
    function loft(pts,rs,col,n=8,guide=X,tips=null,flat=1,noise=.025) {
      let start=pos.length/3, axis=guide, tint=C(col),tip=tips===null?null:C(tips);
      let d=V(),u=V(),v=V(),p=V(),k=pts.length;
      for(let i=0;i<k;i++){
        d.subVectors(pts[min(i+1,k-1)],pts[max(0,i-1)]).normalize();
        v.crossVectors(d,axis);
        if(v.lengthSq()<.0001)v.crossVectors(d,abs(d.y)>.85?Z:Y);
        v.normalize();u.crossVectors(v,d);axis=u;
        let a=rs[i],rx=max(.00005,typeof a==='number'?a:a[0]),ry=max(.00005,typeof a==='number'?a*flat:a[1]);
        let color=tip?tint.clone().lerp(tip,i/(k-1)):tint;
        for(let j=0;j<n;j++){
          let angle=j/n*TAU, r=1+noise*(rand()-.5);
          p.copy(pts[i]).addScaledVector(u,rx*cos(angle)*r).addScaledVector(v,ry*sin(angle)*r);
          vertex(p,color,(.96+rand()*.08)*(1+.09*sin(angle)));
          if(i) {
            let a=start+(i-1)*n+j,b=start+(i-1)*n+(j+1)%n;
            ind.push(a,b,a+n,b,b+n,a+n);
          }
        }
      }
    }
    function lump(a,b,w,h,c,n=9,guide=X,tip=null,profile=[.001,.68,.955,1,.81,.48,.001]){
      let aa=new T.Vector3(...a),bb=new T.Vector3(...b),pts=[],sizes=[];
      for(let i=0;i<profile.length;i++){
        let t=i/(profile.length-1),f=(1-cos(t*PI))*.5;
        pts.push(aa.clone().lerp(bb,f));sizes.push([w*profile[i],h*profile[i]]);
      }
      loft(pts,sizes,c,n,guide,tip);
    }
    function orb(x,y,z,w,h,d,c,n=8,tip=null) {
      lump([x,y-h,z],[x,y+h,z],w,d,c,n,X,tip,[.002,.55,.87,1,.87,.55,.002]);
    }
    function tube(pts,rs,c,n=6,end=null,guide=X,flat=1){
      loft(pts.map(p=>V(...p)),rs,c,n,guide,end,flat);
    }
    function plume(base,dir,w,col,tip,wave=.16,n=5,guide=X){
      let offset=tuft.length,p=V(...base),q=V(...dir),mid=p.clone().addScaledVector(q,.45);
      mid.y+=wave;mid.x+=w*(rand()-.5);
      let above=p.clone().addScaledVector(q,.78);
      above.y-=wave*.14;
      loft([p,mid,above,p.clone().add(q)],[w*.72,w,w*.39,.0001],col,n,guide,tip,.51,.095);
      for(let i=offset;i<tuft.length;i++)tuft[i]=Math.floor((i-offset)/n)*.335*q.length();
    }
    // Broken luminous seams, with a darker cooling line behind each strike.
    function seam(points,width=.011,hot=0xff3d0b) {
      let save=light;light=.88;
      tube(points,points.map((p,i)=>i===0||i===points.length-1?.0001:width*(i%2?.78:1.15)),hot,4,0xf11f05);
      light=save;
    }
    const dark=0x141723,ebony=0x20212c,fur=0x242631,silver=0xc7c3cb,coal=0x353440, red=0x8d1710;
    start(0);
    // Torso, pectorals and shoulder blades
    rough=1;
    tube([[0,.865,-1.01],[0,.92,-.857],[0,1.001,-.609],[0,1.11,-.35],[0,1.218,-.06],[0,1.265,.235],[0,1.25,.46],[0,1.25,.64],[0,1.26,.71]],
      [.005,[.345,.283],[.412,.36],[.418,.405],[.594,.486],[.714,.547],[.652,.487],[.442,.336],.002],dark,16,fur);
    lump([0,1.36,.19],[0,1.48,.932],.415,.384,ebony,11);
    for(let s of [-1,1]){
      orb(s*.29,1.198,.509,.36,.252,.229,0x17161e,11,0x31313d);
      lump([s*.115,1.68,.53],[s*.48,1.516,-.464],.205,.179,coal,10,Y,ebony);
      lump([s*.365,1.283,-.695],[s*.533,1.473,.345],.216,.206,ebony,9,Y,0x282831);
      for(let i=0;i<3;i++){
        lump([s*.20,.83+i*.086,-.27+i*.21],[s*.515,1.08+i*.074,-.42+i*.219],.113,.146,0x191821,7,Z);
      }
      for(let j=0;j<12;j++)plume([s*(.09+rand()*.406),1.134+rand()*.265,.623],[s*(.025+rand()*.18),-.272-rand()*.147,-.12],.066+rand()*.042,0x21212c,dark,-.028);
      seam([[s*.35,1.299,.706],[s*.40,1.316,.708],[s*.453,1.321,.668],[s*.513,1.319,.641],[s*.55,1.334,.58]]);
    }
    // The silhouette is sculpted from curved clumps; a warmer buried layer reads as fire at the roots.
    for(let row=0;row<5;row++){
      for(let i=0;i<19;i++){
        let a=(i-9)*.145+(rand()-.5)*.15, s=sin(a), c=cos(a);
        let x=(.435+.043*row)*s,y=1.374+c*(.365+.054*row)-row*.044,z=.7-row*.274;
        let r=rand(),hot=(r>.74),w=.064+rand()*.081;
        let base=white?0x514851:(hot?0x6d1710:0x161520);
        let end=white?(r<.25?0x70636b:0xe1dfe3):(hot?0xc2220d:(r>.42?0x4c3741:0x1d2030));
        light=hot?.18:0;
        plume([x,y,z],[s*(.21+rand()*.25),c*(.09+rand()*.297)-row*.026,-.581-rand()*.498],w,base,end,.048+rand()*.122,6,V(c,-s,.151));
        if(i%2===0) {
          light=.56;
          plume([x,y-.037,z-.02],[s*.262,c*(.144+rand()*.24),-.8-rand()*.38],w*.274,0xff4b13,0x580710,.073,4,V(c,-s,.15));
        }
      }
    }
    light=0;
    // Mastoid ridges, swept ears, snout, recessed eyes and fangs in head-local coordinates.
    start(1,skull);rough=.44;
    orb(0,.042,-.06,.345,.313,.356,0x1a1820,13,0x32303b);
    orb(0,-.039,.093,.296,.223,.255,0x1c1219,13,0x38242a);
    orb(0,-.131,.253,.218,.111,.144,0x382128,14,0x562d2f);
    orb(0,-.025,.293,.145,.086,.099,0x100d14,14,0x38272c);
    orb(0,-.184,.258,.192,.051,.132,0x360e16);
    for(let s of [-1,1]){
      orb(s*.068,-.039,.382,.042,.028,.027,0x07070a);
      tube([[s*.017,-.049,.387],[s*.047,-.012,.392],[s*.099,-.016,.381],[s*.12,-.057,.356],[s*.092,-.082,.362]],[.002,.012,.012,.009,.001],0x553b3d);
      for(let i=0;i<3;i++)tube([[s*.055,-.073-.029*i,.372],[s*.105,-.091-.033*i,.378],[s*.17,-.078-.035*i,.342],[s*.215,-.056-.037*i,.267]],[.001,.007,.008,.001],0x25181b);
      tube([[s*.009,-.18,.384],[s*.059,-.164,.394],[s*.141,-.164,.367],[s*.199,-.154,.305],[s*.24,-.164,.183]],[.011,.017,.023,.022,.001],0x23131b,8,0x170e15);
      tube([[s*.021,.075,.355],[s*.063,.102,.337],[s*.153,.143,.277],[s*.276,.177,.191],[s*.404,.242,.019]],[.01,.048,.056,.044,.001],0x181117,8,0x302633);
      tube([[s*.026,.155,.29],[s*.072,.174,.283],[s*.102,.209,.251],[s*.136,.25,.174]],[.001,.018,.014,.001],0x241a21);
      lump([s*.02,.095,.29],[s*.263,.189,.137],.073,.085,0x181722,9,Y,0x3f343c);
      lump([s*.057,.039,.295],[s*.265,.111,.15],.063,.067,0x06060e,8,Y);
      lump([s*.08,-.054,.212],[s*.305,.044,.077],.093,.128,0x42282d,8,Y,0x211821);
      lump([s*.23,.028,.044],[s*.425,.123,-.074],.127,.048,0x2c1823,8,Y);
      lump([s*.267,.028,.085],[s*.408,.102,-.035],.087,.028,0x633539,8,Y);
      light=1.45;
      lump([s*.074,.034,.346],[s*.205,.079,.248],.021,.027,0xff380a,9,Y,0xff1404);
      light=4;
      orb(s*.128,.055,.328,.016,.016,.016,0xffce79,7);
      light=0;
      seam([[s*.167,.013,.299],[s*.22,-.009,.236],[s*.244,.004,.21],[s*.298,.034,.142]],.009);
      seam([[s*.083,.141,.267],[s*.109,.208,.241],[s*.129,.234,.206],[s*.152,.315,.101]],.008);
      tube([[s*.136,-.184,.335],[s*.135,-.231,.348],[s*.131,-.298,.353],[s*.105,-.351,.341]],[.032,.036,.019,.001],0xa28170,8,0xfff8d3);
      for(let i=0;i<3;i++){
        let x=s*(.022+.034*i);
        tube([[x,-.181,.354],[x,-.209,.372],[x,-.249+i*.005,.365]],[.019,.018,.004],0x91705a,7,0xe4d8c1);
      }
      rough=1;
      for(let i=0;i<17;i++){
        let j=rand(),q=rand();
        light=i%6===0?.34:0;
        plume([s*(.194+q*.058),-.127+.349*j,.216-.126*q],
          [s*(.178+.167*q),j*.622-.295,-.335-rand()*.373],.05+rand()*.076,0x20151c,
          i%6===0?0xb11d0d:(white?0xafa5a5:0x34303f),.02+rand()*.05,5,Y);
      }
      light=0;
    }
    for(let i=-18;i<19;i++) {
      let f=i/18,edge=abs(f);
      plume([.207*f,.157-.035*edge,.209-edge*.119],[.285*f,.307+.235*rand()-.133*edge,-.491-rand()*.484],.024+rand()*.042,
       white?0x8d8186:0x22212a,white?0xe7e0d5:(edge>.85?0x9a100a:0x524a50),.13,6);
    }
    // A fractured half-mask with one broken horn.
    if(white) {
      rough=.21;
      const boneWhite=0xf0dbb2;
      for(let s of [-1,1]){
        let k=s===1?1:.67;
        tube([[s*.114,.209,.208],[s*.214,.273,.169],[s*.283,.323,.113],[s*(.283+k*.115),.34+k*.237,.015],[s*(.33+k*.101),.341+k*.265,-.08]],
          [.068,.115,.087,.037,.002],0x977250,9,boneWhite);
        lump([s*.02,.175,.311],[s*.328,.285,.106],.084,.087,0xd3b789,9,Y,boneWhite);
        lump([s*.113,.331,.211],[s*.289,.347,.112],.073,.092,boneWhite,8,Y,0x9c7959);
        if(s<0) {
          tube([[s*.274,.236,.194],[s*.306,.16,.153],[s*.34,.052,.112],[s*.309,-.048,.098]],
            [.057,.068,.042,.003],boneWhite,8,0xb49a75);
          orb(s*.268,.253,.221,.038,.037,.028,0x93723d);
        }
      }
      tube([[0,.088,.334],[0,.229,.302],[0,.306,.253],[0,.391,.113]],[[.02,.014],[.1,.029],[.09,.04],[.01,.017]],0xd1b993,9,0xffefca);
      tube([[-.131,.321,.299],[-.151,.256,.302],[-.193,.236,.283],[-.174,.16,.255]],[.004,.01,.009,.001],0x332320,4);
    }
    start(2,chin);
    // Deep gullet and articulated lower jaw
    orb(0,-.112,.076,.164,.181,.095,0x14060b,11);
    orb(0,-.231,.127,.178,.079,.154,0x311e26,10,0x562128);
    orb(0,-.194,.14,.114,.049,.13,0x69161d,8,0xbe4249);
    for(let s of [-1,1]){
      lump([s*.145,-.034,-.055],[s*.135,-.246,.162],.056,.062,0x21131c,7);
      tube([[s*.134,-.217,.202],[s*.145,-.181,.221],[s*.164,-.112,.216]],[.028,.022,.001],0x9a765d,7,0xf7e0be);
      for(let j=0;j<3;j++){
        let x=s*(.025+j*.033);
        tube([[x,-.213,.224],[x,-.197,.256],[x,-.164,.266]],[.018,.019,.002],0xb99570,5,0xefe0c6);
      }
      for(let i=0;i<11;i++)plume([s*.013*i,-.272,.155+rand()*.035],[s*.012*i,-.056-rand()*.121,-.069-rand()*.091],.018+rand()*.021,dark,white?0x726b69:fur,-.015);
    }
    for (let i=0;i<4;i++) {
      let l=limbs[i],s=l.s,arm=l.arm,base=3+3*i;
      start(base);rough=.55;
      if(arm) {
        orb(.585*s,1.419,.262,.361,.326,.327,0x161521,11,coal);
        lump([s*.484,1.531,.256],[s*1.044,.919,.021],.275,.292,fur,11,Y,dark);
        lump([s*.639,1.448,.447],[s*1.035,.898,.16],.195,.201,coal,9,Y,dark);
        lump([s*.678,1.475,.079],[s*.996,.913,-.065],.203,.193,0x292632,8,Y,dark);
        seam([[s*.548,1.692,.384],[s*.622,1.683,.447],[s*.673,1.602,.533],[s*.742,1.566,.521],[s*.761,1.443,.559],[s*.87,1.337,.478]],.017);
        seam([[s*.794,1.628,.377],[s*.873,1.585,.304],[s*.929,1.435,.294],[s*1.032,1.341,.213],[s*1.066,1.272,.197]],.011);
        for(let j=0;j<12;j++) {
          let r=rand();
          plume([s*(.459+r*.394),1.634-.231*r,.105+rand()*.225],[s*(.191+rand()*.203),.055-r*.146,-.48-rand()*.231],.088,fur,(white&&j<5)?0x9f9ca4:0x382e39,.082,5);
        }
        start(base+1);rough=.42;
        orb(s*.98,.95,.01,.194,.189,.191,ebony);
        tube([[s*.931,1.026,-.067],[s*1.004,.869,.045],[s*1.041,.691,.227],[s*1.056,.514,.36],[s*1.061,.297,.541],[s*1.061,.206,.609]],
          [.031,.229,.236,.19,.132,.054],fur,11,dark);
        lump([s*.925,.995,.034],[s*.981,.365,.588],.129,.141,0x332d39,8,X,0x141822);
        for(let j=0;j<8;j++){
          let r=rand();
          plume([s*(1.126+r*.014),.833-.298*r,.103+.182*r],[s*(.125+.109*rand()),.13,-.376],.064+rand()*.037,fur,0x362b35,.017,5,Y);
        }
        seam([[s*1.188,.851,.163],[s*1.192,.816,.263],[s*1.151,.769,.353],[s*1.175,.684,.396],[s*1.104,.628,.478],[s*1.124,.534,.513],[s*1.052,.477,.595],[s*1.063,.393,.644]],.018);
        seam([[s*1.162,.691,.394],[s*1.229,.62,.356],[s*1.238,.56,.297],[s*1.255,.54,.294]],.011);
        seam([[s*.926,.848,.309],[s*.951,.775,.386],[s*1.021,.716,.442],[s*1.029,.643,.501],[s*1.104,.594,.520],[s*1.077,.494,.598],[s*1.114,.428,.623],[s*1.091,.343,.678]],.016);
        seam([[s*1.017,.71,.445],[s*.962,.667,.495],[s*.928,.614,.53],[s*.912,.539,.58]],.009);
        start(base+2,l.end);rough=.28;
        lump([0,.068,-.056],[.012*s,-.083,.237],.189,.114,0x171521,8);
        for(let j=0;j<4;j++){
          let x=(j-1.38)*.098*s,f=1.085-abs(j-1.35)*.112;
          orb(x,-.039,.167*f,.055,.057,.078,0x33262d);
          tube([[x*.45,.071,.003],[x*.94,.04,.123],[x*1.18,-.018,.25*f]],[.003,.016,.002],0x47383e,5);
          tube([[x*.61,.02,.056],[x,-.055,.174*f],[x*1.26,-.094,.303*f],[x*1.31,-.178,.331*f],[x*1.34,-.215,.307*f]],
           [.041,.058,.053,.042,.021],0x231f29,7,0x32212b);
          tube([[x*1.31,-.141,.332*f],[x*1.36,-.185,.369*f],[x*1.37,-.222,.357*f],[x*1.405,-.269,.243*f]],[.024,.031,.022,.001],0x261f27,8,0xa98b76);
        }
        tube([[-s*.061,0,.04],[-s*.172,-.049,.11],[-s*.242,-.138,.136],[-s*.206,-.207,.171]],[.057,.064,.045,.002],ebony,7,0x746174);
      } else {
        lump([s*.278,1.141,-.75],[s*.463,.431,-.156],.249,.282,0x22212d,10,X,0x11131c);
        lump([s*.415,1.02,-.641],[s*.505,.506,-.198],.183,.211,coal,8,X,dark);
        seam([[s*.601,.891,-.584],[s*.634,.827,-.522],[s*.637,.729,-.493],[s*.651,.716,-.393],[s*.632,.606,-.317]]);
        start(base+1);
        orb(s*.444,.512,-.214,.167,.169,.159,dark);
        lump([s*.45,.516,-.184],[s*.446,.127,-.828],.159,.193,fur,9,X,dark,[.002,.79,1,.81,.66,.49,.001]);
        start(base+2,l.end);rough=.38;
        orb(0,-.048,.093,.161,.125,.275,dark);
        for(let j=0;j<4;j++){
          let x=(j-1.5)*.09;
          orb(x,-.071,.35,.056,.055,.073,0x2b2430,7);
          tube([[x*1.13,-.083,.376],[x*1.24,-.089,.473],[x*1.31,-.153,.523],[x*1.36,-.179,.558]],[.034,.028,.022,.001],0x4a3033,6,0x997560);
          tube([[x,-.047,.231],[x*1.124,-.068,.351],[x*1.236,-.128,.461],[x*1.263,-.172,.535]],
            [.062,.054,.036,.002],ebony,6,0x745257);
        }
      }
    }
    if(bell){
      start(0);
      for(let s of [-1,1]){
        let a=V(0,1.109,.787),b=V(.455*s,1.48,.618),c=V(.499*s,1.816,.214),d=V(.33*s,1.812,-.359);
        let curve=new T.CatmullRomCurve3([a,b,c,d]);
        let points=curve.getPoints(21);
        loft(points,points.map(()=>.059),0x951a11,7,Y,0x501118);
        for(let j=0;j<19;j++){
          let p=curve.getPoint(j/19),r=j>6&&j<10;
          orb(p.x,p.y,p.z,.073,.071,.071,r?0xdca459:0x9c160e,6,r?0x684527:0x591415);
        }
        let pts=[];
        for(let j=0;j<=18;j++) {
          let a=j/18*TAU;
          pts.push([s*(.109+.103*cos(a)),1.117+.087*sin(2*a),.857+.052*sin(a)]);
        }
        tube(pts,pts.map(()=>.035),0x951914,6,0x721410);
      }
      for(let i=0;i<2;i++){
        let s=i?1:-1,h=i?.052:0;
        start(15+i,V(0,0,.1));
        tube([[s*.044,1.118,.803],[s*.109,1,.814],[s*.164,.912+h,.826]],[.042,.033,.035],0x99140b);
        orb(s*.161,.803+h,.823,.137,.139,.138,0x704321,13,0xefbd70);
        orb(s*.161,.821+h,.822,.148,.026,.149,0xb78140,13,0xffdd8d);
        orb(s*.161,.749+h,.938,.024,.034,.017,0x22131b);
        for(let j=0;j<10;j++){
          let a=j*TAU/10;
          orb(.161*s+.125*sin(a),.862+h,.823+.125*cos(a),.015,.024,.015,0xe2b75c,5);
        }
      }
    }
    // Rooted fur. Sample the bind mesh by area, inherit its attachment, then grow
    // hooked, ridged locks tangentially out of the shoulder, flanks and wrists.
    const limit=ind.length, a=V(),b=V(),c=V(),normal=V(),cross=V(),flow=V(),base=V(),tmp=V();
    origin=V();light=0;rough=.94;
    for(let f=0;f<limit;f+=3){
      const i=ind[f],j=ind[f+1],k=ind[f+2];
      bone=bi[i*4];
      if(emit[i]||bone>=15||grain[i]<.33||(bone>=3&&bone%3===2))continue;
      a.fromArray(pos,i*3);b.fromArray(pos,j*3).sub(a);c.fromArray(pos,k*3).sub(a);
      normal.crossVectors(b,c);
      const area=normal.length()*.5;normal.normalize();
      const face=bone===1, long=tuft[i]>.01;
      if(face&&(!long&&a.z>.941||a.y<1.31))continue;
      const density=face?68:long?24:52;
      for(let q=0,n=Math.floor(area*density+rand());q<n;q++){
        let u=rand(), v=rand();
        if(u+v>1){u=1-u;v=1-v}
        base.copy(a).addScaledVector(b,u).addScaledVector(c,v);
        let side=base.x<0?-1:1;
        if(bone===0&&base.y>1.42)flow.set(.32*side,.28,-1);
        else if(face)flow.set(.5*side,base.y>1.51?.53:-.36,-1);
        else flow.set(.32*side,-1,-.44);
        flow.addScaledVector(normal,-flow.dot(normal)).normalize();
        cross.crossVectors(flow,normal).normalize();
        flow.addScaledVector(normal,.19+rand()*.25).addScaledVector(cross,.25*(rand()-.5));
        let len=(.069+.132*rand())*(long?1.51:1)*(base.y<.76?.69:1),w=(.011+.026*rand())*(long?.73:1);
        let tone=white&&(long||base.y>1.62)&&(bone<2)?C(0xb7adb0):C(rand()<.22?0x343442:0x1a1d2a);
        if(!white&&long&&rand()<.15){tone=C(0x981d10);light=.57}
        let num=tuft.length;
        for(let z=0;z<3;z++)for(let h=-1;h<=1;h+=2){
          let t=z*.5;
          tmp.copy(base).addScaledVector(flow,t*len).addScaledVector(cross,h*w*(1-t*.97)+len*.15*t*t).addScaledVector(normal,z===1?.021:-.008);
          vertex(tmp,tone,.36+t*1.06);tuft[tuft.length-1]=t*len;
        }
        for(let m=num;m<num+4;m+=2)ind.push(m,m+1,m+2,m+2,m+1,m+3);
        light=0;
      }
    }
    let geo=new T.BufferGeometry();
    for(let [name,buf,n] of [['position',pos,3],['color',rgb,3],['skinWeight',bw,4],['coalHeat',emit,1],['nap',grain,1],['wisp',tuft,1]])geo.setAttribute(name,new T.Float32BufferAttribute(buf,n));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bi,4));
    geo.setIndex(ind);geo.computeVertexNormals();
    return geo;
  }
  // One tile contains soft billowing density, directional hair fibres and pores.
  function grainMap(){
    let seed=92315;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const S=256,pix=new Uint8Array(S*S*4),tile=Float32Array.from({length:S*S},rand);
    function noise(x,y,n,m){
      x*=n;y*=m;
      let i=x|0,j=y|0,u=x-i,v=y-j;
      u*=u*(3-2*u);v*=v*(3-2*v);
      let i1=(i+1)%n,j1=(j+1)%m;
      return (tile[i+j*S]*(1-u)+tile[i1+j*S]*u)*(1-v)+(tile[i+j1*S]*(1-u)+tile[i1+j1*S]*u)*v;
    }
    for(let i=0;i<tile.length;i++){
      let x=(i%S)/S,y=(i/S|0)/S;
      pix[4*i]=(noise(x,y,4,4)*.49+noise(x,y,8,8)*.285+noise(x,y,16,16)*.135+noise(x,y,32,32)*.06+noise(x,y,64,64)*.03)*255;
      x=(1+x+.056*noise(x,y,8,4)+.015*noise(x,y,32,8))%1;
      pix[4*i+1]=(noise(x,y,128,8)*.63+noise(x,y,45,5)*.37)*255;
      pix[4*i+2]=tile[i]*255;pix[4*i+3]=255;
    }
    const tex=new T.DataTexture(pix,S,S);tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
    return tex;
  }
  const grainTex=grainMap();
  function coat(frame){
    const mat=new T.MeshPhongMaterial({vertexColors:true,specular:0x52515b,shininess:35});
    mat.onBeforeCompile=sh=>{
      sh.uniforms.haze={value:grainTex};sh.uniforms.anim={value:frame};
      sh.vertexShader='attribute float coalHeat,nap,wisp; uniform vec4 anim; varying vec3 coatInfo, hidePoint;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        coatInfo=vec3(coalHeat,nap,wisp);hidePoint=position;
        if(wisp>0.){
          float sw=sin(anim.x*5.+position.z*6.+position.x*7.);
          transformed.x+=wisp*(sw*.078+anim.z*.043);
          transformed.y+=wisp*(.059*sin(position.z*5.+anim.x*6.)+.12*anim.z);
          transformed.z-=wisp*anim.z*.14;
        }
      `);
      sh.fragmentShader='uniform sampler2D haze; uniform vec4 anim; varying vec3 coatInfo, hidePoint;\n'+sh.fragmentShader
        .replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          vec3 p=hidePoint;
          vec2 texPt=vec2(p.x+.41*p.z+.077*sin(8.*p.y+3.*p.z),p.y*.73+.61*p.z);
          vec3 lay=texture2D(haze,texPt*.76).rgb;
          vec3 fine=texture2D(haze,texPt*vec2(1.47,2.02)+lay.r*.059).rgb;
          float fibre=lay.g*.65+fine.g*.35-.5;
          float coat=coatInfo.y;
          normal=normalize(normal+vec3(fibre, fine.g-.5, fine.b-.5)*(.14+.58*coat));
          diffuseColor.rgb*=max(.16,1.+coat*(fibre*2.15+(lay.r-.5)*1.7)+(fine.b-.5)*.24);
          float ash=0.;
          if(anim.w>0.){
            ash=lay.r*.5+fine.r*.28+fine.b*.13+p.y*.157-anim.w*1.21;
            if(ash<0.)discard;
          }
        `)
        .replace('#include <opaque_fragment>',`
          float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.35);
          float coal=coatInfo.x;
          float heat=clamp(1.24*lay.r+.85*fine.r-.74,0.,1.);
          float shade=.66+.34*smoothstep(.6,1.45,p.y);
          outgoingLight=outgoingLight*shade + diffuseColor.rgb*coal*(1.+anim.z*.92)
            + rim*mix(vec3(.026,.029,.045),vec3(.106,.114,.175),coat)*(.36+lay.g)
            + vec3(.26,.021,.002)*heat*heat*(rim+coatInfo.z+.23)*(.55+anim.z);
          outgoingLight+=anim.y*anim.y*(.29+rim+.31*lay.r)*vec3(1.41,.53,.26);
          if(anim.w>0.)outgoingLight+=vec3(1.5,.124,.004)*(1.-smoothstep(.0,.074,ash));
          #include <opaque_fragment>`);
    };
    return mat;
  }
  // Soft smoke and ember flecks use a single point pass, anchored below the mane.
  function embers(body,frame,salt){
    let geo=new T.BufferGeometry(),buf=[];
    for(let i=0;i<97;i++)buf.push(sin(i*11.71)*.604,cos(i*127.37)*.19,.159-.78*(i%17)/17);
    geo.setAttribute('position',new T.Float32BufferAttribute(buf,3));
    const mat=new T.ShaderMaterial({
      uniforms:{anim:{value:frame},tile:{value:grainTex},px:{value:650},salt:{value:salt}},
      blending:T.AdditiveBlending,depthWrite:false,transparent:true,
      vertexShader:`
        uniform vec4 anim;uniform float px,salt;
        varying vec3 fogPart;
        void main(){
          float r=fract(sin(dot(position,vec3(2.53,17.76,14.4))+salt)*3963.37);
          float dust=step(.194,r);
          float age=fract(r*15.+anim.x*(.57+r*.42));
          vec3 p=position;
          p.y+=.358+age*(.66+.62*dust)+.18*anim.z-.32*abs(p.x);
          p.x+=sin(r*106.+age*5.)*age*.17;
          p.z-=age*(.56+.21*anim.z);
          p+=vec3(cos(r*216.),r+.2,sin(r*107.))*anim.w*1.64;
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*mv;
          float sz=mix(.74+r,.013+.027*r+anim.w*.057,dust);
          gl_PointSize=clamp(sz*px*length(modelViewMatrix[0].xyz)/max(.7,-mv.z),1.,230.);
          fogPart=vec3(dust,sin(age*3.14159),r);
        }`,
      fragmentShader:`
        uniform sampler2D tile;uniform vec4 anim;
        varying vec3 fogPart;
        void main(){
          vec2 uv=gl_PointCoord-.5;
          float rad=max(0.,1.-length(uv)*2.);
          float noise=texture2D(tile,uv*.58+vec2(fogPart.z,anim.x*.148)).r;
          float soft=rad*max(0.,noise-.236)*.39;
          vec3 col=mix(vec3(.96,.049,.011),vec3(1.,.26,.058),fogPart.x);
          float alpha=mix(soft,rad*1.53,fogPart.x)*fogPart.y*(1.-anim.w)*(.69+anim.z*.98+anim.y*1.26);
          gl_FragColor=vec4(col,alpha);
        }`
    });
    const points=new T.Points(geo,mat),view=new T.Vector2();
    points.frustumCulled=false;
    points.onBeforeRender=(renderer,scene,camera)=>{mat.uniforms.px.value=renderer.getDrawingBufferSize(view).y*camera.projectionMatrix.elements[5]*.5};
    body.add(points);
  }
  let halo;
  function glow(parent,x,y,z,sz,color){
    if(!halo){
      const d=new Uint8Array(64*64*4);
      for(let y=0;y<64;y++)for(let x=0;x<64;x++) {
        let i=(y*64+x)*4,f=max(0,1-Math.hypot(x-31.5,y-31.5)/31.5);
        d[i]=d[i+1]=d[i+2]=255;d[i+3]=Math.round(255*f*f);
      }
      halo=new T.DataTexture(d,64,64);halo.magFilter=T.LinearFilter;halo.minFilter=T.LinearFilter;halo.needsUpdate=true;
    }
    const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
    parent.add(sprite);sprite.position.set(x,y,z);sprite.scale.set(sz,sz,sz);return sprite;
  }
  function makeBeast(variant='small'){
    if(!['small','mask','bell'].includes(variant))variant='small';
    const root=new T.Group(), bones=[];
    root.name='beast-'+variant;
    const frame=new T.Vector4(),mat=coat(frame);
    let mesh=new T.SkinnedMesh(cache[variant]||(cache[variant]=sculpt(variant)),mat);
    mesh.frustumCulled=false;mesh.castShadow=true;root.add(mesh);
    const add=(p,parent=mesh)=>{let b=new T.Bone();b.position.copy(p);parent.add(b);bones.push(b);return b};
    let body=add(chest),head=add(skull.clone().sub(chest),body),jaw=add(chin.clone().sub(skull),head);
    for(let l of limbs) {add(l.base);add(l.joint);add(l.end)}
    if(variant==='bell') for(let s of [-1,1])add(V(s*.06,-.135,.812),body);
    mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));
    // WebGLRenderer advances its internal frame at each pass. A beast only
    // changes pose in tick, so upload its bone palette just once per pose.
    const skeleton=mesh.skeleton,updateBones=skeleton.update.bind(skeleton);
    let dirty=true;
    skeleton.update=()=>{if(dirty){updateBones();dirty=false}};
    let eyes=[-1,1].map(s=>glow(head,.138*s,.06,.359,.329,0xff2007));
    let fire=glow(body,0,.57,-.086,1.84,0xff260a);
    const B=V(),E=V(),K=V(),D=V(),P=V(),step=V(),temp=V();
    let seed=++count*2.3,gait=seed,factor=0,lastHit=0,side=1;
    embers(body,frame,seed);
    const smooth=(a,b,x)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
    function tick(t,dt,state={}){
      dirty=true;
      const a=state.action||'idle', p=max(0,min(1,state.phase||0)),time=t*3.4+seed;
      const launch=a==='leap', slamming=launch?smooth(.73,.95,p):0;
      const wind=a==='wind'?smooth(.01,.94,p):launch?1-smooth(0,.24,p):0;
      const flight=min(1,p/.916),leap=launch?4*flight*(1-flight):0;
      const roar=a==='roar'?smooth(0,.31,p)*(1-smooth(.55,1,p)):0;
      const hit=a==='hit'?sin(PI*p):0,shock=max(0,min(1,state.hit||0)), shake=sin((1-shock)*9)*shock;
      if(shock>lastHit+.13)side=-side;
      lastHit=shock;
      const recoil=hit*.68+shock*.68+shake*.5;
      const dead=a==='dead'?smooth(.05,.74,p):0,stun=a==='stun'?1-smooth(.43,1,p):0;
      const dissolve=a==='dead'?smooth(.179,1,p):0;
      const tremor=sin(t*55+seed)*(roar*.043+wind*.014+stun*.007);
      frame.set(t+seed,shock,wind+.88*roar+.73*leap+.22*(state.speed||0),dissolve);
      factor+=((a==='run'||a==='idle'?(state.speed==null?+(a==='run'):state.speed):0)-factor)*min(1,dt*14);
      const speed=factor*(1-dead),breath=sin(time);
      gait+=dt*(3.82+speed*5.89);
      const lift=leap*(variant==='small'?.745:.86);
      let dip=-.327*wind-.319*stun-.311*slamming-.81*dead+.082*recoil+.066*roar;
      body.position.set(.078*speed*sin(gait)+.24*dead+side*.089*recoil,1.196+lift+dip+.038*breath-.072*speed*cos(2*gait)+tremor*.34,-.21*wind-.168*recoil+.109*slamming);
      body.rotation.set(.122*wind-.103*roar+.133*stun-.175*recoil+.203*dead+.061*speed*sin(gait*2)+.47*leap*(2*p-1)+slamming*.132,
        .161*speed*sin(gait)+side*.19*recoil,.016*breath+.054*speed*cos(gait)+dead*.93+side*.146*recoil);
      head.rotation.set(.038*breath-.262*roar-.121*wind+.181*stun+.236*dead-.1*leap-.228*recoil+tremor,
        .069*sin(time*.624)+side*.275*recoil+.033*roar*sin(4*time),.041*sin(time*.53)-side*.182*recoil);
      jaw.rotation.x=.08+.084*breath+.224*wind+.57*roar+.396*leap+.09*stun+.107*recoil+tremor*1.9;
      for(let g of eyes)g.material.opacity=(1-dead)*(.903+.15*breath+wind);
      fire.material.opacity=(1-dead)*(.459+.103*sin(time*3)+.657*wind+.452*roar+.37*leap);
      if(variant==='bell')for(let i=15;i<17;i++)bones[i].rotation.set(.164*speed*sin(gait)+.179*wind-.34*leap+.194*recoil+.15*roar,0,.14*sin(time+i)+side*.28*recoil);
      for(let i=0;i<4;i++){
        let l=limbs[i],s=l.s,arm=l.arm,idx=i*3+3;
        B.copy(l.mount).applyQuaternion(body.quaternion).add(body.position);
        const gaitPhase=gait+(s<0?PI:0)+(arm?0:PI*.789), swing=cos(gaitPhase)*speed,up=max(0,sin(gaitPhase))*speed;
        E.copy(l.end);
        E.x+=s*(arm?.236*wind+.152*leap+.39*dead+.091*up:.065*wind+.12*dead)+side*.086*recoil;
        E.y+=lift+(arm?.316*up+leap*(1.39-1.05*p)+.112*recoil+.053*roar:.211*up+.231*leap);
        E.z+=(arm?-.423*swing+1.08*leap-.17*wind+.21*slamming+.198*stun:-.343*swing-.356*leap);
        D.subVectors(E,B);let length=max(.001,D.length());D.divideScalar(length);
        length=min(l.a+l.b-.001,max(abs(l.a-l.b)+.005,length));
        P.set(s*(arm?.814:.307),0,arm?-1:1);P.addScaledVector(D,-P.dot(D)).normalize();
        let along=(l.a*l.a-l.b*l.b+length*length)/(2*length);
        K.copy(B).addScaledVector(D,along).addScaledVector(P,sqrt(max(0,l.a*l.a-along*along)));
        E.copy(B).addScaledVector(D,length);
        bones[idx].position.copy(B);bones[idx].quaternion.setFromUnitVectors(l.axisA,temp.subVectors(K,B).normalize());
        bones[idx+1].position.copy(K);bones[idx+1].quaternion.setFromUnitVectors(l.axisB,step.subVectors(E,K).normalize());
        bones[idx+2].position.copy(E);bones[idx+2].rotation.set(-(arm?1.09:.23)*leap+.22*up,-.079*s+leap*.189*s,dead*s*.567+s*.28*leap);
      }
    }
    tick(0,0,{});
    return {root,tick};
  }
  window.makeBeast=makeBeast;
})(THREE);
