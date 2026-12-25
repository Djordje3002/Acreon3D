'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const paths={
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 down:'M6 9l6 6 6-6',arrow:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',close:'M6 6l12 12M6 18 18 6',
 calendar:'M4 5h16a1 1 0 0 1 1 1v14H3V6a1 1 0 0 1 1-1 M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z',
 bell:'M5 10a7 7 0 0 1 14 0c0 5 2 5 2 7H3c0-2 2-2 2-7m5 10a2.5 2.5 0 0 0 4 0',
 gear:'M10 2h4l.6 2.5 2 .9L19 4l2 3-1.7 2 .7 1.7 2 .6v3l-2 .6-.9 1.8 1 2.1-2.6 2.1-2.1-1.4-1.4.7L13 22h-3l-.8-2.3-1.7-.8-2.3 1.2L3 17.5l1.4-2-.8-2L2 13v-3l2-.6.9-2L4 5.5 6.6 4l2 .9 1-.4Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',focus:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5m11-3a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 expand:'M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6',cube:'M12 2 3 7v10l9 5 9-5V7L12 2 M3 7l9 5 9-5m-9 5v10',
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17m6-14v17',
 orbit:'M22 12c0 3-5 5-10 5S2 15 2 12s5-5 10-5 10 2 10 5M16 5l-4 2 4 3M8 14l4 3-4 2',
 pause:'M8 5v14m8-14v14',play:'M6 4v16l14-8Z',
 camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
 yield:'M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z',
 leaf:'M4 17C1 3 14 6 21 3c1 12-3 18-13 16M3 22 16 9',
 drop:'M12 2C9 7 5 10 5 14a7 7 0 0 0 14 0c0-4-5-9-7-12ZM8 14q0 3 3 3',
 truck:'M2 17V5h12v12H9M14 9h4l4 5v3h-2m-4 0h-2M9 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m11 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0M2 17h3',
 file:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h5',
 up:'M3 17l7-7 4 4 7-9m-6 0h6v6',tick:'M4 12l5 5L20 6',
 wind:'M3 8h11a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M3 16h9a3 3 0 1 1-3 3',
 alert:'M12 3 2 21h20ZM12 10v4m0 3v.3',download:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
