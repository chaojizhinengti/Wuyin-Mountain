'use strict'
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib')
const locationOnDisk=path.join(__dirname,'relief.z')
function field(){
  const meta=JSON.parse(fs.readFileSync(path.join(__dirname,'relief.json')))
  const packed=fs.readFileSync(locationOnDisk)
  if(require('node:crypto').createHash('sha256').update(packed).digest('hex')!==meta.sha256)throw Error('Bad geodata')
  return {...meta,payload:packed.toString('base64')}
}
function data(){
   const o=field(),buf=zlib.inflateSync(Buffer.from(o.payload,'base64')),n=o.n
   return {offset:new Int16Array(buf.buffer,buf.byteOffset,n),occlusion:new Uint8Array(buf.buffer,buf.byteOffset+2*n,n)}
}
module.exports={field,data}
