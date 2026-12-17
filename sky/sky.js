/* 雾隐山 · 朝云. A single asynchronous WebGPU bake. WebGL draws all subsequent views. */
(function () {
'use strict';
const atmosphere=window.FordSkyOptics;
const W = 3072, H = W / 4, ENV = 512;

// A seamless bank of 3D fBm and cellular noise. Each voxel is generated once on the GPU.
const volume = /* wgsl */ `
@group(0) @binding(0) var field: texture_storage_3d<rgba8unorm, write>;
fn hash(p:vec3i, period:i32) -> vec3f {
    let cell = vec3u((p + vec3i(period)) % vec3i(period));
    var x = (cell.x * 1597334677u) ^ (cell.y * 3812015801u) ^ (cell.z * 2798796415u);
    x = (x ^ (x >> 16u)) * 2246822519u;
    x = (x ^ (x >> 13u)) * 3266489917u;
    x ^= (x >> 16u);
    return vec3f(vec3u(x,x >> 10u,x >> 20u) & vec3u(1023u))/1023.;
}
fn lattice(uv:vec3f, period:i32) -> vec3f {
    let p = uv * f32(period);
    let a = vec3i(floor(p));
    let f = smoothstep(vec3f(0.),vec3f(1.),fract(p));
    return mix(mix(mix(hash(a,period),hash(a+vec3i(1,0,0),period),f.x),
                   mix(hash(a+vec3i(0,1,0),period),hash(a+vec3i(1,1,0),period),f.x),f.y),
               mix(mix(hash(a+vec3i(0,0,1),period),hash(a+vec3i(1,0,1),period),f.x),
                   mix(hash(a+vec3i(0,1,1),period),hash(a+vec3i(1,1,1),period),f.x),f.y),f.z);
}
fn cells(uv:vec3f, period:i32) -> f32 {
    let p = uv * f32(period) - vec3f(0.5);
    let a = vec3i(floor(p));
    let f = fract(p);
    var r = 1.;
    for (var i=0; i<8; i++) {
        let off = vec3i(i&1,(i>>1)&1,i>>2);
        let v = vec3f(off) + (hash(a+off,period)-vec3f(.5))*.66 - f;
        r = min(r,dot(v,v));
    }
    return 1.-sqrt(r);
}
@compute @workgroup_size(4,4,4)
fn main(@builtin(global_invocation_id) id:vec3u) {
    let p = (vec3f(id)+vec3f(.5))/128.;
    let n = .58*lattice(p,4)+.26*lattice(p,8)+.115*lattice(p,16)+.045*lattice(p,32);
    let w = .68*cells(p,6)+.32*cells(p,12);
    textureStore(field,vec3i(id),vec4f(n,w));
}`;

// Distances in km. An effective curvature keeps the distant clouds above the haze.
const bake = /* wgsl */ `
struct Params { sun:vec3f, row:u32 };
@group(0) @binding(0) var<uniform> cfg: Params;
@group(0) @binding(1) var field:texture_3d<f32>;
@group(0) @binding(2) var linearRepeat:sampler;
@group(0) @binding(3) var<storage,read_write> output:array<vec2u>;
const PI = 3.14159265;
const width = ${W}u;
const height = ${H}u;
const env = ${ENV}u;
${atmosphere.sample}
const bottom = 1.42;
const depth = 2.1;
const radius = 380.;
fn noise(p:vec3f) -> vec4f {
    return textureSampleLevel(field,linearRepeat,p,0.);
}
fn base(p:vec3f, h:f32) -> f32 {
    let weather = noise(vec3f(p.x*.025,.264,p.z*.025)).z;
    let n = noise(p*vec3f(.089,.098,.089) + vec3f(.473,.162,.839));
    let cloud = .66*n.x+.34*n.w+.59*(weather-.5);
    let cap = .267*h*h+.30*(1.-smoothstep(0.,.14,h));
    return cloud-.483-cap;
}
fn detail(p:vec3f, h:f32, coarse:f32) -> f32 {
    if(coarse < -.085) {return 0.;}
    let mid = noise(p*.283);
    let fine = noise(p*1.097);
    let grain = noise(p*3.917);
    let edge = .24*(.58*mid.w+.42*mid.y-.5)+.143*(.65*fine.w+.35*fine.x-.5)+.082*(grain.x-.5);
    return smoothstep(.008,.121,coarse+edge)*smoothstep(0.,.08,h);
}
fn tauSun(p:vec3f) -> f32 {
    var tau = 0.;
    var path = .0;
    var d = .043;
    for (var j=0; j<7; j++) {
        let q = p+cfg.sun*(path+.46*d);
        let h = (q.y-bottom)/depth;
        if(h>=1.) {break;}
        let b = base(q,h);
        let occ = smoothstep(-.015,.12,b + .17*(noise(q*.283).w-.5));
        tau += occ*d;
        path += d;
        d *= 1.73;
    }
    return 11.5*tau;
}
fn hg(mu:f32,g:f32) -> f32 {
    let a = 1.+g*g-2.*g*mu;
    return (1.-g*g)/(a*sqrt(a));
}
fn cloud(ray:vec3f, jitter:f32) -> vec4f {
    if(ray.y<.012){return vec4f(0.,0.,0.,1.);}
    let y = ray.y*radius;
    let near = sqrt(y*y+2.*radius*bottom)-y;
    let far = sqrt(y*y+2.*radius*(bottom+depth))-y;
    let steps = u32(clamp((far-near)*21.+24.,85.,144.));
    let ds = (far-near)/f32(steps);
    let mu = dot(cfg.sun,ray);
    let phase = .42*hg(mu,.53)+.13*hg(mu,.76)+.28*hg(mu,-.20)+.32;
    let warm = vec3f(1.,.691,.385);
    var t = 1.;
    var sum = vec3f(0.);
    for(var i=0u; i<steps; i++){
        let d = near+(f32(i)+jitter)*ds;
        let pos = ray*d+vec3f(0.,.5*d*d/radius,0.);
        let h = (pos.y-bottom)/depth;
        let density = detail(pos,h,base(pos,h));
        if(density>.001) {
            let tau = tauSun(pos);
            let ext = exp(-density*13.5*ds);
            let ambient = mix(vec3f(.143,.204,.322),vec3f(.58,.73,.95),smoothstep(.0,.85,h));
            let direct = .60*phase*exp(-tau) + .36*exp(-.29*tau) + .132*exp(-.064*tau);
            sum += (ambient+warm*direct)*(1.-ext)*t;
            t *= ext;
            if(t<.004) {break;}
        }
    }
    let air = smoothstep(.025,.177,ray.y)*exp(-.013*near);
    return mix(vec4f(0.,0.,0.,1.),vec4f(sum,t),air);
}
fn half4(v:vec4f) -> vec2u {return vec2u(pack2x16float(v.xy),pack2x16float(v.zw));}
@compute @workgroup_size(8,8,1)
fn main(@builtin(global_invocation_id) gid:vec3u) {
    let id = gid.xy + vec2u(0,cfg.row);
    let uv = (vec2f(id)+vec2f(.5))/vec2f(f32(width),f32(height));
    let az = (uv.x-.5)*2.*PI;
    let el = uv.y*PI*.5;
    let ray = vec3f(cos(az)*cos(el),sin(el),sin(az)*cos(el));
    var j = id.x*1597334677u+id.y*3812015801u;
    j = (j ^ (j>>16u))*2246822519u;
    let jitter = .12+.76*f32(j>>16u)/65535.;
    let c = cloud(ray,jitter);
    output[id.y*width+id.x] = half4(c);
    // The optional low-res IBL map uses Three's standard equirectangular orientation.
    let stride = width/env;
    if(all(id%vec2u(stride)==vec2u(stride/2u))) {
        let sky = radiance(ray);
        let i = width*height + (id.y/stride)*env + id.x/stride;
        output[i+env*env/4u] = half4(vec4f(sky*c.w+c.rgb,1.));
        output[i] = half4(vec4f(mix(vec3f(.106,.124,.135),vec3f(.50,.57,.64),pow(uv.y,5.)),1.));
    }
}`;

async function compute(sun, state) {
    const adapter = globalThis.FordSafeStart?null:await navigator.gpu?.requestAdapter();
    if (!adapter || adapter.info?.isFallbackAdapter || state.disposed) return;
    const device = state.device = await adapter.requestDevice();
    let lost = false;
    device.lost.then(() => { lost = true; });
    try {
        if (state.disposed) return;
        const pipeline = code => device.createComputePipelineAsync({
            layout:'auto', compute:{module:device.createShaderModule({code}),entryPoint:'main'}
        });
        const [noise, march, scatter] = await Promise.all([pipeline(volume),pipeline(bake),pipeline(atmosphere.source)]);
        if (lost || state.disposed) return;
        const textures = GPUTextureUsage, buffers = GPUBufferUsage;
        const field = device.createTexture({size:[128,128,128],dimension:'3d',format:'rgba8unorm',
            usage:textures.STORAGE_BINDING | textures.TEXTURE_BINDING | textures.COPY_SRC});
        const bytes = (W*H+ENV*ENV/2)*8;
        const light = device.createBuffer({size:atmosphere.bytes,usage:buffers.STORAGE|buffers.COPY_SRC});
        const result = device.createBuffer({size:bytes,usage:buffers.STORAGE|buffers.COPY_SRC});
        const volumeBytes=128*128*128*4;
        const reader = device.createBuffer({size:bytes+volumeBytes+atmosphere.bytes,usage:buffers.MAP_READ|buffers.COPY_DST});
        const params = device.createBuffer({size:16,usage:buffers.UNIFORM|buffers.COPY_DST});
        const sampler = device.createSampler({addressModeU:'repeat',addressModeV:'repeat',
            addressModeW:'repeat',magFilter:'linear',minFilter:'linear'});
        const group = (p,resources) => device.createBindGroup({layout:p.getBindGroupLayout(0),
            entries:resources.map((resource,binding)=>({binding,resource}))});
        const lut = group(noise,[field.createView()]);
        const air = group(scatter,[{buffer:params},{buffer:light}]);
        const rays = group(march,[{buffer:params},field.createView(),sampler,{buffer:result},{buffer:light}]);
        function run(pipeline,bindings,x,y,z=1) {
            const encoder = device.createCommandEncoder(), pass = encoder.beginComputePass();
            pass.setPipeline(pipeline);
            pass.setBindGroup(0,bindings);
            pass.dispatchWorkgroups(x,y,z);
            pass.end();
            device.queue.submit([encoder.finish()]);
            return device.queue.onSubmittedWorkDone();
        }
        await run(noise,lut,32,32,32);
        if (lost || state.disposed) return;
        device.queue.writeBuffer(params,0,new Float32Array(sun.toArray()));
        await run(scatter,air,atmosphere.w/8,atmosphere.h/8);
        // Short submissions allow the game to render between strips even on a laptop GPU.
        for (let row=0; row<H; row+=32) {
            if (lost || state.disposed) return;
            device.queue.writeBuffer(params,12,new Uint32Array([row]));
            await run(march,rays,W/8,4);
        }
        const encoder = device.createCommandEncoder();
        encoder.copyBufferToBuffer(result,0,reader,0,bytes);
        encoder.copyBufferToBuffer(light,0,reader,bytes+volumeBytes,atmosphere.bytes);
        encoder.copyTextureToBuffer({texture:field},{buffer:reader,offset:bytes,bytesPerRow:512,rowsPerImage:128},[128,128,128]);
        device.queue.submit([encoder.finish()]);
        await reader.mapAsync(GPUMapMode.READ);
        const range=reader.getMappedRange();
        const data = new Uint16Array(range.slice(0,bytes));
        state.cloudField=new Uint8Array(range.slice(bytes,bytes+volumeBytes));
        state.optics=new Uint16Array(range.slice(bytes+volumeBytes));
        reader.unmap();
        if (!lost && data[W*4+3]===0x3c00) return data;
    } finally {
        device.destroy();
        state.device = null;
    }
}

const vertex = /* glsl */ `
varying vec3 vDirection;
void main() {
    vDirection = position;
    vec4 p = projectionMatrix * vec4(mat3(viewMatrix)*position,1.);
    gl_Position = p.xyww;
}`;
const fragment = /* glsl */ `
varying vec3 vDirection;
uniform sampler2D clouds;
uniform vec4 skyTick;
uniform highp sampler3D seed;
uniform vec3 sun;
${atmosphere.glsl}
uniform float time, amount, samples;
float rand3(vec3 p) {return textureLod(seed,p/32.,0.).r;}
float mass(vec3 p) {
    return .53*rand3(p*.55)+.30*rand3(p*1.72)+.17*rand3(p*5.1);
}
float smoothNoise(vec3 p) {
    vec3 a=p+.5;
    return rand3(floor(a)+smoothstep(vec3(0.),vec3(1.),fract(a))-.5);
}
// The ice veil above the cumulus sheet has its own wind and perspective.
float cirrus(vec3 d) {
    vec2 p=4.7*d.xz/(.065+d.y)+vec2(.008*time,.002*time);
    vec3 a=vec3(.33*p.x-.14*p.y,.82*p.y+.23*p.x,1.);
    a.y+=1.5*(smoothNoise(a*.43)-.5)+.63*(smoothNoise(a*.91)-.5)+.14*(smoothNoise(a*3.5)-.5);
    a.y+=.18*sin(a.x*1.8);
    a.y*=2.1;
    float ice=.45*rand3(a)+.29*rand3(2.03*a)+.16*rand3(5.*a)+.10*rand3(12.*a);
    return .20*smoothstep(.50,.87,ice)*smoothstep(.09,.35,d.y);
}
// Independent WebGL2 volume for machines without a native WebGPU adapter.
vec4 fallback(vec3 dir) {
    vec3 sum=vec3(0.);
    float t=1., inv=inversesqrt(dir.y*dir.y+.019);
    float ds=1.53*inv/samples;
    vec3 p=dir*(1.45*inv+.5*ds)+vec3(0.,.8,0.);
    for(int i=0;i<11;i++) {
        if(float(i)>=samples)break;
        float h=(float(i)+.5)/samples;
        float d=smoothstep(.518,.70,mass(p)-.175*h*h)*smoothstep(0.,.25,h);
        float absorb=1.-exp(-d*ds*6.);
        vec3 q=p+sun*.44;
        float light=exp(-17.*max(.70*rand3(q*.55)+.30*rand3(q*1.72)-.515,0.));
        sum+=t*absorb*(vec3(.20,.27,.42)+.19*h+vec3(.84,.62,.41)*light);
        t*=1.-absorb;
        p+=dir*ds;
    }
    return mix(vec4(0.,0.,0.,1.),vec4(sum,t),smoothstep(.092,.31,dir.y));
}
void main() {
    vec3 d=normalize(vDirection);
    float y=max(d.y,0.);
    float mu=max(dot(d,sun),0.);
    float haze=exp(-7.6*y);
    vec3 blue=opticalPath(d);
    vec3 gold=vec3(1.,.559,.21);
    vec4 c=vec4(0.,0.,0.,1.);
    if (d.y>.01) {
        // Project a slowly varying horizontal wind onto each ray. No moving sun or UV seam.
        vec2 wind=.18*vec2(sin(.024*time),cos(.019*time)-1.);
        vec3 q=d;
        q.xz-=wind*y;
        q.y+=.003*y*sin(21.*d.x+13.*d.z+.12*time);
        blue=mix(blue,vec3(.73,.838,.951)+gold*.2*mu,cirrus(d));
        q=normalize(q);
        vec2 uv=vec2(atan(q.z,q.x)*.159154943+.5,asin(clamp(q.y,0.,1.))*.636619772);
        if(amount<1.) c=fallback(q);
        if(amount>0.) c=mix(c,textureLod(clouds,uv,0.),amount);
    }
    float ang=length(d-sun);
    vec3 disc=gold*(6.*exp(-ang*59.)+13.*(1.-smoothstep(.008,.010,ang)));
    vec3 radiance=c.rgb+(blue+disc)*c.a;
    if(skyTick.x>.001){
       // Forward-peaked scattering in a shallow sheet of overcast.
       vec3 grey=vec3(.286,.384,.491)*(.62+.28*haze+.22*mu);
       vec3 sheet=mix(grey,c.rgb*vec3(.56,.647,.751)+grey*c.a,.58);
       radiance=mix(radiance,sheet,skyTick.x);
    }
    if(skyTick.y>.001){
       vec3 shadow=vec3(.0062,.0157,.042)+vec3(.041,.067,.107)*haze;
       vec3 moon=vec3(.82,.96,1.23);
       float cover=pow(max(.0,c.a),.61);
       float limb=1.-smoothstep(.012,.0136,ang);
       float discDetail=.64+.32*texture(seed,37.*d+vec3(0.,.24,.36)).r;
       vec3 crater=moon*(limb*2.46*discDetail+.89*exp(-ang*38.)+.173*pow(mu,42.));
       vec3 m=d*294.;
       vec3 sel=floor(m);
       float s=rand3(sel+vec3(.5));
       float twinkle=.85+.15*sin(dot(sel,vec3(27.,11.,13.))+.91*skyTick.z);
       float star=pow(max(.0,s),82.)*exp(-33.*dot(fract(m)-.5,fract(m)-.5))*twinkle;
       vec3 nebula=shadow+moon*star*smoothstep(.09,.66,y);
       radiance=mix(radiance,c.rgb*vec3(.058,.098,.157)+nebula*cover+crater*(.41+.59*cover),skyTick.y);
    }
    gl_FragColor=vec4(radiance,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`;

window.FordSky = function FordSky(T,scene,opts={}) {
    const sun = (opts.sun || new T.Vector3(-.44,.39,-.81)).clone().normalize();
    const state = {device:null,disposed:false};
    const bytes = new Uint8Array(32*32*32);
    let x=5743293;
    for (let i=0;i<bytes.length;i++) {
        x^=x<<13; x^=x>>>17; x^=x<<5;
        bytes[i]=x&255;
    }
    const seed = new T.Data3DTexture(bytes,32,32,32);
    seed.format=T.RedFormat;
    seed.wrapS=seed.wrapT=seed.wrapR=T.RepeatWrapping;
    seed.magFilter=seed.minFilter=T.LinearFilter;
    seed.needsUpdate=true;
    const u = {daylight:{value:null},skyTick:{value:opts.weather||new T.Vector4()},time:{value:0},samples:{value:11},sun:{value:sun},clouds:{value:null},seed:{value:seed},amount:{value:0}};
    const mat = new T.ShaderMaterial({name:'朝云',uniforms:u,vertexShader:vertex,fragmentShader:fragment,
        depthWrite:false,side:T.BackSide,fog:false});
    const dome = new T.Mesh(new T.SphereGeometry(1,32,16),mat);
    dome.name='朝云';
    dome.frustumCulled=false;
    dome.renderOrder=9000;
    scene.add(dome);
    function half(data,w,h) {
        const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
        t.wrapS=T.RepeatWrapping;
        t.minFilter=t.magFilter=T.LinearFilter;
        t.needsUpdate=true;
        return t;
    }
    let start=null, presented=false;
    dome.onAfterRender=()=>{presented=true;};
    const api = {
        sun, status:'preparing', skyTexture:null, cloudField:seed,
        update(t=0,quality) {
            u.time.value=t;
            u.samples.value=quality==='low'||quality===0?7:11;
            if(start!==null) {
                const f=Math.min(1,(performance.now()-start)/550);
                u.amount.value=f*f*(3-2*f);
                if(f===1) start=null;
            }
        },
        dispose() {
            if(state.disposed) return;
            state.disposed=true;
            state.device?.destroy();
            scene.remove(dome);
            dome.geometry.dispose(); mat.dispose(); seed.dispose();
            u.clouds.value?.dispose(); u.daylight.value?.dispose(); api.skyTexture?.dispose();
            if(api.cloudField!==seed)api.cloudField.dispose();
            api.status='disposed';
        }
    };
    api.ready=(async()=>{
        let data;
        try { data=await compute(sun,state); }
        catch (err) { if(!state.disposed) console.warn('FordSky: using WebGL2 clouds.',err); }
        if(state.disposed) return api;
        if(data) {
            u.clouds.value=half(data.subarray(0,W*H*4),W,H);
            api.skyTexture=half(data.subarray(W*H*4),ENV,ENV/2);
            const fog=new T.Data3DTexture(state.cloudField,128,128,128);
            fog.name='朝云 · 山雾同源';
            fog.format=T.RGBAFormat;fog.type=T.UnsignedByteType;
            fog.wrapS=fog.wrapT=fog.wrapR=T.RepeatWrapping;
            fog.magFilter=fog.minFilter=T.LinearFilter;
            fog.needsUpdate=true;api.cloudField=fog;state.cloudField=null;
            api.skyTexture.mapping=T.EquirectangularReflectionMapping;
            api.status='WebGPU';
            if(presented) start=performance.now();
            else u.amount.value=1;
        } else api.status='WebGL2';
        const light=data?{data:state.optics,w:atmosphere.w,h:atmosphere.h}:atmosphere.fallback(T,sun);
        const daylight=u.daylight.value=half(light.data,light.w,light.h);
        daylight.wrapS=T.ClampToEdgeWrapping;
        daylight.name='穹光 · 大气散射';api.daylight=daylight;
        state.optics=null;
        return api;
    })();
    return api;
};
})();
