'use strict'
// Build the standalone game or the cacheable, same-origin web edition.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
process.chdir(__dirname)
const read=name=>fs.readFileSync(name,'utf8').replace(/^\uFEFF/,'').replace(/\r/g,'').trim()
const write=(file,s)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,s)}
const args=new Set(process.argv.slice(2))
// An @asset(...) marker represents an exact byte stream under assets/packed.
// .dat is an ASCII lookup table. All other formats are embedded as base64.
function loadModule(key){
  return read(key).replace(/@asset\(([a-z0-9_-]+\/[a-z0-9_-]+\.[a-z0-9]+)\)/gi,(_,file)=>{
    return fs.readFileSync('assets/packed/'+file).toString(file.endsWith('.dat')?'utf8':'base64')
  })
}
const fields={}
for(const f of ['litter','cliff','timber','breeze','vary','shingle','dermis','loam','dew','stone','relief']){
  fields[f]='data:image/webp;base64,'+fs.readFileSync('assets/'+f+'.webp').toString('base64')
}
const cast={}
for(const name of ['Shen','Yue','small','mask','bell']){
 const src='cast/finished/baked/'+name
 const meta=JSON.parse(read(src+'.json')),binary=fs.readFileSync(src+'.z')
 assert.equal(crypto.createHash('sha256').update(binary).digest('hex'),meta.sha256)
 meta.stream=binary.toString('base64')
 if(name==='Shen'||name==='Yue'){
    const weather='cast/finished/weather/'+name
    const chart=JSON.parse(read(weather+'.json')),bytes=fs.readFileSync(weather+'.z')
    assert.equal(chart.sha256,crypto.createHash('sha256').update(bytes).digest('hex'))
    chart.stream=bytes.toString('base64')
    meta.rain=chart
    const portrait='cast/finished/portrait/'+name
    const profile=JSON.parse(read(portrait+'.json')),patch=fs.readFileSync(portrait+'.z')
    assert.equal(profile.sha256,crypto.createHash('sha256').update(patch).digest('hex'))
    profile.stream=patch.toString('base64')
    meta.portrait=profile
 }
 cast[name]=meta
}
const mods=['actors/three.min.js','actors/audio.js','actors/couriers.js','actors/fast-cloth.js','actors/beasts.js','actors/effects.js','actors/loom.js',
  'cast/studio.js','cast/wardrobe.js','heraldry/heraldry.js','cast/complexion.js','cast/porcelain.js','cast/drench.js','cast/parcel.js','cast/workshop.js','sky/optics.js','sky/sky.js','sky/insolation.js','sky/air.js','sky/tide.js','sky/ripples.js','ranges/loader.js','strata/field.js','strata/face.js','main/land.js','main/plates.js','trace/imprints.js','trace/stride.js','main/ground.js','masonry/masonry.js','main/works.js','main/weather.js','main/occlusion.js','main/resolve.js','main/lens.js','main/stills.js','main/fieldnotes.js','main/transmission.js','main/water.js','main/river.js','falls/falls.js','wildlife/wildlife.js','flight/flight.js','shallows/shallows.js','forest/forest.js','heartwood/heartwood.js','understory/understory.js','litter/litter.js','architecture/architecture.js','residents/residents.js','main/locals.js','street/street.js','windchime/chimes.js','boats/boats.js','caravan/caravan.js','main/harbor.js','steeds/steeds.js','main/bridle.js','main/cavalry.js','main/riders.js','keepsakes/keepsakes.js','main/cadence.js','sound/ambience.js','omens/pact.js','main/tale.js','main/curio.js','main/interface.js','main/cinema.js','main/engine.js']
