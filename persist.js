'use strict'
// Voxira 5.0 · Local saving. Study notes, CT report drafts and the oncology inventory
// stay in this browser (localStorage) so they survive a reload. Nothing leaves the device.
// Turning it off deletes the stored copy; the work in the open tab is kept until reload.
;(()=>{
 const KEY='voxira.local.v1',OFF='voxira.local.off',PATHS='voxira.paths.v1',VIEW='voxira.view.v1'
 const store={
  get(k){try{return localStorage.getItem(k)}catch{return null}},
  set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}},
  drop(k){try{localStorage.removeItem(k)}catch{}},
  // Scores, review list, skills, drafts and measurements written by the pathology cases page.
  dropCases(){try{for(const k of Object.keys(localStorage))if(/^voxira\.(case|work|review|skills|read)\./.test(k)||k==='atlas11-picks')localStorage.removeItem(k)}catch{}}
 }
 let on=store.get(OFF)!=='1',last='',savedAt=0,timer=0,broken=false
 const ok=x=>x&&typeof x==='object'
 const str=(x,n)=>typeof x==='string'?x.slice(0,n):''

 // Notes keep their CT position and display state. The nodal station is stored by code.
 function packNote(n){
  const {nodal,...rest}=n
  return {...rest,nodal:nodal?.code||null}
 }
 function unpackNote(n){
  if(!ok(n)||!Array.isArray(n.pos)||n.pos.length!==3||!n.pos.every(Number.isInteger)||![0,1,2].includes(n.axis))return null
  if(!Number.isInteger(n.section)||n.section<0||n.section>7)return null
  const nodal=n.nodal?stations.find(s=>s.code===n.nodal)||null:null
  if(n.nodal&&!nodal)return null
  return {...n,nodal,text:str(n.text,3500),shown:Array.isArray(n.shown)?n.shown.filter(Number.isInteger):[],pan:Array.isArray(n.pan)?n.pan:[0,0]}
 }
 function snapshot(){
  const out={v:1,studies:{}}
  for(const i of studyIds){
   const d=voxiraReport.drafts[i],c=voxiraOncology.cases[i]
   const entry={}
   if(recs[i].length)entry.notes=recs[i].map(packNote)
   if(Object.values(d.fields).some(Boolean)||d.checked.size)entry.report={fields:d.fields,checked:[...d.checked],page:d.page}
   if(c.rows.length)entry.oncology=c
   if(Object.keys(entry).length)out.studies[studies[i]]=entry
  }
  return out
 }
 function apply(data,replace=true){
  if(!ok(data)||data.v!==1||!ok(data.studies))return 0
  let count=0
  for(const i of studyIds){
   const entry=data.studies[studies[i]]
   if(!ok(entry))continue
   if(Array.isArray(entry.notes)){
    const notes=entry.notes.map(unpackNote).filter(Boolean)
    if(replace)recs[i].length=0
    recs[i].push(...notes);count+=notes.length
   }
   const r=entry.report
   if(ok(r)&&ok(r.fields)){
    const d=voxiraReport.drafts[i]
    for(const [k,v] of Object.entries(r.fields))if(typeof v==='string')d.fields[k]=v.slice(0,12000)
    if(Array.isArray(r.checked))d.checked=new Set(r.checked.filter(x=>Number.isInteger(x)&&x>=0&&x<8))
    if(Number.isInteger(r.page)&&r.page>=0&&r.page<8)d.page=r.page
    count++
   }
   const o=entry.oncology
   if(ok(o)&&Array.isArray(o.rows)&&Array.isArray(o.visits)&&o.visits.length>=2){
    voxiraOncology.cases[i]={...voxiraOncology.empty(),...o};count++
   }
  }
  return count
 }
 function save(force=false){
  if(!on||!vol)return
  const data=snapshot(),text=JSON.stringify(data)
  if(text===last&&!force)return
  const empty=!Object.keys(data.studies).length
  if(empty?(store.drop(KEY),true):store.set(KEY,text)){last=text;savedAt=Date.now();broken=false}
  else if(!broken){broken=true;message(tr('Stocarea locală e plină sau blocată. Descarcă o copie.','Local storage is full or blocked. Download a backup.'))}
 }
 function restore(){
  if(!on)return
  try{
   const text=store.get(KEY)
   if(text&&apply(JSON.parse(text))){last=text;if(typeof noteButton==='function')noteButton()}
  }catch{}
 }
 function enable(value){
  on=value
  if(on){store.drop(OFF);save(true)}
  else{store.set(OFF,'1');store.drop(KEY);store.drop(PATHS);store.drop(VIEW);store.dropCases();last=''}
 }
 function wipe(){
  store.drop(KEY);store.drop(PATHS);store.drop(VIEW);store.dropCases();last=''
  for(const i of studyIds){
   recs[i].length=0
   const d=voxiraReport.drafts[i];d.fields={};d.checked=new Set();d.page=null
   voxiraOncology.cases[i]=voxiraOncology.empty()
  }
  noteButton()
 }
 function download(){
  const text=JSON.stringify({...snapshot(),app:'Voxira',saved:new Date().toISOString().slice(0,10)},null,1)
  const a=document.createElement('a');a.download='Voxira-backup-'+new Date().toISOString().slice(0,10)+'.json'
  a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 function upload(done){
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json'
  input.onchange=async()=>{
   const file=input.files[0]
   if(!file||file.size>4e6){message(tr('Fișier prea mare.','File too large.'));return}
   try{
    const n=apply(JSON.parse(await file.text()),false)
    message(n?tr('Copie restaurată','Backup restored'):tr('Fișierul nu este o copie Voxira.','Not a Voxira backup.'))
    if(n){save(true);noteButton();done?.()}
   }catch{message(tr('Fișierul nu poate fi citit.','Could not read the file.'))}
  }
  input.click()
 }
 // One compact panel, shown in Study notes and the report.
 function panel(parent,refresh){
  const box=el('details',parent,'','localBox')
  const head=el('summary',box)
  head.insertAdjacentHTML('afterbegin',icon('save',16))
  el('span',head,on?tr('Salvat pe acest dispozitiv','Saved on this device'):tr('Doar în această filă','This tab only'))
  el('p',box,on
   ?tr('Notițele, ciornele de raport și inventarul oncologic rămân în acest browser după reîncărcare. Nu se trimit nicăieri. Pe un calculator comun, dezactivează sau șterge la final.','Notes, report drafts and the oncology inventory stay in this browser after reload. Nothing is sent anywhere. On a shared computer, turn this off or clear it when done.')
   :tr('Datele se pierd la reîncărcare. Activează salvarea locală sau descarcă o copie.','Data is lost on reload. Turn on local saving or download a backup.'))
  const label=el('label',box,'','localSwitch')
  const check=el('input',label);check.type='checkbox';check.checked=on
  el('span',label,tr('Păstrează pe acest dispozitiv','Keep on this device'))
  check.onchange=()=>{enable(check.checked);refresh?.()}
  const row=el('div',box,'','localActions')
  button(row,'save',tr('Descarcă o copie','Download backup'),download)
  button(row,'plus',tr('Restaurează','Restore'),()=>upload(refresh))
  button(row,'trash',tr('Șterge tot','Clear all'),()=>{
   if(confirm(tr('Ștergi toate notițele, ciornele, inventarul și progresul la cazurile cu patologie?','Delete all notes, drafts, inventory and progress in the pathology cases?'))){wipe();refresh?.()}
  })
  return box
 }
 window.vxLocal=Object.freeze({enabled:()=>on,save,panel,savedAt:()=>savedAt})
 const start=()=>{restore();timer=setInterval(save,1500)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true})
 else start()
 addEventListener('pagehide',()=>save())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
})()
