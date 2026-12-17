// The animation drivers own the skeleton, cloth and shape channels.
// Every visible rest position and triangle is read from the Blender export.
'use strict'
window.FordStudio=function(T,opt,archive){
 const actors=new Map(),inflight=new Map(),mounted=[],seen=new WeakMap()
 const monsoon=FordMonsoon(T,opt),complexion=FordComplexion(T,opt),wardrobe=FordWardrobe(T,opt)
 const roles=['Shen','Yue','small','mask','bell']
 const {max,min,abs}=Math
 function inflate(name){
    if(inflight.has(name))return inflight.get(name)
    const work=(async()=>{
       const a=archive[name],compressed=atob(a.stream)
       const bytes=new Uint8Array(compressed.length)
       for(let k=0;k<bytes.length;k++)bytes[k]=compressed.charCodeAt(k)
       const buffer=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
       if(buffer.byteLength!==a.bytes||a.format!==4)throw Error('角色文件长度不符 · '+name)
       if(a.portrait){await complexion.read(name,a.portrait);delete a.portrait}
       if(a.rain){await monsoon.read(name,a.rain);delete a.rain}
       actors.set(name,{meta:a,data:new Uint8Array(buffer)})
       delete archive[name]
    })()
    inflight.set(name,work)
    return work
 }
 const ready=Promise.all(roles.map(inflate))
 function shadowForm(base,form,i){
    const skinned=base.isSkinnedMesh
    const shade=skinned?new T.SkinnedMesh(form,base.material):new T.Mesh(form,base.material)
    if(skinned){
       form.setAttribute('skinIndex',base.geometry.attributes.skinIndex)
       form.setAttribute('skinWeight',base.geometry.attributes.skinWeight)
       shade.bind(base.skeleton,base.bindMatrix)
    }
    shade.layers.set(6);shade.name='投影 · '+i
    shade.userData.silhouette=true;shade.userData.noShade=true
    shade.frustumCulled=false
    base.userData.noShade=true
    base.add(shade)
 }
 function mount(a,role){
    const cached=[]
    a.root.traverse(o=>{if(o.isMesh)cached.push(o)})
    if(seen.has(cached[0]?.geometry)){
       a.isMaster=true
       const first=seen.get(cached[0].geometry)
       for(const [i,form] of first.proxies)shadowForm(cached[i],form,i)
       return first
    }
    const {data,meta}=actors.get(role)
    let k=0
    function delta(dst,offset,count,wide=false,mul=1,add=0){
       let v=0
       const stride=dst.length/count
       for(let i=0;i<count;i++){
          const lo=data[k+i]|(data[k+i+count]<<8)
          v=wide?v+((lo|(data[k+i+count*2]<<16))<<8>>8):((v+lo)&65535)
          dst[offset+i*stride]=v*mul+add
       }
       k+=count*(wide?3:2)
    }
    function coords(r){
       const p=new Float32Array(r.n*3)
       for(let u=0;u<3;u++)delta(p,u,r.n,false,r.bounds[u+3],r.bounds[u])
       return p
    }
    function index(n,c){
       const a=n>65535?new Uint32Array(c):new Uint16Array(c)
       delta(a,0,c,n>65535)
       return new T.BufferAttribute(a,1)
    }
    function vec(n,tint=false){
       const a=new Float32Array(n*3)
       for(let i=0;i<3;i++)for(let j=i;j<a.length;j+=3){
           const x=data[k++]
           a[j]=tint?x*x*(1.54/65025):(x<<24>>24)/127
       }
       return new T.BufferAttribute(a,3)
    }
    const pieces=cached,ornaments=[],tiers=[],proxies=[]
    if(pieces.length!==meta.items.length)throw Error('动作与模型不匹配 · '+role)
    const isHuman=role==='Shen'||role==='Yue'
    const stats={role,shadow:0,high:0,action:0,trim:0,vertices:0,shape:0}
    meta.items.forEach((rec,i)=>{
       const g=pieces[i].geometry,p=g.attributes.position
       if(rec.n!==p.count)throw Error(role+' · 顶点不匹配 '+i)
       const newP=coords(rec)
       if(isHuman)complexion.bind(role,i,g,newP)
       // Absolute blend shapes inherit the rest-pose sculpt as an offset.
       if(g.morphAttributes.position&&!g.morphTargetsRelative){
          for(const attribute of g.morphAttributes.position){
             const ar=attribute.array
             for(let j=0;j<ar.length;j++)ar[j]+=newP[j]-p.array[j]
             attribute.needsUpdate=true
             stats.shape++
          }
       }
       p.array.set(newP);p.needsUpdate=true
       const hi=index(rec.n,rec.t)
       g.setIndex(hi)
       if(rec.c){
          const c=g.attributes.color?'color':'fiberColor'
          g.setAttribute(c,vec(rec.n,true))
       }
       if(rec.low){
          const game=index(rec.n,rec.low)
          tiers.push({geo:g,hi,game})
       }
       if(isHuman)pieces[i].userData.noShade=true
       if(rec.shadow){
          const form=new T.BufferGeometry()
          form.setAttribute('position',p)
          form.setIndex(index(rec.n,rec.shadow))
          proxies.push([i,form])
          shadowForm(pieces[i],form,i)
          stats.shadow+=rec.shadow/3
       }
       stats.high+=rec.t/3
       stats.action+=(rec.low||rec.t)/3
       stats.vertices+=p.count
       g.boundingBox=null;g.boundingSphere=null
    })
    for(const r of meta.detail){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.BufferAttribute(coords(r),3))
       g.setIndex(index(r.n,r.t))
       g.setAttribute('color',vec(r.n,true))
       g.setAttribute('normal',vec(r.n))
       const material=new T.MeshStandardMaterial({vertexColors:true,metalness:r.metal,roughness:r.rough,side:T.DoubleSide})
       material.name=r.name
       const mesh=new T.Mesh(g,material)
       mesh.name=r.name
       mesh.userData.chased=mesh.userData.noShade=true
       const joint=typeof r.parent==='string'
       const holder=joint?a.root.getObjectByName(r.parent):pieces[r.parent]
       if(!holder)throw Error('装束挂点未找到 · '+r.parent)
       if(joint)mesh.userData.garment=true
       holder.add(mesh)
       ornaments.push(mesh)
       stats.high+=r.t/3;stats.action+=r.t/3;stats.trim+=r.t/3
       stats.vertices+=r.n
    }
    if(k!==data.length)throw Error(role+' · 模型缓存校验失败')
    // Skylight is integrated once by the sky pass. Only the lacquer, metal
    // and jade need its non-diffuse term, textiles have their own velvet lobe.
    const mats=new Set()
    for(const o of pieces.concat(ornaments)){
       const m=o.material
       if(mats.has(m))continue
       mats.add(m)
       if(isHuman)FordPorcelain(T,opt,o,role)
       // Each veil is a thin woven surface. Its two sides share a BRDF.
       if(m.transparent&&m.side===T.DoubleSide&&/绡纱/.test(m.name))m.forceSinglePass=true
       if((role==='Shen'||role==='Yue')&&(m?.isMeshPhongMaterial||m?.isMeshStandardMaterial)&&!m.userData.lunar){
          // A broad anisotropic edge catches the sky where the dense fibres
          // of a dark coat would otherwise disappear against the night pines.
          const compile=m.onBeforeCompile,base=m.customProgramCacheKey()
          m.userData.lunar=true
          m.customProgramCacheKey=()=>base+'_mountain_silk'
          m.onBeforeCompile=function(shader,r){
             compile.call(this,shader,r)
             shader.uniforms.twillWeather={value:opt.weather}
             shader.fragmentShader='uniform vec4 twillWeather;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
                vec3 edgeV=normalize(vViewPosition);
                float facingT=1.-clamp(dot(normal,edgeV),0.,1.);
                vec3 threadN=normalize(vec3(.743,.656,.043));
                float edgeT=pow(facingT,2.74)*(.48+.52*abs(dot(normal,threadN)));
                float edgeKey=1.-smoothstep(.023,.328,dot(diffuseColor.rgb,vec3(.199,.709,.092)));
                outgoingLight+=edgeKey*(twillWeather.y+.172*twillWeather.x)*vec3(.049,.105,.198)*
                    (.063+edgeT*.99+.143*max(0.,dot(normal,threadN)));
                outgoingLight+=edgeKey*vec3(.016,.027,.041)*edgeT;
                outgoingLight+=twillWeather.x*vec3(.118,.163,.192)*pow(max(dot(reflect(-edgeV,normal),threadN),0.),39.);
                #include <opaque_fragment>
             `)
          }
       }
       if(m?.isMeshStandardMaterial){
          if(opt.environment&&(m.metalness>.17&&!m.metalnessMap||/玉|珠|冰种/.test(m.name))){
             m.envMap=opt.environment.texture
             m.envMapIntensity=m.metalness>.45?.95:.49
          }
          if(/颈部/.test(m.name))m.color.multiplyScalar(1.24)
       }
    }
    if(isHuman)monsoon.prepare(role,a,pieces)
    const entry={a,tiers,ornaments,stats,proxies,high:true}
    if(isHuman)wardrobe.join(entry,pieces)
    if(tiers.length)mounted.push(entry)
    seen.set(pieces[0].geometry,entry)
    actors.delete(role)
    a.isMaster=true
    return entry
 }
 // Three caches a single current program per material. The same paint on
 // the bridge and on instanced lamps, or on the eyelids and moving mouth,
 // otherwise invalidates that entry every draw even when no shader changed.
 function variants(root,portrait=false){
    const byDesign=new Map()
    function use(o,m){
       if(!m)return m
       if(m.isMeshBasicMaterial&&o.geometry?.type==='PlaneGeometry'&&m.transparent)m.forceSinglePass=true
       if(!portrait&&!/^(Zhaoying |水畔 · )/.test(m.name))return m
       if(!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial)return m
       let slots=byDesign.get(m)
       if(!slots){slots=new Map();byDesign.set(m,slots)}
       const a=o.geometry.morphAttributes
       const signature=(o.isInstancedMesh?'I':o.isSkinnedMesh?'S':'M')+(a.position?.length||0)+'/'+(a.normal?.length||0)
       if(!slots.has(signature)){
          if(!slots.size)slots.set(signature,m)
          else{
             const paint=m.clone()
             paint.onBeforeCompile=m.onBeforeCompile
             paint.customProgramCacheKey=m.customProgramCacheKey
             paint.color=m.color
             if(m.emissive)paint.emissive=m.emissive
             slots.set(signature,paint)
          }
       }
       return slots.get(signature)
    }
    root.traverse(o=>{
       if(!o.isMesh||o.userData.silhouette)return
       o.material=Array.isArray(o.material)?o.material.map(m=>use(o,m)):use(o,o.material)
    })
 }
 const bindings=[]
 function attach(actor,id){
    // Keep the graphite coat legible through impacts. A travelling ember
    // follows the strike while the brighter rim lives on the silhouette.
    if(id!=='Yue'&&id!=='Shen'){
       const shaders=new Set()
       actor.root.traverse(o=>{
          const m=o.material
          if(!o.isSkinnedMesh||!m?.isMeshPhongMaterial||shaders.has(m))return
          shaders.add(m)
          const coat=m.onBeforeCompile
          m.onBeforeCompile=function(s,r){
             coat.call(this,s,r)
             s.fragmentShader=s.fragmentShader.replace('outgoingLight+=anim.y*anim.y*(.29+rim+.31*lay.r)*vec3(1.41,.53,.26);',`
                float front=abs(p.y+.154*p.x-.117*lay.r-(1.-anim.y)*2.41);
                float surge=anim.y*(rim*.79+.088*lay.r+exp(-front*6.)*(.23+.79*heat));
                outgoingLight+=vec3(1.31,.337,.056)*surge;
                outgoingLight+=vec3(.343,.21,.126)*anim.y*heat*.282;
             `)
          }
          m.customProgramCacheKey=()=> 'ford-ember-v2'
       })
    }
    const data=mount(actor,id)
    if(id==='Shen'||id==='Yue')variants(actor.root,true)
    if(!bindings.includes(data.stats))bindings.push(data.stats)
 }
 let changes=0
 function update(cam,quality,force=false,snapWeather=false){
    monsoon.update(snapWeather)
    for(const entry of mounted){
       const {a,high}=entry
       const dist=cam.position.distanceTo(a.root.position)
       const detail=force||dist<([1.4,2.7,3.87][quality]+(high?.17:-.17))
       if(high!==detail){
          for(const {geo,hi,game} of entry.tiers)geo.setIndex(detail?hi:game)
          changes++
          entry.high=detail
       }
       if(a.filaments)a.filaments.visible=force||dist<[2.27,2.83,3.56][quality]
       for(const o of entry.ornaments)o.visible=o.userData.garment||quality>0||dist<3.22
    }
 }
 return {attach,ready,bindings,wardrobe,monsoon,complexion,variants,update,get changes(){return changes}}
}
