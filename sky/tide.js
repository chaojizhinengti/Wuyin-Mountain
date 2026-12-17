/* 雾隐山 · 水光. Optional, transparent WebGPU layer for the two non-game screens. */
(() => {
'use strict';
const shader = /* wgsl */ `
struct Water {
    frame: vec4f,                 // seconds, aspect, reflected sun x, title mode
    drops: array<vec4f,4>,        // x, y, start time, strength
};
@group(0) @binding(0) var<uniform> u: Water;
struct Vertex { @builtin(position) pos:vec4f, @location(0) uv:vec2f };
@vertex fn vs(@builtin(vertex_index) i:u32) -> Vertex {
    let p = vec2f(f32((i<<1u)&2u),f32(i&2u));
    return Vertex(vec4f(p*2.-1.,0.,1.),vec2f(p.x,1.-p.y));
}
fn hash(p:vec2f) -> f32 {
    let v = fract(p*vec2f(.1031,.0973));
    let n = dot(v,v.yx+vec2f(33.33));
    return fract((v.x+n)*(v.y+n));
}
fn noise(p:vec2f) -> f32 {
    let i = floor(p);
    let s = smoothstep(vec2f(0.),vec2f(1.),fract(p));
    return mix(mix(hash(i),hash(i+vec2f(1.,0.)),s.x),
               mix(hash(i+vec2f(0.,1.)),hash(i+vec2f(1.)),s.x),s.y);
}
@fragment fn fs(v:Vertex) -> @location(0) vec4f {
    let t=u.frame.x;
    let title=u.frame.w;
    let uv=v.uv;
    let y=uv.y;
    let x=(uv.x-u.frame.z)*u.frame.y;
    let flow=vec2f(x,y);
    let slip=noise(flow*vec2f(2.,6.)+vec2f(-.18*t,.23*t))-.5;
    let ripple=noise(flow*vec2f(11.,27.)+vec2f(-.56*t,.2*t))-.5;
    var crest=0.;
    for (var i=0;i<4;i++) {
        let r=u.drops[i];
        let age=t-r.z;
        if(r.w>.0 && age<2.1) {
            let d=length((uv-r.xy)*vec2f(u.frame.y,2.1));
            let w=d-age*.45+.028*slip+.009*ripple;
            crest+=r.w*exp(-80.*w*w-1.66*age)*sin(68.*w)*smoothstep(0.,.09,age);
        }
    }
    let a=vec2f(x*6.1/(.63+y),log(1.+1.5*y)*71.+2.*slip+crest*1.4);
    let n=noise(a+vec2f(.42*t,-.56*t));
    let m=noise(a*vec2f(2.4,1.91)+vec2f(-.64*t,.39*t)+vec2f(n));
    let facets=.65*n+.35*m;
    let trail=(x+.22*slip+.14*(m-.5)+crest*.15)/(.112+.28*y);
    let glint=exp(-trail*trail);
    let gold=vec3f(1.,.798,.475);
    let pearl=mix(gold,vec3f(.52,.79,1.),title);
    let light=(.19+.57*facets)*glint;
    let flicker=smoothstep(.53,.86,facets)*glint;
    let level=smoothstep(.01,.31,y);
    let mist=exp(-28.*(y-.22)*(y-.22));
    let lake=mix(vec3f(.048,.121,.15),vec3f(.24,.38,.4),mist*.63+facets*.31);
    let base=lake+vec3f(.21,.27,.32)*(facets-.5);
    let wave=max(crest,0.)*(.32+.83*facets);
    let color=mix(base,vec3f(.18,.35,.5),title)+pearl*(.42*light+1.03*flicker+.34*wave);
    let fade=1.-smoothstep(.49,1.,y);
    let ambient=level*(.32+.33*mist+.18*facets);
    let soft=level*(.045+.13*smoothstep(.48,.86,facets))*(.26+.74*fade);
    let alpha=mix(ambient,soft,title);
    // A few drifting light motes, independent of the water's lateral motion.
    let dust=flow*vec2f(5.,5.)+vec2f(.07*t,.19*t);
    let id=floor(dust);
    let phase=6.283*hash(id);
    let delta=fract(dust)-(.5+.26*sin(vec2f(phase+.67*t,phase*8.)));
    let sparkle=pow(.5+.5*sin(phase*5.+t*1.72),4.)*exp(-270.*dot(delta,delta));
    let speck=level*(.59-.41*title)*sparkle*fade;
    let edge=level*(.32-.22*title)*wave;
    let outA=clamp(alpha+speck+edge,0.,1.);
    let rgb=color*alpha+gold*speck+pearl*edge;
    return vec4f(min(rgb,vec3f(outA)),outA);
}`;

window.FordTide = function FordTide(host,opts={}) {
    const title=!!opts.title, motion=matchMedia('(prefers-reduced-motion: reduce)');
    const data=new Float32Array(20);
    let gpu=null, canvas=null, ctx=null, pipeline=null, group=null, buffer=null;
    let live=false, wanted=true, ended=false, pending=false, token=0, ticket=0;
    let previous=0, slot=0, touch=-1, bounds=null;
    function allowed() {
        let q;
        try {
            q=typeof opts.quality==='function'?opts.quality():opts.quality;
            if(q==null) {
                const save=JSON.parse(localStorage.getItem(title?'yebiao_master_local_v4':'night_ford_mountain_1')||'{}');
                q=title?save?.q:save?.quality;
            }
        } catch {}
        return !!host && !globalThis.FordSafeStart && !motion.matches && q!==0 && q!=='流畅' && q!=='low' && !!navigator.gpu;
    }
    function size() {
        bounds=canvas.getBoundingClientRect();
        const {width:w,height:h}=bounds;
        if(!w || !h)return;
        const s=Math.min(1,(title?832:1152)/w,288/h);
        const a=Math.max(1,Math.round(w*s)), b=Math.max(1,Math.round(h*s));
        if(canvas.width!==a) canvas.width=a;
        if(canvas.height!==b) canvas.height=b;
        data[1]=w/h;
        data[2]=title ? .677 : .65+.045*Math.min(1,h/.31/w);
        data[3]=title?1:0;
    }
    function ripple(e) {
        if(!live || !bounds?.width || !bounds.height)return;
        const tap=e.type==='pointerdown', now=performance.now();
        if(!tap && now-touch<126)return;
        const x=(e.clientX-bounds.left)/bounds.width;
        const y=(e.clientY-bounds.top)/bounds.height;
        if(x<0 || x>1 || y>1)return;
        if(tap && now-touch<90)slot=(slot+3)%4;
        touch=now;
        data.set([x,Math.max(.22,y),data[0],(tap ? 1.42 : .76)*(y<0 ? .64 : 1)],4+4*slot);
        slot=(slot+1)%4;
    }
    function frame(ms) {
        if(!live)return;
        if(!previous || ms-previous>=32) {
            if(previous) data[0]+=Math.min(.11,(ms-previous)*.001);
            previous=ms;
            try {
                if(bounds?.width && bounds.height) {
                    gpu.queue.writeBuffer(buffer,0,data);
                    const cmd=gpu.createCommandEncoder();
                    const pass=cmd.beginRenderPass({colorAttachments:[{
                        view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',
                        clearValue:[0,0,0,0]
                    }]});
                    pass.setPipeline(pipeline); pass.setBindGroup(0,group); pass.draw(3); pass.end();
                    gpu.queue.submit([cmd.finish()]);
                }
            } catch { close('lost'); return; }
        }
        ticket=requestAnimationFrame(frame);
    }
    function stop() {
        if(!live)return;
        live=false; cancelAnimationFrame(ticket);
        window.removeEventListener('pointermove',ripple,true);
        window.removeEventListener('pointerdown',ripple,true);
        window.removeEventListener('resize',size);
        canvas.style.display='none';
    }
    function sync() {
        if(ended || !canvas)return;
        if(!wanted || document.hidden || !allowed()) {
            stop(); api.status='paused'; return;
        }
        if(live)return;
        live=true; previous=0; api.status='WebGPU';
        canvas.style.display='block';
        size();
        const passive={capture:true,passive:true};
        window.addEventListener('pointermove',ripple,passive);
        window.addEventListener('pointerdown',ripple,passive);
        window.addEventListener('resize',size,{passive:true});
        ticket=requestAnimationFrame(frame);
    }
    function close(status) {
        if(ended)return;
        ended=true; token++; stop();
        document.removeEventListener('visibilitychange',sync);
        motion.removeEventListener('change',sync);
        canvas?.remove();
        try { ctx?.unconfigure(); } catch {}
        buffer?.destroy(); gpu?.destroy();
        canvas=ctx=buffer=gpu=group=pipeline=null;
        api.status=status;
    }
    async function open() {
        if(!allowed()) { api.status='disabled'; return api; }
        pending=true; api.status='preparing';
        const id=++token;
        try {
            const adapter=await navigator.gpu.requestAdapter();
            if(id!==token)return api;
            if(!adapter || adapter.info?.isFallbackAdapter || adapter.isFallbackAdapter) {
                close('disabled'); return api;
            }
            const d=await adapter.requestDevice();
            if(id!==token) { d.destroy(); return api; }
            gpu=d;
            d.lost.then(()=>{ if(id===token)close('lost'); });
            d.onuncapturederror=()=>{ if(id===token)close('lost'); };
            const module=d.createShaderModule({code:shader});
            const format=navigator.gpu.getPreferredCanvasFormat();
            const p=await d.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vs'},
                fragment:{module,entryPoint:'fs',targets:[{format}]}});
            if(id!==token)return api;
            pipeline=p;
            buffer=d.createBuffer({size:data.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
            group=d.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer}}]});
            canvas=document.createElement('canvas');
            canvas.className='fordTide';canvas.setAttribute('aria-hidden','true');
            canvas.style.cssText='position:absolute;inset:auto 0 0;width:100%;height:31%;display:none;pointer-events:none;z-index:'+(title?1:-1);
            ctx=canvas.getContext('webgpu');
            ctx.configure({device:d,format,alphaMode:'premultiplied'});
            host.appendChild(canvas);
            document.addEventListener('visibilitychange',sync);
            motion.addEventListener('change',sync);
            sync();
        } catch { if(id===token)close('disabled'); }
        finally { pending=false; }
        return api;
    }
    const api={
        status:'disabled',
        show(on) {
            if(ended)return;
            wanted=!!on;
            if(wanted && !canvas && !pending && allowed())api.ready=open();
            else sync();
        },
        dispose(){close('disposed');}
    };
    api.ready=open();
    return api;
};
})();
