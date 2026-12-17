'use strict'
// March along the hanging valley's steep contours in metres. The same
// deterministic list builds the Blender collection, draw calls and water grid.
function FordCrags(L){
 const {PI,abs,min,max,cos,sin,hypot,floor,atan2}=Math
 const {height,noise,path}=L,R=L.rand(2291825),list=[],shallows=new Map()
 function add(x,y,z,a,w,h,d,kind,tint){
    // Preserve room for the follow camera behind the bell keeper. Place
    // the foot of an overhanging formation into the same cut as the earth.
    const range=hypot(x+100,z+64)
    if(z< -38&&range<22){
       const tx=(x+100)/range,tz=(z+64)/range
       const extent=abs(tx*cos(a)-tz*sin(a))*w+abs(tx*sin(a)+tz*cos(a))*d
       const edge=15.471+.894*extent
       if(range<edge){
          x=-100+tx*edge;z=-64+tz*edge
          y=max(y,height(x,z)-.42*h)
       }
    }
    const index=list.length
    const b={x,y,z,a,w,h,d,kind,tint}
    list.push(b)
    if(y-h<.47&&y+h>-.49){
       const r=hypot(w,d)*1.14
       const stat={x,z,rw:1/(w*1.08+.25),rd:1/(d*1.06+.23),a:cos(a),b:sin(a)}
       for(let i=floor((x-r)/6);i<=floor((x+r)/6);i++)for(let j=floor((z-r)/6);j<=floor((z+r)/6);j++){
          const code=i*1024+j
          if(!shallows.has(code))shallows.set(code,[])
          shallows.get(code).push(stat)
       }
    }
    if(y+h>.31&&h>.54)L.box(x,z,a,w*1.69,d*1.67,h*1.96,y-h)
    return index
 }
 const dx=.72
 const tracks=[-1.31,2.36,6.85,13.36,20.63,29.39,34.12,39.97,46.91,52.38]
 for(let t=0;t<tracks.length;t++){
    const mark=tracks[t],candidates=[],centres=[]
    for(let z=-52;z<27;z+=.616)for(let x=-138;x< -23;x+=.616){
       if(z>7&&x> -73&&x< -32||z>21&&x> -60)continue
       const y=height(x,z),error=abs(y-mark)
       if(error>3.11||L.freshet(x,z)>.1||path(x,z)<7.12)continue
       const dx0=(height(x-dx,z)-height(x+dx,z))/(2*dx)
       const dz0=(height(x,z-dx)-height(x,z+dx))/(2*dx)
       const slope=hypot(dx0,dz0)
       if(error>.41*slope||slope<1.37||slope<2.16&&R()<.71)continue
       candidates.push([R()-.05*error,x,y,z,slope,atan2(dx0,dz0)])
    }
    candidates.sort((a,b)=>b[0]-a[0])
    for(const [weight,x,y,z,slope,angle] of candidates){
       const scale=.79+.47*R(),stratum=1.13+noise(x*.06,z*.06)*.21
       let w=(t<2?2.58:3.46)*scale*stratum
       let d=w*(.44+R()*.48)
       let h=(t===0?1.88:t===1?2.14:3.91)*(.84+R()*.61)
       // Preserve irregular negative space instead of repeating a brick bond.
       if(centres.some(c=>hypot(x-c.x,z-c.z)<(c.w+w)*.648))continue
       centres.push({x,w,z})
       const k=R(),a=angle+(R()-.5)*.51
       if(t>1&&k<.28){h*=1.51;d*=.92;w*=.81}
       if(t>1&&k>.71){h*=.67;d*=1.15;w*=1.39}
       const amt=R()*.58-.19
       const u=x+sin(angle)*d*amt,v=z+cos(angle)*d*amt
       const kind=t===0?3:k<.23?0:k<.64?1:k<.85?2:3
       const shade=.73+.21*R()
       add(u,y+(R()-.5)*h*.83,v,a,w,h,d,kind,shade)
       if(t<2&&R()<.77){
          const n=2+floor(R()*4)
          for(let i=0;i<n;i++){
              const b=a+(R()-.5)*2.8,rad=d*(.7+.59*R())
              const xx=u+rad*sin(b),zz=v+rad*cos(b)
              const r=(.29+R()**1.4*1.36)
              if(height(xx,zz)>2.3)continue
              add(xx,(R()-.86)*r,zz,b+.51*R(),r,r*(.51+.32*R()),r*.68,i%4,shade*.88)
          }
       }
    }
 }
 L.reefs=(x,z)=>{
    const cell=shallows.get(floor(x/6)*1024+floor(z/6))
    if(!cell)return false
    for(const b of cell){
       const u=x-b.x,v=z-b.z
       if(((u*b.a-v*b.b)*b.rw)**2+((u*b.b+v*b.a)*b.rd)**2<1)return true
    }
    return false
 }
 return list
}
if(typeof module!=='undefined'&&module.exports)module.exports=FordCrags
