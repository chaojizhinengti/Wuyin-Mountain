'use strict'
// Per-vertex fields and shape offsets measured on the facial sculpt. All
// channels remain in rest space when muscles and the mandible move.
function FordComplexion(T,opt){
 const records=new Map(),checks=[]
 const {max,min,cos,sin,sqrt,exp,round}=Math
 const width=192,height=64
 const lut=new Uint8Array(width*height*4)
 for(let y=0;y<height;y++){
    const c=y/(height-1)
    // A Gaussian on a curved surface. Radii are in millimetres. A mixture
    // of narrow and wide transport terms distinguishes achromatic surface
    // return from the longer paths beneath the epidermis.
    const arc=.034+c*c*.98
    let weight=0,side=0
    for(let i=-16;i<=16;i++){
       const u=i*.179
       const gauss=exp(-u*u*.5)
       weight+=gauss
       side+=max(0,sin(u*arc))*gauss
    }
    for(let j=0;j<3;j++){
       const k=[1.184,.598,.318][j]
       const axial=new Float32Array(33),cross=new Float32Array(33)
       for(let i=0;i<33;i++){
          const a=(i-16)*.179,gauss=exp(-a*a*.5)/weight
          axial[i]=cos(a*arc*k)*gauss;cross[i]=sin(a*arc*k)*gauss
       }
       for(let x=0;x<width;x++){
          const mu=x*2/(width-1)-1,ortho=sqrt(max(0,1-mu*mu))
          let h=0
          for(let i=0;i<33;i++)h+=max(0,axial[i]*mu+cross[i]*ortho)
          lut[(y*width+x)*4+j]=round(255*min(1,h))
          if(!j)lut[(y*width+x)*4+3]=round(255*side/weight)
       }
    }
 }
 const profile=new T.DataTexture(lut,width,height,T.RGBAFormat)
 profile.name='温玉 · 肌理漫射积分'
 profile.minFilter=profile.magFilter=T.LinearFilter;profile.needsUpdate=true
 opt.tex.transport=profile
 async function read(role,table){
    const compressed=atob(table.stream),src=new Uint8Array(compressed.length)
    for(let i=0;i<src.length;i++)src[i]=compressed.charCodeAt(i)
    const raw=await new Response(new Blob([src]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
    const n=table.points
    if(raw.byteLength!==16*n||raw.byteLength!==table.bytes||table.format!==1)throw Error('面部测量数据不匹配 '+role)
    const p=new Int16Array(raw,0,n*3),d=new Int16Array(raw,6*n,n*3),channels=new Uint8Array(raw,12*n)
    records.set(role,{p,d,channels,table})
    delete table.stream
 }
 function bind(role,i,g,pos){
    const rec=records.get(role)
    if(!rec)return
    const {table,p,d,channels}=rec
    const count=pos.length/3
    if(i===1){
       const e=new Uint8Array(count*4)
       for(let j=0;j<count;j++){e[j*4]=96;e[j*4+1]=11;e[j*4+2]=51;e[j*4+3]=101}
       g.setAttribute('tissue',new T.BufferAttribute(e,4,true))
    }
    if(i!==table.face)return
    if(count!==table.points||g.morphAttributes.position?.length+1!==table.frames)throw Error('表情通道顺序变化 '+role)
    const mesh=new Uint8Array(count*4)
    for(let j=0;j<4;j++)for(let k=0;k<count;k++)mesh[4*k+j]=channels[k+count*j]
    g.setAttribute('tissue',new T.BufferAttribute(mesh,4,true))
    for(let j=0;j<3;j++)for(let k=0;k<count;k++)pos[3*k+j]+=p[k+count*j]*1.e-7
    const normals=[g.attributes.normal,...(g.morphAttributes.normal||[])]
    for(const attr of normals){
       const v=attr.array
       for(let k=0;k<count;k++){
          const x=v[k*3]+d[k]/32767,y=v[k*3+1]+d[k+count]/32767,z=v[k*3+2]+d[k+count*2]/32767
          const r=1/sqrt(max(1.e-9,x*x+y*y+z*z))
          v[k*3]=x*r;v[k*3+1]=y*r;v[k*3+2]=z*r
       }
       attr.needsUpdate=true
    }
    checks.push({role,count,forms:table.frames-1,normals:normals.length,peak:table.sculptMM,rays:table.rays})
 }
 return {read,bind,checks,profile}
}
