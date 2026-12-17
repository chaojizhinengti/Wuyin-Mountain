// Metres. The courier starts on the south bank, looking toward the pass.
'use strict'
function FordLand(ranges=typeof module!=='undefined'&&module.exports?require('../ranges/survey.cjs').data():null){
 const N=641,R=(N-1)/2,{min,max,abs,sin,cos,sqrt,hypot,floor,ceil,PI}=Math
 const sat=x=>x<=0?0:x>=1?1:x,lerp=(a,b,t)=>a+(b-a)*t
 const smooth=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)}
 function rand(seed){
    return ()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
 }
 const dice=rand(979003)
 const table=Float32Array.from({length:65536},()=>dice()*2-1)
 const hash=(x,y)=>table[(x&255)|((y&255)<<8)]
 function noise(x,y){
   const i=floor(x),j=floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b)
   return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)
 }
 function fbm(x,z,k=4){
   let sum=0,a=.605
   for(let i=0;i<k;i++){
      sum+=a*noise(x,z)
      const u=x*1.784+z*1.041
      z=z*1.784-x*1.041+37;x=u+11;a*=.509
   }
   return sum
 }
 const origin=[0,78,2.25]
 // Five places to rest and four freely approached encounters.
 const camps=[
   {name:'听潮客栈',x:0,z:78,h:2.25,entry:[0,78],facing:0},
   {name:'栖云关',x:0,z:10,h:4.8,entry:[0,24],facing:0},
   {name:'丹枫涧',x:98,z:-42,h:13,entry:[83,-36],facing:1.19},
   {name:'旧钟台',x:-100,z:-64,h:12,entry:[-85.4,-56.7],facing:-1.093},
   {name:'照夜坛',x:5,z:-146,h:36,entry:[4,-130],facing:0}
 ]
 const places=[
    // name, x, z, base, yaw, scale. All local facades point south (+Z).
    ['inn',13.5,75.5,2.25,-1.24,1.14],
    ['house',-14,80,2.28,1.13,1.08],
    ['house',19.2,91,2.75,-1.81,1.16],
    ['pavilion',-21.35,71.65,1.61,.51,.93],
    ['shrine',-4.93,86.1,2.25,.55,.87],
    ['gate',0,28,3.44,0,1.07],
    ['tower',-24,26,5.49,.36,1.31],
    ['house',19.6,23,4.39,-.92,1],
    ['pavilion',24,12,5.33,-1.55,1.07],
    ['shrine',-8.7,2.7,4.94,.81,.95],
    ['pavilion',-11.5,-24,9.74,1.54,1.31],
    ['gate',6.5,-66,17.6,.12,.82],
    ['house',81,-58,14.7,.4,1.13],
    ['shrine',110.5,-45.5,13.32,-1.63,1.2],
    ['house',118,-32,13.7,-1.39,.81],
    ['pavilion',115,-61,15.5,-1.21,1.36],
    ['tower',-118,-70,14.15,.87,1.1],
    ['shrine',-106,-78.5,12.46,.35,1.45],
    ['house',-82,-69,12.6,-1.1,.96],
    ['gate',5,-123,34.3,0,1.65],
    ['tower',5,-177,39.8,0,1.72],
    ['house',-18,-158,36.21,.88,1.02],['house',28,-158,36.21,-.88,1.02],
    ['shrine',6,-160,36,0,1.37],
    ['pavilion',-91,80,4.2,.39,1.24],
    ['house',62,88,4.66,-1.41,1],['shrine',78,42,4.75,-1.06,.9],
    ['gate',-160,33,7.6,-.75,1],['pavilion',161,-2,12.35,.14,1.17],
    ['tower',151,-146,44.5,-1.03,1],['shrine',-192,-97,33,-.02,1],
    ['house',10,170,14.2,3.12,1.06],['shrine',-137,188,25,2,.93]
 ]
 const roads=[
   [[-3,175,14],[0,149,11],[-9,119,5.1],[0,95,2.5],origin,[0,70,2.25],[0,63,-2],[0,40,-2],[0,34,2.25],[0,28,3.44],[0,10,4.8],[-2,-13,7.22],[-4,-22,9.04],[4,-40,12],[6.5,-66,17.6],[1,-91,24.5],[5,-123,34.3],[5,-146,36],[5,-173,39]],
   [[0,11,4.8],[22,4,5.3],[43,-9,7.3],[60,-32,8.88],[80,-36,11.54],[98,-42,13],[128,-61,17.53],[145,-85,22.1],[167,-90,24]],
   [[0,11,4.8],[-18,15,4.7],[-21,1,5.42],[-21,-17,7.85],[-31,-40,11.68],[-53,-54,13.8],[-76,-57,13.22],[-100,-64,12],[-140,-82,18],[-183,-89,32]],
   [[-100,-64,12],[-102,-98,16],[-79,-114,22.65],[-50,-117,26.55],[-26,-137,33.67],[5,-146,36],[46,-134,33],[58,-113,26.61],[77,-102,22.6],[81,-73,17.2],[98,-42,13]],
   [[0,82,2.28],[-33,85,3.55],[-69,81,3.2],[-95,86,4.58],[-122,64,5.61],[-157,39,7.7],[-174,9,9],[-172,-26,13.34],[-140,-82,18]],
   [[0,86,2.42],[32,93,3.42],[55,84,4.54],[68,65,4.42],[73,40,4.63],[62,12,5.71],[43,-9,7.3]],
   [[73,40,4.63],[100,28,6.5],[133,29,9.25],[158,5,12],[144,-34,14.22],[98,-42,13]],
   [[-9,119,5.1],[-47,134,11],[-86,126,12],[-95,86,4.58]],
   [[5,-146,36],[19,-184,45],[43,-216,54],[83,-210,49],[112,-186,45.1],[148,-141,44],[167,-90,24]]
 ]
 const relics=[
   [-21.35,71.65,'风铃','写着故人的名字，一夜之间换了三回。'],
   [24,11,'渡册','栖云关收过十七次过路钱，最后一笔用燕印抵了。'],
   [-90.5,80,'折扇','扇骨上有把小尺，恰好够量出一枚燕印。'],
   [161,-2,'绛结','这是月泠幼时的结法。两头一扯，就断作了两半。'],
   [-11.5,-24,'药笺','纸背隐约有字。若两印相逢，请领路人回家。'],
   [114,-61,'铃舌','铃中系的石珠，与涧水打磨出的别无二致。'],
   [-155.5,39,'松烟','余墨还温。前面那人也只比我们快了半个时辰。']
 ]
 const heroTrees=[[-6.9,72.9,'maple',10.5],[7.6,68.8,'pine',13.43],[-9.2,66.6,'pine',14],
     [9.5,82,'broad',11.5],[-6.4,32.3,'pine',14.4],[8.2,30.3,'maple',12.5],
     [-14.1,19.5,'maple',13.6],[15.5,20.7,'pine',12.2],[14.1,-1,'maple',14.4],[-17,-12,'pine',16.5],
     [6.64,-28.6,'pine',10.6],[91,-51.7,'maple',17],[110.3,-37.3,'maple',13.5],[98,-26,'maple',15.2],
     [-115,-49,'broad',14.7],[-1.2,-105.4,'pine',13.8],[18,-133,'maple',13.6],[-12,-137,'pine',18.5]]
 const base=new Float32Array(N*N),dist=new Float32Array(N*N).fill(1e3),rise=new Float32Array(N*N),clear=new Float32Array(N*N).fill(1)
 const line=[],levels=[]
 const at=(x,z)=>(z+R)*N+x+R
 function loop(x,z,span,fn){
    for(let b=max(-R,ceil(z-span));b<=min(R,floor(z+span));b++)for(let a=max(-R,ceil(x-span));a<=min(R,floor(x+span));a++)fn(at(a,b),a-x,b-z,a,b)
 }
 // Sample the paths on the same lattice as the terrain so collision, the
 // walkable surface, the plant exclusion map and the atlas always agree.
 for(const road of roads){
    const track=[]
    for(let i=1;i<road.length;i++){
      const a=road[max(i-2,0)],b=road[i-1],c=road[i],d=road[min(i+1,road.length-1)]
      const steps=ceil(hypot(c[0]-b[0],c[1]-b[1])*1.55)
      for(let j=0;j<=steps;j++){
         const t=j/steps
         function curve(k){return b[k]+.5*t*((c[k]-a[k])+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*b[k]-3*c[k]-a[k]+d[k])))}
         const x=curve(0),z=curve(1),h=lerp(b[2],c[2],t)
         if(!track.length||j)track.push([x,z])
         loop(x,z,13,(idx,u,v)=>{
           const dd=u*u+v*v
           if(dd<dist[idx]){dist[idx]=dd;rise[idx]=h}
         })
      }
    }
    line.push(track)
 }
 function lake(x,z){
    const u=x+noise(x*.037,z*.041)*3.9,v=z+noise(z*.061,x*.049)*2.88
    const left=(hypot((u+22)/74,(v-51)/20)-1)*20
    const cove=(hypot((u+110)/41,(v-3)/42)-1)*41
    const island=(hypot((u+78)/34,(v-39)/21)-1)*21
    return min(left,cove,island)
 }
 for(let z=-R;z<=R;z++){
    for(let x=-R;x<=R;x++){
       const i=at(x,z),d=dist[i]=sqrt(dist[i]),border=smooth(150,288,hypot(x,z*.95))
       const summit=fbm(x*.012,z*.012),land=fbm(x*.036+9,z*.036-15,4),north=smooth(6,227,-z)
       const off=fbm(z*.087,x*.087,3),ridge=abs(fbm(x*.007+5.4,z*.007+4.1))
       const distToLake=lake(x,z)
       let y=3.98+24*north+max(0,-z-38)*.086+max(0,z-95)*.097
       y+=max(0,abs(x)-96)*.061
       const out=smooth(0,16,distToLake)
       y+=out*(land*7+summit*9+8*ridge+off*2.21)
       y+=border*(39+summit*48+land*21+ridge*49)
       y-=6.6*(1-smooth(-6,5,distToLake))
       y=max(y,distToLake<0?-5:1.05+off+out)
       if(distToLake<4)y=lerp(.484*distToLake+off*.4,y,smooth(0,4,distToLake))
       y=lerp(rise[i]+off*.089,y,smooth(2.8,12.7,d))
       base[i]=y
       clear[i]=smooth(1.97,3.35,d)
    }
 }

 for(let i=0;i<camps.length;i++){
    const {x,z,h}=camps[i],r=i===0?7.4:i===4?17.9:12.86
    loop(x,z,r+9,(j,u,v)=>{
       const a=sqrt(u*u+v*v)
       const edge=smooth(r-3,r+7,a)
       base[j]=lerp(h+.04*noise(u*.13,v*.13),base[j],edge)
       clear[j]*=smooth(r-.8,r+2.6,a)
    })
 }
 const size={inn:[13.7,8.3],house:[8.5,6],pavilion:[6.7,6.7],gate:[12.2,2.85],shrine:[3,2.4],tower:[9,9]}
 for(const p of places){
    const [name,x,z,h,angle,scale]=p,w=size[name][0]*scale/2,d=size[name][1]*scale/2
    const a=cos(angle),b=sin(angle)
    loop(x,z,hypot(w,d)+6.5,(i,u,v)=>{
       const m=max(abs(a*u-b*v)-w,abs(b*u+a*v)-d)
       base[i]=lerp(h,base[i],smooth(.42,name==='gate'?3.7:6.17,m))
       clear[i]*=smooth(.17,1.4,m)
    })
    levels.push([x,z,a,b,w,d])
 }
 // Keep natural water under the bridge. Its slightly arched path is separate
 // from the lake bed. Both endpoints are exactly the adjoining road height.
 function deck(z){return 2.25+.85*sin(PI*sat((70-z)/36))}
 loop(0,52,27,(i,u,v,x,z)=>{
   if(abs(x)>13||z<28||z>77)return
   let shore=min(z-34,70-z)
   let y=lerp(2.25,-2.3,smooth(.1,5.64,shore))
   let width=smooth(3.1,12,abs(x))*smooth(-4,2,shore)
   const k=(1-smooth(3.75,12,abs(x)))*smooth(-5,-.1,shore)
   base[i]=lerp(base[i],y,k)
   if(z>35&&z<69)clear[i]*=width
 })
 // The hanging valley descends from the high spring.  The surface is kept
 // separate from the submerged floor so moving water, feet and banks agree.
 const headwaters=[[-105,-30,40.85,4.26],[-95,-26,39.65,3.5],[-88,-19,36.87,3.76],
    [-78,-18,31.78,3.58],[-66,-23,29.56,4.1],[-57,-20,28.92,3.55],[-55,-10,27.6,4.11],
    [-50,-1,26.61,3.3],[-50.7,8,26.12,4.73],[-51,12,26,5.41],[-51,17.46,26,5.61]]
 const stream=[],drift=new Float32Array(N*N).fill(4000),channel=new Int16Array(N*N).fill(-1)
 let arc=0
 for(let i=1;i<headwaters.length;i++){
    const a=headwaters[max(0,i-2)],b=headwaters[i-1],c=headwaters[i],d=headwaters[min(i+1,headwaters.length-1)]
    const count=ceil(hypot(c[0]-b[0],c[1]-b[1])*3.5)
    for(let j=i===1?0:1;j<=count;j++){
       const t=j/count
       function curve(k){
          return b[k]+.5*t*((c[k]-a[k])+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*b[k]-3*c[k]-a[k]+d[k])))
       }
       const x=curve(0),z=curve(1),y=lerp(b[2],c[2],t),w=curve(3)
       const last=stream[stream.length-1]
       if(last)arc+=hypot(x-last.x,z-last.z)
       const n=stream.push({x,z,y,w,arc})-1
       loop(x,z,31,(idx,u,v)=>{
         const dd=u*u+v*v
         if(dd<drift[idx]){drift[idx]=dd;channel[idx]=n}
       })
    }
 }
 const riverY=new Float32Array(N*N)
 const freshet=(x,z)=>sample(riverY,x,z)
 loop(-64,-5,76,(i,u,v,x,z)=>{
    const offset=abs(x+51),near=stream[channel[i]],h=base[i],rough=noise(x*.234,z*.199)
    const q=fbm(x*.068,z*.068),hill=fbm(x*.035,z*.035)
    let y=h
    if(near){
       const d=sqrt(drift[i])
       const w=near.w+(z>9?0:rough*.55+q*.4)
       const out=max(0,d-w)
       const crag=20*max(0,hill+.29)+12*abs(q)+6*rough
       const bank=near.y-.88+.113*rough+(1.72+q*.45)*smooth(w*.36,w+2.1,d)
       const ridge=near.y+.55+max(-.24,crag+1.72)*smooth(.22,12,out)+2*rough
       y=lerp(bank,ridge,smooth(1.4,9,out))
       // Close the spring at the far end, then carve the lip of the cascade.
       const width=smooth(28+q*4,16+q*3,d)*smooth(4.46,11.8,dist[i])
       const lip=15.77+.09*offset+smooth(7,14,offset)*(4.91+1.65*q)
       const rim=smooth(lip+3.12,lip-.05,z)
       if(z>7){
          if(offset<22)y=lerp(y,26.1+max(0,crag+2)*.2,smooth(6.04,10,offset)*smooth(7.4,13,z))
          y=lerp(min(-2.79,h),y,rim)
       }
       y=lerp(h,y,width)
       if(z<=17.95&&d<max(9,w+4)&&width>.8){
          riverY[i]=near.y
          clear[i]*=smooth(w,w+2.13,d)
       }
       if(offset<12&&z>=12&&z<21)clear[i]=0
    }
    const basin=smooth(20.5,12.5,offset+abs(q)*1.4)*smooth(18.7,21.72,z)*smooth(44,32,z)
    y=lerp(y,-3.32+.88*q+rough*.33,basin)
    const crown=smooth(23,12,offset)*smooth(8,12,z)*smooth(29,24,z)
    clear[i]*=1-crown
    base[i]=y
 })
 // Reserve a foot terrace for the old bell platform below the hanging
 // spring. Keep the high cliff at the outer edge. This cut is applied
 // after the fluvial pass, so floodplain noise cannot spill into combat.
 const west=camps[3]
 loop(west.x,west.z,22,(i,u,v,x,z)=>{
    if(v<=3)return
    const radius=hypot(u,v)
    const mask=(1-smooth(14.71,22,radius))*smooth(3,7,v)
    if(!mask)return
    const shelf=west.h+.032*noise(.216*u,.216*v)+smooth(9.7,17.5,radius)*(.226+.172*noise(.519*u,.519*v))
    base[i]=lerp(base[i],shelf,mask)
    clear[i]*=1-mask*(1-smooth(12.5,14.2,radius))
 })
 // A low, wooded headland frames the cascade from the bridge. The high
 // foundation directly under the watchtower is left intact.
 loop(-27,36,14,(i,u,v,x,z)=>{
    const shore=smooth(31.83,37,z+.35*noise(x*.41,z*.41))*smooth(14,6,abs(u))*smooth(49,43,z)
    base[i]=lerp(base[i],min(base[i],-1.63+.69*noise(x*.49,z*.36)),shore)
    if(shore>.17)clear[i]*=1-shore
 })
 const docks=[{x:-13,z:65,name:'听潮埠'},{x:-52,z:70,name:'瀑声矶'},{x:-87,z:57,name:'西山渡'}]
 for(const {x,z} of docks){
    loop(x-1,z,14,(i,u,v,a,b)=>{
       const dx=abs(a-x),dz=b-z,edge=smooth(8,2.44,dx)*smooth(9.54,3.03,dz)*smooth(-13,-8.5,dz)
       const y=dz>=0?.432+min(3.5,dz)*.207:lerp(.433,-2.17,smooth(.05,2.9,-dz))
       const moor=smooth(6,1.8,abs(a-x+2.88))*smooth(.08,-1.83,dz)*smooth(-12,-7,dz)
       base[i]=lerp(lerp(base[i],y,edge),-2.28,moor)
       clear[i]*=(1-smooth(5.43,2,dx)*smooth(6.08,1.16,dz))
    })
 }
 function pier(x,z){
    for(const d of docks)if(abs(x-d.x)<=1.43&&z>=d.z-5.76&&z<=d.z+.04)return d
    return null
 }
 if(ranges){
    if(ranges.offset.length!==base.length)throw Error('山体尺度不符')
    for(let i=0;i<base.length;i++)base[i]+=ranges.offset[i]/3072
 }
 function sample(a,x,z){
    const u=min(N-1.001,max(0,x+R)),v=min(N-1.001,max(0,z+R)),i=u|0,j=v|0
    const tx=u-i,tz=v-j,k=j*N+i
    // Match the exact diagonal used by the render mesh, including steep ridges.
    return tx+tz<1?a[k]+tx*(a[k+1]-a[k])+tz*(a[k+N]-a[k]):a[k+N+1]+(1-tx)*(a[k+N]-a[k+N+1])+(1-tz)*(a[k+1]-a[k+N+1])
 }
 const height=(x,z)=>sample(base,x,z)
 const onBridge=(x,z)=>abs(x)<2.93&&z>=34&&z<=70
 const walk=(x,z)=>onBridge(x,z)?deck(z):pier(x,z)? .43 : height(x,z)
 const path=(x,z)=>sample(dist,x,z)
 function biome(x,z){
    const i=sample(clear,x,z)
    if(i<.12)return 0
    const alt=height(x,z)
    if(alt<.22)return 0
    return min(1,i*smooth(.19,1.8,alt)*(.67+.52*fbm(x*.015+17,z*.015+7,3)+.28*noise(x*.086,z*.086)))
 }
 const hard=[]
 function box(x,z,angle,w,d,h,y=height(x,z)){
    hard.push({x,z,w:w*.5,d:d*.5,a:cos(angle),b:sin(angle),top:y+h,base:y})
 }
 function obstruct(x,z,r=.32){
    for(const h of hard){
      const u=x-h.x,v=z-h.z
      if(abs(u)>h.w+h.d+r||abs(v)>h.w+h.d+r)continue
      if(abs(h.a*u-h.b*v)<h.w+r&&abs(h.b*u+h.a*v)<h.d+r)return h
    }
    return null
 }
 return {N,R,ranges,at,base,dist,clear,height,walk,biome,path,rand,fbm,noise,water:0,radius:R,camps,places,levels,relics,heroTrees,roads,line,origin,stream,freshet,riverY,docks,pier,deck,onBridge,hard,box,obstruct}
}
if(typeof module!=='undefined')module.exports=FordLand
