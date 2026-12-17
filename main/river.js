/* 鸣泉. The Blender mesh follows the game's metre lattice. Each vertex stores
   east/south flow velocity, local depth and the whitewater field.
   Registration is order-independent and doesn't require an extra animation loop. */
(function(){
'use strict';
const sources=new WeakMap();
function source(scene){
    if(!sources.has(scene))sources.set(scene,{});
    return sources.get(scene);
}
const motion=/* glsl */`
    uniform float clock;
    uniform sampler2D field;
    varying vec3 W,baseNormal;
    varying vec2 velocity;
    varying float depth,energy,light;
    float sat(float a){return clamp(a,0.,1.);}
    // Two half-periods overlap. Neither reset contributes at the instant of wrapping.
    vec4 current(vec2 p,vec2 travel){
        float phase=fract(clock*.631);
        return mix(texture2D(field,p-travel*(phase-.5)),
                   texture2D(field,p-travel*(fract(phase+.5)-.5)),abs(phase*2.-1.));
    }
`;
const vertex=motion+/* glsl */`
    attribute vec4 aux;
    void main(){
        vec3 p=position;
        baseNormal=normal;
        velocity=(aux.xy-.5)*10.;
        float code=floor(aux.z*65535.+.5);
        light=floor(code/1024.)/63.;
        depth=mod(code,1024.)*(2.27/1023.)-.44;
        energy=aux.w;
        vec2 V=velocity/.631;
        vec4 rolling=current(p.xz*.131,V*.131);
        float steep=smoothstep(.9,3.21,length(velocity));
        float amplitude=.038+.13*steep+.173*energy;
        float lift=amplitude*(rolling.r-.5+.41*(rolling.g-.5));
        p.y+=lift*smoothstep(-.02,.34,depth)*(1.-smoothstep(14.6,17.37,p.z));
        W=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`;
const fragment=motion+/* glsl */`
    uniform vec3 sun;
    uniform vec4 skyTick;
    uniform sampler2D rock,radiance;
    uniform float hasEnv;
    void main(){
        vec3 view=normalize(cameraPosition-W);
        float speed=length(velocity);
        vec2 axis=velocity/max(.001,speed);
        vec2 lateral=vec2(-axis.y,axis.x);
        float fast=smoothstep(.94,3.14,speed);
        float crest=smoothstep(11.53,17.41,W.z);
        vec2 p=W.xz+vec2(51.,0.);
        vec2 travel=velocity/.631;
        vec4 swell=current(p*.106,travel*.106);
        vec2 vort=p+.65*(swell.rg-.5);
        vec4 wake=current(vort*.233,travel*.233);
        vec4 chop=current((p+.37*(wake.rb-.5))*.536,travel*.428);
        vec4 small=current(p*.986,travel*.642);
        float stress=sat(.84*energy+.22*fast+.36*crest);
        vec2 d=(swell.gr-.5)*.69+(wake.rb-.5)+.79*(chop.br-.5)+.46*(small.gb-.5);
        vec2 slope=(axis*d.x+lateral*d.y)*(.297+.252*fast+.397*stress);
        vec3 face=normalize(cross(dFdx(W),dFdy(W)));
        vec3 n=normalize(mix(baseNormal,face,.28)+vec3(slope.x,.0,slope.y));
        float cosine=sat(dot(n,view));
        float fresnel=.02038+.97962*pow(1.-cosine,5.);
        vec3 reflected=reflect(-view,n);
        vec3 sky=vec3(.41,.656,.749);
        if(hasEnv>.5){
            vec2 eq=vec2(.5+atan(reflected.z,reflected.x)*.15915494,.5+asin(clamp(reflected.y,-1.,1.))*.31830988);
            sky=texture2D(radiance,eq).rgb;
        }
        float grove=smoothstep(-.08,.51,reflected.y+.18*(swell.b-.5));
        sky=mix(vec3(.049,.106,.087),min(sky,vec3(3.)),grove);
        // Refraction through the local optical water column. The pebble texture
        // stays fixed to the bed while caustics and surface ripples travel over it.
        float column=max(.012,depth)/max(.22,cosine);
        vec2 bed=p+.21*n.xz*min(1.,column)-.08*view.xz*column;
        vec4 pebbles=texture2D(rock,bed*.37);
        vec4 mineral=texture2D(field,bed*.291+pebbles.rg*.013);
        float contact=smoothstep(.004,.19,mineral.a);
        float caustic=smoothstep(.83,1.,1.-abs(chop.r-swell.r)*3.1);
        vec3 sand=mix(vec3(.098,.114,.079),vec3(.332,.287,.182),mineral.r);
        sand*=max(.23,.12+.69*pebbles.b+.63*contact+.19*caustic+.21*(pebbles.g-.5));
        vec3 deep=mix(vec3(.007,.054,.052),vec3(.013,.132,.118),sat(.53*swell.r+.44*energy));
        vec3 water=mix(deep,sand,exp(-column*vec3(1.98,1.31,.96)));
        vec3 rgb=mix(water,sky,fresnel*(1.-.48*stress));
        rgb*=.31+.69*light;
        float spark=pow(max(dot(n,normalize(view+sun)),.0),346.);
        float gleam=pow(sat(dot(reflected,sun)),53.);
        rgb+=vec3(1.,.81,.55)*(3.47*spark+.36*gleam)*light*(.38+.75*small.b);
        float bank=1.-smoothstep(.015,.201,abs(depth+.08*(wake.r-.5)));
        float vein=1.-smoothstep(.026,.186,wake.a);
        float sparkle=1.-smoothstep(.01,.16,chop.a);
        float mass=.29*swell.r+.34*wake.g+.17*chop.r+.14*small.b+.23*vein+.11*sparkle;
        float broken=smoothstep(.45,.91,mass+.12*stress);
        float whitewater=stress*broken+.235*stress*stress+.17*bank*broken;
        whitewater+=.21*smoothstep(.73,.95,mass)*fast;
        vec3 foam=mix(vec3(.282,.489,.509),vec3(1.05,1.19,1.22),sat(.57*chop.r+.53*swell.b+.31*vein));
        rgb=mix(rgb,foam*(.48+.52*light),min(.927,whitewater));
        rgb*=mix(vec3(1.),vec3(.659,.781,.83),skyTick.x);
        rgb*=mix(vec3(1.),vec3(.129,.226,.378),skyTick.y);
        gl_FragColor=vec4(rgb,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }`;
window.FordRiver=function FordRiver(T,scene,L,opt,sky){
    const state=source(scene);
    state.inRange=true;
    const u={skyTick:{value:opt.weather||new T.Vector4()},clock:{value:0},sun:{value:opt.sun},field:{value:null},rock:{value:null},
        radiance:{value:null},hasEnv:{value:0}};
    const mat=new T.ShaderMaterial({name:'鸣泉 · 绕石急流',uniforms:u,vertexShader:vertex,fragmentShader:fragment});
    const river=new T.Mesh(new T.BufferGeometry(),mat);
    river.name='鸣泉 · 云河';river.position.x=-51;river.visible=false;scene.add(river);
    state.refresh=()=>{river.visible=!!state.geometry&&state.inRange&&!state.occluded;};
    state.apply=()=>{
        if(!state.geometry)return;
        if(river.geometry!==state.geometry)river.geometry.dispose();
        river.geometry=state.geometry;
        u.field.value=state.flow;u.rock.value=state.rock;
        state.refresh();
    };
    state.apply();
    function update(x,z,t,q,force){
        u.clock.value=t;
        if(sky?.skyTexture&&u.radiance.value!==sky.skyTexture){
            u.radiance.value=sky.skyTexture;u.hasEnv.value=1;
        }
        state.inRange=!!force||Math.hypot(x+66,z+4)<169;
        state.refresh();
    }
    function dispose(){sources.delete(scene);river.removeFromParent();mat.dispose();river.geometry.dispose();}
    return {river,update,dispose};
};
window.FordRiver.occlude=(scene,occluded)=>{
    const state=sources.get(scene);
    if(state){state.occluded=occluded;state.refresh?.();}
};
window.FordRiver.unmount=(scene,geometry)=>{
    const state=sources.get(scene);
    if(state?.geometry===geometry){
        state.geometry=state.flow=state.rock=null;state.occluded=false;state.refresh?.();
    }
};
window.FordRiver.mount=(scene,geometry,flow,rock)=>{
    const state=source(scene);Object.assign(state,{geometry,flow,rock});state.apply?.();
};
})();
