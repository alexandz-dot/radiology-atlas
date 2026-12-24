'use strict'
;(()=>{
 const read=vxRead,t=x=>x.split('|')[lang]??x,desk=el('section',$('inspector'),'','wx'),tabs=el('div',desk,'','wxTabs'),pane=el('div',desk,'','wxBody')
 const dock=el('div',$('primary'),'','wxFloat')
 const areas={path:'Parcurs|Path',atlas:'Atlas|Atlas',nodes:'Ganglioni|Nodes',ref:'Criterii|Tools',write:'Redactare|Write'}
 const fills=studies.map(()=>new Map()),drafts=studies.map(()=>[null,null]),forms=studies.map(()=>new Map())
 let open=false,key='path',toolKey='',lastRoute='',last='',siteFilter='',lastStudy=-1,focus=false,regionMode=true,currentGroup='',prefill
 
 const ctl=(parent,label,fn,k='')=>button(parent,k,t(label),fn)
 const info=(p,text)=>el('p',p,t(text))
 const row=p=>el('div',p,'','wxRow')
 const head=(p,x)=>{const h=el('h3',p,x);h.setAttribute('aria-level','2');return h}
 const label=p=>el('label',pane,p)
 function select(parent,data,change,index=''){
  const f=el('select',parent)
  for(const [id,title] of data)f.add(new Option(title,id))
  if(index!=='')f.value=index
  f.onchange=()=>change(f.value)
  return f
 }
 function show(target='path',ref,sizes){
  if(modal.open)modal.close()
  if(studyIndex()!==lastStudy){lastStudy=studyIndex();currentGroup='';toolKey='';siteFilter=''}
  if(focus)clean()
  if($('inspector').classList.contains('rpWriting'))voxiraReport.closeDock()
  showList(false)
  body.classList.remove('inspectorOff','immersive')
  open=true;key=Object.hasOwn(areas,target)?target:'path'
  if(ref&&vxCriteria.keys.includes(ref)){toolKey=ref;if(sizes){prefill=sizes;forms[studyIndex()].delete(lang+':'+ref)}}
  body.classList.add('working');render();schedule();scheduleModel()
 }
 function hide(){open=false;body.classList.remove('working');schedule();scheduleModel()}
 function toggle(){if(open&&!body.matches('.inspectorOff,.immersive,.listed')&&!$('inspector').classList.contains('rpWriting'))hide();else show(key)}
 function clean(){
  focus=!focus
  body.classList.toggle('wxFocus',focus)
  if(focus){stop();body.classList.remove('inspectorOff','mapOpen','immersive');showList(false)}
  last='';schedule();scheduleModel()
 }
 function route(p){
  const k=p?caseId()+p.key:''
  if(lastRoute!==k){
   lastRoute=k;toolKey='';
   if(p&&!small.matches)show('path')
   else if(!p&&open)hide()
  }else if(open&&(key==='path'||key==='ref'&&!toolKey))render()
 }
 function render(){
  if(!open)return
  tabs.replaceChildren();pane.replaceChildren();pane.scrollTop=0
  for(const [name,title] of Object.entries(areas)){
   const b=mark(ctl(tabs,title,()=>show(name)),key===name);b.dataset.section=name
  }
  button(tabs,'close',tr('Închide','Close'),hide,true)
  const p=read.current(),s=p&&read.part(p)
  if(key==='path'){
   if(!p){
    head(pane,tr('Trasee CT','CT pathways'))
    for(const plan of read.plans)ctl(pane,plan.title,()=>{read.begin(plan);show('path')},'right').className='wxFull'
   }else{
    const state=read.stateFor(p),line=row(pane)
    head(line,read.modeName(p));el('small',line,read.position(p))
    const meter=el('progress',pane);meter.max=p.steps.length;meter.value=state.done.size
    info(pane,s.prompt)
    for(const [i,id] of p.steps.entries()){
     const item=el('div',pane,'','wxStep')
     const c=el('input',item);c.type='checkbox';c.checked=state.done.has(i);c.setAttribute('aria-label',t(read.steps[id].title))
     c.onchange=()=>{const top=pane.scrollTop;if(c.checked)state.done.add(i);else state.done.delete(i);read.renderRail();pane.scrollTop=top}
     const b=mark(ctl(item,read.steps[id].title,()=>read.showStep(p,i)),i===state.index)
     if(i===state.index)b.setAttribute('aria-current','step')
    }
    const next=p.steps.findIndex((_,i)=>!state.done.has(i))
    if(next>=0)ctl(pane,'Primul pas nebifat|First unchecked step',()=>read.showStep(p,next),'right').className='wxFull'
    else info(pane,'Toți pașii au fost bifați. Verifică raportul.|All steps checked. Review the report.')
   }
  }else if(key==='atlas')atlas()
  else if(key==='nodes')nodes()
  else if(key==='ref'){
   const preferred={renal:'bosniak',hila:'tnm',mediastinum:'tnm',follow:'irecist',targets:'recist',lungs:'fleischner',liver:'liver'}
   const opts=[...new Set([preferred[s?.id],...(p?.refs||[]),...vxCriteria.keys].filter(x=>vxCriteria.keys.includes(x)))]
   const k=toolKey||opts[0]
   select(label(tr('Exercițiu','Exercise')),opts.map(x=>[x,read.library[x].name]),x=>{toolKey=x;render()},k)
   const saved=forms[studyIndex()],id=lang+':'+k
   if(!saved.has(id)){
    const card=el('div',pane,'','wxTool');vxCriteria.mount(card,k,prefill);prefill=undefined;saved.set(id,card)
   }else pane.append(saved.get(id))
   ctl(pane,'Resetează exercițiul|Reset exercise',()=>{saved.delete(id);render()},'reset')
  }else write(s)
 }
 function atlas(){
  const q=el('input',pane);q.type='search';q.placeholder=tr('Caută structură sau grupă…','Find structure or station…')
  q.setAttribute('aria-label',q.placeholder);q.value=siteFilter
  const list=el('div',pane,'','wxHits')
  q.oninput=()=>{
   list.replaceChildren();siteFilter=q.value
   const words=normalize(siteFilter.trim()).split(/\s+/)
   if(!siteFilter.trim())return
   const matches=str=>words.every(w=>normalize(str).includes(w))
   for(const id of allIds.filter(x=>matches(names[x].join(' '))).slice(0,8))ctl(list,nameOf(id),()=>{siteFilter='';locate(id);render()})
   if(!male)for(const st of stations.filter(s=>matches([s.code,...s.name].join(' '))).slice(0,6))ctl(list,stationName(st),()=>{siteFilter='';goStation(st);show('nodes')})
   if(!list.children.length)info(list,'Niciun rezultat pe acest CT.|No matches in this CT.')
  }
  q.oninput()
  const tools=row(pane)
  ctl(tools,'CT + MPR|CT + MPR',()=>{body.classList.remove('modelOnly','mpr');lines=true;model.lock=true;sync()})
  ctl(tools,'3D|3D',()=>{body.classList.remove('mpr');body.classList.add('modelOnly');sync()})
  ctl(tools,'Straturi|Layers',()=>{hide();showList(small.matches);panelMode(false)},'layers')
  ctl(tools,'Reset opacități|Reset fills',()=>{fills[studyIndex()].clear();sync();render()})
  const pickedBox=el('div',pane,'','wxPick')
  function populate(){
   pickedBox.replaceChildren()
   if(!picked){info(pickedBox,'Selectează pe CT. Dublu clic pentru izolare.|Select on CT. Double-click to isolate.');return}
   const id=picked
   head(pickedBox,nameOf(id))
   const r=row(pickedBox);ctl(r,solo?'Restabilește|Restore':'Izolează|Isolate',()=>{isolate();render()},'target')
   ctl(r,'Centrează|Center',()=>locate(id),'cross')
   const values=fills[studyIndex()]
   const a=el('label',pickedBox,tr('Umplere pe CT','CT fill')),range=el('input',a)
   range.type='range';range.min=0;range.max=90;range.value=Math.round((values.get(id)??.28)*100)
   range.oninput=()=>{values.set(id,+range.value/100);overlay=2;sync()}
   const other=el('div',pickedBox,'','wxNear')
   const f=views[axis]
   if(!f)return
   const m=f.mask,w=f.w,scores=new Map()
   for(let j=0;j<m.length;j++){
    if(m[j]!==id)continue
    for(const step of [1,-1,w,-w]){
     for(let k=1;k<=4;k++){
      const n=j+k*step
      if(n<0||n>=m.length||Math.abs(step)===1&&Math.floor(n/w)!==Math.floor(j/w))break
      const x=m[n]
      if(!x)continue
      if(x!==id&&names[x])scores.set(x,(scores.get(x)||0)+1)
      break
     }
    }
   }
   if(scores.size){
    info(other,'Măști la cel mult 4 pixeli în acest plan. Apropierea nu dovedește contactul.|Labels within 4 pixels in this plane. Proximity does not establish contact.')
    for(const [x] of [...scores].sort((a,b)=>b[1]-a[1]).slice(0,5))ctl(other,nameOf(x),()=>locate(x))
   }
  }
  pickedBox.refresh=populate;requestAnimationFrame(()=>{if(pickedBox.isConnected)populate()})
 }
 const groups={
  all:['Toate grupele|All stations',''],
  neck:['Cap și gât|Head and neck','Ia Ib IIa IIb III IVa IVb Va Vb Vc VIa VIb VIIa VIIb VIII IX Xa Xb'],
  lung:['Plămân · IASLC|Lung · IASLC','1R 1L 2R 2L 3A 3P 4R 4L 5 6 7 8 9 10R 10L 11R 11L 12–14'],
  breast:['Sân · axilă|Breast · axilla','AxI AxII AxIII IM'],
  abdomen:['Abdomen superior|Upper abdomen','RC CE PG HP PP HS ME PRE AC PA PC'],
  pelvis:['Pelvis|Pelvis','IC IE IInt OB PR MR IN'],
  rectum:['Rect · selecție|Rectum · selection','MR IInt OB'],
  prostate:['Prostată · repere pelvine|Prostate · pelvic landmarks','OB IE IInt PR']
 }
 function nodes(){
  if(male){
   info(pane,'Harta 3D folosește doar s1380. Se schimbă cazul. Măsurătorile rămân separate.|3D map uses s1380 only. This switches cases. Measurements stay separate.')
   ctl(pane,'Deschide s1380|Open s1380',()=>{changeStudy(0);show('nodes')},'nodes');return
  }
  if(!currentGroup)currentGroup=nodal?Object.keys(groups).find(k=>groups[k][1].split(' ').includes(nodal.code))||'all':'all'
  select(label(tr('Regiune sau sediu primar','Region or primary site')),Object.entries(groups).map(([k,v])=>[k,t(v[0])]),v=>{currentGroup=v;render()},currentGroup)
  const source={lung:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4499584/',breast:'https://www.training.seer.cancer.gov/breast/anatomy.html',rectum:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6824987/',prostate:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5616032/'}[currentGroup]
  if(source){
   const link=el('a',pane,tr('Selecție anatomică · sursă ↗','Anatomical selection · source ↗'));link.href=source;link.target='_blank';link.rel='noopener noreferrer'
   if(currentGroup==='lung')ctl(pane,'N · TNM 9|N · TNM 9',()=>show('ref','tnm'))
   if(currentGroup==='prostate')info(pane,'Doar topografie ganglionară pelvină pe s1380, caz feminin. Prostata se explorează pe s1397.|Pelvic nodal topography only on female s1380. Explore the prostate on s1397.')
  }
  const sub=groups[currentGroup][1].split(' ')
  const items=stations.filter(x=>currentGroup==='all'||sub.includes(x.code))
  const nav=el('div',pane,'','wxCodes')
  for(const st of items){
   const b=mark(ctl(nav,st.code,()=>{rememberAtlas();goStation(st);render()}),st===nodal)
   b.title=stationName(st);b.style.setProperty('--swatch',tint(st.code))
  }
  if(nodal&&items.includes(nodal)){
   head(pane,stationName(nodal));el('p',pane,txt(nodal.tips))
   const buttons=row(pane)
   ctl(buttons,'Reper|Locate',()=>goStation(nodal),'target')
   ctl(buttons,'Compară|Compare',()=>vxPair(),'duet')
   ctl(buttons,'Sursă|Source',nodalInfo,'info')
   mark(ctl(buttons,'Hartă 3D|3D map',()=>{regionMode=!regionMode;if(regionMode){body.classList.remove('mpr');body.classList.add('modelOnly')}scheduleModel();render()}),regionMode)
  }
  info(pane,'Repere și teritorii estimate pe s1380, proiectate prin structuri. Nu reprezintă ganglioni detectați sau o hartă completă de drenaj tumoral.|Approximate s1380 landmarks and territories projected through structures. No detected nodes or complete tumour drainage map.')
 }
 const hues=['#78c7ff','#b3a5ff','#7bdec5','#f3a5b2','#8cdbe2','#cddd90','#ec96cf']
 function tint(code){return hues[stations.findIndex(x=>x.code===code)%hues.length]}
 const clouds=new WeakMap()
 function draw3(m,fast){
  if(!m.project||!nodal||male||!regionMode||!overlay||held||solo)return
  const ctx=m.c.getContext('2d'),scale=m.ratio,w=m.c.width/scale,h=m.c.height/scale
  const name=regionOf(nodal),region=vol.regions[name]
  ctx.save();ctx.setTransform(scale,0,0,scale,0,0)
  if(region&&!fast){
   if(!clouds.has(region)){
    const [x0,y0,z0,bw,bh,bd]=region.box,cloud=[]
    for(let i=0;i<region.m.length;i++){
     const v=region.m[i];if(!v)continue
     const x=i%bw,y=Math.floor(i/bw)%bh,z=Math.floor(i/bw/bh)
     if((x+y+z)%2)continue
     if(x*y*z&&x<bw-1&&y<bh-1&&z<bd-1&&[1,bw,bw*bh].every(k=>region.m[i-k]===v&&region.m[i+k]===v))continue
     ;(cloud[v]??=[]).push([x+x0,y+y0,z+z0])
    }
    clouds.set(region,cloud)
   }
   const cloud=clouds.get(region)
   for(let i=1;i<cloud.length;i++){
    const code=nodeRegions[name].codes[i-1],active=code===nodal.code
    if(!cloud[i])continue
    ctx.fillStyle=active?'#ffcb71':tint(code);ctx.globalAlpha=active?.5:.16
    const limit=active?8000:850,skip=Math.max(1,Math.floor(cloud[i].length/limit))
    for(let n=0;n<cloud[i].length;n+=skip){const [x,y]=m.project(cloud[i][n]);ctx.fillRect(x-1,y-1,2,2)}
   }
  }
  ctx.globalAlpha=1
  const occupied=[]
  for(const station of [nodal,...stations.filter(s=>s!==nodal&&s.ref===nodal.ref)]){
   const [z,u,v]=station.point[0], [x,y]=m.project([u,v,z])
   const chosen=station===nodal
   if(x<8||y<8||x>w-8||y>h-8||!chosen&&occupied.some(p=>Math.abs(p.x-x)<34&&Math.abs(p.y-y)<17))continue
   const color=chosen?'#ffcf81':tint(station.code)
   ctx.fillStyle=color;ctx.strokeStyle='#13131b';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,chosen?5:3,0,Math.PI*2);ctx.fill();ctx.stroke()
   m.markers.push({x,y,station});occupied.push({x,y})
   if(chosen||tags&&w>440){
    ctx.font='bold 11px system-ui';ctx.lineWidth=3;ctx.strokeText(station.code,x+7,y+3);ctx.fillText(station.code,x+7,y+3)
   }
  }
  ctx.restore()
 }
 function write(s){
  const study=studyIndex(),data=drafts[study]
  if(data[lang]){pane.append(data[lang]);return}
  const box=el('div',pane,'','wxWriter');data[lang]=box
  const txt=(r,i)=>r.split('|')[i]
  const group=(title,opts)=>select(el('label',box,t(title)),opts.map((k,i)=>[i,t(k)]),dirty)
  const l=el('div',box,'','wxRow')
  head(l,tr('Formulare','Draft')+' · '+caseId())
  ctl(l,'Începe din nou|Start over',()=>{if((!out.value&&!site.value)||confirm(tr('Resetezi formularea?','Reset this draft?'))){data[lang]=null;render()}})
  info(box,'Doar exercițiu. Fără date identificabile. Verifică localizarea și axul.|Exercise only. No identifiers. Verify site and axis.')
  const section=select(el('label',box,tr('În raport','Report section')),sections().map((n,i)=>[i,n]).filter(([i])=>i>0&&i<7),dirty,String(noteStation()?5:s?.section>0&&s.section<7?s.section:Math.max(1,currentZone())))
  const findings=['Alege…|Choose…','Nodul|Nodule','Ganglion|Lymph node','Leziune|Lesion','Opacitate|Opacity','Colecție|Collection','Calcificare|Calcification']
  const types=group('Observație|Observation',findings)
  const site=el('input',el('label',box,tr('Localizare','Location')));site.maxLength=100;site.autocomplete='off'
  let paired=null
  function capture(){
   const st=noteStation()
   paired=st?st.name.map(x=>st.code+' · '+x):names[picked]?.slice()||null
   site.value=paired?paired[lang]:''
  }
  capture()
  const a=row(box)
  ctl(a,'Preia selecția|Use selection',()=>{capture();dirty();if(!paired)msg.textContent=tr('Selectează întâi structura.','Select a structure first.')},'target')
  const looks=['—|—','solid|solid','chistic|cystic','mixt|mixed','omogen|homogeneous','heterogen|heterogeneous']
  const look=group('Aspect|Appearance',looks)
  const r=row(box)
  const sizes=['Acum · mm|Now · mm','Anterior · mm|Prior · mm'].map(text=>{
   const f=el('input',el('label',r,t(text)));f.inputMode='decimal';f.maxLength=7;return f
  })
  ctl(box,'Preia rigla curentă|Use current ruler',()=>{
   if(!measure?.value?.mm){msg.textContent=tr('Trasează întâi distanța pe CT.','Draw the distance on CT first.');return}
   sizes[0].value=String(Math.round(measure.value.mm*100)/100).replace('.',tr(',','.'));dirty()
  },'ruler')
  const target=group('Limba textului|Output language',['Română|Romanian','Engleză|English']);target.value=String(lang)
  ctl(box,'Compune|Compose',build,'file').className='wxFull'
  const out=el('textarea',el('label',box,tr('Text editabil','Editable draft')));out.rows=4;out.maxLength=2000
  const check=el('label',box,'','wxCheck'),ok=el('input',check);ok.type='checkbox'
  el('span',check,tr('Am verificat textul și secțiunea.','I checked the wording and section.'))
  const msg=el('p',box);msg.setAttribute('role','status')
  const actions=row(box)
  const insert=ctl(actions,'Adaugă|Insert',()=>{
   if(insert.disabled||!ok.checked||studyIndex()!==study)return
   if(!voxiraReport.insert(study,+section.value,out.value,true)){msg.textContent=tr('Verifică lungimea textului.','Check length.');return}
   ok.checked=false;insert.disabled=true;valid=false;msg.textContent=tr('Adăugat în ','Added to ')+sections()[+section.value]
  },'plus')
  insert.className='primary';insert.disabled=true
  ctl(actions,'Raport|Report',()=>voxiraReport.open(+section.value),'report')
  let valid=false,manual=false
  function dirty(){ok.checked=false;insert.disabled=true;valid=false;msg.textContent=out.value?tr('Recompune după modificări.','Recompose after changes.'):''}
  function build(){
   const [now,prior]=sizes.map(x=>vxOncoCore.mm(x.value))
   const j=+target.value,kind=+types.value,node=kind===2
   dirty()
   if(!kind||!site.value.trim()){msg.textContent=tr('Alege observația și localizarea.','Select finding and location.');return}
   if(sizes.some(x=>x.value.trim()&&!vxOncoCore.mm(x.value))||prior&&!now){msg.textContent=tr('Dimensiuni pozitive în mm. Completează valoarea actuală.','Use positive mm and include the current value.');return}
   if(j!==lang&&!paired){msg.textContent=tr('Pentru altă limbă, preia o localizare din atlas.','For another language use an atlas location.');return}
   if(manual&&out.value&&!confirm(tr('Înlocuiești textul editat?','Replace edited text?')))return
   const parts=[txt(findings[kind],j)+' — '+(paired?paired[j]:site.value.trim())]
   const fmt=v=>String(v/100).replace('.',j?'.':',')+' mm'
   if(+look.value)parts.push(j?txt(looks[+look.value],1)+' appearance':'aspect '+txt(looks[+look.value],0))
   if(now)parts.push((node?txt('ax scurt de |short axis ',j):txt('diametru de |diameter ',j))+fmt(now))
   if(prior)parts.push(txt('anterior |previously ',j)+fmt(prior))
   out.value=parts.join(', ')+'.';valid=true;manual=false;msg.textContent=''
  }
  site.oninput=()=>{paired=null;dirty()}
  for(const x of sizes)x.oninput=dirty
  out.oninput=()=>{ok.checked=false;manual=true;insert.disabled=true}
  ok.onchange=()=>{insert.disabled=!valid||!ok.checked||!out.value.trim();if(!valid)msg.textContent=tr('Apasă Compune.','Press Compose.')}
 }
 function floats(){
  dock.replaceChildren()
  const control=(icon,name,fn,active)=>mark(button(dock,icon,t(name),fn,true),active)
  // 5.0: outside radiologist mode the reading bar already has Workspace and the dock has Measure.
  if(!focus&&!read.current())control('side','Spațiu de lucru · W|Workspace · W',toggle,open&&!body.matches('.immersive,.inspectorOff'))
  if(focus)for(const [kind,k,title] of [['ruler','ruler','Distanță|Distance'],['roi','roi','ROI|ROI']]){
   control(k,title,()=>{stop();measure=null;split=0;action=action===kind?'browse':kind;sync()},action===kind)
  }
  control(focus?'collapse':'expand',focus?'Înapoi · F|Return · F':'Mod radiolog · F|Radiologist mode · F',clean,focus)
 }
 function update(){
  if(!vol)return
  const study=studyIndex()
  if(study!==lastStudy){siteFilter='';toolKey='';currentGroup='';lastStudy=study;if(open)render()}
  const next=[study,lang,action,open,focus,body.matches('.immersive,.inspectorOff'),!!read.current()].join()
  if(next!==last){last=next;floats()}
  const sig=[axis,active(),picked,solo,lang,nodal?.code,quick,!!views[axis]?.sizes?.[picked]].join()
  if(pane.dataset.sig!==sig){
   const old=pane.dataset.node;pane.dataset.sig=sig;pane.dataset.node=nodal?.code||''
   if(open&&key==='nodes'&&old!==pane.dataset.node){if(nodal&&currentGroup&&currentGroup!=='all'&&!groups[currentGroup][1].split(' ').includes(nodal.code))currentGroup='';render()}
   if(open&&key==='atlas'&&!quick)requestAnimationFrame(()=>pane.querySelector('.wxPick')?.refresh())
  }
 }
 scan.addEventListener('dblclick',e=>{
  if(action!=='browse'||measure||nodal||held||focus)return
  const p=position(scan,e.offsetX,e.offsetY),item=p&&vol.sample(...p)?.id
  if(item&&items[item]){if(picked!==item)setPoint(p);isolate()}
 })
 document.addEventListener('keydown',e=>{
  if(!vol||modal.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]')||body.classList.contains('big3'))return
  const k=e.key.toLowerCase()
  if(k==='w'||k==='f'||k==='escape'&&focus){
   e.preventDefault();e.stopImmediatePropagation()
   if(k==='w')toggle();else clean()
  }
 },true)
 desk.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea'))e.stopPropagation()})
 for(const id of ['atlas','hepatic','list'])$(id)?.addEventListener('click',()=>{if(open)hide()},true)
 $('nodes').addEventListener('click',()=>queueMicrotask(()=>{if(!male&&!small.matches&&nodal&&!modal.open)show('nodes')}),true)
 $('language').addEventListener('click',()=>queueMicrotask(()=>{siteFilter='';if(open)render()}))
 small.addEventListener('change',()=>{if(small.matches)hide()})
 window.vxWork={mapped:()=>regionMode,fitRegion:()=>regionMode&&nodal&&!solo&&overlay?nodeRegions[regionOf(nodal)]?.box:null,show,hide,toggle,update,route,draw3,tint,opacity:id=>fills[studyIndex()]?.get(id)}
})()
