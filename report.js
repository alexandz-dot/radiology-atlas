'use strict'
// Per-tab drafts share the existing study notes and their CT coordinates.
// Nothing is posted or placed in URLs. persist.js may keep drafts in this browser when local saving is on.
;(()=>{
 const drafts=studies.map(()=>({fields:{},checked:new Set(),page:null}))
 const draft=()=>drafts[studyIndex()]
 const ids=()=>[0,1,2,3,4,5,6,7]
 const current=()=>noteStation()?5:Math.max(1,currentZone())
 const pages=()=>sections().map((t,i)=>i===7?tr('Concluzii','Impression'):t)
 const hints=()=>tr([
  'Indicație, protocol și examinări anterioare',
  'Craniu, spații cervicale, glande și vase',
  'Plămâni, căi aeriene, pleură, mediastin și vase',
  'Ficat, căi biliare, pancreas, splină, suprarenale, rinichi și tub digestiv',
  'Vezică, organe pelvine, rect și spații peritoneale',
  'Nivel sau stație, lateralitate, ax scurt și comparație',
  'Schelet, perete toracoabdominal și țesuturi moi',
  'Răspuns la întrebarea clinică și elemente de sinteză'
 ],[
  'Indication, technique and prior examinations',
  'Skull, neck spaces, glands and vessels',
  'Lungs, airways, pleura, mediastinum and vessels',
  'Liver, biliary tract, pancreas, spleen, adrenals, kidneys and bowel',
  'Bladder, pelvic organs, rectum and peritoneal spaces',
  'Level or station, side, short axis and comparison',
  'Skeleton, chest and abdominal wall, soft tissues',
  'Address the clinical question and summarise key findings'
 ])
 const context=()=>tr(['Indicație','Tehnică','Examinare de referință'],['Indication','Technique','Prior examination'])
 const inSection=i=>noteList().filter(n=>n.section===i)
 const sliceLabel=n=>planeNames()[n.axis]+' '+(n.pos[2-n.axis]+1)
 const fmt=value=>String(value).replace('.',tr(',','.'))
 const locationOf=n=>n.nodal?stationName(n.nodal):n.picked?nameOf(n.picked):''
 const groupName=s=>s.code==='RC'?tr('Joncțiune toracoabdominală','Thoracoabdominal junction'):s.region===0?tr('Cap și gât','Head and neck'):s.region===1?tr('Supradiafragmatic · Torace','Above the diaphragm · Chest'):tr('Subdiafragmatic · ','Below the diaphragm · ')+txt(territories[s.region])
 const regional=n=>n.nodal?groupName(n.nodal):tr('Alte observații','Other observations')
 const order=n=>n.nodal?stations.findIndex(s=>s.code===n.nodal.code):999
 const ordered=i=>i===5?inSection(i).sort((a,b)=>order(a)-order(b)):inSection(i)
 function measurement(n){
  if(!n.short)return ''
  let text=tr('Ax scurt ','Short axis ')+fmt(n.short)+' mm'
  if(n.previous){
   const delta=Number((Number(n.short)-Number(n.previous)).toFixed(6))
   text+=tr(', anterior ', ', previously ')+fmt(n.previous)+' mm (Δ '+(delta>0?'+':'')+fmt(delta)+' mm)'
  }
  return text
 }
 function line(n){
  const side=n.nodal&&n.side?nodeSides()[n.side]:''
  const measured=describe(n.measure?.value)
  return [locationOf(n),side,measurement(n),measured?tr('Măsurătoare CT · ','CT measurement · ')+measured:'',sliceLabel(n)].filter(Boolean).join(' · ')
 }
 const value=k=>(draft().fields[k]||'').trim()
 function paragraph(i){
  const lines=i?[value(i)]:context().map((t,j)=>value('c'+j)?t+' — '+value('c'+j):'')
  let last=''
  for(const n of ordered(i)){
   if(i===5&&regional(n)!==last){last=regional(n);lines.push(last)}
   lines.push('• '+line(n)+(n.text?'\n  '+n.text:''))
  }
  return lines.filter(Boolean).join('\n')
 }
 const populated=()=>ids().filter(i=>paragraph(i))
 const designation=()=>tr('Schiță educațională · fără validare clinică','Educational draft · not clinically validated')
 function output(only){
  const selected=only===undefined?populated():[only]
  return ['Voxira · '+caseId()+' · '+designation(),...selected.map(i=>pages()[i].toUpperCase()+'\n'+paragraph(i))].join('\n\n')
 }
 function download(text){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}))
  a.download='Voxira-'+caseId().replace(' ','-')+'-'+tr('raport','report')+'.txt'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 async function copy(text,status){
  status.replaceChildren()
  try{
   await navigator.clipboard.writeText(text)
   status.textContent=tr('Copiat în clipboard','Copied to clipboard')
  }catch{
   const t=el('textarea',status)
   t.setAttribute('aria-label',tr('Copiază manual','Copy manually'))
   t.value=text;t.readOnly=true;t.focus();t.select()
  }
 }
 // Extend the same note form in both entry points. Entered diameters are independent
 // of the viewer ruler, which can measure any structure in any direction.
 const baseFields=noteFields
 noteFields=function(data){
  const read=baseFields(data)
  if(!data.nodal)return read
  const fields=modal.querySelector('.nodeFields')
  const side=fields.querySelector('select'),short=fields.querySelector('input')
  const extra=el('div',modal,'','rpPrevious')
  const prior=el('input',el('label',extra,tr('Ax scurt anterior (mm)','Prior short axis (mm)')))
  prior.inputMode='decimal';prior.placeholder=tr('Opțional','Optional')
  prior.value=fmt(data.previous||'')
  const delta=el('span',extra)
  delta.setAttribute('aria-live','polite')
  const get=input=>input.value.trim().replace(',','.')
  const valid=s=>/^\d{1,4}(\.\d{1,3})?$/.test(s)&&Number(s)>0
  function update(){
   short.setCustomValidity('');prior.setCustomValidity('')
   const a=get(short),b=get(prior)
   delta.textContent=valid(a)&&valid(b)?measurement({short:a,previous:b}):tr('Completează doar pentru același reper.','Only compare the same landmark.')
  }
  short.addEventListener('input',update);prior.oninput=update;update()
  const fixedSide=data.nodal.code==='PA'?2:data.nodal.code==='PC'?1:0
  if(fixedSide)for(const opt of side.options)if(+opt.value)opt.disabled=+opt.value!==fixedSide
  return ()=>{
   const a=get(short),b=get(prior)
   if(b&&!a){short.setCustomValidity(tr('Completează și axul scurt actual.','Enter the current short axis too.'));short.reportValidity();return false}
   for(const input of [short,prior])if(get(input)&&!valid(get(input))){
    input.setCustomValidity(tr('Valoare pozitivă în mm, maximum 4 cifre și 3 zecimale.','Positive mm value, up to 4 digits and 3 decimals.'))
    input.reportValidity();return false
   }
   if(!read())return false
   data.previous=b
   return true
  }
 }
 // A change to a previously reviewed section requires a fresh manual check.
 const originalEdit=editNote
 editNote=function(old=null,fromReport=false,section=null){
  const before=old?.section
  originalEdit(old)
  const menu=modal.querySelector('select')
  if(!old&&section!==null)menu.value=String(section)
  const footer=modal.lastElementChild,save=footer.lastElementChild,submit=save.onclick
  if(fromReport)footer.firstElementChild.onclick=()=>fromReport==='dock'?modal.close():openReport(draft().page)
  save.onclick=()=>{
   const page=+menu.value
   submit()
   if(save.isConnected&&modal.open)return
   if(before!==undefined)draft().checked.delete(before)
   draft().checked.delete(page)
   if(fromReport==='dock'||!dock.hidden)sideEditor(page)
   else if(fromReport)openReport(page)
  }
 }
 const notesTab=()=>tr('Note','Notes')+(noteList().length?' · '+noteList().length:'')
 const originalReview=review
 // The third tab of the report: every image note and saved view of the case.
 review=function(){
  if(!dock.hidden)closeDock()
  originalReview()
  const header=modal.querySelector('.sheetTitle'),tabs=el('div',header,'','rpToggle rpNotesTabs')
  el('span',header,caseId(),'rpBadge');header.firstElementChild.after(header.lastElementChild)
  header.querySelector('button').before(tabs)
  button(tabs,'',tr('Redactare','Edit'),()=>openReport());button(tabs,'',tr('Previzualizare','Preview'),()=>openReport(undefined,true))
  mark(button(tabs,'',notesTab(),()=>review()),true)
  if(!noteList().length&&!pins().length)el('p',modal,tr('Nicio notă încă. „Adaugă secțiunea” leagă o observație de poziția exactă pe CT; apare și în raport, la secțiunea aleasă.','No notes yet. “Add this slice” ties an observation to the exact CT position; it also appears in the report, in the chosen section.'))
  modal.querySelectorAll('.memo').forEach(row=>{
   const trash=row.lastElementChild,remove=trash.onclick
   trash.onclick=()=>{
    const notes=[...noteList()]
    remove()
    for(const n of notes)if(!noteList().includes(n))draft().checked.delete(n.section)
   }
  })
 }
 // Keep the summary descriptive. No size threshold or staging is inferred.
 nodeSummary=function(notes){
  const sorted=[...notes].sort((a,b)=>order(a)-order(b))
  const list=sorted.filter(n=>n.nodal).map(n=>[n.nodal.code,n.side?nodeSides()[n.side]:'',measurement(n)].filter(Boolean).join(' · '))
  if(list.length){
   const box=el('div',modal,'','summary')
   for(const t of list)el('small',box,t)
  }
  return sorted
 }
 // Keep the text editor stable while the CT scrolls. Only update the slice action.
 const dock=el('div',$('inspector'),'','rpDock')
 dock.hidden=true
 let dockAction=null
 function closeDock(){
  dock.hidden=true;dock.replaceChildren();dockAction=null
  $('inspector').classList.remove('rpWriting')
  schedule()
 }
 small.addEventListener('change',()=>{if(small.matches&&!dock.hidden)closeDock()})
 const baseBar=stationBar
 stationBar=function(){baseBar();dockAction?.()}
 function sideEditor(i){
  if(small.matches)return openReport(i)
  const state=draft()
  if(!ids().includes(i))i=current()
  state.page=i
  body.classList.remove('inspectorOff','immersive')
  modal.close();showList(false)
  dock.replaceChildren();dock.hidden=false
  $('inspector').classList.add('rpWriting')
  const head=el('div',dock,'','rpLine')
  el('strong',head,tr('Raport CT','CT report'))
  el('span',head,caseId(),'rpBadge')
  button(head,'close',tr('Închide panoul','Close panel'),closeDock,true)
  const select=el('select',dock)
  select.setAttribute('aria-label',tr('Secțiune de raport','Report section'))
  ids().forEach(k=>select.add(new Option(pages()[k],k)))
  select.value=String(i)
  select.onchange=()=>sideEditor(+select.value)
  el('div',dock,hints()[i],'rpHint')
  const fields=el('div',dock,'','rpFields')
  makeFields(fields,i,()=>{check.checked=false})
  const reviewLine=el('label',dock,'','rpCheck'),check=el('input',reviewLine)
  check.type='checkbox';check.checked=state.checked.has(i)
  el('span',reviewLine,tr('Secțiune revizuită','Section reviewed'))
  check.onchange=()=>{if(check.checked)state.checked.add(i);else state.checked.delete(i)}
  const pin=button(dock,'plus','',()=>editNote(null,'dock',noteStation()?5:i))
  pin.className='rpAdd'
  dockAction=()=>{
   const slice=noteStation()
   pin.disabled=!vol.sample(...pos)||!!(axis&&vol.loaded!==vol.hash.length)
   pin.querySelector('span').textContent=tr('Adaugă · ','Add · ')+(slice?slice.code+' · ':'')+planeNames()[axis]+' '+(active()+1)
  }
  dockAction()
  const items=el('div',dock,'','rpDockNotes')
  for(const n of ordered(i)){
   const row=el('div',items,'','rpMemo')
   button(row,'target',line(n),()=>restoreNote(n))
   button(row,'file',tr('Editează','Edit'),()=>editNote(n,'dock'),true)
  }
  const bar=el('div',dock,'','rpLine')
  button(bar,'expand',tr('Editor','Editor'),()=>openReport(i))
  button(bar,'eye',tr('Previzualizare','Preview'),()=>openReport(i,true))
  el('small',dock,(vxLocal.enabled()?tr('Salvat în acest browser. Exercițiu fără date identificabile.','Saved in this browser. Educational use without identifiers.'):tr('Doar în această filă. Exportă înainte de reîncărcare. Exercițiu fără date identificabile.','This tab only. Export before reloading. Educational use without identifiers.')))
  sync()
 }
 function makeFields(parent,i,change){
  const entries=i===0?context().map((t,j)=>['c'+j,t]):[[i,i===7?pages()[i]:tr('Observații','Findings')]]
  const placeholders=tr(['Motivul examinării','Protocol și limite','Data sau descrierea comparației'],['Reason for examination','Protocol and limitations','Date or description of prior study'])
  const state=draft()
  for(const [key,title] of entries){
   const label=el('label',parent,title)
   const area=el('textarea',label,'',i===0?'rpCompact':'')
   area.value=state.fields[key]||'';area.maxLength=12000;area.autocomplete='off'
   area.placeholder=i===0?placeholders[+key[1]]:tr('Scrie aici…','Write here…')
   area.oninput=()=>{state.fields[key]=area.value;state.checked.delete(i);change()}
  }
 }
 function openReport(requested,preview=false){
  if(!dock.hidden)closeDock()
  const state=draft(),order=ids(),page=requested??state.page??current()
  state.page=order.includes(page)?page:order[0]
  const i=state.page
  sheet(tr('Raport CT','CT report'))
  const panel=el('div',modal,'','rpPanel')
  const header=modal.querySelector('.sheetTitle')
  const badge=el('span',header,caseId(),'rpBadge');header.firstElementChild.after(badge)
  const side=button(header,'side',tr('Lângă CT','Beside CT'),()=>sideEditor(i))
  side.className='rpSide';header.querySelector('button').before(side)
  const actions=el('div',header,'','rpToggle')
  header.querySelector('button:not(.rpSide)').before(actions)
  mark(button(actions,'',tr('Redactare','Edit'),()=>openReport(i)),!preview)
  mark(button(actions,'',tr('Previzualizare','Preview'),()=>openReport(i,true)),preview)
  button(actions,'',notesTab(),()=>review())
  const rail=el('div',panel,'','rpRail')
  const count=el('strong',rail,'','rpCount')
  const progress=el('div',rail,'','rpTrack'),fill=el('div',progress)
  const nav=el('div',rail,'','rpSections')
  const jump=el('select',rail,'','rpChoose')
  jump.setAttribute('aria-label',tr('Secțiune','Section'))
  const main=el('div',panel,'','rpEditor')
  const footer=el('div',modal,'','rpFooter')
  const notice=el('div',footer,'','rpNotice')
  el('strong',notice,designation())
  el('span',notice,(vxLocal.enabled()?tr('Salvat în acest browser. Fără date identificabile.','Saved in this browser. No identifiers.'):tr('Doar în această filă. Exportă înainte de reîncărcare. Fără date identificabile.','This tab only. Export before reloading. No identifiers.')))
  const feedback=el('div',main,'','rpFeedback')
  feedback.setAttribute('role','status')
  const tabs=new Map()
  for(const id of order){
   const b=button(nav,'',pages()[id],()=>openReport(id));b.dataset.section=id
   b.prepend(el('b',b,String(order.indexOf(id)+1).padStart(2,'0')))
   tabs.set(id,el('small',b))
   mark(b,!preview&&id===i)
   jump.add(new Option(pages()[id],id))
  }
  if(preview)jump.add(new Option(tr('Alege o secțiune de editat…','Choose a section to edit…'),''))
  jump.value=preview?'':String(i)
  jump.onchange=()=>{if(jump.value!=='')openReport(+jump.value)}
  function refresh(){
   const n=order.filter(k=>state.checked.has(k)).length
   count.textContent=tr('Secțiuni revizuite','Reviewed sections')+'  ·  '+n+' / '+order.length
   fill.style.width=n/order.length*100+'%'
   for(const [id,dot] of tabs){
    const checked=state.checked.has(id),content=!!paragraph(id)
    dot.textContent=checked?'✓':content?'●':''
    dot.title=checked?tr('Revizuit','Reviewed'):content?tr('În lucru','In progress'):''
    dot.classList.toggle('done',checked)
    jump.options[order.indexOf(id)].text=pages()[id]+(checked?'  ✓':content?'  •':'')
   }
  }
  refresh()
  if(preview){
   const body=el('div',main,'','rpPaper')
   const included=populated()
   el('strong',body,tr('Schiță','Draft')+' · '+caseId()+' · '+included.length+' / '+order.length+tr(' secțiuni cu text',' sections with content'))
   el('p',body,tr('Se exportă numai conținutul introdus și notele atașate. Bifele de revizuire rămân în editor.','Only entered content and attached notes are exported. Review marks stay in the editor.'))
   if(!included.length)button(body,'plus',tr('Începe redactarea','Start writing'),()=>openReport(i))
   for(const id of included){
    const head=el('div',body,'','rpLine')
    button(head,'file',pages()[id],()=>openReport(id))
    button(head,'copy',tr('Copiază secțiunea','Copy section'),()=>copy(output(id),feedback),true)
    el('div',body,paragraph(id),'rpText')
   }
   const copyAll=button(footer,'copy',tr('Copiază','Copy'),()=>copy(output(),feedback))
   const save=button(footer,'save',tr('Descarcă TXT','Download TXT'),()=>download(output()))
   save.className='primary';copyAll.disabled=save.disabled=!included.length
   return
  }
  const top=el('div',main,'','rpLine')
  el('strong',top,pages()[i],'rpTitle')
  const checked=el('label',top,'','rpCheck'),check=el('input',checked)
  check.type='checkbox';check.checked=state.checked.has(i)
  el('span',checked,tr('Revizuit','Reviewed'))
  check.onchange=()=>{if(check.checked)state.checked.add(i);else state.checked.delete(i);refresh()}
  el('div',main,hints()[i],'rpHint')
  const links=el('div',main,'','rpLinks')
  function view(fn){modal.close();showList(false);fn()}
  if(i>=1&&i<=4)for(const j of i===1?[0,1]:[i])button(links,'target',txt(zones[j].slice(1,3))+' · CT',()=>view(()=>selectZone(j)))
  if(i===5){
   const select=el('select',links,'','rpStation')
   select.setAttribute('aria-label',tr('Localizează grupa','Locate group'))
   select.add(new Option(tr('Alege o grupă pe CT…','Locate a group on CT…'),''))
   for(const [index,name] of territories.entries()){
    const g=el('optgroup',select);g.label=txt(name)
    for(const s of stations)if(s.region===index&&!male)g.append(new Option(stationName(s),s.code))
    if(!g.children.length)g.remove()
   }
   if(male){
    select.remove()
    el('small',links,tr('Harta ganglionară este pe s1380. Aici poți nota observații pe CT-ul masculin.','The nodal map belongs to s1380. You can add manual notes on the male CT here.'))
   }else{
    select.onchange=()=>{const s=stationByCode(select.value);if(s)view(()=>{rememberAtlas();body.classList.remove('inspectorOff','immersive');goStation(s)})}
   }
   button(links,'duet',tr('Compară · s1380','Compare · s1380'),()=>$('pairTool').click())
  }
  if(!links.childElementCount)links.remove()
  if([5,7].includes(i)){
   const inventory=button(main,'target',tr('Inventar oncologic','Oncology inventory'),()=>voxiraOncology.open())
   inventory.className='ocLink'
  }
  const fields=el('div',main,'','rpFields')
  makeFields(fields,i,()=>{check.checked=false;refresh()})
  const notes=ordered(i)
  const attached=el('div',main,'','rpLinked')
  const head=el('div',attached,'','rpLine')
  el('strong',head,tr('Note pe imagini','Image notes')+' · '+notes.length)
  const slice=noteStation(),here=planeNames()[axis]+' '+(active()+1)
  const add=button(head,'plus',tr('Adaugă','Add')+' · '+(slice?slice.code+' · ':'')+here,()=>editNote(null,true,slice?5:i))
  add.className='rpAdd'
  if(slice&&i!==5)add.title=tr('Se deschide la Sistem limfatic','Opens in Lymphatic system')
  const ready=()=>!!vol.sample(...pos)&&(!axis||vol.loaded===vol.hash.length)
  if(!ready()){
   add.disabled=true
   const timer=setInterval(()=>{
    if(!modal.open||!add.isConnected||ready()){clearInterval(timer);add.disabled=false}
   },300)
  }
  if(!notes.length)el('p',attached,tr('Atașează o notă pentru a reveni la poziția exactă pe CT.','Attach a note to return to this exact CT position.'))
  let last=''
  for(const n of notes){
   if(i===5&&regional(n)!==last){last=regional(n);el('strong',attached,last,'rpRegion')}
   const row=el('div',attached,'','rpMemo')
   const back=button(row,'target',line(n),()=>{showList(false);restoreNote(n)})
   back.title=tr('Revino la imagine','Go to image')
   if(n.text)el('small',back.querySelector('span'),n.text)
   button(row,'file',tr('Editează','Edit'),()=>editNote(n,true),true)
   button(row,'trash',tr('Șterge','Delete'),()=>{
    if(!confirm(tr('Ștergi această notă?','Delete this note?')))return
    const index=noteList().indexOf(n)
    if(index>=0)noteList().splice(index,1)
    state.checked.delete(i);noteButton();openReport(i)
   },true)
  }
  const index=order.indexOf(i)
  if(index)button(footer,'left',tr('Înapoi','Back'),()=>openReport(order[index-1]))
  const next=order[index+1]
  button(footer,next?'right':'eye',next?pages()[next]:tr('Previzualizare','Preview'),()=>next?openReport(next):openReport(i,true)).className='primary'
 }
 // Offer a report command in the bilingual landmark finder.
 const baseFinder=finder
 finder=function(){
  baseFinder()
  const input=modal.querySelector('.finderInput'),results=modal.querySelector('.results')
  const update=input.oninput
  input.oninput=()=>{
   update()
   if(!/^(raport|report|schita|draft|ct report|raport ct|raport ganglionar|nodal report)$/.test(normalize(input.value.trim())))return
   if(!results.querySelector('button'))results.replaceChildren()
   results.querySelector('.active')?.classList.remove('active')
   const cmd=button(results,'report',tr('Raport CT','CT report'),()=>openReport(/gangli|nodal/.test(normalize(input.value))?5:undefined))
   el('small',cmd,caseId()+' · R')
   results.prepend(cmd);cmd.classList.add('active')
  }
 }
 // Only the explicit insert action can append text. Keep the existing case and notes.
 window.voxiraReport=Object.freeze({
  drafts,
  open(page){openReport(page)},
  closeDock,
  insert(study,page,text,inline=false){
   if(study!==studyIndex()||!ids().includes(page)||typeof text!=='string'||!text.trim())return false
   const state=draft(),key=page===0?'c1':page
   const result=[state.fields[key],text.trim()].filter(Boolean).join('\n')
   if(result.length>12000)return false
   state.fields[key]=result;state.checked.delete(page);if(!inline)openReport(page)
   return true
  }
 })
 let first=true
 function install(){
  if(!dock.hidden)closeDock()
  icons.report='M8 4H5v17h14V4h-3M9 2h6v4H9zM8 11h8m-8 4h6'
  const b=tool($('report'),'report',tr('Raport','Report'))
  b.hidden=false;b.title=tr('Raport CT (R)','CT report (R)');b.onclick=()=>openReport(nodal?5:undefined)
  noteButton()
  if(first){
   first=false
   const link=param.get('report')
   if(link!==null&&!param.has('pair'))requestAnimationFrame(()=>{
    const id=['context','head','chest','abdomen','pelvis','nodes','bones','summary'].indexOf(link)
    if(param.get('view')==='side'&&!small.matches&&id>=0)sideEditor(id)
    else openReport(id<0?0:id,link==='preview')
   })
  }
 }
 const setup=setupVoxira
 setupVoxira=function(){setup();install()}
 if(vol)install()
 document.addEventListener('keydown',e=>{
  if(!vol||modal.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]')||body.classList.contains('big3'))return
  if(e.key.toLowerCase()==='r'){e.preventDefault();$('report').click()}
 })
})()