const code=mods.map(key=>{
  let txt=loadModule(key)
  if(key==='actors/three.min.js')txt='function FordThreeSource(){\n'+txt+'\n}\nFordThreeSource()'
  // Retain a single string for both the asynchronous decoder and the
  // original constructor. The offline source remains entirely self-contained.
  txt=txt.replace(/(["'])(?:data:image\/webp;base64,)?UklGR[A-Za-z0-9+/=]{18998,}\1/g,s=>'FordGallery('+s+')')
  new Function(txt)
  return txt
})
const notice='/*\nWuyin Mountain | 雾隐山\nhttps://github.com/chaojizhinengti/Wuyin-Mountain\nOriginal artwork and music by chaojizhinengti, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).\n\nGame code\n'+read('LICENSE')+'\n\nThree.js\n'+read('actors/three-license.txt')+'\n*/\nconst FordPlatesQueue=[];function FordGallery(s){FordPlatesQueue.push(s);return s}\n',values=[fields,cast,require('./ranges/survey.cjs').field()]
const setup=values.map((value,i)=>'const FORD_'+['TEXTURES','CAST','LAND'][i]+'='+JSON.stringify(value)+';\n')
const plumes=JSON.parse(read('omens/plumes.json'))
plumes.stream=fs.readFileSync('omens/plumes.z').toString('base64')
const beds=JSON.parse(read('strata/beds.json')),strata=fs.readFileSync('strata/beds.z')
assert.equal(beds.sha256,crypto.createHash('sha256').update(strata).digest('hex'))
beds.payload=strata.toString('base64')
setup[2]+='const FORD_BEDS='+JSON.stringify(beds)+';\n'
setup[0]+='const FORD_PLUMES='+JSON.stringify(plumes)+';\n'
const pressure=JSON.parse(read('trace/pressure.json')),prints=fs.readFileSync('trace/pressure.z')
assert.equal(pressure.sha256,crypto.createHash('sha256').update(prints).digest('hex'))
pressure.payload=prints.toString('base64')
setup[0]+='const FORD_PRESSURE='+JSON.stringify(pressure)+';\n'
setup[0]+='const FORD_SILT='+read('trace/silt.json')+';\n'
const script=notice+setup.join('')+code.join('\n;\n')
new Function(script)
assert(!/\bhttps?:\/\/(?:localhost|127\.0\.0\.1)|[A-Z]:[\\/]Users[\\/]/i.test(script))
const language=read('main/language.js')
  .replace('null/*STORIES*/',()=>JSON.stringify(JSON.parse(read('main/stories.en.json'))))
  .replace('null/*STRINGS*/',()=>JSON.stringify(JSON.parse(read('main/strings.en.json'))))
new Function(language)
let html=read('main/valley.html')
  .replace('/*LANGUAGE*/',()=>language)
  .replace('/*STYLE*/',()=>read('main/screen.css')+'\n'+read('main/fullscreen.css')+'\n'+read('main/ui.css')+'\n'+read('main/language.css'))
  .replace('/*FULLSCREEN*/',()=>read('main/fullscreen.js'))
  .replace('<div id="ui"></div>',()=>'<div id="ui">'+read('main/ui.html')+'</div>')
if(args.has('--web')){
  // Web builds stream six independent, cacheable classic scripts in DOM order.
  // Each payload is authored here and ships on the same host. No CDN requests.
  const subset=(from,to)=>code.slice(mods.indexOf(from),to?mods.indexOf(to):undefined).join('\n;\n')
  const pieces=[
    ['engine',notice+subset('actors/three.min.js','cast/studio.js')],
    ['land',setup[0]+setup[2]],
    ['cast',setup[1]+subset('cast/studio.js','falls/falls.js')],
    ['rain',subset('falls/falls.js','forest/forest.js')],
    ['grove',subset('forest/forest.js','boats/boats.js')],
    ['harbor',subset('boats/boats.js')]
  ]
  const tags=pieces.map(([name,source],i)=>{
    new Function(source)
    const file=name+'.js'
    const hex=crypto.createHash('sha256').update(source).digest('hex').slice(0,14)
    const size=Buffer.byteLength(source)
    assert(size>256&&size<15000000,name+' unexpected weight '+size)
    write('dist/site/mountain/'+file,source)
    return '<script defer src="'+file+'?v='+hex+'" onerror="explain(\'山路载入中断，请检查网络并重试。\')"'+(i<5?' onload="fordAssets('+(i+1)+')"':'')+'></script>'
  }).join('\n')
  const preload='<script>function fordAssets(n){WY.put("tip","载入山海志　"+n+" / 6");const a=n*4;document.getElementById("stepNo").textContent=a+"%";document.getElementById("wait").style.setProperty("--p",a/100)}</script>\n'
  html=html.replace('<script>/*GAME*/</script>',()=>preload+tags)
  assert(!html.includes('/*GAME*/'))
  // Serve identical gameplay at both addresses. They share the same cache
  // and same-origin saves. Neither page needs a redirect or another menu.
  write('dist/site/index.html',html.replaceAll('<script defer src="','<script defer src="mountain/'))
}else html=html.replace('/*GAME*/',()=>script)
assert(!/<a\s[^>]*href=/.test(html))
const dest=args.has('--web')?'dist/site/mountain/index.html':'dist/雾隐山.html'
write(dest,html)
console.log(dest,Buffer.byteLength(html),crypto.createHash('sha256').update(html).digest('hex').slice(0,16))
