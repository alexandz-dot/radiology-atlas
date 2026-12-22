'use strict'
;(()=>{
 const {analyze,quantitative,isNew,mm}=vxOncoCore
 const t=s=>s.split('|')[lang]
 const organs={
  nodes:'Ganglioni|Lymph nodes',liver:'Ficat|Liver',lungs:'Plămâni|Lungs',pleura:'Pleură|Pleura',
  kidney:'Rinichi|Kidneys',adrenal:'Suprarenale|Adrenals',spleen:'Splină|Spleen',
  pancreas:'Pancreas|Pancreas',peritoneum:'Peritoneu|Peritoneum',soft:'Țesuturi moi|Soft tissue',
  brain:'Creier|Brain',bowel:'Intestin|Bowel',other:'Alt organ|Other organ'
 }
 const types={T:'Țintă|Target',NT:'Non-țintă|Non-target',NLT:'Nouă · măsurabilă|New · target',NLNT:'Nouă · non-țintă|New · non-target'}
 const status={present:'Prezentă|Present',gone:'Dispărută|Disappeared',larger:'Creștere|Increase',pd:'Progresie neechivocă|Unequivocal PD',unknown:'Neevaluabilă|Not evaluable'}
 const hints={
  limit:'Maximum 5 leziuni în acest set de ținte.|Maximum 5 lesions in this target set.',
  organ:'Maximum 2 ținte pe organ în același set. Toți ganglionii se numără împreună.|At most 2 targets per organ in a set. All nodes count together.',
  short:'Axul scurt inițial al unei ținte ganglionare trebuie să fie ≥15 mm.|Initial nodal target short axis must be ≥15 mm.',
  long:'Diametrul inițial trebuie să fie ≥10 mm pentru o țintă non-ganglionară la CT cu secțiuni ≤5 mm.|Initial non-nodal target diameter must be ≥10 mm for CT slices ≤5 mm.',
  number:'Folosește mm, maximum două zecimale, fără valori negative.|Enter nonnegative mm with at most two decimal places.',
  order:'Zilele se numără de la T0 și trebuie să crească.|Days since T0 must increase.',
  site:'Precizează localizarea.|Specify the site.',
  blank:'Valoare sau evaluare lipsă.|Missing measurement or assessment.',
  survey:'Verifică apariția leziunilor noi.|Review for new lesions.'
 }
 const signals={
  none:'Nu există ținte inițiale. Evaluarea non-țintelor se face separat.|No baseline targets. Assess non-targets separately.',
  invalid:'Corectează valorile înainte de interpretare.|Resolve the input errors before interpretation.',
  incomplete:'Completează măsurătorile tuturor țintelor inițiale pentru a compara sumele.|Complete all original target measurements to compare sums.',
  clear:'Criteriu dimensional de dispariție a țintelor non-ganglionare și ax scurt sub 10 mm pentru țintele ganglionare.|Size criterion met for absence of non-nodal targets and nodal target short axes below 10 mm.',
  manual:'Reevaluează manual după dispariție sau normalizarea țintelor. Nu se atribuie automat o categorie.|Review after disappearance or nodal normalisation. No automatic category.',
  growth:'Prag dimensional PD pentru ținte atins față de nadir (≥20% și ≥5 mm).|Target PD size threshold met versus nadir (≥20% and ≥5 mm).',
  shrink:'Prag dimensional PR pentru ținte atins față de T0 (scădere ≥30%).|Target PR size threshold met versus T0 (decrease ≥30%).',
  between:'Suma nu atinge pragurile dimensionale PR sau PD. Verifică evoluția și intervalul protocolului.|The sum does not meet the PR or PD size thresholds. Review prior changes and protocol timing.'
 }
 const visit=day=>({day,survey:'',iupd:false})
 const empty=()=>({rows:[],visits:[visit('0'),visit('')],serial:0,immune:false})
 const cases=studies.map(empty)
 function sample(){
  return {immune:true,serial:4,visits:['0','42','84','119'].map((day,i)=>({day,survey:i?'no':'',iupd:i===2})),rows:[
   {id:'L1',kind:'T',organ:'liver',site:'VIII',start:0,values:['32','21','27','30']},
   {id:'L2',kind:'T',organ:'nodes',site:'4R',start:0,values:['18','14','16','18']},
   {id:'L3',kind:'NT',organ:'pleura',site:'P1',start:0,values:['present','present','present','present']},
   {id:'L4',kind:'NLT',organ:'lungs',site:'S6',start:2,values:['','','11','13']}
  ]}
 }
 const fmt=x=>String(x).replace('.',tr(',','.'))
 const val=x=>x==null?'—':fmt(x/100)
 const length=x=>x==null?'—':val(x)+' mm'
 const signed=x=>x==null?'—':(x>0?'+':'')+length(x)
 function pct(x,ref){
  if(x==null||!ref)return '—'
  const n=100*(x-ref)/ref
  return (n>0?'+':'')+fmt(n.toFixed(2))+'%'
 }
 function delta(x,y){return x==null||y==null?'—':signed(x-y)+(y?'  ·  '+pct(x,y):'')}
 function menu(parent,options,value,title){
  const s=el('select',parent)
  s.setAttribute('aria-label',title)
  for(const [k,v] of Object.entries(options))s.add(new Option(t(v),k))
  s.value=value;return s
 }
 function input(parent,value,title,cls=''){
  const x=el('input',parent,'',cls)
  x.value=value;x.autocomplete='off';x.spellcheck=false;x.maxLength=80;x.setAttribute('aria-label',title)
  return x
 }
 function chart(parent,values){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
  svg.setAttribute('viewBox','0 0 310 78');svg.setAttribute('role','img')
  svg.setAttribute('aria-label',values.map((v,i)=>'T'+i+' '+length(v)).join(', '))
  parent.append(svg)
  const point=(tag,attrs,text='')=>{
   const e=document.createElementNS(ns,tag)
   for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v)
   e.textContent=text;svg.append(e)
  }
  const max=Math.max(1,...values.filter(x=>x!=null))
  let prev=null
  values.forEach((v,i)=>{
   const x=22+(266*i)/(values.length-1),y=55-35*v/max
   if(values.length<8||!i||i===values.length-1)point('text',{x,y:74},'T'+i)
   point('line',{x1:x,x2:x,y1:18,y2:58,stroke:'#373440'})
   if(v==null){prev=null;return}
   if(prev)point('line',{x1:prev.x,y1:prev.y,x2:x,y2:y,stroke:'#baa0fb','stroke-width':2.4})
   point('circle',{cx:x,cy:y,r:3.5,fill:'#c8afff'})
   if(values.length<6||!i||i===values.length-1)point('text',{x,y:y-8,'text-anchor':!i?'start':i===values.length-1?'end':'middle'},val(v))
   prev={x,y}
  })
 }
 function details(parent,title,body){
  const d=el('details',parent);el('summary',d,title);el('p',d,body);return d
 }
 const how=()=>tr('Pentru exerciții CT cu secțiuni ≤5 mm. Verifică eligibilitatea și reproductibilitatea. Măsoară axul lung pentru țintele non-ganglionare și axul scurt pentru ganglioni. T0 și nadirul includ doar țintele inițiale. Comparația folosește cea mai mică sumă din examinările anterioare. Procentele afișate sunt rotunjite, pragurile se verifică pe sumele introduse. Introdu 0 doar pentru dispariția completă a leziunii măsurate. Lasă gol dacă măsurătoarea lipsește. Nu folosi 0 pentru o leziune vizibilă, dar greu de măsurat.','For CT exercises with slices ≤5 mm. Check eligibility and reproducibility. Use the long axis for non-nodal targets and short axis for nodes. Baseline and nadir include only original targets. The comparison uses the lowest prior sum. Percentages are rounded for display only. Use 0 only for complete disappearance of a measured lesion. Leave missing values blank. Never enter 0 for a visible but hard-to-measure lesion.')
 function immuneLines(data,a){
  const end=data.visits.length-1,previous=data.visits[end-1]
  if(end<2||!previous.iupd)return [tr('Înregistrează manual iUPD la controlul precedent pentru a compara cu acesta. iUPD nu înseamnă progresie confirmată.','Mark iUPD at the previous follow-up to compare against it. iUPD is not confirmed progression.')]
  if(a.issues.length||a.missing.length)return [tr('Completează și verifică inventarul înainte de comparația cu iUPD.','Complete and check the inventory before comparing against iUPD.')]
  const list=[tr('Referință iUPD declarată la T','Declared iUPD reference at T')+(end-1)+' · '+(a.dayDiff==null?tr('interval necunoscut','unknown interval'):a.dayDiff+tr(' zile',' days')+(a.dayDiff<28||a.dayDiff>56?tr(' · în afara intervalului de 4–8 săptămâni',' · outside 4–8 weeks'):tr(' · 4–8 săptămâni',' · 4–8 weeks')))]
  for(const [label,diff] of [[tr('Ținte inițiale','Original targets'),a.targetDiff],[tr('Ținte noi existente la iUPD','New targets present at iUPD'),a.newDiff]]){
   if(diff!=null)list.push(label+' '+signed(diff)+(diff>=500?tr(' · prag de +5 mm atins',' · +5 mm threshold met'):''))
  }
  if(a.ntIncreased)list.push(tr('Creștere descrisă la non-ținte.','Reported non-target increase.'))
  if(a.nlntIncreased)list.push(tr('Creștere descrisă la non-țintele noi.','Reported increase in new non-target lesions.'))
  if(a.changes.includes('new'))list.push(tr('Leziuni suplimentare la ultimul control.','Additional lesions at latest follow-up.'))
  return list
 }
 function notes(data,a){
  const out=[]
  if(a.changes.includes('new'))out.push(tr('Leziuni noi înregistrate la ultimul control. Verifică separat progresia.','New lesions entered at latest follow-up. Review progression separately.'))
  if(a.changes.includes('nt'))out.push(tr('Ai marcat progresie neechivocă la non-ținte.','You marked unequivocal non-target progression.'))
  if(data.visits.some(v=>v.survey==='uncertain')||data.rows.some(r=>r.values.includes('unknown')))out.push(tr('Există observații incerte sau neevaluabile.','Some observations are uncertain or not evaluable.'))
  return out
 }
 function renderSummary(root,data,a){
  root.replaceChildren()
  const metrics=el('div',root,'','ocMetrics')
  function metric(k,v,sub){
   const b=el('div',metrics)
   el('small',b,k);el('strong',b,v);el('span',b,sub)
  }
  const end=data.visits.length-1
  metric(tr('Sumă T0','T0 sum'),length(a.base),tr('Ținte inițiale','Original targets'))
  metric(tr('Ultimul control','Latest follow-up')+' · T'+end,length(a.now),tr('Față de T0  ','vs T0  ')+delta(a.now,a.base))
  metric('Nadir'+(a.ref==null?'':' · T'+a.ref),length(a.nadir),tr('Față de nadir  ','vs nadir  ')+delta(a.now,a.nadir))
  const trend=el('div',metrics,'','ocTrend')
  el('small',trend,tr('Suma țintelor · mm','Target sum · mm'));chart(trend,a.totals)
  if(data.rows.length){
   const box=el('div',root,'','ocSignal')
   el('b',box,tr('Ținte inițiale · fără încadrare globală automată','Original targets · no automatic overall assessment'))
   el('span',box,t(signals[a.signal]))
   notes(data,a).forEach(n=>el('strong',box,n))
   if(a.newTotals[end]!=null)el('span',box,tr('Ținte noi, sumă separată · ','New targets, separate sum · ')+length(a.newTotals[end]))
   if(data.immune){
    el('b',box,'iRECIST')
    for(const n of immuneLines(data,a))el('span',box,n)
   }
  }
  const problems=[...a.issues,...a.missing]
  if(problems.length&&data.rows.length){
   const warn=el('div',root,'','ocWarn')
   for(const code of new Set(problems.map(x=>x[0]))){
    const labels=problems.filter(p=>p[0]===code).map(x=>x[1])
    el('span',warn,labels.join(', ')+' — '+t(hints[code]))
   }
  }
 }
 function summary(data,a,demo){
  const end=data.visits.length-1
  const lines=[tr('Inventar oncologic · exercițiu educațional','Oncology inventory · educational exercise')+' · '+(demo?tr('Exemplu fictiv','Fictional example'):caseId()),data.immune?'iRECIST':'RECIST 1.1']
  lines.push(data.visits.map((v,i)=>'T'+i+(v.day?' ('+tr('ziua ','day ')+v.day+')':'')+(data.immune&&v.iupd?' · iUPD':'')).join(' / '))
  for(const r of data.rows){
   const values=data.visits.map((v,i)=>i<r.start?'—':quantitative(r)?length(mm(r.values[i])):t(status[r.values[i]]||'—|—'))
   lines.push([r.id,t(types[r.kind]),t(organs[r.organ]),r.site,quantitative(r)?r.organ==='nodes'?tr('ax scurt','short axis'):tr('ax lung','long axis'):'',values.join(' / ')].filter(Boolean).join(' · '))
  }
  if(a.base!=null){
   lines.push(tr('Suma țintelor inițiale','Original target sum')+' · '+a.totals.map(length).join(' / '))
   lines.push(tr('Față de T0','vs T0')+' '+delta(a.now,a.base)+' · '+tr('față de nadir','vs nadir')+' T'+a.ref+' '+delta(a.now,a.nadir))
  }
  if(a.newTotals.some(v=>v!=null))lines.push(tr('Suma separată a țintelor noi','Separate new target sum')+' · '+a.newTotals.map(length).join(' / '))
  for(let i=1;i<=end;i++){
   const added=data.rows.filter(r=>isNew(r)&&r.start===i).map(r=>r.id)
   lines.push('T'+i+' · '+(added.length?tr('Leziuni noi ','New lesions ')+added.join(', '):data.visits[i].survey==='no'?tr('Fără leziuni noi declarate','No new lesions reported'):tr('Leziuni noi incerte','Indeterminate new lesions')))
  }
  if(data.immune)lines.push(...immuneLines(data,a))
  lines.push(tr('Fără încadrare globală automată.','No automatic overall response.'))
  return lines.join('\n')
 }
 function openInventory(demo=false,immune){
  const study=studyIndex()
  const data=demo?sample():cases[study]
  if(typeof immune==='boolean')data.immune=immune
  function render(focusLast=false){
   if(study!==studyIndex())return
   sheet(tr('Urmărire oncologică','Oncology follow-up'))
   const wrap=el('div',modal,'','ocPanel')
   const header=modal.querySelector('.sheetTitle')
   const badge=el('span',header,demo?tr('Exemplu fictiv','Fictional example'):caseId(),'ocBadge')
   header.firstElementChild.after(badge)
   const top=el('div',wrap,'','ocBar')
   const tabs=el('div',top,'','ocTabs')
   for(const immune of [false,true]){
    mark(button(tabs,'',immune?'iRECIST':'RECIST 1.1',()=>{data.immune=immune;render()}),immune===data.immune)
   }
   button(top,'school',demo?tr('Înapoi la caz','Back to case'):tr('Exemplu fictiv','Fictional example'),()=>openInventory(!demo)).className='ocDemo'
   button(top,'ruler',tr('Măsoară pe CT','Measure on CT'),()=>{modal.close();measureSheet()}).hidden=demo
   const info=el('p',wrap,demo?tr('Exemplu simulat, separat de cazul CT. Valorile de aici nu pot fi trimise în raport.','Simulated example, isolated from the CT study. These values cannot be sent to the report.'):(vxLocal.enabled()?tr('Un CT de referință, controale introduse manual. Inventarul rămâne în acest browser. Nu introduce date identificabile.','One reference CT, manual follow-ups. The inventory stays in this browser. Do not enter identifiers.'):tr('Un CT de referință, controale introduse manual. Inventarul se șterge la reîncărcare. Nu introduce date identificabile.','One reference CT, manual follow-ups. Reloading clears the inventory. Do not enter identifiers.')),'ocNote')
   const report=el('div',wrap,'','ocSummary')
   const controls=el('div',wrap,'','ocBar ocTools')
   el('strong',controls,tr('Leziuni','Lesions')+' · '+data.rows.length)
   const add=button(controls,'plus',tr('Leziune','Lesion'),()=>edit())
   add.className='primary ocAdd'
   const {visits,rows}=data,end=visits.length-1
   const more=button(controls,'plus',tr('Control','Follow-up'),()=>{
    visits.push(visit(''));render(true)
   })
   more.className='ocVisit'
   const remove=button(controls,'minus',tr('Elimină ultimul control','Remove last visit'),()=>{
    if(!confirm(tr('Elimini ultimul control și leziunile apărute atunci?','Remove the last visit and lesions first seen then?')))return
    visits.pop();data.rows=rows.filter(r=>r.start<end)
    for(const r of data.rows)r.values.length=end
    render(true)
   },true)
   remove.disabled=end===1
   const nav=el('div',wrap,'','ocNav')
   button(nav,'left','T0',()=>holder.scrollLeft=0)
   el('span',nav,tr('Derulează între controale','Scroll between visits'))
   button(nav,'','T'+end+' →',()=>holder.scrollLeft=holder.scrollWidth)
   const holder=el('div',wrap,'','ocTable')
   nav.hidden=true
   const resize=new ResizeObserver(()=>{
    if(!holder.isConnected){resize.disconnect();return}
    nav.hidden=holder.scrollWidth<=holder.clientWidth+1
   })
   resize.observe(holder)
   const table=el('table',holder)
   const head=el('tr',el('thead',table))
   const bodyRows=el('tbody',table),foot=el('tfoot',table)
   el('th',head,tr('Localizare · mm','Site · mm'))
   const cells=new Map(),deltas=new Map()
   visits.forEach((v,i)=>{
    const col=el('th',head)
    el('b',col,'T'+i+(i===0?tr(' · Inițial',' · Baseline'):i===end?tr(' · Actual',' · Current'):''))
    if(i===0)el('small',col,tr('Ziua 0','Day 0'))
    else{
     const day=input(col,v.day,tr('Ziua de la T0','Day since T0')+' · T'+i)
     day.inputMode='numeric';day.maxLength=5;day.placeholder=tr('Ziua de la T0','Day since T0')
     day.oninput=()=>{v.day=day.value.trim();update()}
    }
    if(i>0&&data.immune){
     const label=el('label',col)
     const opt=el('input',label);opt.type='checkbox';opt.checked=v.iupd
     el('span',label,'iUPD')
     opt.onchange=()=>{v.iupd=opt.checked;update()}
     label.title=tr('Marchează doar dacă iUPD a fost stabilit la acest control.','Mark only if iUPD was established at this visit.')
    }
   })
   if(!rows.length){
    const row=el('td',el('tr',bodyRows),'','ocEmpty')
    row.colSpan=visits.length+1
    el('b',row,tr('Începe cu inventarul de la T0','Start with the T0 inventory'))
    el('span',row,tr('Adaugă o leziune țintă sau non-țintă. Folosește „Exemplu fictiv” pentru a testa comparația.','Add a target or non-target lesion. Choose “Fictional example” to try a comparison.'))
   }
   const sorted=[...rows].sort((a,b)=>Object.keys(types).indexOf(a.kind)-Object.keys(types).indexOf(b.kind))
   for(const r of sorted){
    const row=el('tr',bodyRows)
    const site=el('td',row)
    const b=button(site,'file',r.id+' · '+t(organs[r.organ]),()=>edit(r))
    b.title=tr('Editează leziunea','Edit lesion');b.className='ocEdit'
    el('span',site,r.site,'ocSite')
    el('small',site,t(types[r.kind])+(quantitative(r)?' · '+(r.organ==='nodes'?tr('ax scurt','short axis'):tr('ax lung','long axis')):''))
    if(quantitative(r)&&r.start<end)deltas.set(r,el('small',site,'','ocDelta'))
    if(r.anchor)button(site,'target',planeNames()[r.anchor.axis]+' '+(r.anchor.pos[2-r.anchor.axis]+1),()=>recall(r.anchor)).className='ocAnchor'
    visits.forEach((v,i)=>{
     const td=el('td',row)
     if(i<r.start){td.textContent='—';return}
     const title=r.id+' · T'+i
     if(quantitative(r)){
      const x=input(td,r.values[i]??'',title+' · mm','ocMeasure')
      x.inputMode='decimal';x.placeholder='mm';x.maxLength=7
      cells.set(title,x)
      x.oninput=()=>{
       r.values[i]=x.value.trim()
       if(r.anchor&&i===0&&mm(r.values[i])!==r.ruler){delete r.anchor;site.querySelector('.ocAnchor')?.remove()}
       update()
      }
     }else if(i===r.start)el('small',td,t(status.present))
     else{
      const options={'':'—|—',...status}
      if(r.kind==='NLNT')delete options.pd
      const x=menu(td,options,r.values[i]||'',title)
      x.onchange=()=>{r.values[i]=x.value;update()}
     }
    })
   }
   function totalRow(title){
    const row=el('tr',foot);el('th',row,title)
    return visits.map(()=>el('td',row))
   }
   const sums=totalRow(tr('Σ ținte inițiale','Σ original targets'))
   const newSums=rows.some(r=>r.kind==='NLT')?totalRow(tr('Σ ținte noi','Σ new targets')):null
   const survey=el('tr',foot)
   el('th',survey,tr('Leziuni noi','New lesions'))
   visits.forEach((v,i)=>{
    const td=el('td',survey)
    const added=rows.filter(r=>isNew(r)&&r.start===i)
    if(i===0){td.textContent='—';return}
    if(added.length){td.textContent=added.map(r=>r.id).join(', ');return}
    const x=menu(td,{'':'Verifică…|Review…',no:'Nu|No',uncertain:'Incert|Uncertain',yes:'+ Adaugă|+ Add'},v.survey,'T'+i+' · '+tr('Leziuni noi','New lesions'))
    x.onchange=()=>{
     if(x.value==='yes'){x.value=v.survey;edit(null,i);return}
     v.survey=x.value;update()
    }
   })
   if(focusLast||demo)holder.scrollLeft=holder.scrollWidth
   const guide=details(wrap,tr('Cum se măsoară · limite și surse','Measurement rules · limits and sources'),how())
   el('p',guide,tr('Maximum 5 ținte și 2 pe organ. Toate stațiile ganglionare formează un organ, iar organele pereche se numără împreună. Praguri inițiale de 10 mm pentru leziuni non-ganglionare și 15 mm pe axul scurt pentru ganglioni. Pentru leziuni noi folosește un inventar separat. Sumele nu stabilesc răspunsul global. Verifică evaluările precedente și leziunile non-țintă.','Up to 5 targets and 2 per organ. All lymph node stations count as one organ and paired organs are grouped. Baseline minimum 10 mm for non-nodal targets and 15 mm short axis for nodes. Track new lesions separately. Sums do not determine overall response. Review prior assessments and non-target disease.'))
   el('p',guide,tr('iRECIST se folosește în studii de imunoterapie. După iUPD verifică la 4–8 săptămâni categoriile implicate, leziunile noi și orice progresie în alte categorii. O creștere suplimentară de cel puțin 5 mm a sumei relevante este un criteriu de verificat. Nu se atribuie automat iCPD.','iRECIST is used in immunotherapy trials. After iUPD review the involved categories, new lesions and any progression in other categories at 4–8 weeks. A further increase of at least 5 mm in the relevant sum is one criterion to review. No automatic iCPD assignment.'))
   for(const [name,url] of [['RECIST 1.1','https://recist.eortc.org/recist-1-1/'],['RECIST Committee','https://pmc.ncbi.nlm.nih.gov/articles/PMC5737828/'],['iRECIST','https://pmc.ncbi.nlm.nih.gov/articles/PMC5648544/']]){
    const a=el('a',guide,name+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
   }
   const actions=el('div',wrap,'','ocBar ocEnd')
   button(actions,'reset',tr('Resetează','Reset'),()=>{
    if(!confirm(tr('Ștergi inventarul curent? Textele deja inserate în raport se păstrează.','Clear this inventory? Text already inserted in the report is kept.')))return
    if(!demo)cases[study]=empty()
    openInventory(demo)
   })
   const label=el('small',actions)
   const review=button(actions,'report',tr('Verifică rezumatul','Review summary'),()=>preview())
   review.className='ocReview primary'
   function update(){
    const a=analyze(data)
    for(const [r,label] of deltas){
     const first=mm(r.values[r.start]),last=mm(r.values[end])
     label.textContent=first===null||last===null||a.invalid.has(r.id+' · T'+r.start)?'':'T'+end+' − T'+r.start+'  '+delta(last,first)
    }
    for(const [key,x] of cells)x.setAttribute('aria-invalid',String(a.invalid.has(key)))
    sums.forEach((td,i)=>td.textContent=length(a.totals[i]))
    newSums?.forEach((td,i)=>td.textContent=length(a.newTotals[i]))
    renderSummary(report,data,a)
    review.disabled=!rows.length||!!(a.issues.length+a.missing.length)
    label.textContent=review.disabled?tr('Completează inventarul pentru rezumat.','Complete the inventory to review.'):tr('Fără validare clinică.','Not clinically validated.')
   }
   update()
  }
  function edit(old=null,first=0){
   const end=data.visits.length-1
   sheet(old?tr('Editează leziunea','Edit lesion')+' · '+old.id:tr('Adaugă leziune','Add lesion'))
   const form=el('form',modal,'','ocForm')
   const kind=menu(el('label',form,tr('Categorie','Category')),types,old?.kind||(first?'NLT':'T'),tr('Categorie','Category'))
   const station=noteStation()
   const organ=menu(el('label',form,tr('Organ','Organ')),{'':'Alege…|Choose…',...organs},old?.organ||(station&&!demo?'nodes':''),tr('Organ','Organ'))
   const site=input(el('label',form,tr('Localizare','Site')),old?.site??(demo?'':station?stationName(station):picked?nameOf(picked):''),tr('Localizare','Site'))
   site.placeholder=tr('Segment, stație sau reper','Segment, station or landmark')
   const list=el('datalist',form);list.id='ocSites';site.setAttribute('list',list.id)
   const starts={}
   for(let j=1;j<=end;j++)starts[j]='T'+j+'|T'+j
   const onset=menu(el('label',form,tr('Prima apariție','First seen')),starts,String(old?.start||first||end),tr('Prima apariție','First seen'))
   const advice=el('p',form)
   const ruler=measure?.kind==='ruler'&&measure.value?.mm&&!demo?measure.value.mm:null
   const use=el('label',form,'','ocUse')
   const accept=el('input',use);accept.type='checkbox'
   el('span',use,tr('Preia măsurătoarea curentă la T0 și leagă secțiunea · ','Use current measurement at T0 and link slice · ')+(ruler?length(Math.round(ruler*100)):''))
   const warning=el('span',form,'','ocWarning');warning.setAttribute('role','alert')
   function change(){
    const type={kind:kind.value}
    onset.parentElement.hidden=!isNew(type)
    use.hidden=!ruler||kind.value!=='T'||!!old
    advice.textContent=(quantitative(type)?(organ.value==='nodes'?tr('Ganglion · ax scurt ≥15 mm la prima măsurare. ','Node · short axis ≥15 mm at first measurement. '):tr('Ax lung ≥10 mm la prima măsurare. ','Long axis ≥10 mm at first measurement. ')):tr('Urmărire calitativă, în afara sumei diametrelor. ','Qualitative follow-up, excluded from diameter sums. '))+tr('Nu introduce date identificabile.','Do not enter identifiers.')
    list.replaceChildren()
    const options=organ.value==='nodes'?stations.map(stationName):allIds.map(nameOf)
    for(const name of options)list.append(new Option(name,name))
    if(old){kind.disabled=true;onset.disabled=true}
   }
   kind.onchange=change
   organ.onchange=()=>{if(!old&&station&&site.value===stationName(station)&&organ.value!=='nodes')site.value='';change()}
   change()
   const actions=el('div',form,'','ocBar')
   const action=(icon,title,fn)=>{const b=button(actions,icon,title,fn);b.type='button';return b}
   if(old)action('trash',tr('Șterge','Remove'),()=>{
    if(!confirm(tr('Ștergi leziunea și toate valorile ei?','Delete lesion and all its measurements?')))return
    data.rows.splice(data.rows.indexOf(old),1);render()
   })
   action('',tr('Anulează','Cancel'),()=>render())
   const save=el('button',actions,tr('Salvează','Save'),'primary')
   save.type='submit'
   form.onsubmit=e=>{
    e.preventDefault()
    if(!organ.value||!site.value.trim()){warning.textContent=tr('Selectează organul și descrie localizarea.','Select the organ and describe the site.');return}
    const r={kind:kind.value,organ:organ.value,site:site.value.trim()}
    if(r.organ!=='nodes'&&stations.some(st=>stationName(st)===r.site)){
     warning.textContent=tr('Pentru o stație ganglionară selectează Ganglioni.','For a nodal station select Lymph nodes.');return
    }
    const siblings=data.rows.filter(q=>q!==old&&q.kind===r.kind)
    if(quantitative(r)&&siblings.length>=5){warning.textContent=t(hints.limit);return}
    if(quantitative(r)&&siblings.filter(q=>q.organ===r.organ).length>=2){warning.textContent=t(hints.organ);return}
    if(old){
     if(quantitative(old)&&(old.organ==='nodes')!==(r.organ==='nodes')&&old.values.some(v=>v)){
      if(!confirm(tr('Schimbarea între ganglion și alt organ schimbă axul de măsurare. Ștergi valorile acestei leziuni și legătura CT pentru a măsura din nou?','Changing between a node and another organ changes the measurement axis. Clear these measurements and the CT link to remeasure?')))return
      old.values=[];delete old.anchor;delete old.ruler
     }
     Object.assign(old,r)
    }
    else{
     r.start=isNew(r)?+onset.value:0
     if(isNew(r))data.visits[r.start].survey=''
     r.id='L'+(++data.serial);r.values=[]
     if(!quantitative(r))r.values[r.start]='present'
     if(!use.hidden&&accept.checked){
      r.ruler=Math.round(ruler*100);r.values[0]=String(r.ruler/100);r.anchor=captureView()
     }
     data.rows.push(r)
    }
    render(isNew(r))
   }
  }
  function preview(){
   const a=analyze(data)
   if(!data.rows.length||a.issues.length||a.missing.length)return render()
   sheet(tr('Verifică rezumatul','Review summary'))
   const root=el('div',modal,'','ocPreview')
   el('p',root,demo?tr('Exemplu fictiv. Poți edita și copia textul doar pentru exercițiu.','Fictional example. You can edit and copy this text for practice only.'):tr('Verifică valorile și editează textul. Inserarea adaugă o copie în Concluzii. Modificările ulterioare din inventar nu actualizează copia.','Check values and edit the text. Inserting adds a copy to Impression. Later inventory changes do not update this copy.'))
   const out=el('textarea',root);out.value=summary(data,a,demo);out.maxLength=12000
   out.setAttribute('aria-label',tr('Rezumat editabil','Editable summary'))
   const feedback=el('p',root);feedback.setAttribute('role','status')
   const bar=el('div',root,'','ocBar')
   button(bar,'left',tr('Înapoi','Back'),()=>render())
   const copy=button(bar,'copy',tr('Copiază','Copy'),async()=>{
    try{await navigator.clipboard.writeText(out.value);feedback.textContent=tr('Copiat','Copied')}
    catch{out.select();feedback.textContent=tr('Copiază textul selectat.','Copy the selected text.')}
   })
   const insert=button(bar,'plus',tr('Adaugă în raport','Insert into report'),()=>{
    if(demo)return
    if(!voxiraReport.insert(study,7,out.value))feedback.textContent=tr('Verifică lungimea textului și cazul activ.','Check the text length and study.')
   })
   insert.className='primary';insert.hidden=demo
   out.oninput=()=>{insert.disabled=copy.disabled=!out.value.trim();feedback.textContent=''}
  }
  render()
 }
 window.voxiraOncology=Object.freeze({open:openInventory,cases,empty})
 const original=result
 let latest=null,earlier=null
 result=function(){
  original()
  if(measure?.kind==='ruler'&&measure.value?.mm){
   const mm=measure.value.mm
   if(mm!==latest){earlier=latest;latest=mm}
   button($('result'),'ruler',tr('Praguri','Thresholds'),()=>{
    sheet(tr('Praguri pentru ','Thresholds for ')+string(mm,1)+' mm')
    vxSizes.mount(modal,{mm,before:earlier,kind:onReference()?'nodeShort':'',lang,form:(key,sizes)=>vxWork.show('ref',key,sizes)})
   })
   button($('result'),'target',tr('Inventar oncologic','Oncology inventory'),()=>openInventory(),true)
  }
 }
 document.addEventListener('keydown',e=>{
  if(!vol||modal.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]')||body.classList.contains('big3'))return
  if(e.key.toLowerCase()==='o'){e.preventDefault();openInventory()}
 })
})()
