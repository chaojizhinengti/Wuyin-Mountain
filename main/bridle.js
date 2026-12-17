'use strict'
// One metre horse clearance grid with a soft preference for actual roads.
// A* runs off the main thread. Only serializable terrain and footprints cross
// the boundary. The simulation checks the oriented body at 120 Hz as well.
function bridlePaths(){
 let n,r,h,cost,occ,dist,heap,weights,scores,from,seen,closed,id=0
 const {min,max,round,hypot,abs,floor,ceil,sqrt}=Math
 const idx=(x,z)=>round(x)+r+(round(z)+r)*n
 function setup(data){
    n=data.n;r=(n-1)>>1;h=data.ground;dist=data.dist
    const count=n*n
    cost=new Float32Array(count)
    occ=new Uint8Array(count)
    from=new Int32Array(count);scores=new Float32Array(count)
    seen=new Uint32Array(count);closed=new Uint32Array(count)
    heap=new Uint32Array(32768);weights=new Float32Array(32768)
    function box(x,z,w,d,a,b,y,top,round){
       const range=ceil(hypot(w,d))
       for(let i=max(-r,floor(z-range));i<=min(r,ceil(z+range));i++){
          for(let j=max(-r,floor(x-range));j<=min(r,ceil(x+range));j++){
             const k=idx(j,i)
             if(h[k]>top+.08||h[k]<y-2.62)continue
             const u=j-x,v=i-z
             if(round?u*u+v*v<w*w:abs(u*a-v*b)<w&&abs(u*b+v*a)<d)occ[k]=1
          }
       }
    }
    for(const b of data.hard)box(b.x,b.z,b.w+1.032,b.d+1.032,b.a,b.b,b.base,b.top,false)
    for(const [x,z,w] of data.trees)box(x,z,1.14+w*.86,1.14+w*.86,1,0,-500,500,true)
    for(let z=-293;z<=293;z++){
       for(let x=-293;x<=293;x++){
          const i=idx(x,z)
          if(occ[i]||h[i]<.086||h[i]>110||x*x+z*z>293*293)continue
          let slope=max(abs(h[i]-h[i+1]),abs(h[i]-h[i-1]),abs(h[i]-h[i+n]),abs(h[i]-h[i-n]))
          if(slope>1.23)continue
          cost[i]=1+min(2.93,max(0,dist[i]-.39)*.396)+slope*.65+slope*slope*1.81
       }
    }
    for(let k=n+1;k<count-n-1;k++)if(occ[k]===1){
       for(const j of [k-1,k+1,k+n,k-n,k-1+n,k+1+n,k-n-1,k-n+1])if(cost[j])cost[j]+=1.79
    }
 }
 function route(data){
    const {x,z,tx,tz}=data
    const ring=(x,z,m)=>{
       let best=0,score=1e5
       for(let i=round(z)-m;i<=round(z)+m;i++)for(let j=round(x)-m;j<=round(x)+m;j++){
          if(j< -r||j>r||i< -r||i>r)continue
          const k=idx(j,i)
          if(!cost[k])continue
          const d=(x-j)**2+(z-i)**2+.135*cost[k]
          if(d<score){best=k;score=d}
       }
       return best
    }
    const start=ring(x,z,3),target=ring(tx,tz,6)
    if(!start||!target||abs(h[start]-data.height)>1.34)return []
    id++;let tail=0
    const dx=target%n,dz=floor(target/n)
    function offer(k,value){
       if(tail>=heap.length){
          const h2=new Uint32Array(heap.length*2),w2=new Float32Array(weights.length*2)
          h2.set(heap);w2.set(weights);heap=h2;weights=w2
       }
       let m=tail++
       while(m){
          const prev=(m-1)>>1
          if(weights[prev]<=value)break
          heap[m]=heap[prev];weights[m]=weights[prev]
          m=prev
       }
       heap[m]=k;weights[m]=value
    }
    function take(){
       const v=heap[0],k=heap[--tail],a=weights[tail]
       let m=0
       while(2*m+1<tail){
          let child=2*m+1
          if(child+1<tail&&weights[child+1]<weights[child])child++
          if(weights[child]>=a)break
          heap[m]=heap[child];weights[m]=weights[child];m=child
       }
       heap[m]=k;weights[m]=a
       return v
    }
    offer(start,0);seen[start]=id;from[start]=0;scores[start]=0
    const delta=[1,-1,n,-n,1+n,1-n,-1+n,-1-n]
    let reached=0,dBest=Infinity
    while(tail){
       const k=take()
       if(closed[k]===id)continue
       closed[k]=id
       const ds=(k%n-dx)**2+(floor(k/n)-dz)**2
       if(ds<dBest){dBest=ds;reached=k}
       if(k===target)break
       for(let l=0;l<8;l++){
          const j=k+delta[l]
          if(!cost[j]||closed[j]===id)continue
          const diagonal=l>=4,step=diagonal?1.414214:1
          if(diagonal&&(!cost[k+(l<6?1:-1)]||!cost[k+(l%2?-n:n)]))continue
          if(abs(h[j]-h[k])>.79*step)continue
          const next=scores[k]+step*(cost[k]+cost[j])*.5
          if(seen[j]===id&&next>=scores[j]-.0001)continue
          const x=abs(j%n-dx),z=abs(floor(j/n)-dz)
          seen[j]=id;scores[j]=next;from[j]=k
          offer(j,next+max(x,z)+.414214*min(x,z))
       }
    }
    if(!reached||dBest>49)return []
    const out=[]
    for(let i=reached;i;i=from[i])out.push([i%n-r,floor(i/n)-r])
    out.reverse()
    // A symmetric kernel rounds stair steps; narrow gaps keep grid clearance.
    for(let j=1;j<out.length-1;j++){
       const p=out[j],a=out[j-1],b=out[j+1]
       p[0]+=.25*(a[0]+b[0]-p[0]*2)
       p[1]+=.25*(a[1]+b[1]-p[1]*2)
    }
    return out
 }
 return {setup,route}
}
function FordBridleway(L,trees){
 const ground=L.base.slice()
 for(let z=28;z<=75;z++)for(let x=-5;x<=5;x++)ground[L.at(x,z)]=L.walk(x,z)
 const input={n:L.N,ground,dist:L.dist,hard:L.hard,trees:trees.map(x=>[x[0],x[1],x[2]])}
 let actor,local,url,serial=0,complete,pending
 function fallback(){
    if(actor){actor.terminate();actor=null}
    if(!local){local=bridlePaths();local.setup(input)}
    if(pending)resolve({sequence:serial,path:local.route(pending)})
 }
 function resolve({sequence,path}){
    if(sequence!==serial)return
    const cb=complete;complete=pending=null
    if(cb)cb(path)
 }
 function prepare(){
    if(local||actor)return
    if(typeof Worker==='undefined')return fallback()
    try{
       const source='const paths=('+bridlePaths.toString()+')();onmessage=e=>{const m=e.data;if(m.ground){paths.setup(m);postMessage({warm:true})}else postMessage({sequence:m.sequence,path:paths.route(m)})}'
       url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
       actor=new Worker(url)
       actor.onmessage=({data})=>{if(data.warm){URL.revokeObjectURL(url);url=null}else resolve(data)}
       actor.onerror=e=>{e.preventDefault();if(url)URL.revokeObjectURL(url);url=null;fallback()}
       actor.postMessage(input)
    }catch{fallback()}
 }
 function clear(){serial++;complete=pending=null}
 function guide(p,x,z,callback){
    clear();prepare()
    complete=callback;pending={sequence:serial,x:p.x,z:p.z,height:p.h,tx:x,tz:z}
    if(actor)actor.postMessage(pending);else fallback()
 }
 return {prepare,guide,clear}
}
if(typeof module!=='undefined'&&module.exports)module.exports=FordBridleway
