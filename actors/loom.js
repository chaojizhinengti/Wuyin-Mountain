function createLoom(){
 const jobs=new Map(),work=[]
 let worker=null,url=null,key=0,useWorker=!!(window.Worker&&window.URL&&window.Blob)
 const stop=()=>{
   worker?.terminate();worker=null
   if(url)URL.revokeObjectURL(url)
   url=null;useWorker=false
 }
 const fail=()=>{
   stop()
   for(const job of jobs.values())job.retry()
   jobs.clear()
 }
 function run(fn,bytes,canvas,silver,paint){
   const {width:w,height:h}=canvas
   if(!useWorker){paint(fn(bytes,w,h,silver));return}
   if(!worker)try{
      const code='const bake=('+fn.toString()+');onmessage=({data})=>{const [id,...x]=data;const result=bake(...x);postMessage([id,result],result.map(a=>a.buffer))}'
      url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
      worker=new Worker(url)
      worker.onmessage=({data:[id,result]})=>{
         const job=jobs.get(id)
         if(job){jobs.delete(id);job.apply(result)}
      }
      worker.onerror=e=>{e.preventDefault();fail()}
      worker.onmessageerror=fail
   }catch{
      fail();paint(fn(bytes,w,h,silver));return
   }
   const id=++key
   work.push(new Promise((resolve,reject)=>{
     const apply=result=>{try{paint(result);resolve()}catch(e){reject(e)}}
     jobs.set(id,{apply,retry(){
        try{apply(fn(canvas.getContext('2d').getImageData(0,0,w,h).data,w,h,silver))}
        catch(e){reject(e)}
     }})
     try{worker.postMessage([id,bytes,w,h,silver],[bytes.buffer])}
     catch{fail()}
   }))
 }
 async function finish(){
    try{await Promise.all(work)}
    finally{stop();work.length=0}
 }
 return {run,finish}
}
