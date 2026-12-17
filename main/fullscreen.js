'use strict'
// Lives outside the 3D boot sequence. A tap on the loading screen is already
// a user activation; do not await a sound graph or a preload before using it.
;(()=>{
 const doc=document,root=doc.documentElement
 const current=()=>doc.fullscreenElement||doc.webkitFullscreenElement||doc.webkitCurrentFullScreenElement
 const inside=()=>!!(current()||doc.webkitIsFullScreen)
 const standalone=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches
 const controls=Array.from(doc.querySelectorAll('[data-ford-screen]'))
 const note=doc.getElementById('wideNotice')
 let timer=0,waiting=0,request=0
 function notify(text){
    clearTimeout(timer)
    WY.put(note,text);note.hidden=false
    timer=setTimeout(()=>{note.hidden=true},5600)
 }
 function sync(){
    const active=inside(),label=active?'退出全屏':'进入全屏'
    for(const button of controls){
       WY.attr(button,'aria-label',label);WY.attr(button,'title',label)
       button.classList.toggle('wideActive',active)
       const text=button.querySelector('[data-wide-label]')||button
       WY.put(text,active?(button.dataset.fordScreen==='quick'?'还原':'退出全屏'):'全屏')
       button.removeAttribute('aria-busy')
    }
    clearTimeout(waiting);waiting=0
 }
 function help(){
    if(inside())return '请使用设备的返回键或浏览器菜单退出全屏。'
    if(window.top!==window.self)return '当前预览限制了全屏，请在浏览器中直接打开游戏链接。'
    if(standalone())return '当前已是独立窗口，可用系统手势返回主屏幕。'
    if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))
       return '此浏览器无法直接全屏。可在 Safari 的分享菜单中选择「添加到主屏幕」，再从桌面打开游戏。'
    return '全屏请求未获允许。请用系统浏览器打开游戏，或检查该网站的全屏权限。'
 }
 function failed(){sync();notify(help())}
 function changed(){++request;note.hidden=true;sync()}
 function toggle(){
    if(waiting)return
    const exit=inside(),code=++request
    const owner=exit?doc:root
    const fn=exit?(doc.exitFullscreen||doc.webkitExitFullscreen||doc.webkitCancelFullScreen):
                         (root.requestFullscreen||root.webkitRequestFullscreen||root.webkitRequestFullScreen)
    if(!fn||!exit&&(doc.fullscreenEnabled??doc.webkitFullscreenEnabled)===false){failed();return}
    note.hidden=true
    for(const b of controls)b.setAttribute('aria-busy','true')
    const done=()=>{if(code===request){if(inside()!==exit)changed();else failed()}}
    waiting=setTimeout(done,2450)
    try{
       const result=!exit&&fn===root.requestFullscreen?fn.call(owner,{navigationUI:'hide'}):fn.call(owner)
       if(result?.then)result.then(done,()=>{if(request===code)failed()})
    }catch{if(request===code)failed()}
 }
 for(const b of controls)b.addEventListener('click',e=>{
    e.stopPropagation();toggle()
    if(e.detail)b.blur()
 })
 doc.addEventListener('keydown',e=>{
    if(((e.code==='Space'||e.code==='Enter')&&e.target?.closest?.('[data-ford-screen]'))||
       (e.code==='Escape'&&inside()))e.stopImmediatePropagation()
 },true)
 for(const name of ['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(name,changed)
 for(const name of ['fullscreenerror','webkitfullscreenerror'])doc.addEventListener(name,failed)
 window.addEventListener('pageshow',changed)
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)sync()})
 sync()
})()
