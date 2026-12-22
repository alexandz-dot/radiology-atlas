'use strict'
// Project one new axial block at a time. Nothing is written to the CT or label buffers.
function projectLoaded(v){
 const c=$('scout'),ctx=c.getContext('2d')
 const [w,h,d]=v.size
 if(!v.projected){
  v.projected=new Set()
  c.width=w;c.height=d
  $('projection').style.setProperty('--ratio',w*v.pitch[0]/(d*v.pitch[2]))
  $('seekZ').max=d-1
  // Ready-made body outline, so the map is complete before (and without) the whole CT.
  const img=new Image();img.onload=()=>{if(vol===v){ctx.drawImage(img,0,0,w,d);v.outlined=true}};img.src='scout-'+(v.male?'s1397':'s1380')+'.webp'
 }
 if(v.outlined||v.projected.size===v.loaded)return
 v.blocks.forEach(({hu},b)=>{
  if(v.projected.has(b))return
  const rows=hu.length/(w*h),im=ctx.createImageData(w,rows)
  const sums=new Float32Array(w),peaks=new Float32Array(w)
  for(let z=0;z<rows;z++){
   sums.fill(0);peaks.fill(0)
   for(let y=0;y<h;y++){
    let p=(z*h+y)*w
    for(let x=0;x<w;x++){
     const a=hu[p+x]
     if(a<=-900)continue
     const dense=Math.min(1400,Math.max(0,a-180))
     sums[x]+=Math.min(1,(a+900)/925)*.24+dense*.013
     if(dense>peaks[x])peaks[x]=dense
    }
   }
   for(let x=0;x<w;x++){
    const l=Math.max(0,sums[x]*v.pitch[1]*.0033+peaks[x]*.00037-.025)
    const t=l/(.85+l*.53)
    const i=4*(z*w+x)
    im.data[i]=t*233;im.data[i+1]=t*226;im.data[i+2]=Math.min(255,t*263);im.data[i+3]=255
   }
  }
  ctx.putImageData(im,0,b*v.step);v.projected.add(b)
 })
}
function seekAxial(z){
 stop()
 if(axis!==0)switchAxis(0)
 scrub(z)
}
function panelMode(key){
 body.classList.toggle('keyPanel',key)
 mark($('structures'),!key);mark($('keys'),key)
}
let lastPanel=''
function panelState(){
 const newPanel=nodal?'nodes':focusMode||'body'
 if(lastPanel!==newPanel){
  panelMode(false)
  if(nodal||focusMode)body.classList.remove('inspectorOff')
  lastPanel=newPanel
 }
 tool($('structures'),'layers',nodal?tr('Stații','Stations'):focusMode?tr('Segmente','Segments'):tr('Straturi','Layers'))
 tool($('keys'),nodal||focusMode?'book':'stack',nodal||focusMode?tr('Detalii','Details'):tr('Repere','Landmarks'))
}
function savedPanel(){
 sheet(tr('Vizualizări salvate','Saved views')+' · '+caseId())
 el('p',modal,tr('Salvează o poziție cu B sau cu marcajul de lângă numărul secțiunii. Vizualizările se păstrează până la reîncărcare.','Press B or use the bookmark next to the slice number. These views are cleared when the page reloads.'))
 const add=button(modal,'bookmark',pinAt()?tr('Poziție salvată','Already saved'):tr('Salvează poziția curentă','Save current view'),()=>{togglePin();savedPanel()})
 add.disabled=!!pinAt()||$('pinView').disabled
 add.className='primary'
 for(const n of [...pins()].reverse()){
  const row=el('div',modal,'','pinRow')
  const b=el('button',row,'','pinCard')
  const image=el('img',b);image.src=n.img;image.alt=''
  const title=n.nodal?stationName(n.nodal):nameOf(n.picked)||txt(zones[zoneOf(n.pos[2])].slice(1,3))
  const t=el('div',b,title)
  el('small',t,planeNames()[n.axis]+' '+(n.pos[2-n.axis]+1))
  b.onclick=()=>{modal.close();recall(n)}
  button(row,'trash',tr('Elimină','Remove'),()=>{pins().splice(pins().indexOf(n),1);sync();savedPanel()},true)
 }
}
function setupVoxira(){
 placeFold()
 Object.assign(icons,{
  side:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M15 3v18',
  locator:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M2 12h20M12 7v2m0 6v2',
  body:'M14.75 4.5a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 1 1 5.5 0ZM3 8l7 2v3L7 22m14-14-7 2v3l3 9M12 15l-1.6 7m1.6-7 1.6 7'
 })
 tool($('atlas'),'body',tr('Anatomie','Anatomy'))
 const finder=$('find')
 finder.innerHTML=icon('search',19)
 el('span',finder,tr('Caută în Voxira…','Search Voxira…'));el('kbd',finder,'Ctrl K').setAttribute('aria-hidden','true');finder.setAttribute('aria-label',tr('Caută în Voxira… Ctrl K','Search Voxira… Ctrl K'))
 $('structures').onclick=()=>panelMode(false)
 $('keys').onclick=()=>panelMode(true)
 tool($('mapToggle'),'locator',tr('Localizator CT','CT locator'),true).onclick=()=>{
  if(window.matchMedia('(max-width: 930px)').matches)body.classList.toggle('mapOpen')
  else body.classList.toggle('mapOff')
  schedule()
 }
 $('modes').setAttribute('aria-label',tr('Navigare','Navigation'))
 for(const [id,ro,enText] of [['planes','Planuri','Planes'],['zones','Regiuni','Regions'],['tabs','Straturi și repere','Layers and landmarks'],['browser','Structuri','Structures'],['pair','Examinare','Study']])$(id).setAttribute('aria-label',tr(ro,enText))
 $('pageTitle').textContent=tr('Atlas CT Voxira','Voxira CT atlas')
 $('seekZ').setAttribute('aria-label',tr('Navigare axială prin proiecția CT','Axial navigation using CT projection'))
 $('projection').title=tr('Glisează pentru a schimba secțiunea axială. Proiecție orientativă calculată din CT.','Drag to browse axial slices. Approximate projection derived from CT.')
 const slider=$('seekZ')
 slider.oninput=()=>seekAxial(+slider.value)
 const seek=e=>{
  const r=slider.getBoundingClientRect()
  seekAxial(Math.floor((e.clientY-r.top)*vol.size[2]/r.height))
 }
 slider.onpointerdown=e=>{e.preventDefault();slider.setPointerCapture(e.pointerId);seek(e)}
 slider.onpointermove=e=>{if(slider.hasPointerCapture(e.pointerId))seek(e)}
 slider.onkeydown=e=>{
  e.stopPropagation()
  if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();seekAxial(pos[2]+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1))
  }
 }
 $('projection').onwheel=e=>{e.preventDefault();seekAxial(pos[2]+Math.sign(e.deltaY))}
 for(const [i,b] of [...$('zones').children].entries()){
  const z=zones[i][3][studyIndex()]
  if(z!==null)el('small',b,String(z+1).padStart(3,'0'),'znum')
 }
 const h=$('sectionName');h.replaceChildren()
 el('strong',h);el('small',h)
 const lead=$('mapCaption')
 lead.textContent=tr('Localizator','Locator')
 $('mapHide').title=tr('Închide','Close')
 $('mapHide').setAttribute('aria-label',$('mapHide').title)
 $('mapHide').innerHTML=icon('close')
 $('mapHide').onclick=()=>body.classList.remove('mapOpen')
 $('modes').querySelectorAll('button').forEach(b=>b.addEventListener('click',hideMap))
}
function hideMap(){if(body.classList.contains('mapOpen')){body.classList.remove('mapOpen');schedule()}}
function placeFold(){(small.matches?$('layerTitle'):$('tabs')).append($('foldAll'))}
matchMedia('(max-width: 930px)').addEventListener('change',()=>{placeFold();hideMap()})
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#mapToggle,#projection'))hideMap()
},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideMap()})
function voxFrame(){
 const z=pos[2],d=vol.size[2],i=currentZone()
 $('seekZ').value=z
 $('seekZ').setAttribute('aria-valuetext',(z+1)+' / '+d)
 const fraction=(z+.5)/d
 $('level').style.top=small.matches?'calc('+100*fraction+'% + '+(34-45*fraction)+'px)':100*fraction+'%'
 $('structures').dataset.n=tab===0?enabled().length:''
 $('level').dataset.number=z+1
 const h=$('sectionName'),text=txt(zones[i].slice(1,3))
 if(h.firstChild.textContent!==text){
  h.firstChild.textContent=text
  h.lastChild.textContent=caseId()+' · '+string(vol.pitch[2],1)+' mm'
 }
 mark($('mapToggle'),matchMedia('(max-width:930px)').matches?body.classList.contains('mapOpen'):!body.classList.contains('mapOff'))
 const status=$('status')
 status.dataset.loading=vol.ready(pos[2])?'no':'yes'
}
