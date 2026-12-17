'use strict'
// Text belongs to a view, never to a save file or a model identifier.
// Keep the original message beside each live node so a language switch
// can redraw even an open dialogue without restarting the simulation.
window.WY=(()=>{
  const langKey='wuyin.language'
  const messages=Object.assign(Object.create(null),null/*STORIES*/,null/*STRINGS*/)
  const raw=new WeakMap(),lookup=new WeakMap(),buttons=[]
  const han=/[\u3400-\u9fff]/
  const zh=/^(?:zh|cmn|yue)(?:[-_]|$)/i
  const valid=x=>x==='en'||x==='zh'||x==='auto'
  const device=()=>zh.test(navigator.languages?.[0]||navigator.language||'')?'zh':'en'
  let choice='auto'
  try{
     const saved=localStorage.getItem(langKey)
     if(valid(saved))choice=saved
  }catch{}
  let override
  try{override=new URL(location.href).searchParams.get('lang')}catch{}
  if(valid(override))choice=override
  let locale=choice==='auto'?device():choice
  const root=document.documentElement
  root.lang=locale==='zh'?'zh-Hans':'en'
  const names=word=>messages[word]||word
  const prefix={
     '解开山印':'Seal broken','循径':'Route','循迹':'Tracking','追踪':'Tracking','已标在山行图上':'On the map','拾遗':'Keepsake','天时':'Weather','画质':'Graphics','渲染分辨率':'Resolution',
     '巡航':'Sailing to','停靠':'Docking at','乘船':'Board','唤船':'Call boat','靠岸':'Go ashore','抵达':'Arrived','已到近处':'Nearby','交谈':'Talk to','雾隐山':'Wuyin Mountain'
  }
  const ordered=[
     [/^前往(.+)$/,x=>'Reach '+names(x)],
     [/^解印 (\d+) \/ 4　　拾遗 (\d+) \/ 7　　观物 (\d+) \/ 7　　退敌 (\d+)　　完成 (\d+) 趟$/,(a,b,c,d,e)=>'Seals '+a+'/4   ·   Keepsakes '+b+'/7   ·   Wildlife '+c+'/7   ·   Foes '+d+'   ·   Clears '+e],
     [/^山印　(\d+) \/ 3　　(.+)$/,(n,x)=>'Seals '+n+'/3  ·  '+(x==='合印交镖'?'Unite the seals':'Follow the chimes')],
     [/^已寻 (\d+) \/ 7　·　(.+)$/,(n,x)=>n+'/7 found  ·  '+(x==='循金印寻物'?'Follow the gold marker':'Fast travel unlocked')],
     [/^(.+)　·　(第 一 阵|第 二 阵)$/,(x,n)=>names(x)+' · Wave '+(n==='第 一 阵'?1:2)],
     [/^余敌　(\d+)$/,n=>n+(n==='1'?' enemy left':' enemies left')],
     [/^(.+)　！$/,x=>names(x)+' !'],
     [/^(.+)　　(-?\d+(?:\.\d+)?) 米\/秒$/,(x,n)=>english(x)+'  ·  '+n+' m/s'],
     [/^(-?\d+(?:\.\d+)?) 米\/秒　　渡口　(\d+) \/ 3$/,(v,d)=>v+' m/s · Docks '+d+'/3'],
     [/^(‹　)?(\d+) 米(　›)?$/,(a,d,b)=>(a?'‹ ':'')+d+' m'+(b?' ›':'')],
     [/^(回护|挑墨)尚需 ([\d.]+) 秒$/,(x,t)=>names(x)+' ready in '+t+' s'],
     [/^拾取　(.+)$/,x=>'Pick up '+names(x)],
     [/^锁定　(.+)$/,x=>'Locked on · '+names(x)],
     [/^(.+)　·　已观 (\d+) \/ 7$/,(x,n)=>names(x)+' · Seen '+n+'/7'],
     [/^附近 (\d+) 种生灵　5$/,n=>n+' nearby · Wildlife (5)'],
     [/^附近 (\d+) 种　3 \/ ← \/ →$/,n=>n+' nearby (3 / ← / →)'],
     [/^导出 (.+) 原画照片　Enter$/,n=>'Export at '+n+' (Enter)'],
     [/^成像　(\d+) \/ (\d+)$/,(n,m)=>n+' / '+m],
     [/^山中拾遗　(\d+) \/ 7$/,n=>'Keepsakes · '+n+'/7'],
     [/^拾遗线索 (\d+)$/,n=>'Clue '+n],
     [/^查看(.+)$/,x=>'Inspect '+names(x)],
     [/^距此约 (\d+) 米。沿图中金环寻找，靠近后即可拾取。$/,n=>'About '+n+' m away. Follow the gold ring on the map, then move closer to pick it up.'],
     [/^卷 (.)　 \/　 山 中 拾 遗$/,x=>'Keepsake '+names(x)+' / 7'],
     [/^(.+) 三维细节，可拖动旋转$/,x=>names(x)+' · Drag to rotate the 3D model'],
     [/^(晴晓|山雨|月夜)　V$/,x=>names(x)+' · V'],
     [/^(.+)　·　(.+)$/,(a,b)=>prefix[a]&&prefix[a]+' · '+english(b)],
     [/^(.+?)　(\d+) \/ (\d+)$/,(a,n,m)=>names(a)+'  '+n+' / '+m],
     [/^(载入时图形设备已重置。|图形设备已重置，本次行镖暂停。)(重试会从最近保存的驿点继续。)(.+)$/,(a,b,c)=>names(a)+names(b)+names(c)]
  ]
  function english(msg){
    if(msg in messages)return messages[msg]
    if(!han.test(msg))return msg
    for(const [pattern,convert] of ordered){
       const match=pattern.exec(msg)
       if(match){
          const result=convert(...match.slice(1))
          if(result)return result
       }
    }
    if(msg.includes('WebGL 2')&&msg.includes(' FPS ')||msg.startsWith('测量中…\n')){
       return msg.replace(/流畅|均衡|精致|固定|测量中…/g,names).replace(' 天空',' sky').replace(' · 波场',' · waves')
    }
    return msg
  }
  function t(value){
     const source=String(value)
     if(locale==='zh'||!han.test(source))return source
     const trimmed=source.trim()
     if(trimmed===source)return english(source)
     const before=/^\s+/.test(source),after=/\s$/.test(source)
     return (before?' ':'')+english(trimmed)+(after?' ':'')
  }
  function put(target,msg){
     const node=typeof target==='string'?document.getElementById(target):target
     if(!node)return
     const src=String(msg??'')
     const prev=raw.get(node)
     if(prev&&prev.src===src&&prev.lang===locale)return
     const view=t(src)
     if(node.textContent!==view)node.textContent=view
     if(han.test(src))raw.set(node,{src,lang:locale})
     else if(prev)raw.delete(node)
  }
  function attr(el,name,msg){
     let entry=lookup.get(el)
     if(!entry){entry=Object.create(null);lookup.set(el,entry)}
     const src=String(msg??'')
     if(entry[name]?.src===src&&entry[name].lang===locale)return
     const next=t(src)
     if(el.getAttribute(name)!==next)el.setAttribute(name,next)
     entry[name]={src,lang:locale}
  }
  function scan(first){
    // Scope the walk to our own interface, excluding scripts and native
    // language options. Text inside decorative Chinese seals is intentional.
    for(const scope of [document.querySelector('title'),...document.querySelectorAll('meta[name][content]'),...['ui','wait','wideNotice','issue'].map(id=>document.getElementById(id))]){
       if(!scope)continue
       const walk=document.createTreeWalker(scope,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode(node){
          if(node.nodeType===1&&node.matches('[data-seal],[data-lang],script,style,svg'))return NodeFilter.FILTER_REJECT
          return NodeFilter.FILTER_ACCEPT
       }})
       let item=scope
       while(item){
          if(item.nodeType===1){
             if(first)for(const field of ['title','aria-label','content']){
                const val=item.getAttribute(field)
                if(val&&han.test(val))attr(item,field,val)
             }
             else{
                const states=lookup.get(item)
                if(states)for(const name in states)attr(item,name,states[name].src)
             }
          }
          const original=raw.get(item)
          if(original)put(item,original.src)
          else if(first&&item.nodeType===3&&han.test(item.data))put(item,item.data)
          item=walk.nextNode()
       }
    }
  }
  function updateMenus(){
    for(const control of buttons){
       control.querySelector('[value=auto]').textContent=locale==='zh'?'自动 · 中文':'Auto · EN'
       control.setAttribute('aria-label',locale==='zh'?'语言 / Language':'Language / 中文')
       control.title=locale==='zh'?'语言 / Language':'Language / 中文'
       control.value=choice
    }
  }
  function set(mode,save=false){
    if(!valid(mode))return
    choice=mode
    if(save){
       try{if(mode==='auto')localStorage.removeItem(langKey);else localStorage.setItem(langKey,mode)}catch{}
       try{
          const addr=new URL(location.href)
          if(addr.searchParams.has('lang')){addr.searchParams.delete('lang');history.replaceState(history.state,'',addr.href)}
       }catch{}
    }
    const next=mode==='auto'?device():mode
    if(locale!==next){
       locale=next;root.lang=locale==='zh'?'zh-Hans':'en'
       scan(false)
       document.dispatchEvent(new Event('wuyinlanguage'))
    }
    updateMenus()
  }
  function mount(){
     scan(true)
     for(const control of document.querySelectorAll('select[data-lang]')){
        buttons.push(control)
        control.addEventListener('change',()=>{set(control.value,true);control.blur()})
        for(const ev of ['keydown','keyup','pointerdown','touchstart','touchmove','wheel'])control.addEventListener(ev,e=>e.stopPropagation())
     }
     updateMenus()
     window.addEventListener('languagechange',()=>{if(choice==='auto')set('auto')})
  }
  return {put,attr,t,mount,get en(){return locale==='en'},original:node=>raw.get(node)?.src||raw.get(node?.firstChild)?.src||node?.textContent}
})()
