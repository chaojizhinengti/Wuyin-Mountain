/* 雾隐山 · 穹光. A clear-air single scattering integral for the skydome and
 * reflection light probe. Art direction selects the ground elevation,
 * dust load, column heights, phase asymmetry and diffuse return.
 */
;(()=>{
'use strict'
const w=192,h=96
const source=/* wgsl */ `
struct Block {sun:vec3f, row:u32};
@group(0) @binding(0) var<uniform> cfg:Block;
@group(0) @binding(1) var<storage,read_write> table:array<vec2u>;
const count=36u;
const taps=9u;
const ground=6360.;
const localHeight=.28;
const start=ground+localHeight;
const top=89.;
const strength=vec3f(16.18,15.7,15.36);
const betaM=.0086;
const lossM=.0101;
const betaR=vec3f(.00584,.0136,.0329);
const betaO=vec3f(.00065,.00186,.00009);
const second=vec3f(.0095,.0139,.0203);
const pi=3.14159265359;
const g=.79;
fn sq(x:f32)->f32{return x*x;}
fn profile(z:f32)->vec3f{
    return vec3f(exp(-z/8.05),exp(-z/1.31),max(0.,1.-abs(z-24.)/16.));
}
fn trans(t:vec3f)->vec3f{
    return exp(-t.x*betaR-t.y*lossM-t.z*betaO);
}
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id:vec3u){
    // Concentrate directions around the horizon and the forward lobe.
    let y=sq(f32(id.y)/${h-1}.);
    let hemi=1.-2.*sq(f32(id.x)/${w-1}.);
    let sunUp=cfg.sun.y;
    let mu=sunUp*y+sqrt(max(0.,(1.-sunUp*sunUp)*(1.-y*y)))*hemi;
    let phaseR=3.*(1.+mu*mu)/(16.*pi);
    let phaseM=(1.-g*g)/(4.*pi*pow(1.+g*g-2.*g*mu,1.5));
    let dist=sqrt(sq(start*y)+(top-localHeight)*(2.*ground+top+localHeight))-start*y;
    var total=vec3f(0.);
    var through=vec3f(0.);
    var last=0.;
    for(var j=0u;j<count;j++){
        let stop=dist*sq(f32(j+1u)/f32(count));
        let dx=stop-last;
        let r=last+.5*dx;
        last=stop;
        let rho2=sq(start)+2.*r*y*start+sq(r);
        let alt=max(0.,sqrt(rho2)-ground);
        let species=profile(alt)*dx;
        let c=start*sunUp+r*mu;
        let path=sqrt(sq(c)+(top-alt)*(2.*ground+alt+top))-c;
        var incoming=vec3f(0.);
        var u=0.;
        for(var m=0u;m<taps;m++){
            let end=path*sq(f32(m+1u)/f32(taps));
            let d=.5*(u+end);
            let z=max(0.,sqrt(rho2+2.*c*d+sq(d))-ground);
            incoming+=profile(z)*(end-u);
            u=end;
        }
        let rad=species.x*betaR;
        let dust=species.y*betaM;
        let li=(rad*phaseR+dust*phaseM)*trans(incoming);
        total+=strength*trans(through+species*.5)*(li+(rad+dust)*second);
        through+=species;
    }
    table[id.y*${w}u+id.x]=vec2u(pack2x16float(total.xy),pack2x16float(vec2f(total.z,trans(through).y)));
}`
const sample=/* wgsl */ `
@group(0) @binding(4) var<storage,read> optics:array<vec2u>;
fn radiance(p:vec3f)->vec3f{
    let m=clamp(dot(cfg.sun.xz,p.xz)/(length(cfg.sun.xz)*max(1e-6,length(p.xz))),-1.,1.);
    let uv=vec2u(round(sqrt(vec2f(.5-.5*m,max(0.,p.y)))*vec2f(${w-1}.,${h-1}.)));
    let packed=optics[uv.y*${w}u+uv.x];
    return vec3f(unpack2x16float(packed.x),unpack2x16float(packed.y).x);
}`
const glsl=/* glsl */ `
uniform sampler2D daylight;
vec3 opticalPath(vec3 p){
    float m=clamp(dot(sun.xz,p.xz)/(length(sun.xz)*max(.000001,length(p.xz))),-1.,1.);
    vec2 q=sqrt(max(vec2(0.),vec2(.5-.5*m,p.y)));
    vec2 count=vec2(textureSize(daylight,0));
    return textureLod(daylight,(q*(count-1.)+.5)/count,0.).rgb;
}`
const cpu=(elevation,w,h,steps=36,taps=9)=>{
    // All lengths in km. Density samples are relative to sea level.
    const {sqrt,pow,exp,max,min,PI}=Math
    const R=6360,height=.28,top=89,pr=R+height
    const scatter=[.00584,.0136,.0329],ozone=[.00065,.00186,.00009]
    const betaDust=.0086,absDust=.0015,g=.79,irradiance=[16.18,15.7,15.36]
    const result=new Float32Array(w*h*4)
    const second=[.0095,.0139,.0203]
    const horizontal=sqrt(max(0,1-elevation*elevation))
    for(let row=0;row<h;row++){
       const y=pow(row/(h-1),2)
       const span=sqrt(pr*pr*y*y+(top-height)*(R*2+top+height))-pr*y
       const dirs=sqrt(max(0,1-y*y))
       for(let col=0;col<w;col++){
          const offset=(row*w+col)*4
          const mu=horizontal*dirs*(1-2*pow(col/(w-1),2))+elevation*y
          const ray=3*(1+mu*mu)/(16*PI)
          const mie=(1-g*g)/(4*PI*pow(1+g*g-2*g*mu,1.5))
          let tR=0,tD=0,tO=0,L=0
          for(let j=0;j<steps;j++){
             const next=span*pow((j+1)/steps,2),ds=next-L,r=L+.5*ds
             L=next
             const rho=sqrt(pr*pr+2*r*y*pr+r*r)
             const alt=max(0,rho-R)
             const a=exp(-alt/8.05)*ds,b=exp(-alt/1.31)*ds,c=max(0,1-Math.abs(alt-24)/16)*ds
             const k=pr*elevation+r*mu
             const sunlight=sqrt(k*k+(top-alt)*(2*R+alt+top))-k
             let u=0,wr=0,wd=0,wo=0
             for(let m=0;m<taps;m++){
                const to=sunlight*pow((m+1)/taps,2),du=to-u,d=u+.5*du
                const z=max(0,sqrt(rho*rho+2*k*d+d*d)-R)
                u=to;wr+=du*exp(-z/8.05);wd+=du*exp(-z/1.31);wo+=du*max(0,1-Math.abs(z-24)/16)
             }
             for(let k=0;k<3;k++){
                const trans=exp(-scatter[k]*(tR+.5*a)-(betaDust+absDust)*(tD+.5*b)-ozone[k]*(tO+.5*c))
                const sun=exp(-scatter[k]*wr-(betaDust+absDust)*wd-ozone[k]*wo)
                // A low angular frequency return term models the diffused skylight.
                const diffuse=second[k]*(a*scatter[k]+b*betaDust)
                result[offset+k]+=irradiance[k]*trans*((scatter[k]*a*ray+betaDust*b*mie)*sun+diffuse)
             }
             tR+=a;tD+=b;tO+=c
          }
          result[offset+3]=exp(-scatter[1]*tR-(betaDust+absDust)*tD-ozone[1]*tO)
       }
    }
    return result
}
function fallback(T,sun){
    // The smaller reference table works on WebGL2 without workers.
    const x=w/2,y=h/2
    const raw=cpu(sun.y,x,y,26,7)
    const data=new Uint16Array(raw.length)
    for(let i=0;i<raw.length;i++)data[i]=T.DataUtils.toHalfFloat(raw[i])
    return {data,w:x,h:y}
}
window.FordSkyOptics={w,h,bytes:w*h*8,source,sample,cpu,fallback,glsl}
})()
