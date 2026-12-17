'use strict'
// Decode the DCC master with the browser's native inflater. The exact
// height deltas feed both the simulation and the visible ground vertices.
async function FordRanges(T,pack){
 const payload=atob(pack.payload),bytes=new Uint8Array(payload.length)
 for(let i=0;i<payload.length;i++)bytes[i]=payload.charCodeAt(i)
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
 const array=await new Response(stream).arrayBuffer()
 let at=0
 function section(Type,n){
    const bpe=Type.BYTES_PER_ELEMENT
    const s=at%bpe?new Type(array.slice(at,at+bpe*n)):new Type(array,at,n)
    at+=n*bpe
    return s
 }
 const offset=section(Int16Array,pack.n),occlusion=section(Uint8Array,pack.n)
 const rocks=[[],[],[]]
 for(const [k,level,n,ix] of pack.rocks){
    const g=new T.BufferGeometry()
    g.name='石脊 · '+k+'/'+level
    const p=section(Int16Array,3*n)
    g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(p,x=>x/21963),3))
    g.setAttribute('normal',new T.BufferAttribute(section(Int8Array,3*n),3,true))
    g.setAttribute('color',new T.BufferAttribute(section(Uint8Array,3*n),3,true))
    g.setIndex(new T.BufferAttribute(section(Uint16Array,ix),1))
    rocks[level][k]=g
 }
 if(at!==array.byteLength)throw Error('山体模型核验失败')
 return {offset,occlusion,rocks}
}