all('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
const layers=['Overview','Yield','Crop health','Irrigation','Logistics','Contracts']
const icons=['grid','yield','leaf','drop','truck','file']
const crops=['Soybeans','Wheat','Corn','Corn','Cabbage','Sunflowers','Wheat','Soybeans','Corn']
const area=[148,126,154,136,118,135,158,136,129]
const values=[3.8,5.2,5.8,4.1,4.4,3.6,5.7,3.9,5.4]
const fields=crops.map((crop,i)=>({id:String(i+1).padStart(2,'0'),crop,area:area[i]}))
const farmNames=['Willow Creek Farm','Cedar Valley Farm']
const locations=['Ames, Iowa','Lincoln, Nebraska']
let estate=0,year=2026,layer=0,selected=-1,watering=-1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,night=false,view='3D',share=32
function loadFields(){
  fields.forEach((f,i)=>{
    const k=(i+estate*2)%9
    f.health=[95,89,96,73,91,87,98,92,78][k]-(2026-year)*2
    f.water=[58,65,61,29,72,54,67,63,36][k]-(2026-year)*3
    f.yield=+(values[i]*(1-(2026-year)*.057+estate*.045)).toFixed(2)
    f.area=area[i]-estate*11
  })
}
loadFields()
const nav=$('nav'),side=$('aside'),dialog=$('dialog')
nav.innerHTML=layers.map((v,i)=>'<button data-layer="'+i+'">'+icon(icons[i])+v+'</button>').join('')
const num=n=>Math.round(n).toLocaleString('en-US')
const sum=k=>fields.reduce((s,f)=>s+k(f),0)
const hectares=()=>sum(f=>f.area)
const total=()=>sum(f=>f.area*f.yield)
const price=()=>[317,331,345][year-2024]+estate*8
const money=v=>'$'+(v/1e6).toFixed(2)+'M'
const metric=(label,value,suffix='')=>'<div class="metric"><small>'+label+'</small><b>'+value+' <span>'+suffix+'</span></b></div>'
const heading=(title,extra='')=>'<div class="heading"><h2>'+title+'</h2>'+extra+'</div>'
const action=(key,text,ico='arrow',kind='text-btn')=>'<button class="'+kind+'" data-act="'+key+'">'+text+icon(ico)+'</button>'
const badge=(text,warn=false)=>'<span class="badge '+(warn?'warn':'')+'"><em></em>'+text+'</span>'
const state=f=>f.health>=82?'Healthy':f.health>=75?'Monitor':'At risk'
const tone=f=>f.health>=82?'':f.health>=75?'warn':'risk'
function chart(){
  const path=['M0 58L10 54 16 56 28 43 36 48 45 42 51 44 62 27 71 34 83 21 93 24 100 18 108 21 123 7','M0 54L13 46 19 50 28 38 39 40 50 28 61 38 72 32 82 19 93 26 101 16 110 21 123 6'][estate]
  return '<svg class="chart" viewBox="-2 0 132 70" aria-label="Illustrative forecast trend"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#58ee9a" stop-opacity=".38"/><stop offset="1" stop-color="#58ee9a" stop-opacity="0"/></linearGradient></defs><path d="'+path+'V70H0Z" fill="url(#shade)" stroke="none"/><path class="trend" d="'+path+'"/><circle cx="123" cy="7" r="6" fill="#89ffaf35" stroke="none"/><circle cx="123" cy="7" r="2.8" fill="currentColor"/></svg>'
}
function overview(){
  return '<article class="summary">'+heading('Season overview',badge('On track'))+
    '<div class="revenue"><div><small>Projected revenue</small><strong>'+money(total()*price())+
    '</strong><span class="delta">'+icon('up')+(8.4+estate*1.3-(2026-year)*.7).toFixed(1)+'% <small>vs last year</small></span></div>'+chart()+'</div>'+
    '<div class="metrics">'+metric('Total area',num(hectares()),'ha')+metric('Avg. yield',(total()/hectares()).toFixed(2),'t/ha')+metric('Est. harvest',num(total()),'t')+metric('Sold forward',share+'%')+'</div></article>'
}
function health(){
  const n=fields.filter(f=>f.health>=82).length,m=fields.filter(f=>state(f)==='Monitor').length
  const a=n/9*360,b=a+m/9*360
  return '<article>'+heading('Field health',action('fields','View all'))+
    '<div class="health"><div class="ring" style="--a:'+a+'deg;--b:'+b+'deg"><div><b>9</b><small>Fields</small></div></div><div class="key">'+['Healthy','Monitor','At risk'].map((name,i)=>'<div class="'+['','warn','risk'][i]+'"><em></em>'+name+'<b>'+[n,m,9-n-m][i]+'</b></div>').join('')+'</div></div></article>'
}
function alertRows(){
  const dry=fields.filter(f=>f.water<40)
  return dry.map(f=>'<button class="notice" data-field="'+fields.indexOf(f)+'"><i class="warn">'+icon('drop')+'</i><span>Field '+f.id+' · '+f.crop+'<small>'+f.water+'% soil moisture'+(fields[watering]===f?' · Watering':' · Low')+'</small></span>'+icon('arrow')+'</button>').join('')||'<p>All fields are above the moisture threshold.</p>'
}
function ranking(){
  const title=['Fields','Yield by field','Crop health','Soil moisture'][layer]
  const val=f=>layer===1?f.yield:layer===3?f.water:f.health
  const order=[...fields].sort((a,b)=>layer===1?val(b)-val(a):val(a)-val(b))
  return '<article>'+heading(title,action('csv','CSV','download'))+
    '<div class="ranks">'+order.map(f=>'<button data-field="'+fields.indexOf(f)+'" class="'+(layer===3?(val(f)<40?'warn':'water'):tone(f))+'"><span>F'+f.id+'</span><div><div style="width:'+Math.min(100,val(f)*(layer===1?16:1))+'%"></div></div><b>'+val(f).toFixed(layer===1?1:0)+(layer===1?' t/ha':'%')+'</b></button>').join('')+'</div>'+
    (layer===3?'<p>Choose a field to manage irrigation.</p>':'')+'</article>'
}
function detail(){
  const f=fields[selected]
  return '<article class="detail"><button class="back" data-act="back">'+icon('back')+'All fields</button>'+heading('Field '+f.id,badge(state(f),f.health<82))+
    '<div class="crop">'+icon('leaf')+f.crop+'</div><div class="metrics">'+metric('Area',f.area,'ha')+metric('Yield',f.yield.toFixed(2),'t/ha')+metric('Crop health',f.health+'%')+metric('Soil moisture','<span id="waterValue">'+f.water+'%</span>')+
    '</div><p>Estimated harvest of '+num(f.yield*f.area)+' tonnes this season.</p>'+
    action('water',watering===selected?'Stop irrigation':f.water>=75?'Moisture sufficient':'Start irrigation','drop','solid')+
    '<p class="fine">Simulated watering stops at 75% moisture. One pump serves all fields.</p></article>'+
    '<article>'+heading('Field actions')+action('fields','Compare fields','grid','row-btn')+action('csv','Export field data','download','row-btn')+'</article>'
}
function fleet(){
  return '<article>'+heading('Fleet activity',badge(paused?'Paused':'3 active'))+
    ['Truck 01','Truck 02','Tractor 03'].map((n,i)=>'<div class="shipment"><b>'+icon('truck')+n+'</b><small>'+['West loop · 24 t corn','East loop · 18 t wheat','Central loop · Service'][i]+'</small><div class="track"><div id="route'+i+'"></div></div></div>').join('')+'<p>Bars show progress along each round trip.</p></article>'
}
function contract(){
  const locked=total()*share/100
  return '<article>'+heading('Forward contracts')+'<p>Model a fixed-price sale for part of the expected harvest.</p><div class="metrics">'+metric('Committed',num(locked),'t')+metric('Open',num(total()-locked),'t')+metric('Offer','$'+price(),'/t')+metric('Locked value','$'+num(locked*price()))+'</div>'+action('quote','Adjust allocation','file','solid')+'</article>'
}
function render(){
  all('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===layer))
  $('#size').textContent='9 fields · '+num(hectares())+' ha'
  $('#estate span').textContent=farmNames[estate]
  $('#season span').textContent='Season '+year
  $('#alerts em').hidden=!fields.some(f=>f.water<40)
  const dry=fields.filter(f=>f.water<40).length
  const extra=layer===0?health()+'<article>'+heading('Needs attention',badge(dry+(dry===1?' field':' fields'),dry>0))+alertRows()+'</article>':layer===4?fleet():layer===5?contract():ranking()
  side.innerHTML=selected>=0?detail():overview()+extra
  side.scrollTop=0
  if(selected>=0&&fields[selected].water>=75)side.querySelector('.solid').disabled=true
}
let hintTimer
function note(text){
  $('#hint').textContent=text
  $('#hint').classList.add('show')
  clearTimeout(hintTimer)
  hintTimer=setTimeout(()=>$('#hint').classList.remove('show'),2400)
}
function save(name,data){
  const a=document.createElement('a')
  a.href=data
  a.download=name
  a.click()
}
function openPanel(title,body){
  $('#dialogBody').innerHTML=heading(title,'<button class="round" aria-label="Close" data-act="close">'+icon('close')+'</button>')+body
  dialog.setAttribute('aria-label',title)
  if(!dialog.open)dialog.showModal()
}
function select(i){
  selected=i
  farm.highlight(i)
  render()
  if(i>=0&&document.body.classList.contains('expanded'))actions.expand()
  if(i>=0&&matchMedia('(max-width:900px)').matches){
    document.body.classList.remove('expanded')
    side.scrollIntoView({block:'start',behavior:paused?'instant':'smooth'})
  }
}
function switchTo(i){
  selected=-1
  layer=i
  farm.highlight(-1)
  farm.switchLayer(i)
  render()
  if(i===5&&matchMedia('(max-width:900px)').matches)side.scrollIntoView({block:'start'})
  if(i===5&&document.body.classList.contains('expanded'))actions.expand()
}
function chooseView(m){
  if(m==='Orbit'&&paused)togglePause()
  view=m
  farm.frameView(m)
  if(selected>=0)farm.highlight(selected)
  all('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view))
}
function togglePause(){
  paused=!paused
  farm.motion(paused)
  $('#pause').innerHTML=icon(paused?'play':'pause')
  $('#pause').title=paused?'Resume motion':'Pause motion'
  $('#pause').setAttribute('aria-label',$('#pause').title)
  document.body.classList.toggle('paused',paused)
  if(layer===4)render()
}
function resetData(){
  watering=-1
  share=32
  loadFields()
  farm.irrigate(-1)
  switchTo(0)
}
const actions={
  back:()=>select(-1),
  alerts:()=>openPanel('Notifications',alertRows()),
  estate:()=>openPanel('Choose farm',farmNames.map((s,i)=>action('farm'+i,s+' · '+locations[i],estate===i?'tick':'arrow','row-btn')).join('')+'<p>Switching farms resets the current simulation.</p>'),
  season:()=>openPanel('Growing season',[2026,2025,2024].map(y=>action('year'+y,'Season '+y,year===y?'tick':'arrow','row-btn')).join('')+'<p>Changing the season resets irrigation and contract settings.</p>'),
  fields:()=>openPanel('Field directory','<div class="table">'+fields.map((f,i)=>'<button data-field="'+i+'" class="'+tone(f)+'"><em></em>F'+f.id+'<b>'+f.crop+'</b><span>'+f.area+' ha</span>'+icon('arrow')+'</button>').join('')+'</div>'),
  weather:()=>openPanel('Weather outlook','<p>'+locations[estate]+' · Simulated conditions</p>'+['Today','Tomorrow','In two days'].map((s,i)=>'<div class="forecast">'+icon(['sun','wind','drop'][i])+s+'<b>'+[24,22,19][i]+'°C</b><small>'+[0,1,8][i]+' mm</small></div>').join('')+action('light',night?'Day lighting':'Night lighting',night?'sun':'moon','solid')),
  settings:()=>openPanel('Preferences',action('light',night?'Day lighting':'Night lighting','sun','row-btn')+action('toggleTags',$('#labels').hidden?'Show field labels':'Hide field labels','pin','row-btn')+action('pause',paused?'Resume simulation':'Pause simulation',paused?'play':'pause','row-btn')+action('csv','Download CSV','download','row-btn')+action('reset','Reset demo','focus','row-btn')+'<p>Drag to rotate, Shift-drag to pan, or use + and − to zoom. Select any field to inspect it. All data is simulated.</p>'),
  reset:()=>{resetData();chooseView('3D');$('#labels').hidden=false;note('Farm data reset')},
  toggleTags:()=>$('#labels').hidden=!$('#labels').hidden,
  quote:()=>openPanel('Plan a forward sale','<p>Simulated share of harvest. No orders are sent.</p><label>Allocation <output>'+share+'%</output><input type="range" min="0" max="100" value="'+share+'"></label><p id="forecast"></p>'+action('apply','Apply scenario','tick','solid')),
  apply:()=>{share=Number($('input').value);render();note('Allocation updated')},
  csv:()=>{
    const data=['Farm,Season,Field,Crop,Area (ha),Yield (t/ha),Health (%),Soil moisture (%)',...fields.map(f=>[farmNames[estate],year,'F'+f.id,f.crop,f.area,f.yield,f.health,f.water].join(','))]
    save('Acreon-'+year+'.csv','data:text/csv;charset=utf-8,'+encodeURIComponent(data.join('\n')))
  },
  water:()=>{
    if(fields[selected].water>=75)return
    if(paused)togglePause()
    watering=watering===selected?-1:selected
    farm.irrigate(watering)
    render()
    note(watering>=0?'Irrigating field '+fields[watering].id:'Irrigation stopped')
  },
  plus:()=>farm.magnify(1.22),minus:()=>farm.magnify(1/1.22),
  center:()=>{select(-1);chooseView('3D')},
  north:()=>{if(view==='Orbit')chooseView('3D');farm.north()},
  expand:()=>{
    const active=document.body.classList.toggle('expanded')
    $('#expand').title=active?'Restore panels':'Expand map'
    $('#expand').setAttribute('aria-label',$('#expand').title)
    $('#expand').innerHTML=icon(active?'close':'expand')
  },
  pause:togglePause,
  camera:()=>save('Acreon-farm.jpg',farm.snapshot()),
  light:()=>{
    night=!night
    farm.lighting(night)
    document.body.classList.toggle('night',night)
    $('#light').innerHTML=icon(night?'sun':'moon')
  }
}
function updateQuote(){
  const percent=$('input').value
  $('output').textContent=percent+'%'
  $('#forecast').textContent=num(total()*percent/100)+' tonnes · $'+num(total()*price()*percent/100)
}
document.addEventListener('click',e=>{
  if(e.target===dialog){dialog.close();return}
  const b=e.target.closest('button')
  if(!b||b.classList.contains('tag'))return
  if(dialog.open)dialog.close()
  const d=b.dataset,key=d.act||b.id
  if(d.layer!==undefined)switchTo(+d.layer)
  else if(d.v)chooseView(d.v)
  else if(d.field!==undefined)select(+d.field)
  else if(key.startsWith('farm')){estate=+key.slice(4);resetData()}
  else if(key.startsWith('year')){year=+key.slice(4);resetData()}
  else if(b.matches('.brand')){switchTo(0);chooseView('3D')}
  else if(key in actions)actions[key]()
  if(key==='quote'){updateQuote();$('input').oninput=updateQuote}
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!dialog.open){
    if(document.body.classList.contains('expanded'))actions.expand()
    else select(-1)
  }
})
setInterval(()=>{
  if(paused||watering<0||document.hidden)return
  const f=fields[watering]
  f.water=Math.min(75,f.water+2)
  if(f.water===75){
    watering=-1
    farm.irrigate(-1)
    render()
    note('Field '+f.id+' watered')
  }else{
    farm.updateLabels()
    $('#alerts em').hidden=!fields.some(f=>f.water<40)
    if(watering===selected)$('#waterValue').textContent=f.water+'%'
    else if(selected<0&&(layer===3||layer===0))render()
  }
},1000)
let farm
try{
  farm=createFarm(fields,select)
  if(paused){paused=false;togglePause()}
}catch(error){
  console.error(error)
  $('#scene').innerHTML='<div class="fallback"><p>3D requires WebGL 2. Choose a field below to explore the data.</p>'+fields.map((f,i)=>'<button data-field="'+i+'">F'+f.id+' · '+f.crop+'</button>').join('')+'</div>'
  farm={highlight(){},irrigate(){},updateLabels(){},switchLayer(){},frameView(){},magnify(){},north(){},lighting(){},motion(){},snapshot(){return ''}}
  all('#tools,#bottom,#north').forEach(e=>e.hidden=true)
}
render()

