'use strict'
// The film is attached to the original mesh IDs, including the deltas of
// every face key and independent cloth flap. Reference coordinates remain
// fixed while surface derivatives follow the deformed garment.
function FordMonsoon(T,opt){
 const actors=[],used=new WeakSet(),decoded=new Map()
 const properties={
    // absorption, roughness reduction, fraction remaining as round beads
    silk:[.36,.295,.55],veil:[.273,.194,.46],hat:[.251,.358,.989],
    skin:[.084,.153,.74],gem:[.096,.122,.83],metal:[.076,.182,.971],
    hair:[.298,.274,.42],feather:[.262,.376,.911]
 }
 async function read(name,meta){
    const s=atob(meta.stream),bytes=new Uint8Array(s.length)
    for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
    const src=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
    const uncompressed=new Uint8Array(await new Response(src).arrayBuffer())
    if(meta.bytes!==uncompressed.length||meta.role!==name)throw Error('雨覆数据损坏 · '+name)
    decoded.set(name,{list:meta.records,uncompressed})
 }
 function prepare(name,a,pieces){
    if(!decoded.has(name))return
    const {list,uncompressed}=decoded.get(name)
    const layer={name,a,state:new T.Vector4(),last:-1,wet:0,open:1,beads:0,vertices:0}
    actors.push(layer)
    let start=0
    for(const {mesh,n,kind,chart} of list){
        const ob=pieces[mesh],g=ob.geometry,q=g.attributes.position.array
        if(n*3!==q.length||!properties[kind])throw Error('雨覆拓扑不符 · '+name+' '+mesh)
        const [u,v,w]=chart
        const grid=new Int16Array(4*n)
        for(let i=0;i<n;i++){
           const k=4*i,x=q[i*3],y=q[i*3+1],z=q[i*3+2]
           grid[k  ]=Math.round(12910*(u[0]*x+u[1]*y+u[2]*z+u[3]))
           grid[k+1]=Math.round(12910*(w[0]*x+w[1]*y+w[2]*z+w[3]))
           grid[k+2]=Math.round(-12910*(v[0]*x+v[1]*y+v[2]*z+v[3]))
           const r=uncompressed[start+i]/255,b=uncompressed[start+i+n]/255
           grid[k+3]=Math.round(Math.min(1,.991*r+.321*b)*32767)
        }
        start+=n*2;layer.vertices+=n
        g.setAttribute('soak',new T.BufferAttribute(grid,4,true))
        shade(ob.material,layer,kind)
    }
    if(start!==uncompressed.length)throw Error('雨覆长度不符 · '+name)
    decoded.delete(name)
 }
 function shade(m,layer,kind){
    if(used.has(m)||!m.isMeshStandardMaterial&&!m.isMeshPhongMaterial)return
    used.add(m)
    const old=m.onBeforeCompile,base=m.customProgramCacheKey()
    const value=new T.Vector3(...properties[kind])
    m.customProgramCacheKey=()=>base+'|damp3'
    m.onBeforeCompile=function(shader,gfx){
       old.call(this,shader,gfx)
       const u=shader.uniforms
       u.coatStorm={value:layer.state};u.coatLiquid={value:value};u.coatSpots={value:opt.tex.dew}
       const band='varying vec4 soakRest;\n'
       shader.vertexShader=band+'attribute vec4 soak;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n soakRest=soak*vec4(vec3(32767./12910.),1.);')
       const point=m.isMeshStandardMaterial?'#include <lights_physical_fragment>':'#include <lights_phong_fragment>'
       if(!shader.fragmentShader.includes(point)||!shader.vertexShader.includes('soakRest='))throw Error('缺少表面坐标 · '+kind)
       // The face's oil layer and the secondary velvet lobe also obey
       // the baked shelter. Even during a downpour the brim still works.
       shader.fragmentShader=shader.fragmentShader
          .replaceAll('twillWeather.x','(coatStorm.x*(.163+.837*soakRest.w))')
          .replaceAll('wetMoon.x','(coatStorm.x*min(1.,.16+1.65*soakRest.w))')
       const liquid=`
         float coatReceived=clamp(soakRest.w*1.38+.126,0.,1.);
         float coatSaturation=coatStorm.x*coatReceived;
         diffuseColor.rgb*=1.-coatSaturation*coatLiquid.x*vec3(1.,.972,.89);
         float beadDepth=0.;
         vec3 beadBase=normal;
         float coatDistance=length(vViewPosition);
         vec3 dxCoord=dFdx(soakRest.xyz),dyCoord=dFdy(soakRest.xyz);
         vec3 dxWorld=dFdx(-vViewPosition),dyWorld=dFdy(-vViewPosition);
         if(coatStorm.y>.001 && coatDistance<4.97){
            vec3 sta=soakRest.xyz*vec3(1.,-1.,1.)/ .137;
            vec3 nlocal=abs(cross(dxCoord,dyCoord));
            nlocal*=nlocal;nlocal*=nlocal;
            nlocal/=max(1.e-30,dot(nlocal,vec3(1.)));
            vec3 ax=dxCoord*vec3(1.,-1.,1.)/.137;
            vec3 ay=dyCoord*vec3(1.,-1.,1.)/.137;
            vec4 right=textureGrad(coatSpots,sta.zy+.31,ax.zy,ay.zy);
            vec4 frontDrop=textureGrad(coatSpots,sta.xy,ax.xy,ay.xy);
            vec4 topDrop=textureGrad(coatSpots,sta.xz+.53,ax.xz,ay.xz);
            vec4 filmDrop=right*nlocal.x+topDrop*nlocal.y+frontDrop*nlocal.z;
            // A complete bead grows, lingers and sheds. A single phase per
            // bead keeps the normal continuous over the cap while the actor moves.
            float age=fract(coatStorm.z*.192+filmDrop.w);
            float life=smoothstep(.0,.149,age)*(1.-smoothstep(.715,.999,age));
            float clearFilm=smoothstep(.087,.494,filmDrop.b);
            float rimFade=(1.-smoothstep(1.31,4.97,coatDistance))*coatStorm.y*coatLiquid.z;
            beadDepth=clearFilm*rimFade*life*smoothstep(.011,.68,soakRest.w);
            vec3 slope=vec3(0.,.5-right.g,right.r-.5)*nlocal.x+
                vec3(topDrop.r-.5,0.,topDrop.g-.5)*nlocal.y+
                vec3(frontDrop.r-.5,.5-frontDrop.g,0.)*nlocal.z;
            float dbx=dot(slope,dxCoord),dby=dot(slope,dyCoord);
            vec3 liquidN=dxWorld*(dbx/max(1.e-9,dot(dxWorld,dxWorld)))+
                         dyWorld*(dby/max(1.e-9,dot(dyWorld,dyWorld)));
            normal=normalize(normal-1.91*beadDepth*liquidN);
            diffuseColor.rgb*=1.-.189*beadDepth;
         }
`
       shader.fragmentShader=band+'uniform vec4 coatStorm;\nuniform vec3 coatLiquid;\nuniform sampler2D coatSpots;\n'+
          shader.fragmentShader.replace(point,liquid+(m.isMeshStandardMaterial?
          'roughnessFactor=max(.106,roughnessFactor*(1.-coatSaturation*coatLiquid.y)-.127*beadDepth);\n':'')+point)
         .replace('#include <opaque_fragment>',`
          if(beadDepth>.0001){
             vec3 beadView=normalize(vViewPosition);
             vec3 reflected=reflect(-beadView,normal);
             float windowLight=pow(max(.0,dot(reflected,normalize(vec3(-.61,.68,.671)))),27.);
             float skyWindow=pow(max(.0,dot(reflected,normalize(vec3(.761,.481,.443)))),11.);
             float grazing=pow(1.-clamp(dot(beadView,normal),0.,1.),3.);
             float pooled=clamp(1.-dot(normal,beadBase),.0,.471);
             outgoingLight+=vec3(.628,.849,.953)*beadDepth*(.485*windowLight+.316*skyWindow+.062*grazing+.057*pooled);
          }
          #include <opaque_fragment>
`)
    }
 }
 // The upper surface atlas includes the eaves, so walking under a gate
 // stops new drops. Existing moisture evaporates independently of the sky.
 function update(force=false){
    const t=opt.weather.z,grid=opt.rainShelter?.image?.data
    for(const a of actors){
       const p=a.a.root.position
       let open=1
       if(grid){
          const X=p.x+320,Z=p.z+320,u=Math.floor(X),v=Math.floor(Z)
          const fx=X-u,fz=Z-v
          for(let i=0;i<4;i++){
             const ix=i&1,iz=i>>1,k=4*(u+ix+(v+iz)*641)
             const roof=(grid[k]*256+grid[k+1])/349-12
             if(roof>p.y+1.76)open-=(ix?fx:1-fx)*(iz?fz:1-fz)*grid[k+3]/255
          }
       }
       open=Math.max(0,Math.min(1,open))
       const dt=Math.min(.126,Math.max(0,t-a.last)),wet=opt.weather.x*open
       if(a.last<0||force){a.wet=wet;a.beads=wet}
       else if(dt){
           a.wet+=(wet-a.wet)*(1-Math.exp(-dt*(wet>a.wet?1.23:.14)))
           a.beads+=(wet-a.beads)*(1-Math.exp(-dt*(wet>a.beads?3.4:.757)))
       }
       a.last=t;a.open=open
       a.state.set(a.wet,a.beads,t,open)
    }
 }
 return {read,prepare,update,actors}
}
