/* 雾隐山 · 悬泉. Local Blender meshes, advected waterfall, ballistic spray and lake foam. */
(function(){
'use strict';
const info={"streams":{"strata":[29000,167376],"leaf":[44756,96906],"river":[4950,29160],"lace":[4488,26112],"boil":[2565,13509],"pond":[2368,13608],"fog":[8,36],"drops":[4700,0],"gorge":[20205,114150],"rush":[10352,23292],"bed":[14099,81039],"spritz":[758,0]},"raw":5688353,"packed":3219568,"atlas":512,"noise":48,"colliders":[[-80.384,-21.1756,-0.3056,1.5657,1.3991,1.327,32.7469],[-106.5788,-26.3877,-0.367,1.5291,1.4583,1.3005,40.7963],[-107.6418,-26.9052,-0.644,1.0113,0.9644,1.3862,40.877],[-108.2635,-32.5958,-2.306,1.2812,1.2218,1.5317,40.9474],[-107.332,-33.2818,-2.583,1.3955,1.3308,1.4642,40.8821],[-106.2227,-33.7176,-2.86,1.3228,1.2615,1.1317,40.8307]],"obstacles":187};
const zip='@asset(falls/01.z)';
async function readStreams(){
    let src;
    if(Uint8Array.fromBase64) src=Uint8Array.fromBase64(zip);
    else {
        const str=atob(zip);
        src=new Uint8Array(str.length);
        for(let i=0;i<src.length;i++)src[i]=str.charCodeAt(i);
    }
    const stream=new Blob([src]).stream().pipeThrough(new DecompressionStream('deflate'));
    const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
    if(bytes.length!==info.raw)throw Error('悬泉模型数据不完整');
    let offset=0;
    function take(n){const a=bytes.subarray(offset,offset+n);offset+=n;return a;}
    const parts={};
    for(const [tag,[n,m]] of Object.entries(info.streams)){
        const a=take(n*17),b=take(m*2);
        const unit=['gorge','rush','bed','spritz'].includes(tag)?500:720;
        const pos=new Float32Array(n*3),norm=new Int8Array(n*3),aux=new Uint16Array(n*4);
        const face=new Uint16Array(m);
        for(let i=0;i<n;i++){
            for(let k=0;k<3;k++){
                const j=i+n*2*k;
                pos[i*3+k]=((a[j]|a[j+n]<<8)<<16>>16)/unit;
                norm[i*3+k]=a[i+n*(6+k)];
            }
            for(let k=0;k<4;k++){
                const j=i+n*(9+k*2);aux[i*4+k]=a[j]|a[j+n]<<8;
            }
        }
        for(let i=0,p=0;i<m;i++)face[i]=p=(p+b[i]+(b[i+m]<<8))&65535;
        parts[tag]={pos,norm,aux,face};
    }
    const n=info.atlas*info.atlas*4;
    return {parts,stone:take(n),flow:take(n),mist:take(info.noise**3)};
}

const common=/* glsl */`
uniform vec3 sun;
uniform sampler2D rockTex,field,bank;
uniform highp sampler3D cloud;
uniform float tm,quality,pixels;
varying vec4 data;
varying vec3 P,N;
float unit(float n){return clamp(n,0.,1.);}
vec4 f(vec2 p){return texture2D(field,p);}
float waterAt(vec2 xz){return texture2D(bank,(xz-vec2(-13.,18.))/vec2(26.,15.)).r;}
float shoreDist(vec2 p){
    return length(vec2(max(0.,abs(p.x)-4.06),p.y-23.34));
}
`;
const start=/* glsl */`
attribute vec4 aux;
void main(){
    data=aux;
    vec3 p=position;
    N=normal;
`;
const end=/* glsl */`
    P=p;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const output=/* glsl */`
    gl_FragColor=vec4(max(rgb,vec3(0.)),alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`;
const eye=/* glsl */`
void main(){
    vec3 E=(cameraPosition+vec3(51.,0.,0.))-P;
    float dist=length(E);
    vec3 V=E/max(.001,dist);
    float alpha=1.;
`;
// Fractured slate. Triplanar projection stays continuous across all the ledges.
const stoneFrag=/* glsl */`
vec4 tri(vec3 p,vec3 w){
    return texture2D(rockTex,p.zy)*w.x+texture2D(rockTex,p.xz)*w.y+texture2D(rockTex,p.xy)*w.z;
}
`+eye+/* glsl */`
    vec3 nf=normalize(cross(dFdx(P),dFdy(P)));
    vec3 n=normalize(mix(nf,normalize(N),.47));
    vec3 w=pow(abs(n),vec3(4.));
    w/=max(.001,dot(w,vec3(1.)));
    vec3 p=P+vec3(57.,8.,19.);
    p.y+=.075*p.x+.028*p.z;
    vec4 a=texture2D(rockTex,p.zy*vec2(.187,.244));
    vec4 b=texture2D(rockTex,p.xz*.193);
    vec4 c=texture2D(rockTex,p.xy*vec2(.187,.244));
    vec4 chip=tri(p*vec3(.799,.976,.827),w);
    vec4 ridge=a*w.x+b*w.y+c*w.z;
    vec3 gradient=vec3(0.,a.g-.5,a.r-.5)*w.x+vec3(b.r-.5,0.,b.g-.5)*w.y+vec3(c.r-.5,c.g-.5,0.)*w.z;
    gradient+=.64*vec3(chip.r-.5,chip.g-.5,chip.r-.5);
    n=normalize(n+gradient*1.46);
    vec4 broad=tri(p*vec3(.028,.061,.034),w);
    float drip=texture2D(rockTex,vec2(.17*P.x+.13*P.z,.021*P.y)+ridge.rg*.028).a;
    float wet=unit(.82*data.b+.75*(broad.b-.5)+.22*(chip.a-.5)+.76*(drip-.48)+.91*(1.-smoothstep(.14,1.76,P.y)));
    float moss=smoothstep(.475,.789,.68*data.a+.24*n.y+.27*broad.a+.63*(ridge.a-.5)+.56*(chip.a-.5));
    moss*=smoothstep(.034,.54,P.y);
    float ao=.116+.884*data.r*data.r;
    float direct=smoothstep(.38,.61,data.g)*max(0.,dot(n,sun));
    vec3 cool=vec3(.12,.157,.168),rust=vec3(.297,.241,.176);
    vec3 base=mix(cool,rust,unit(.32+1.45*(broad.a-.5)+.39*(ridge.b-.5)+.18*data.g));
    float stone=.126+1.32*ridge.b+.87*(chip.b-.53)+.96*(broad.b-.57);
    float fault=abs(fract(P.y*.76+.082*P.x+.073*P.z+ridge.a*.23+broad.a*.79)-.46);
    stone*=.68+.32*smoothstep(.0,.071,fault);
    base*=max(.1,stone)*(1.-.48*wet);
    vec3 lichen=mix(vec3(.029,.063,.023),vec3(.141,.197,.047),unit(.64*chip.b+.61*ridge.b));
    base=mix(base,lichen*(.57+.94*chip.a),moss);
    vec3 light=vec3(.42,.55,.668)*(.74+.37*n.y)
             + vec3(.24,.206,.167)*max(0.,dot(n,normalize(vec3(.83,.34,.89))))
             + vec3(1.65,1.33,.871)*direct;
    vec3 rgb=base*light*ao;
    // Thin wet-film reflections of the bright sky and a narrow solar lobe.
    vec3 r=reflect(-V,n);
    float fres=.04+.96*pow(1.-abs(clamp(dot(n,V),-1.,1.)),4.);
    float spec=pow(unit(dot(r,sun)),mix(18.,62.,wet))*smoothstep(.36,.66,data.g);
    rgb+=wet*ao*(1.-.79*moss)*(vec3(.14,.19,.235)*(.19+fres)*smoothstep(-.23,.82,r.y)+vec3(1.12,.88,.61)*spec);
    rgb+=vec3(.023,.043,.048)*exp(-max(.0,P.y)*.37)*ao;
`+output;
const leafVert=/* glsl */`
    float gust=.53*sin(.91*tm+.46*p.x+.18*p.z)+.39*sin(1.73*tm+.91*p.y+aux.a*3.);
    p.x+=.053*aux.r*gust;
    p.z+=.028*aux.r*sin(1.123*tm+p.x);
`;
const leafFrag=eye+/* glsl */`
    vec3 n=normalize(N);
    float leaf=data.g;
    float edge=abs(data.z*2.-1.);
    float feather=fract(data.r*13.-.56*edge);
    if(leaf<.38 && edge>.51+.49*smoothstep(.02,.48,feather))discard;
    if(leaf>.5 && leaf<.8 && edge>.48+.51*sin(2.74*data.r)+.3*(feather-.5))discard;
    vec3 green=mix(vec3(.037,.111,.042),vec3(.138,.208,.051),unit(data.r*.68+.45*data.a));
    if(leaf>.51)green=mix(vec3(.018,.066,.043),vec3(.091,.18,.098),unit(data.r*.54+.35*data.a));
    if(leaf>.9)green=vec3(.127,.066,.033);
    float lit=max(.1,abs(dot(n,sun)))*(.29+.71*smoothstep(4.,22.,P.y));
    float spine=1.-smoothstep(.0,.09,edge);
    green*=.72+.26*data.r+.24*spine+.13*feather;
    if(leaf>.91)green*=.68;
    vec3 rgb=green*(vec3(.46,.57,.64)+vec3(1.33,.97,.44)*lit)*(.68+.39*data.r);
`+output;

// Flight is Lagrangian time. The same bit of fluid becomes a long streak as it
// accelerates, while the inlet surface at negative t joins the upstream river.
const ribbonVert=/* glsl */`
    float t=aux.x*3.5-1.,age=max(0.,t);
    float k=smoothstep(-.52,1.9,t);
    float phase=aux.z;
    vec2 tc=vec2(.193*p.x+phase*.48,(t-tm)*.552);
    vec4 w=f(tc);
    vec4 churn=f(tc*vec2(1.76,1.294)+.062*w.rg);
    float accel=9.81*age;
    vec3 up=normalize(vec3(0.,2.48,accel));
    float swell=.66*(w.r-.5)+.52*(churn.g-.5);
    float width=.26+1.03*k;
    float chute=smoothstep(.03,.82,t)*(1.-.53*smoothstep(1.31,2.41,t));
    vec4 push=f(vec2(.084*p.x+phase,.25*(t-tm)));
    #ifdef FILAMENT
        p.x-=(aux.y-.5)*chute*.052;
    #else
        p.x-=(aux.y-.5)*chute*(.25+.27*push.g);
    #endif
    p.x+=chute*(push.r-.5)*.63;
    #ifdef FILAMENT
        width*=1.53;
    #endif
    p+=up*(width*swell)*smoothstep(-.36,.417,t);
    p.y-=.102*(1.-smoothstep(-.25,.071,t));
    p.x+=width*(.53*(churn.r-.5)+.92*(w.g-.5));
    p.y+=.091*age*(w.b-.5);
    data.x=t;
`;
const ribbonFrag=eye+/* glsl */`
    float age=max(0.,data.x);
    float k=smoothstep(-.28,1.74,data.x);
    float side=abs(data.y*2.-1.);
    float seed=data.z;
    vec2 q=vec2(P.x*.212+.47*seed,(data.x-tm)*.565);
    vec4 pressure=f(q*vec2(.49,.51)+vec2(.23*seed,.71));
    q.x+=k*(pressure.r-.5)*.14;
    q.y+=k*(pressure.g-.5)*.094;
    vec4 bulk=f(q);
    vec4 eddy=f(q*vec2(1.88,1.236)+bulk.rg*.093);
    vec4 strands=f(q*vec2(3.5,1.12)+.081*eddy.rg+vec2(.045*bulk.g,0.));
    vec4 silk=f(q*vec2(7.7,1.94)+.131*strands.rg);
    vec4 froth=f(q*vec2(3.51,5.29)+.26*bulk.rg+.22*strands.br);
    float mass=.52*bulk.r+.18*eddy.g+.19*strands.r+.11*pressure.r;
    float bands=.38*strands.r+.30*silk.g+.32*eddy.b;
    float breakup=unit(.49+.88*(mass-.5)+.48*(bands-.5)+.12*(bulk.a-.5));
    float falling=smoothstep(-.37,.62,data.x);
    float aeration=unit(.06+.42*falling+.17*k+.96*(breakup-.49)+.24*(pressure.b-.5));
    float edge=smoothstep(.51,1.,side);
    float rough=mix(.053,.56,falling);
    vec3 n=normalize(mix(normalize(N),normalize(cross(dFdx(P),dFdy(P))),.34));
    n=normalize(n+rough*vec3(eddy.r+strands.b-1.,bulk.b+silk.g-1.,silk.a-.5));
    float light=unit(.58+.24*n.y+.21*dot(n,normalize(vec3(.77,.33,.47)))+.39*(mass-.48));
    float translucence=pow(max(0.,dot(sun,-V)),4.);
    vec3 eddyBlue=mix(vec3(.009,.061,.074),vec3(.094,.217,.237),light);
    vec3 dense=mix(vec3(.118,.224,.281),vec3(.728,.925,1.007),light);
    dense+=vec3(.22,.14,.08)*translucence;
    float white=smoothstep(.448,.769,bands+.43*(bulk.r-.5)+.28*(pressure.a-.5)+.213*(froth.g-.5));
    float droplets=smoothstep(.39,.79,froth.b+.34*(silk.a-.5));
    float body=.59+.84*(mass-.41)+.38*(pressure.r-.5)+.19*(bulk.g-.5);
    float scatter=.76+.22*falling+.13*pressure.a;
    vec3 rgb=mix(eddyBlue,dense,aeration);
    rgb*=scatter*(.28+.92*body+.31*white);
    rgb+=vec3(.56,.682,.732)*white*(.22+.54*k);
    vec3 R=reflect(-V,n);
    float shine=pow(unit(dot(R,sun)),mix(110.,14.,falling));
    float glint=pow(1.-abs(clamp(dot(n,V),-1.,1.)),3.);
    rgb+=vec3(1.,.79,.52)*shine*.76+vec3(.22,.34,.37)*glint*(1.-k);
    rgb*=.53+.38*smoothstep(.0,.71,data.w);
    rgb+=vec3(.11,.14,.16)*droplets*falling;
    rgb*=.73+.27*unit(.46+.46*bulk.g+.39*pressure.b-.34*edge);
    #ifdef FILAMENT
        alpha=smoothstep(-.51,.29,data.x)*(.74+.22*falling);
        alpha*=smoothstep(.27,.78,breakup+.083*k-.44*edge);
        alpha*=.92-.24*edge;
        rgb+=vec3(.049,.083,.112)*falling;
        if(alpha<.025)discard;
    #else
        if(k>.17 && breakup<.12+.32*edge*k-.061*(1.-k))discard;
    #endif
`+output;
const boilVert=/* glsl */`
    float seed=aux.r;
    float force=aux.g;
    vec4 n=f(vec2(p.x*.246+seed,p.z*.133-.36*tm));
    float swell=.39*sin(6.1*tm+seed*55.);
    p.y+=force*(swell+.86*(n.r-.5));
    p.x+=.68*force*(n.g-.5);
    p.z+=.62*force*(n.b-.5);
`;
const boilFrag=eye+/* glsl */`
    vec2 q=vec2(.32*P.x+.16*P.z,.243*P.y-.314*tm+.092*P.z);
    vec4 a=f(q),b=f(q*2.83+.094*a.rg);
    float bubble=textureLod(cloud,P*.196-vec3(.0,.14,.066)*tm,0.).r;
    float foam=.36*a.r+.28*b.g+.14*a.a+.22*bubble;
    float edge=smoothstep(.0,.69,abs(dot(normalize(N),V)));
    alpha=smoothstep(.24,.68,foam-.08*data.g)*(.17+.71*edge);
    alpha*=1.-smoothstep(.69,1.02,data.g)*.78;
    if(alpha<.015)discard;
    float rim=unit(.38+.34*N.y+.43*foam);
    vec3 rgb=mix(vec3(.078,.184,.208),vec3(.702,.845,.942),rim);
    rgb*=.64+.47*foam+.13*b.b;
`+output;
const pondVert=/* glsl */`
    float d=shoreDist(p.xz);
    float n=f(p.xz*.104+vec2(.13,-.22)*tm).r;
    p.y+=aux.x*(.061+.046*sin(5.4*d-tm*4.89+n*2.3)+.086*(n-.5));
`;
const pondFrag=eye+/* glsl */`
    vec2 p=P.xz;
    float coverage=waterAt(p);
    if(coverage<.075)discard;
    float d=shoreDist(p);
    vec2 v=normalize(vec2(P.x-clamp(P.x,-3.7,3.7),(P.z-23.34))+.0001);
    vec4 eddy=f(p*.123+vec2(-.023,-.047)*tm);
    float t=fract(tm*.34);
    vec2 q=p*.194+.125*(eddy.rb-.5);
    vec4 a=f(q-v*t*.46);
    vec4 b=f(q-v*fract(t+.5)*.46);
    vec4 skirt=mix(a,b,abs(2.*t-1.));
    float wave=sin(d*5.04-tm*4.36+3.91*eddy.r+skirt.g*1.9)*.5+.5;
    float wake=exp(-.363*d);
    float lace=1.-smoothstep(.042,.175,skirt.a);
    float foam=unit(.57*skirt.r+.28*eddy.g+.16*wave+.14*lace);
    float border=smoothstep(.33,.79,foam+.41*wake);
    float foamMask=unit(.51*wake+.71*border+.84*lace+.11*wave);
    alpha=coverage*data.r*foamMask*(.28+.78*border+.6*wake);
    alpha*=smoothstep(19.08,20.65,p.y);
    if(alpha<.022)discard;
    vec3 rgb=mix(vec3(.047,.187,.199),vec3(.678,.862,.888),unit(.47*wake+.59*border+.58*lace));
    rgb*=.76+.34*wave+.17*skirt.b;
    alpha=unit(alpha);
`+output;
// Local fog is integrated through the fog volume, including when
// the eye is in the spray. The bank lookup prevents bright plumes on dry land.
const fogEnd=/* glsl */`
    P=p;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    vec3 delta=abs(cameraPosition+vec3(51.,-3.44,-24.9));
    // Inside, the exit face lies behind the water. Project it onto the near
    // plane so the integral includes spray between the viewer and the curtain.
    if(all(lessThan(delta,vec3(10.32,3.87,5.7))))gl_Position.z=-.999*gl_Position.w;
}`;
const fogFrag=eye+/* glsl */`
    vec3 O=P+E;
    vec3 lo=vec3(-10.32,-.43,19.2),hi=vec3(10.32,7.31,30.6);
    bool inside=all(greaterThan(O,lo))&&all(lessThan(O,hi));
    if(inside==gl_FrontFacing)discard;
    vec3 D=-V;
    vec3 t0=(lo-O)/(D+.00001),t1=(hi-O)/(D+.00001);
    vec3 a=min(t0,t1),b=max(t0,t1);
    float first=max(.0,max(a.x,max(a.y,a.z)));
    float last=min(b.x,min(b.y,b.z));
    if(inside)last=min(last,3.24);
    float steps=quality<.5?6.:(quality<1.5?10.:14.);
    float stride=(last-first)/steps;
    float phase=.25+.5*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float transmission=1.;
    vec3 radiance=vec3(0.);
    for(int i=0;i<14;i++){
        if(float(i)>=steps||transmission<.055)break;
        vec3 pos=O+D*(first+stride*(float(i)+.15+.7*phase));
        float h=max(0.,pos.y);
        float dx=max(0.,abs(pos.x)-4.13);
        float dz=pos.z-23.45;
        float d2=dx*dx+.84*dz*dz;
        float density=exp(-.14*d2-.31*h-.092*h*h);
        density*=smoothstep(-.19,.19,pos.y)*waterAt(pos.xz);
        if(density<.004)continue;
        vec3 q=pos-vec3(.49,.934,.335)*tm;
        float a=textureLod(cloud,q*.012,0.).r;
        float n=textureLod(cloud,(q+vec3(.26,-.11,.24)*tm)*.037,0.).r;
        float b=textureLod(cloud,q*.071,0.).r;
        float plume=smoothstep(.21,.74,a*.56+.29*n+.15*b);
        float absorb=1.-exp(-density*(.087+.62*plume)*stride);
        vec3 col=mix(vec3(.19,.339,.395),vec3(.729,.905,1.009),plume);
        col+=vec3(.253,.201,.116)*pow(unit(dot(sun,D)),4.);
        radiance+=transmission*absorb*col;
        transmission*=1.-absorb;
    }
    alpha=1.-transmission;
    if(alpha<.008)discard;
    vec3 rgb=radiance/alpha;
`+output;
// A fixed pool of droplets. Every trajectory is integrated analytically, so
// frame skips and camera transitions cannot leave suspended water in midair.
const dropsVert=/* glsl */`
    float speed=aux.z,az=aux.w*6.2831853;
    float g=9.81;
    float phase,diam;
    if(aux.r<.50){
        float vy=2.94+speed*5.29;
        float life=2.*vy/g;
        phase=fract(tm/life+aux.x*17.3+aux.y);
        float t=phase*life;
        vec2 radial=vec2(cos(az),sin(az))*(.61+3.03*aux.y);
        p.xz+=radial*t+vec2(.21,.18)*t*t;
        p.y+=vy*t-.5*g*t*t;
        diam=.013+.068*aux.y*aux.y;
    }else{
        phase=fract(tm/2.32+aux.x*12.75+aux.y*.5);
        float t=phase*2.32;
        p.x+=cos(az)*(.14+.66*speed)*t;
        p.z+=(2.53+.79*sin(az)+.45*speed)*t;
        p.y-=.5*g*t*t;
        diam=.021+.104*aux.y*aux.y;
    }
    data=vec4(phase,aux.r,aux.y,aux.w);
    P=p;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(.5*pixels*projectionMatrix[1][1]*diam/max(.2,-mv.z),.83,22.);
}`;
const dropsFrag=/* glsl */`
void main(){
    vec2 q=2.*gl_PointCoord-1.;
    q.x*=data.y>.5?1.7:1.;
    float r=dot(q,q);
    if(r>1. || P.y<.037)discard;
    float fade=smoothstep(.0,.105,data.x)*(1.-smoothstep(.87,1.,data.x));
    float alpha=fade*(1.-smoothstep(.01,.91,r))*(.24+.65*data.z);
    if(P.y<2.)alpha*=waterAt(P.xz);
    vec3 rgb=mix(vec3(.47,.673,.771),vec3(1.71,1.79,1.72),data.w);
`+output;

const spritzVert=/* glsl */`
    float power=aux.z;
    float lift=1.14+power*1.74;
    float life=2.*lift/9.81;
    float k=fract(tm/life+aux.w);
    float t=k*life;
    vec2 v=aux.xy*2.-1.;
    vec2 side=vec2(-v.y,v.x);
    p.xz+=(v*(.65+power*1.36)+side*(aux.a-.5)*1.36)*t;
    p.y+=lift*t-4.905*t*t-.37*t*power;
    P=p;
    data=vec4(k,power,aux.w,aux.y);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(.5*pixels*projectionMatrix[1][1]*(.014+.025*aux.a)/max(.2,-mv.z),.7,11.);
}`;
const spritzFrag=/* glsl */`
void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float alpha=smoothstep(.02,.18,data.r)*(1.-smoothstep(.64,1.,data.r));
    alpha*=.91*(1.-smoothstep(.04,.91,dot(q,q)));
    if(alpha<.018)discard;
    vec3 rgb=mix(vec3(.56,.779,.837),vec3(1.41,1.59,1.69),data.z);
`+output;

window.FordFalls=function FordFalls(T,scene,land,opts={}){
    const root=new T.Group();
    root.name='悬泉 · 两崖飞雪';root.position.x=-51;scene.add(root);
    const sun=(opts.sun||new T.Vector3(-.344,.327,-.881)).clone().normalize();
    const u={tm:{value:0},sun:{value:sun},pixels:{value:900},quality:{value:1},
        field:{value:null},rockTex:{value:null},cloud:{value:null},bank:{value:null}};
    const stats={ready:false,drawCalls:0,triangles:0,particles:0,lip:[-51,26,17.35],impact:[-51,0,23],
        gravity:9.81,channels:5,branches:17};
    const batches={},owned=[],boxes=[];
    let riverbed=null;
    let disposed=false,detail=1,distance=0,riverDistance=0;
    function texture(bytes,w,h,red=false){
        const tx=new T.DataTexture(bytes,w,h,red?T.RedFormat:T.RGBAFormat);
        if(!red)tx.wrapS=tx.wrapT=T.RepeatWrapping;
        tx.generateMipmaps=!red;tx.magFilter=T.LinearFilter;
        tx.minFilter=red?T.LinearFilter:T.LinearMipmapLinearFilter;
        tx.needsUpdate=true;owned.push(tx);return tx;
    }
    function geometry(tag){
        const {pos,norm,aux,face}=batches[tag];
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.BufferAttribute(pos,3));
        geo.setAttribute('normal',new T.BufferAttribute(norm,3,true));
        geo.setAttribute('aux',new T.BufferAttribute(aux,4,true));
        if(face.length)geo.setIndex(new T.BufferAttribute(face,1));
        geo.computeBoundingSphere();
        geo.boundingSphere.radius+=tag==='drops'?15:1.3;
        return geo;
    }
    function make(tag,name,vert,frag,settings={},order=0){
        const geo=geometry(tag);
        const points=tag==='drops'||tag==='spritz';
        const mat=new T.ShaderMaterial({
            name,uniforms:u,fog:false,forceSinglePass:true,
            vertexShader:common+start+vert+(points?'':tag==='fog'?fogEnd:end),fragmentShader:common+frag,
            ...settings
        });
        const item=points?new T.Points(geo,mat):new T.Mesh(geo,mat);
        item.name=name;item.renderOrder=order;
        item.castShadow=(tag==='strata'||tag==='gorge');
        root.add(item);batches[tag]=item;owned.push(geo,mat);
        return item;
    }
    let visibleUpstream=true,px=1e4,py=1e4,pz=1e4;
    // The ridge hides most of the stream from the bridge and the village.
    // Sample sight lines only when the viewpoint has moved by a few metres.
    function canSeeStream(x,y,z){
        const line=land?.stream;
        if(!line?.length||!land?.height||y>29.)return true;
        for(let i=0;i<line.length;i+=19){
            const e=line[i],dx=e.x-x,dz=e.z-z;
            if(dx*dx+dz*dz<25*25)return true;
            if(e.z>6&&z>24&&y<19)continue;
            let clear=true;
            for(let j=1;j<30;j++){
                const t=j/30;
                if(land.height(x+dx*t,z+dz*t)>y+(e.y-y)*t+2.4){
                    clear=false;break;
                }
            }
            if(clear)return true;
        }
        return false;
    }
    function tune(){
        if(!stats.ready)return;
        const far=distance>116,low=detail===0;
        const cnt=distance>108?0:distance>71?(low?0:1060):low?1340:detail===1?3060:4700;
        batches.drops.geometry.setDrawRange(0,cnt);
        batches.drops.visible=cnt>0;
        batches.fog.visible=distance<(low?81:139);
        batches.leaf.visible=distance<(low?86:143);
        batches.lace.visible=!far;
        batches.pond.visible=distance<128;
        batches.boil.visible=distance<132;
        stats.drawCalls=stats.triangles=0;
        batches.gorge.visible=visibleUpstream&&riverDistance<(low?89:132);
        batches.rush.visible=visibleUpstream&&riverDistance<(low?66:94);
        batches.spritz.visible=visibleUpstream&&riverDistance<(low?46:69);
        const sprayCount=low?312:batches.spritz.geometry.attributes.position.count;
        batches.spritz.geometry.setDrawRange(0,sprayCount);
        stats.particles=cnt+(batches.spritz.visible?sprayCount:0);
        for(const node of root.children)if(node.visible){
            stats.drawCalls++;
            if(node.geometry.index)stats.triangles+=node.geometry.index.count/3;
        }
    }
    const ready=(async()=>{
        const a=await readStreams();
        if(disposed)return;
        Object.assign(batches,a.parts);
        u.rockTex.value=texture(a.stone,info.atlas,info.atlas);
        u.field.value=texture(a.flow,info.atlas,info.atlas);
        const v=new T.Data3DTexture(a.mist,info.noise,info.noise,info.noise);
        v.format=T.RedFormat;v.minFilter=v.magFilter=T.LinearFilter;
        v.wrapS=v.wrapT=v.wrapR=T.RepeatWrapping;v.needsUpdate=true;
        owned.push(v);u.cloud.value=v;
        const mask=new Uint8Array(104*60);
        for(let j=0;j<60;j++)for(let i=0;i<104;i++){
            const h=land?.height?.(-64+(i+.5)*.25,18+(j+.5)*.25)??-3;
            mask[j*104+i]=Math.round(Math.min(1,Math.max(0.,(-h-.035)*1.83))*255);
        }
        u.bank.value=texture(mask,104,60,true);
        const translucent={transparent:true,depthWrite:false};
        make('strata','寒石 · 岩理与湿膜','',stoneFrag);
        make('leaf','悬藤 · 迎客松',leafVert,leafFrag,{side:T.DoubleSide});
        make('river','悬泉 · 五道流脉',ribbonVert,ribbonFrag,{},2);
        make('lace','飞练 · 薄流',ribbonVert,ribbonFrag,{...translucent,defines:{FILAMENT:1}},27);
        make('boil','湍珠 · 浪冠',boilVert,boilFrag,translucent,26.5);
        make('pond','鸣潭 · 浮沫',pondVert,pondFrag,translucent,26);
        make('fog','水烟 · 雾幕','',fogFrag,{...translucent,side:T.DoubleSide},28);
        const drops=make('drops','飞沫 · 水珠',dropsVert,dropsFrag,translucent,29);
        make('gorge','山涧 · 水蚀卵石','',stoneFrag);
        make('rush','岸边 · 香蒲',leafVert,leafFrag,{side:T.DoubleSide});
        const spritz=make('spritz','浪尖 · 涧流飞珠',spritzVert,spritzFrag,translucent,29);
        riverbed=geometry('bed');
        owned.push(riverbed);
        window.FordRiver?.mount?.(scene,riverbed,u.field.value,u.rockTex.value);
        for(const p of info.colliders){
            const start=land?.hard?.length;
            land?.box?.(...p);
            if(start!==undefined&&land.hard.length>start)boxes.push(land.hard[start]);
        }
        stats.rapids=riverbed.index.count/3;
        stats.obstacles=info.obstacles;
        stats.colliders=boxes.length;
        const vp=new T.Vector4();
        drops.onBeforeRender=spritz.onBeforeRender=renderer=>{renderer.getCurrentViewport(vp);u.pixels.value=vp.w;};
        stats.ready=true;tune();
        return root;
    })();
    function update(x,z,time=0,quality=1,dt){
        if(disposed)return;
        const q=quality===0?0:quality===2?2:1;
        const d=Math.hypot(x+51,z-23);
        if(root.visible && d>201)root.visible=false;
        if(!root.visible && d<194)root.visible=true;
        u.tm.value=time;u.quality.value=q;
        const r=Math.hypot(x+76,z+11);
        const cam=opts.camera?.position;
        let change=false;
        if(cam&&Math.abs(cam.x-px)+Math.abs(cam.z-pz)+Math.abs(cam.y-py)>2.1){
            px=cam.x;py=cam.y;pz=cam.z;
            const seen=canSeeStream(px,py,pz);
            if(seen!==visibleUpstream){
                visibleUpstream=seen;change=true;
                window.FordRiver?.occlude?.(scene,!seen);
            }
        }
        if(change||Math.abs(distance-d)>.68||Math.abs(riverDistance-r)>.68||detail!==q){distance=d;riverDistance=r;detail=q;tune();}
    }
    function dispose(){
        if(disposed)return;
        disposed=true;root.removeFromParent();
        if(riverbed)window.FordRiver?.unmount?.(scene,riverbed);
        for(const box of boxes){
            const i=land.hard.indexOf(box);
            if(i!==-1)land.hard.splice(i,1);
        }
        for(const item of owned)item.dispose();
        root.clear();stats.ready=false;
    }
    return {root,ready,update,stats,dispose};
};
})();
