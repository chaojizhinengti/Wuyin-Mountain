/* 雾隐山 · Residents, rigged meshes and texture atlas. */
;(function(){
'use strict'
const INDEX={"spec":1,"roles":[{"count":119935,"faces":[198858,55402,16628],"morph":[0.00008252004938801442,0.00003483914953517163,0.00005460254789337399,0.0002326960676298367],"bones":[[-1,0,0,0],[0,0,0.893,-0.005],[1,0,1.507,0.014],[1,-0.179,1.344,-0.003],[3,-0.266,1.101,0.028],[4,-0.27,0.887,0.153],[1,0.179,1.344,-0.003],[6,0.266,1.101,0.028],[7,0.27,0.887,0.153],[0,0.074,0.948,0.097],[2,0,1.575,-0.109],[2,0.088555,1.54149,0.038895],[2,-0.088555,1.54149,0.038895],[0,-0.128,0.977,0.106]],"eye":1.57242455,"height":1.736907958984375,"raw":5103443},{"count":121203,"faces":[205076,53448,14936],"morph":[0.00009841806306613713,0.000027399363480215,0.0000393550227007528,0.00021994536692701924],"bones":[[-1,0,0,0],[0,0,0.837,-0.005],[1,0,1.451,0.004],[1,-0.158,1.278,-0.001],[3,-0.226,1.057,0.023],[4,-0.225,0.855,0.146],[1,0.158,1.278,-0.001],[6,0.226,1.057,0.023],[7,0.225,0.855,0.146],[0,0.074,0.892,0.097],[2,0,1.519,-0.119],[2,0.084728,1.481104,0.027992],[2,-0.084728,1.481104,0.027992],[0,-0.128,0.921,0.106]],"eye":1.50772192,"height":1.67042431640625,"raw":5155647}],"bytes":1497868,"sha256":"df29ce5cb519d9ed67cbb68af0bd3f1c7006da3edbc4208e39d5f1626eaaf806"}
const SKIN="@asset(residents/01-skin.webp)"
const BRASS="@asset(residents/02-brass.webp)"
const FORMS="@asset(residents/03-forms.z)"
const {sin,cos,abs,min,max,hypot}=Math
const clamp=x=>Math.max(0,Math.min(1,x))
const labels=['温伯','青芦']
async function unpack(T,buffer){
    const source=new DataView(buffer)
    let pos=0
    function step(size,kind){
        let cur=pos;pos+=size*(kind===2?2:1)
        if(kind===2){
            const out=new Int16Array(size)
            for(let i=0;i<size;i++,cur+=2)out[i]=source.getInt16(cur,true)
            return out
        }
        return new Uint8Array(buffer,cur,size)
    }
    function accum(n,k,size,signed){
        const out=step(n*k,size)
        const src=size===2?new Uint16Array(out.buffer,out.byteOffset,n*k):out
        const values=new Float32Array(n*k)
        const mask=size===2?65535:255
        const first=(mask+1)/2
        for(let j=0;j<k;j++){
            let v=0
            for(let i=0;i<n;i++){
               v=(v+src[j*n+i])&mask
               values[i*k+j]=signed[j]&&v>=first?v-(mask+1):v
            }
        }
        return values
    }
    const assets=[]
    for(const [who,role] of INDEX.roles.entries()){
       if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
       const start=pos,n=role.count
       const geom=new T.BufferGeometry()
       geom.name=labels[who]+' · 暗纹与布褶'
       const attrib=(what,array,n,scale=false)=>geom.setAttribute(what,new T.BufferAttribute(array,n,scale))
       const p=accum(n,3,2,[true,false,true])
       for(let i=0;i<p.length;i++)p[i]*=.00003125
       attrib('position',p,3)
       const oct=accum(n,2,1,[true,true]),normal=new Float32Array(n*3)
       for(let i=0;i<n;i++){
           let x=oct[i*2]/127,y=oct[i*2+1]/127,z=1-abs(x)-abs(y)
           if(z<0){
               const a=x
               x=(1-abs(y))*(x<0?-1:1)
               y=(1-abs(a))*(y<0?-1:1)
           }
           const inv=1/(Math.sqrt(x*x+y*y+z*z)||1)
           normal[i*3]=x*inv;normal[i*3+1]=y*inv;normal[i*3+2]=z*inv
       }
       attrib('normal',normal,3)
       const c=accum(n,3,1,[])
       for(let i=0;i<c.length;i+=3){
           const base=c[i]
           c[i]=base*base/(224*224)
           const g=(base+c[i+1])&255,b=(base+c[i+2])&255
           c[i+1]=g*g/(224*224);c[i+2]=b*b/(224*224)
       }
       attrib('color',c,3)
       const uv=accum(n,2,2,[])
       for(let i=0;i<uv.length;i++)uv[i]/=65535
       attrib('uv',uv,2)
       const joint=step(n,1),ratios=step(n,1)
       const joints=new Uint8Array(4*n),weights=new Uint8Array(4*n)
       for(let i=0;i<n;i++){
          const b=joint[i],t=ratios[i]
          joints[4*i]=b&15;joints[4*i+1]=b>>4
          weights[4*i]=t;weights[4*i+1]=255-t
       }
       attrib('skinIndex',joints,4)
       attrib('skinWeight',weights,4,true)
       geom.morphTargetsRelative=true
       geom.morphAttributes.position=role.morph.map((scale,i)=>{
           const d=accum(n,3,1,[true,true,true])
           for(let k=0;k<d.length;k++)d[k]*=scale
           const a=new T.BufferAttribute(d,3);a.name=['blink','smile','talk','offer'][i]
           return a
       })
       const ranges=[]
       const faces=new Uint32Array(3*role.faces.reduce((a,b)=>a+b))
       let cursor=0
       for(const count of role.faces){
          const f=step(3*count,2)
          ranges.push([cursor,count*3])
          let ia=0
          for(let k=0;k<count;k++){
             ia+=f[k]
             faces[cursor++]=ia;faces[cursor++]=ia+f[count+k];faces[cursor++]=ia+f[2*count+k]
          }
       }
       geom.setIndex(new T.BufferAttribute(faces,1))
       geom.setDrawRange(...ranges[1])
       geom.boundingSphere=new T.Sphere(new T.Vector3(0,.89,.03),1.106)
       if(pos-start!==role.raw)throw Error('山客顶点数据长度有误')
       assets.push({geom,ranges})
    }
    if(pos!==source.byteLength)throw Error('山客形体数据未读完')
    return assets
}
async function inflate(T){
    let src
    if(typeof Uint8Array.fromBase64==='function')src=Uint8Array.fromBase64(FORMS)
    else{
        const raw=atob(FORMS)
        src=new Uint8Array(raw.length)
        for(let i=0;i<raw.length;i++)src[i]=raw.charCodeAt(i)
    }
    const ds=new Blob([src]).stream().pipeThrough(new DecompressionStream('deflate'))
    return unpack(T,await new Response(ds).arrayBuffer())
}
function instance(T,i,assets,material,handle){
    const role=INDEX.roles[i],{geom,ranges}=assets[i]
    const {root}=handle
    const actor=new T.SkinnedMesh(geom,material)
    actor.name=labels[i]+' · 服饰与身形'
    actor.boundingSphere=geom.boundingSphere.clone()
    actor.castShadow=true;actor.receiveShadow=true
    const joints=role.bones.map((_,k)=>{
        const b=new T.Bone();b.name=labels[i]+' · '+k
        b.rotation.order='ZYX'
        return b
    })
    role.bones.forEach(([parent,x,y,z],n)=>{
        const bone=joints[n],p=role.bones[parent]
        if(p){
            bone.position.set(x-p[1],y-p[2],z-p[3]);joints[parent].add(bone)
        }else{bone.position.set(x,y,z);actor.add(bone)}
    })
    const rest=joints.map(b=>b.position.clone())
    actor.updateMatrixWorld(true)
    const skeleton=new T.Skeleton(joints)
    actor.bind(skeleton)
    root.add(actor)
    const eye=new T.Object3D()
    eye.position.set(0,role.eye-role.bones[2][2],.097)
    eye.name=labels[i]+' · 视线'
    joints[2].add(eye)
    const F=i===1
    const mouth=actor.morphTargetInfluences
    const rotate=(j,x,y,z)=>joints[j].rotation.set(x,y,z,'ZYX')
    let last=-1e8,preset=-1
    function update(t=0,dt=0,greeting=0,detail=1,speech){
        detail=min(2,max(0,detail|0))
        if(preset!==detail){
           preset=detail;geom.setDrawRange(...ranges[2-detail])
        }else if(detail===0&&t>=last&&t-last<.057&&greeting<.01)return
        last=t
        const g=clamp(greeting),phase=t+(F?.63:.07)
        const breath=sin(phase*1.84)+.22*sin(phase*3.39),curl=sin(phase*1.16)
        const wave=sin(phase*5.32),turn=.127*sin(.58*phase)+.041*cos(phase*1.19)
        const bend=F?.092:.156,tilt=.027*cos(phase*.88)
        const origin=rest[1]
        joints[1].position.set(origin.x+.00065*curl,origin.y+.00281*breath,origin.z+.00114*breath)
        rotate(1,.009*breath+g*(bend+.029*wave),.028*curl+g*(F?-.09:.09),.011*sin(phase*.94))
        rotate(2,.012*cos(phase*1.61)+g*(.052+.047*wave),turn*(1-.81*g)+g*(F?.068:-.067),tilt-.014*g)
        for(let j=0;j<2;j++){
            const s=j?1:-1,k=3+3*j,main=(s>0)===F
            rotate(k,-.011*cos(phase*1.42+s)+g*(main?(F?-.37:-.42):-.129),
                .026*s*curl+g*s*(main?-.12:.078),.014*s*breath+g*s*(main?.213:-.025))
            rotate(k+1,-.019*cos(phase*.96+s)+g*(main?(F?-1.42:-.927):-.147),
                -.016*s*breath+g*s*(main?.13:-.031),g*s*(main?.081:-.021))
            rotate(k+2,-.013*wave+g*(main?(F?.29:-.13):0),
                .022*cos(phase*1.83+s)+g*s*(main?(F?1.155:1.071):0),.011*wave+g*s*(main?-.066+.112*wave:0))
        }
        rotate(9,-.013*sin(phase*2.4)-.112*g,.021*curl,.027*cos(phase*1.77))
        rotate(10,-.013*breath-.095*g,.032*curl,.026*sin(phase*2.4))
        if(F){
           rotate(11,-.058*wave-g*.151,.019*curl,.063*sin(phase*3.41))
           rotate(12,-.061*wave-g*.151,.029*curl,.063*sin(phase*3.41+.32))
        }
        rotate(13,-.019*wave-.115*g,.032*curl,.018*sin(phase*1.5))
        const p=(phase*.916)%7.93
        mouth[0]=max(0,1-abs((p-.91)/.105),1-abs((p-4.26)/.114),1-abs((p-4.59)/.084))
        mouth[1]=clamp(.163+.059*breath+(F?.441:.364)*g)
        mouth[2]=Number.isFinite(speech)?clamp(speech):clamp(g*(.249+.159*sin(t*14.1)+.179*sin(t*28.4)))
        mouth[3]=g
    }
    handle.head=joints[2];handle.eye=eye;handle.mesh=actor;handle.skeleton=skeleton
    handle.update=update
    update(0,0,0,1)
}
window.FordResidents=function FordResidents(T,opt={}){
   const loader=new T.TextureLoader()
   let assets,material,disposed=false
   const pending=[],created=[]
   const ready=Promise.all([
       inflate(T),loader.loadAsync('data:image/webp;base64,'+SKIN),
       loader.loadAsync('data:image/webp;base64,'+BRASS)
   ]).then(([geometry,albedo,orm])=>{
       if(disposed){
           for(const asset of geometry)asset.geom.dispose()
           albedo.dispose();orm.dispose()
           return
       }
       assets=geometry
       albedo.name='听潮 · 纹样';orm.name='听潮 · 材质'
       albedo.colorSpace=T.SRGBColorSpace
       albedo.anisotropy=4;orm.anisotropy=2
       material=new T.MeshStandardMaterial({
          map:albedo,roughnessMap:orm,metalnessMap:orm,bumpMap:orm,bumpScale:.0065,
          metalness:1,roughness:1,side:T.DoubleSide,vertexColors:true,
          envMap:opt.environment?.texture||null,envMapIntensity:.61
       })
       material.name='听潮 · 丝麻与珠玉'
       for(const [n,item] of pending)instance(T,n,assets,material,item)
       pending.length=0
   })
   function create(i=0){
       if(disposed)throw Error('听潮客栈角色已释放')
       if(i!==0&&i!==1)throw RangeError('山客编号须为 0 或 1')
       const root=new T.Group()
       root.name=labels[i]
       const item={root,name:labels[i],eyeHeight:INDEX.roles[i].eye,height:INDEX.roles[i].height,update(){}}
       if(assets)instance(T,i,assets,material,item)
       else pending.push([i,item])
       created.push(item)
       return item
   }
   function dispose(){
      if(disposed)return
      disposed=true
      pending.length=0
      created.forEach(h=>{h.root.removeFromParent();h.skeleton?.dispose()})
      if(material){material.map.dispose();material.roughnessMap.dispose();material.dispose()}
      assets?.forEach(s=>s.geom.dispose())
   }
   return {create,ready,get material(){return material},dispose}
}
})()
