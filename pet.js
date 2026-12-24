'use strict'
;(()=>{
 // Scale to integers so an exact 30% or 0.8 change never fails from binary rounding.
 function decrease(values){
  if(values.length!==2||values.some(v=>!/^\d{1,5}(\.\d{1,4})?$/.test(v)||Number(v)<=0))return null
  const [a,b]=values.map(v=>Math.round(Number(v)*10000)),diff=b-a
  return {a,diff,meets:-diff*10>=3*a&&-diff>=8000}
 }
 if(typeof window==='undefined'){module.exports={decrease};return}
 const t=s=>s.split('|')[lang]??s
 const link=(p,title,url)=>{
  const a=el('a',p,title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
 }
 const btn=(p,title,fn,on)=>mark(button(p,'',t(title),fn),on)
 let back='report'
 function open(page,from='report'){
  back=from
  const tab=page==='report'?'report':'criteria'
  sheet(tr('PET/CT · criterii și raport','PET/CT · criteria & report'))
  const root=el('div',modal,'','pet42'), nav=el('div',root,'','ptNav')
  button(nav,'left',vxRead.pageName(back),()=>vxRead.hub(back))
  for(const [id,title] of [['criteria','Criterii FDG|FDG criteria'],['report','Raport PET/CT|PET/CT report']]){
   const b=btn(nav,title,()=>open(id,back),id===tab);b.dataset.pet=id
  }
  if(back!=='compare')btn(nav,'Cazuri reale|Real cases',()=>vxRead.hub('compare'))
  const main=el('div',root,'','ptMain')
  if(tab==='report')report(main)
  else criteria(main)
  el('small',root,t('Exercițiu educațional · fără date identificabile · separat de raportul CT.|Teaching exercise · no identifiable data · separate from the CT report.'),'ptFoot')
 }
 function criteria(root){
  const grid=el('div',root,'','ptGrid')
  const d=el('section',grid,'','ptBox'),p=el('section',grid,'','ptBox')
  el('small',d,t('LIMFOM AVID FDG · LUGANO 2014|FDG-AVID LYMPHOMA · LUGANO 2014'))
  el('h2',d,'Deauville')
  el('p',d,t('Compară vizual cu fondul local, pool-ul sangvin mediastinal și ficatul. Scorul 3 depinde de protocol. Precizează momentul evaluării și evoluția față de bază.|Compare visually with local background, mediastinal blood pool and liver. Score 3 interpretation depends on protocol. Specify interim or end of treatment and change from baseline.'))
  const scale=[
   'Fără captare peste fond|No uptake above background',
   'Peste fond, cel mult cât mediastinul|Above background, at or below mediastinum',
   'Peste mediastin, cel mult cât ficatul|Above mediastinum, at or below liver',
   'Moderat peste ficat|Moderately above liver',
   'Mult peste ficat sau leziuni noi de limfom|Markedly above liver or new lymphoma lesions',
   'Captare nouă improbabil legată de limfom|New uptake unlikely related to lymphoma'
  ]
  const labels=['1','2','3','4','5','X']
  el('strong',d,t('Exercițiu · ce scor alegi?|Practice · which score fits?'))
  const question=el('p',d),row=el('div',d,'','ptRow'),result=el('p',d)
  result.setAttribute('role','status')
  const quiz=[
   [2,'Captare reziduală peste mediastin, egală cu ficatul. Fără focare noi.|Residual uptake above mediastinum, equal to liver. No new foci.'],
   [3,'Captare reziduală moderat peste ficat, în scădere. Fără leziuni noi.|Residual uptake moderately above liver, decreased. No new lesions.'],
   [5,'Focar nou, considerat inflamator și improbabil legat de limfom. Ce marcaj îl descrie?|A new focus is judged inflammatory and unlikely to be lymphoma. Which designation describes this focus?'],
   [4,'Focar nou de limfom confirmat.|New confirmed site of lymphoma.'],
   [1,'Captare peste fondul local, egală cu mediastinul.|Uptake above background, equal to mediastinum.'],
   [0,'Fără captare peste fond în focarele inițiale. Fără leziuni noi.|No uptake above background at baseline sites. No new lesions.']
  ]
  let idx=0
  const next=button(d,'right',tr('Următorul','Next'),()=>{idx=(idx+1)%quiz.length;ask()})
  function ask(){
   const [correct,q]=quiz[idx]
   question.textContent=(idx+1)+'/6 · '+t(q);row.replaceChildren();result.textContent='';next.disabled=true
   labels.forEach((v,i)=>btn(row,v,()=>{
    Array.from(row.children).forEach((b,j)=>mark(b,i===j))
    next.disabled=i!==correct
    result.textContent=(i===correct?t('Corect|Correct'):t('Mai încearcă|Try again'))+' · '+v+' — '+t(scale[i])
   }))
  }
  ask()
  const ref=el('details',d,'','ptReveal')
  el('summary',ref,t('Scala vizuală și marcajul X|Visual scale and X designation'))
  scale.forEach((s,i)=>el('p',ref,labels[i]+' · '+t(s)))
  link(d,'Lugano · Cheson et al.','https://pmc.ncbi.nlm.nih.gov/articles/PMC4979083/')
  el('small',p,t('TUMORI SOLIDE · FDG|SOLID TUMORS · FDG'))
  el('h2',p,'PERCIST 1.0')
  el('p',p,t('Exercițiu de calcul. Folosește SULpeak normalizat la masa slabă al leziunii tumorale eligibile cu cea mai mare captare la fiecare examinare. Leziunea poate fi diferită. Nu folosi SUVmax.|Arithmetic exercise. Use lean body mass–normalized SULpeak of the most avid eligible tumor lesion at each time point. The lesion can change. Do not substitute SUVmax.'))
  const fields=el('div',p,'','ptGrid')
  const nums=['Inițial|Baseline','Control|Follow-up'].map((name,i)=>{
   const l=el('label',fields,t(name)+' · SULpeak'),input=el('input',l)
   input.inputMode='decimal';input.maxLength=10;input.value=['10','6.5'][i];input.oninput=calc
   return input
  })
  const check=el('label',p,'','ptTick'),ok=el('input',check)
  ok.type='checkbox';ok.onchange=calc
  el('span',check,t('În acest exercițiu presupun leziuni măsurabile inițial și examinări comparabile tehnic.|Assume baseline measurability and technically comparable scans for this exercise.'))
  const out=el('div',p,'','ptResult');out.setAttribute('role','status')
  function calc(){
   const values=nums.map(n=>n.value.trim().replace(',','.'))
   const change=decrease(values)
   if(!change){
    out.textContent=t('Introdu două valori pozitive, cu până la 4 zecimale.|Enter two positive values with up to 4 decimal places.');return
   }
   if(!ok.checked){out.textContent=t('Confirmă ipotezele înainte de calcul.|Confirm assumptions to calculate.');return}
   const {diff,a,meets}=change
   const fmt=(v,n)=>v.toLocaleString(lang?'en-US':'ro-RO',{maximumFractionDigits:n,signDisplay:'exceptZero'})
   out.textContent='Δ SULpeak '+fmt(diff/10000,4)+'  ·  '+fmt(100*diff/a,2)+'% — '+t(meets?'ambele praguri de scădere sunt atinse|both decrease thresholds met':'nu sunt atinse ambele praguri de scădere|one or both decrease thresholds unmet')
  }
  calc()
  el('p',p,t('Componenta numerică a răspunsului metabolic parțial cere o scădere de cel puțin 30% și cel puțin 0,8 unități SUL. Pragurile sunt verificate înainte de rotunjire.|The numerical component of partial metabolic response requires a decrease of at least 30% and at least 0.8 SUL units. Thresholds use unrounded inputs.'))
  el('p',p,t('Fără clasificare automată. Verifică protocolul, fondul hepatic, leziunile noi, celelalte localizări, inflamația și modificările CT.|No automated response category. Review acquisition protocol, liver background, new lesions, other disease sites, inflammation and CT changes.'))
  link(p,'Practical PERCIST · O et al.','https://pmc.ncbi.nlm.nih.gov/articles/PMC4976461/')
 }
 function report(root){
  el('h2',root,t('Limfom Hodgkin · două evoluții posibile|Hodgkin lymphoma · two possible outcomes'))
  el('p',root,t('Același punct de plecare, două scenarii fictive la final de tratament. Datele nu aparțin unui caz real. Bifează secțiunile verificate.|Same baseline, two fictional end-of-treatment scenarios. The values do not belong to a real case. Check each section as you review it.'))
  const rows=[
   ['Indicație și comparație|Indication & comparison','Limfom Hodgkin avid FDG. Evaluare la 8 săptămâni după chimioterapie. Comparație cu PET/CT preterapeutic cu adenopatie mediastinală de 28 mm în ax scurt, intens hipermetabolică (SUVmax 12).|FDG-avid Hodgkin lymphoma. Assessment 8 weeks after chemotherapy. Baseline PET/CT showed an intensely avid mediastinal node measuring 28 mm short axis (SUVmax 12).'],
   ['Tehnică și limite|Technique & limitations','Repaus alimentar 6 ore. Glicemie 94 mg/dL. ¹⁸F-FDG 240 MBq i.v. Achiziție la 60 min, bază de craniu–jumătatea coapselor. CT cu doză redusă, fără contrast i.v., pentru corecția atenuării și localizare. Evaluare morfologică limitată. Protocol comparabil, fără artefacte semnificative.|Fast 6 h. Glucose 94 mg/dL. IV ¹⁸F-FDG 240 MBq. Imaging at 60 min from skull base to mid-thigh. Low-dose CT without IV contrast for attenuation correction and localization. Limited morphologic assessment. Comparable protocol without significant artifacts.'],
   ['Distribuție și cap–gât|Distribution & head and neck','Distribuție fiziologică de fond. Fără focare suspecte în regiunea cervicală.|Expected background biodistribution. No suspicious cervical foci.'],
   ['Torace și referințe vizuale|Chest & visual references','Ganglion mediastinal de 12 mm în ax scurt, anterior 28 mm. Captare redusă, egală cu pool-ul sangvin mediastinal, sub cea hepatică (SUVmax 2,1).|Mediastinal node now 12 mm short axis, previously 28 mm. Uptake decreased to mediastinal blood pool, below liver (SUVmax 2.1).','Ganglion mediastinal de 12 mm în ax scurt, anterior 28 mm. Captare redusă față de bază, dar moderat peste cea hepatică (SUVmax 5,2).|Mediastinal node now 12 mm short axis, previously 28 mm. Uptake decreased from baseline but remains moderately above liver (SUVmax 5.2).'],
   ['Abdomen, pelvis și splină|Abdomen, pelvis & spleen','Fără focare suspecte abdominopelvine. Splină fără focare de hipercaptare.|No suspicious abdominopelvic foci. No focal splenic hypermetabolism.'],
   ['Schelet, măduvă și alte constatări|Skeleton, marrow & other findings','Fără focare suspecte osteomedulare. Fără localizări noi sau alte modificări CT relevante în limitele tehnicii.|No suspicious bone or marrow foci. No new sites or other relevant CT findings within technical limitations.'],
   ['Concluzie · Lugano 2014|Impression · Lugano 2014','Răspuns metabolic complet, Deauville 2. Persistă un ganglion mediastinal cu dimensiuni reduse.|Complete metabolic response, Deauville 2. A smaller residual mediastinal node persists.','Răspuns metabolic parțial, Deauville 4. Activitate metabolică reziduală mediastinală la finalul tratamentului.|Partial metabolic response, Deauville 4. Residual mediastinal metabolic activity at end of treatment.']
  ]
  const row=el('div',root,'','ptRow'),body=el('div',root),progress=el('strong',row)
  const reviews=[new Set(),new Set()]
  ;['A · La nivelul mediastinului|A · At blood pool','B · Peste ficat|B · Above liver'].forEach((title,i)=>row.insertBefore(btn(row,title,()=>show(i)),progress))
  function show(i){
   const review=reviews[i]
   const count=()=>progress.textContent=review.size+'/'+rows.length+' '+t('verificate|reviewed')
   count();body.replaceChildren()
   row.querySelectorAll('button').forEach((b,j)=>mark(b,i===j))
   for(const [j,entry] of rows.entries()){
    const l=el('label',body,'','ptTick ptSection'),check=el('input',l),desc=el('div',l)
    check.type='checkbox';check.checked=review.has(j)
    check.onchange=()=>{check.checked?review.add(j):review.delete(j);count()}
    el('strong',desc,t(entry[0]));el('div',desc,t(entry[i+1]||entry[1]))
    if(j===rows.length-1)l.classList.add('ptResult')
   }
   el('p',body,t('Cele două scenarii au aceeași dimensiune reziduală. Diferența este raportul vizual față de mediastin și ficat. Valorile SUVmax sunt ilustrative, fără prag fix.|Both outcomes have the same residual size. What changes is the visual relationship to blood pool and liver. SUVmax values are illustrative, with no fixed cutoff.'))
   const actions=el('div',body,'','ptRow')
   button(actions,'book',tr('Exersează scorul','Practice scoring'),()=>open('criteria',back))
   link(actions,'EANM v3.0','https://doi.org/10.1016/j.eanmj.2025.100006')
   link(actions,'Lugano 2014','https://pmc.ncbi.nlm.nih.gov/articles/PMC4979083/')
  }
  show(0)
 }
 window.vxPet={open}
})()
