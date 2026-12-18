'use strict'
// Controls share the viewer state. Saved views are kept in memory per volume.
const studioIcons={
 segments:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 0v9l7.5 5M12 12l-7.5 5',more:'M5 12h.01M12 12h.01M19 12h.01',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
 compare:'M4 4h16v16H4zM12 2v20M15 7h2m-2 5h2m-2 5h2',arrows:'M8 8l-4 4 4 4m8-8 4 4-4 4',
 atlas:'M4 9V5a1 1 0 0 1 1-1h4m6 0h4a1 1 0 0 1 1 1v4m0 6v4a1 1 0 0 1-1 1h-4m-6 0H5a1 1 0 0 1-1-1v-4M2 12h20M7 10a5 5 0 0 1 10 0M7 14a5 5 0 0 0 10 0',
 liver:'M3 19C1 17 2 9 4 7c3-3 6-2 10-1l7 1c2 2-1 5-5 6l-4 1c-3 1-4 6-9 5ZM13 6c-2 2 1 6-2 8',
 lung:'M12 2v9m-4 3 4-4 4 4M9 10V6c0-2-2-1-3 1-2 3-4 8-4 12 0 3 7 0 7-2v-3m6-4V6c0-2 2-1 3 1 2 3 4 8 4 12 0 3-7 0-7-2v-3',
 bookmark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',
 filter:'M3 6h18M6 12h12m-9 6h6',
 stack:'M3 6h18M3 12h18M3 18h18M8 3v6m8 0v6M9 15v6',
 goto:'M4 12h15m-5-5 5 5-5 5M4 6v12',
 keyboard:'M3 5h18v14H3zM6 9h.1m3 0h.1m3 0h.1m3 0h.1m3 0h.1M6 12h.1m3 0h.1m3 0h.1m3 0h.1m3 0h.1M8 15h8'
}
let lastFocus='liver',focusMode='',onlyHere=false,inSlice=new Set(),returnView=null
const folds=new Set(),savedViews=[[],[],[]],pins=()=>savedViews[studyIndex()]
const focusName=k=>k==='liver'?tr('Ficat','Liver'):tr('Plămâni','Lungs')
const focusIds=()=>parcelKinds[focusMode].data.ids
function setupStudio(){
 splitSetup()
 const setup=(id,k,title,fn,short=false)=>{const b=tool($(id),k,title,short);b.onclick=fn;return b}
 setup('atlas','atlas',tr('Anatomie','Anatomy'),backToAtlas)
 setup('hepatic','segments',tr('Segmente','Segments'),()=>openFocus(focusMode||lastFocus)).title=tr('Segmente hepatice și pulmonare','Liver and lung segments')
 setup('nodes','nodes',tr('Ganglioni','Nodes'),()=>{rememberAtlas();openNodes()})
 const find=setup('find','search',tr('Căutare rapidă','Quick search'),finder,true)
 if(!find.querySelector('kbd'))el('kbd',find,'Ctrl K')
 find.setAttribute('aria-keyshortcuts','Control+k Meta+k')
 setup('pinView','bookmark',tr('Salvează vizualizarea (B)','Save view (B)'),togglePin,true)
 $('pinView').setAttribute('aria-keyshortcuts','b')
 $('count').title=tr('Mergi la secțiune (G)','Jump to slice (G)')
 $('count').onclick=jumpDialog
 $('count').setAttribute('aria-keyshortcuts','g')
 $('modes').setAttribute('aria-label',tr('Module de studiu','Study modes'))
 setupStudies()
 slice.onpointermove=peekSlice
 slice.onpointerleave=slice.onpointerdown=hidePeek
}
function showTab(n){
 tab=n;query.value='';onlyHere=false
 if(n!==3)nodal=null
 if(n===1)focusMode=''
 sync();$('roster').scrollTop=0
}
function rememberAtlas(){
 if(!nodal&&!focusMode)returnView=captureView()
}
function backToAtlas(){
 body.classList.remove('immersive')
 if((focusMode||nodal)&&returnView){
  const n=returnView;returnView=null;recall(n)
 }else if(focusMode||nodal){defaults();sync()}
 else{showTab(0);showList(small.matches)}
}
function openFocus(k){
 if(male)return referenceModule(k)
 if(focusMode===k&&!nodal){showTab(0);showList(small.matches);revealLayer(picked);return}
 lastFocus=k
 rememberAtlas()
 const prev=returnView
 if(k==='lung'&&hd){openExam(false);returnView=prev;message(tr('Plămâni · Caz de corp întreg s1380','Lungs · Whole-body study s1380'))}
 body.classList.remove('immersive')
 restore();model.reset();shown=new Set();picked=0;onlyHere=false;query.value='';focusMode=k;lines=false;tags=true;markId=-1
 windowTo(k==='lung'?2:1)
 if(k==='lung')lungMode(true);else liverMode(true)
 $('roster').scrollTop=0
}
function studioState(){
 if(nodal){focusMode='';onlyHere=false}
 body.classList.toggle('focused',!!focusMode)
 mark($('atlas'),!nodal&&!focusMode);mark($('hepatic'),!!focusMode)
 $('searchBox').hidden=tab===3&&!pins().length
}
function layerGroups(){
 if(!focusMode)return anatomy[+hd]
 if(focusMode==='liver')return [['Couinaud','Couinaud',focusIds()]]
 return [12,13,14,10,11].map(p=>[...names[p],lungSegs.ids.filter((id,i)=>lungSegs.parents[i]===p)])
}
function changeLayers(group,on){
 if(solo){shown=new Set([picked]);solo=false}
 for(const id of group){
  if(on){
   // A parent and its parcels refer to the same voxels.
   if(kindOf(id))parcelKinds[kindOf(id)].parents().forEach(p=>shown.delete(p))
   for(const k of kinds())if(parcelKinds[k].parents().includes(id))parcelKinds[k].data.ids.forEach(i=>shown.delete(i))
   shown.add(id)
  }else shown.delete(id)
 }
 if(picked&&!shown.has(picked))picked=0
 if(on&&!overlay)overlay=1
 sync()
}
function groupHeader(r,a,b,list,term){
 const key=foldKey(a),closed=folds.has(key)&&!term
 const h=el('div',r,'','groupHead')
 h.classList.toggle('open',!closed)
 const toggle=button(h,closed?'right':'down',tr(a,b),()=>{
  if(term){query.value='';folds.delete(key)}
  else if(closed)folds.delete(key);else folds.add(key)
  roster()
 })
 toggle.setAttribute('aria-expanded',!closed)
 el('small',toggle,list.length)
 const n=list.filter(i=>solo?picked===i:shown.has(i)).length
 const eye=button(h,n?'eye':'closed',(n===list.length?tr('Ascunde ','Hide '):tr('Arată ','Show '))+tr(a,b),()=>changeLayers(list,n!==list.length),true)
 eye.classList.toggle('partial',n>0&&n<list.length)
 eye.setAttribute('aria-pressed',n===0?'false':n===list.length?'true':'mixed')
 return closed
}
function anatomyBar(batch,term){
 const set=focusMode?focusIds():ids
 const all=!solo&&set.every(i=>shown.has(i))
 const filter=mark(button(batch,'filter',tr('În secțiune','On slice'),()=>{onlyHere=!onlyHere;query.value='';roster();$('roster').scrollTop=0}),onlyHere&&!term)
 filter.title=tr('Filtrează structurile după imaginea CT curentă','Filter structures by current CT image')
 button(batch,'',all?tr('Ascunde tot','Hide all'):tr('Arată tot','Show all'),()=>{
  picked=0;solo=false;shown=new Set(all?[]:set);if(!overlay&&!all)overlay=1;sync()
 })
 if(focusMode){
  // One switch for both segment sets; the lungs exist only on s1380.
  const sw=el('div',batch,'','segSwitch')
  for(const k of ['liver','lung']){
   const b=button(sw,k,k==='liver'?tr('Ficat','Liver'):tr('Plămâni','Lungs'),()=>{if(k!==focusMode)openFocus(k)})
   mark(b,k===focusMode)
   if(k==='lung'&&hd)el('small',b,'s1380')
  }
  el('small',sw,tr('Estimare','Estimate'),'estimate')
  batch.prepend(sw)
 }else if(!term){
  // Compact list on narrow screens.
  const pick=el('select',batch,'','keySlices');pick.setAttribute('aria-label',tr('Secțiuni cheie','Key slices'))
  pick.add(new Option(tr('Sari la o secțiune cheie…','Jump to a key slice…'),''))
  cards[studyIndex()].forEach(([a,b,which,wi,z],j)=>pick.add(new Option(tr(a,b)+' · '+(z+1),j)))
  pick.onchange=()=>{if(pick.value!=='')jump(+pick.value)}
 }
}
function captureView(){
 return {hd,male,split,axis,pos:[...pos],picked,windowId,ww,wc,measure:measure?.value?structuredClone(measure):null,
  shown:[...shown],zoom,pan:[...pan],solo,tags,overlay,lines,alpha,nodal,focusMode,markId,tab,
  camera:{az:model.az,el:model.el,mag:model.mag,lock:model.lock}}
}
function recall(n){
 if(n.hd!==hd||!!n.male!==male)openExam(n.hd,!!n.male)
 showList(false);alpha=n.alpha;Object.assign(model,n.camera)
 restoreNote(n)
 if(n.tab===1){markId=n.markId;sync()}
}
// The same slice may be worth saving with different windows or layers.
function viewKey(){
 return [axis,...pos,windowId,ww,wc,zoom,...pan,solo,picked,tags,overlay,lines,alpha,split,nodal?.code,focusMode,JSON.stringify(measure),...shown].join('|')
}
function pinAt(){
 if(!pins().length)return null
 const key=viewKey()
 return pins().find(v=>v.key===key)
}
function togglePin(){
 if($('pinView').disabled||!vol.sample(...pos))return
 stop()
 const p=pinAt()
 if(p){pins().splice(pins().indexOf(p),1);message(tr('Vizualizare eliminată','View removed'))}
 else{
  const c=document.createElement('canvas');c.width=156;c.height=104
  const ctx=c.getContext('2d'),s=Math.min(c.width/scan.width,c.height/scan.height)
  ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height)
  ctx.drawImage(scan,(c.width-scan.width*s)/2,(c.height-scan.height*s)/2,scan.width*s,scan.height*s)
  pins().push({...captureView(),key:viewKey(),img:c.toDataURL('image/webp',.8)})
  message(tr('Salvat în Fișă · doar în această filă','Saved to Notes · this tab only'))
 }
 sync()
}
function pinRoster(r,batch,term,top){
 $('legend').replaceChildren()
 el('span',batch,caseId()+' · '+pins().length)
 button(batch,'plus',tr('Secțiunea curentă','Current slice'),togglePin).disabled=!!pinAt()||$('pinView').disabled
 for(const n of [...pins()].reverse()){
  const title=n.nodal?stationName(n.nodal):nameOf(n.picked)||(n.markId>=0?txt(cards[studyIndex()][n.markId]):examName(hd))
  const sub=planeNames()[n.axis]+' '+(n.pos[2-n.axis]+1)+' · W '+n.ww+' / L '+n.wc
  if(!normalize(title+' '+sub).includes(term))continue
  const row=el('div',r,'','pinRow')
  const b=el('button',row,'','pinCard');b.onclick=()=>recall(n)
  const img=el('img',b);img.src=n.img;img.alt=''
  const t=el('div',b,title);el('small',t,sub)
  button(row,'trash',tr('Elimină','Remove'),()=>{pins().splice(pins().indexOf(n),1);sync()},true)
 }
 if(!r.children.length)el('p',r,term?tr('Niciun rezultat.','No results.'):tr('Apasă marcajul de lângă numărul secțiunii sau tasta B pentru a salva imaginea și setările curente.','Use the bookmark beside the slice number or press B to save the current view and settings.'))
 el('small',$('legend'),tr('Vizualizările sunt separate pe cazuri și dispar la reîncărcare.','Views are per study and cleared on reload.'))
 r.scrollTop=term?0:top
}
function studioFrame(){
 regionIndicator();splitFrame()
 const sizes=views[axis]?.sizes
 if(sizes){
  const next=allIds.filter(i=>sizes[i]>0)
  if(next.join()!==[...inSlice].join()){
   inSlice=new Set(next)
   if(onlyHere&&tab===0&&!query.value)roster()
  }
 }
 const pin=$('pinView'),on=!!pinAt()
 const disabled=!vol.sample(...pos)||!!(axis&&vol.loaded!==vol.hash.length)
 if(disabled!==pin.disabled||on!==pin.classList.contains('active')){
  pin.disabled=disabled;mark(pin,on)
  if(tab===3)roster()
 }
 tool(pin,'bookmark',on?tr('Elimină din salvate (B)','Remove saved view (B)'):tr('Salvează vizualizarea (B)','Save view (B)'),true)
}
function jumpDialog(){
 sheet(tr('Mergi la secțiune','Go to slice'))
 const max=vol.size[2-axis],f=el('form',modal,'','jumpTo')
 const label=el('label',f,planeNames()[axis]+' · 1 – '+max)
 const n=el('input',label);n.type='number';n.inputMode='numeric';n.min=1;n.max=max;n.step=1;n.required=true;n.value=active()+1
 const b=el('button',f,tr('Deschide','Go'),'primary')
 b.type='submit';f.onsubmit=e=>{e.preventDefault();modal.close();scrub(+n.value-1,false)}
 n.focus();n.select()
}
function finder(){
 sheet(tr('Căutare rapidă','Quick search'))
 const input=el('input',modal,'','finderInput'),results=el('div',modal,'','results')
 input.type='search';input.autocomplete='off'
 input.placeholder=tr('Structură, grupă, fereastră sau număr…','Structure, station, window or number…')
 input.setAttribute('aria-label',input.placeholder)
 let current=0
 const alternatives=[0,2,1].filter(i=>i!==studyIndex())
 const extraRows=i=>i===2?maleData.entries:i===0?structures:hdNames.map(([a,b],j)=>[j+1,a,b])
 const moves=[
  ['atlas','Atlas',caseId(),backToAtlas],
  ['school',tr('Test de anatomie','Anatomy quiz'),caseId(),startQuiz,'quiz'],
  ['liver',tr('Ficat · Segmente Couinaud','Liver · Couinaud segments'),male?'s1380':caseId(),()=>openFocus('liver')],
  ['lung',tr('Plămâni · Segmente','Lungs · Segments'),'s1380',()=>openFocus('lung')],
  ['nodes',tr('Ganglioni','Lymph nodes'),male?'s1380':caseId(),()=>{rememberAtlas();openNodes()}],
  ['bookmark',tr('Vizualizări salvate','Saved views'),caseId(),review],
  ['file',tr('Fișă de studiu','Study notes'),caseId(),review],
  ['layout',tr('Aspect','Layout'),'',()=>$('layout').click()],
  ...presets.map(([w,c,a,b],i)=>['contrast',tr(a,b),'W '+w+' / L '+c,()=>{windowTo(i);schedule()},a+' '+b]),
  ...allIds.map(id=>['layers',nameOf(id),caseId(),()=>{
   if(kindOf(id)&&kindOf(id)!==focusMode)openFocus(kindOf(id))
   if(!kindOf(id))focusMode=''
   onlyHere=false;tab=0;query.value='';locate(id);revealLayer(id)
  },names[id].join(' ')]),
  ...cards[studyIndex()].map(([a,b,ids,wi,z],i)=>['pin',tr(a,b),'Axial '+(z+1),()=>jump(i),a+' '+b]),
  ...zones.map(([key,a,b,at],i)=>['atlas',tr(a,b),at[studyIndex()]===null?'s1380':caseId(),()=>selectZone(i),a+' '+b]),
  ...alternatives.flatMap(i=>[
    ['atlas',studyTitle(i),studies[i],()=>changeStudy(i)],
    ...extraRows(i).map(([id,a,b])=>['layers',tr(a,b),studies[i],()=>{
     openExam(i===1,i===2);tab=0;locate(id);message(studyTitle(i)+' · '+caseId())
    },a+' '+b+' '+studyTitle(i)]),
    ...cards[i].map(([a,b],j)=>['pin',tr(a,b),studies[i],()=>{openExam(i===1,i===2);jump(j);message(studyTitle(i)+' · '+caseId())},a+' '+b])
  ]),
  ...(male||hd?lungSegs.names.map(([a,b],i)=>['lung',tr(a,b),'s1380',()=>{
   const before=captureView();openExam(false);openFocus('lung');locate(lungSegs.ids[i]);returnView=before
  },a+' '+b]):[]),
  ...(male?couinaud.names.map(([a,b],i)=>['liver',tr(a,b),'s1380',()=>{
   const before=captureView();openExam(false);openFocus('liver');locate(couinaud.ids[i]);returnView=before
  },a+' '+b]):[]),
  ...stations.map(s=>['nodes',stationName(s),txt(territories[s.region])+' · '+(hd&&s.point[1]?caseId():'s1380'),()=>{rememberAtlas();goStation(s)},[...s.name,...territories[s.region]].join(' ')])
 ]
 function select(i){
  if(!results.children.length)return
  results.children[current]?.classList.remove('active')
  current=(i+results.children.length)%results.children.length
  const b=results.children[current];b.classList.add('active');b.scrollIntoView({block:'nearest'})
 }
 function update(){
  const q=normalize(input.value.trim())
  results.replaceChildren()
  const rows=moves.filter(([,title,detail,run,alt])=>normalize(title+' '+(alt||'')+' '+detail).includes(q))
  if(q){
   const rank=([,s])=>normalize(s)===q?0:normalize(s).startsWith(q+' ·')?1:normalize(s).startsWith(q)?2:3
   rows.sort((a,b)=>rank(a)-rank(b))
   if(/^\d+$/.test(q)&&+q>0&&+q<=vol.size[2-axis])rows.splice(stationByCode(q)?1:0,0,['goto',planeNames()[axis]+' '+q,caseId(),()=>{stop();scrub(+q-1,false)}])
  }
  for(const [k,s,sub,fn] of (q?rows:rows.slice(0,12))){
   const b=button(results,k,s,()=>{modal.close();showList(false);fn()})
   el('small',b,sub)
  }
  if(!rows.length)el('p',results,tr('Niciun rezultat.','No results.'))
  else select(0)
 }
 input.oninput=update
 input.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();select(current+(e.key==='ArrowDown'?1:-1))}
  if(e.key==='Enter'){e.preventDefault();results.children[current]?.click()}
 }
 update();input.focus()
}
function revealLayer(id){
 if(tab!==0||!items[id])return
 const g=layerGroups().find(x=>x[2].includes(id))
 if(g&&folds.delete(foldKey(g[0])))roster()
 $('roster').querySelector('[data-id="'+id+'"]')?.scrollIntoView({block:'nearest'})
}
let peekTimer
function hidePeek(){clearTimeout(peekTimer);$('preview').hidden=true}
function peekSlice(e){
 if(e.pointerType!=='mouse'||e.buttons||!vol||small.matches)return hidePeek()
 const t=slice.getBoundingClientRect(),box=$('stage').getBoundingClientRect()
 const n=clamp(Math.round((e.clientX-t.left-6)/(t.width-12)*Number(slice.max)),0,+slice.max)
 clearTimeout(peekTimer)
 const a=axis,v=vol,p=$('preview')
 peekTimer=setTimeout(()=>{
  if(v!==vol||a!==axis||modal.open||(!a&&!v.blocks[Math.floor(n/v.step)])||(a&&v.loaded!==v.hash.length))return hidePeek()
  const c=p.firstChild,ctx=c.getContext('2d')
  c.width=232;c.height=176
  const [u,j]=indices(a),w=v.size[u]*v.pitch[u],h=v.size[j]*v.pitch[j],s=Math.min(c.width/w,c.height/h)
  const buf=v.slice(a,n,ww,wc).buf
  ctx.drawImage(buf,(c.width-w*s)/2,(c.height-h*s)/2,w*s,h*s)
  p.lastChild.textContent=planeNames()[a]+'  '+(n+1)
  p.style.left=clamp(e.clientX-box.left,78,box.width-78)+'px';p.hidden=false
 },55)
}
let split=0
function splitSetup(){
 const d=$('divider'),b=tool($('compare'),'compare',tr('Compară','Compare'))
 b.title=tr('Compară CT simplu cu straturile anatomice (C)','Compare CT with anatomical overlays (C)')
 b.setAttribute('aria-keyshortcuts','c')
 b.onclick=()=>{
  if(split){split=0;sync();return}
  stop();measure=null;action='browse';split=.5
  if(!overlay)overlay=1
  if(!enabled().length){shown=new Set(focusMode?focusIds():ids);solo=false}
  sync();message(tr('Stânga · CT simplu     /     Dreapta · Straturi','Left · CT only     /     Right · Layers'))
 }
 d.setAttribute('aria-label',tr('Poziția separatorului CT și straturi','CT and layers divider position'))
 d.firstChild.innerHTML=icon('arrows')
 d.onpointerdown=e=>{e.preventDefault();d.setPointerCapture(e.pointerId)}
 d.onpointermove=e=>{
  if(!d.hasPointerCapture(e.pointerId))return
  const r=scan.getBoundingClientRect()
  split=clamp((e.clientX-r.left)/r.width,.05,.95);schedule()
 }
 d.onkeydown=e=>{
  if(e.key.startsWith('Arrow')){
   e.preventDefault();split=clamp(split+(['ArrowRight','ArrowUp'].includes(e.key)?.025:-.025),.05,.95);schedule()
  }
 }
}
function splitFrame(){
 const d=$('divider')
 d.hidden=!split||held||!!measure||!overlay
 mark($('compare'),!!split)
 if(!d.hidden){
  d.style.left=split*100+'%';d.setAttribute('aria-valuenow',Math.round(split*100))
 }
}
