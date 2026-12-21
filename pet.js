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
 const normal='Mikael Häggström, MD', h='Hellerhoff', pd='PD', cc='by-sa/4.0'
 const muscle=['9/9f/PET_physiologic_muscle_activity.jpg','Hg6996',pd,'Captare musculară fiziologică|Physiologic muscle uptake','Urmărește distribuția alungită de-a lungul mușchilor brațelor. Verifică localizarea pe CT.|Follow the elongated uptake along the arm muscles. Check the location on CT.']
 const mc='McKeith IG, Boeve BF, Dickson DW et al. · Wikimedia edit by Lukelahood'
 const pairs={
  nodes:['PET · Ganglioni|PET · Nodes','Ce structură corespunde captării pe imaginile de fuziune?|Which structure accounts for the uptake on the fused images?',muscle,
   ['f/fa/HodgkinLymphomPETCT.jpg','Hg6996 · Südwestdeutsches PET-Zentrum Stuttgart am Diakonie-Klinikum',pd,'Limfom Hodgkin|Hodgkin lymphoma','Corelează focarele toracice de pe proiecția PET cu imaginea axială de fuziune. Diagnosticul provine din histologie. Miniatura nu permite scor Deauville.|Match the thoracic foci on the PET projection to the axial fusion. Diagnosis comes from histology. This figure cannot support a Deauville score.'],
   'Focare de hipercaptare în proiecția ganglionilor mediastinali.|Foci of increased tracer uptake localize to mediastinal nodes.'],
  neuro:['PET · Neuro','Cum diferă metabolismul occipital și cel din girusul cingulat posterior?|How do occipital and posterior cingulate metabolism differ?',
   ['e/e2/FDG_Alzheimer_Disease_and_Dementia_with_Lewy_Bodies.jpg',mc,'by/4.0','Secțiune axială · cingulat posterior|Axial slice · posterior cingulate','Săgeata galbenă indică păstrarea relativă a metabolismului cingulat posterior în DLB, în contrast cu reducerea sa în AD. Compară cu martorul din dreapta.|The yellow arrow shows relative preservation of posterior cingulate metabolism in DLB, compared with reduction in AD. Check the control on the right.'],
   ['f/fb/Surface_FDG_Alzheimer_Disease_and_Dementia_with_Lewy_Bodies.jpg',mc,'by/4.0','Proiecție corticală · occipital|Cortical projection · occipital','Săgețile albastre indică metabolism occipital redus în exemplul DLB față de AD și martor. Este un semn de susținere, insuficient izolat pentru diagnostic.|Blue arrows mark lower occipital metabolism in the DLB example compared with AD and the control. This is supportive and cannot establish the diagnosis alone.'],
   'Hipometabolism occipital cu prezervarea relativă a metabolismului în girusul cingulat posterior.|Occipital hypometabolism with relatively preserved posterior cingulate metabolism.'],
  ileum:['PET · Ileon|PET · Ileum','Există o modificare structurală în zona de hipercaptare?|Is there a structural finding at the site of increased uptake?',muscle,
   ['1/1c/Lymphom_terminales_Ileum_74M_-_CT_3_Eb_und_PET-CT_axial_-_001.jpg',h,cc,'Limfom cu celule B · ileon terminal|B-cell lymphoma · terminal ileum','Compară peretele îngroșat circumferențial de pe CT cu inelul de captare pe fuziune. Captarea intestinală izolată nu stabilește etiologia.|Compare the circumferential wall thickening on CT with the ring of uptake on fusion. Bowel uptake alone cannot establish the cause.'],
   'Îngroșare circumferențială a peretelui ileonului terminal cu hipercaptare FDG concordantă.|Circumferential terminal ileal wall thickening with corresponding increased FDG uptake.'],
  mip:['PET · MIP','Ce acumulări sunt așteptate și ce focare necesită corelare pe secțiuni?|Which sites are expected and which foci need cross-sectional correlation?',muscle,
   ['e/e9/PET-MIPS_anim_frame.PNG','Jens Langner',pd,'Captare fiziologică și metastaze hepatice|Physiologic uptake and liver metastases','Aceeași proiecție include captare cerebrală și excreție urinară fiziologice, precum și metastaze hepatice de origine colorectală descrise de autor. Confirmă localizarea pe secțiuni.|This projection includes expected brain uptake and urinary excretion alongside liver metastases from colorectal cancer documented by the author. Confirm location on cross-sections.'],
   'Focare multiple de hipercaptare în proiecția ficatului pe imaginea MIP.|Multiple foci of increased uptake project over the liver on the MIP.'],
  brain:['CT · Creier|CT · Brain','Compară densitatea nucleilor bazali și forma ventriculilor laterali.|Compare basal ganglia attenuation and lateral ventricular shape.',
   ['9/93/CT_of_a_normal_brain%2C_axial_18.png',normal,'CC0','CT cerebral normal|Normal brain CT','Urmărește simetria și poziția liniei mediane pe secțiunea axială.|Trace the symmetry and midline position on the axial section.'],
   ['5/5f/CT_of_basal_ganglionic_hemorrhage.png','Shazia Mirza & Sankalp Gokhale','by/4.0','Hemoragie în nucleii bazali|Basal ganglia hemorrhage','Observă hiperdensitatea asimetrică și compresia ventriculară. Asteriscul și săgețile sunt din imaginea originală.|Look for asymmetric hyperattenuation and ventricular compression. The asterisk and arrows are original annotations.'],
   'Hematom profund la nivelul nucleilor bazali, cu efect de masă asupra ventriculului lateral adiacent.|Deep basal ganglia hematoma with mass effect on the adjacent lateral ventricle.'],
  liver:['CT · Ficat|CT · Liver','Urmărește vasele. Care zone de densitate scăzută au contur rotund, fără ramificații?|Trace the vessels. Which low-attenuation areas are round without branching?',
   ['e/e7/CT_of_a_normal_abdomen_and_pelvis%2C_axial_plane_60.png',normal,'CC0','Ficat · CT abdominal normal|Liver · normal abdominal CT','Compară omogenitatea parenchimului cu structurile vasculare.|Compare parenchymal homogeneity with the vascular structures.'],
   ['7/71/Zystenleber_80M_-_CT_KM_pv_-_001.jpg',h,cc,'Chisturi hepatice multiple|Multiple liver cysts','Urmărește leziunile în cele trei planuri. Diagnosticul aparține sursei. Nu estima HU din imagine.|Follow the lesions in three planes. The diagnosis comes from the source. Do not estimate HU from the image.'],
   'Multiple leziuni hepatice hipodense, rotunjite, de dimensiuni variabile.|Multiple rounded hypoattenuating liver lesions of varying sizes.'],
  kidney:['CT · Rinichi|CT · Kidneys','Urmărește polii inferiori spre linia mediană. Există o punte între rinichi?|Follow the lower poles toward the midline. Does tissue bridge the kidneys?',
   ['a/a9/CT_of_a_normal_abdomen_and_pelvis%2C_axial_plane_105.png',normal,'CC0','Rinichi · CT abdominal normal|Kidneys · normal abdominal CT','Identifică cei doi rinichi, de o parte și de alta a coloanei.|Locate the separate kidneys on either side of the spine.'],
   ['a/a7/Hufeisenniere_08_-_CT_-_axial_-_024.jpg',h,'by-sa/3.0','Variantă · rinichi în potcoavă|Variant · horseshoe kidney','Caută istmul care traversează linia mediană. Descrie anatomia separat de eventualele complicații.|Look for the isthmus crossing the midline. Describe the anatomy separately from any complications.'],
   'Fuziune renală prin istm median, cu aspect de rinichi în potcoavă.|Renal fusion across a midline isthmus, consistent with a horseshoe kidney.']
 }
 const link=(p,title,url)=>{
  const a=el('a',p,title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
 }
 const btn=(p,title,fn,on)=>mark(button(p,'',t(title),fn),on)
 let consent=false,key='nodes',back='read'
 function links(p,from){
  button(p,'read',tr('PET/CT · exemple și raport','PET/CT · examples & report'),()=>open('nodes',from)).className='petLink'
  button(p,'duet',tr('CT · normal și patologic','CT · normal vs abnormal'),()=>open('brain',from))
 }
 function open(page,from='read'){
  back=from
  if(Object.hasOwn(pairs,page))key=page
  else if(!['criteria','report','gallery'].includes(page))key='nodes'
  const tab=['report','criteria'].includes(page)?page:'gallery'
  sheet(tr('PET/CT și anatomie comparată','PET/CT & comparative anatomy'))
  const root=el('div',modal,'','pet42'), nav=el('div',root,'','ptNav')
  button(nav,'left',back[0].toUpperCase()+back.slice(1),()=>vxRead.hub(back))
  for(const [id,title] of [['gallery','Compară|Compare'],['criteria','Criterii FDG|FDG criteria'],['report','Raport PET/CT|PET/CT report']]){
   const b=btn(nav,title,()=>open(id,back),id===tab);b.dataset.pet=id
  }
  const main=el('div',root,'','ptMain')
  if(tab==='report')report(main)
  else if(tab==='criteria')criteria(main)
  else gallery(main)
  el('small',root,t('Exercițiu educațional · fără date identificabile · separat de raportul CT.|Teaching exercise · no identifiable data · separate from the CT report.'),'ptFoot')
 }
 function gallery(root){
  const row=el('div',root,'','ptRow'),stage=el('div',root)
  for(const k of Object.keys(pairs))btn(row,pairs[k][0],()=>{key=k;render()}).dataset.pairKey=k
  function render(){
   for(const b of row.children)mark(b,b.dataset.pairKey===key)
   stage.replaceChildren()
   const [,question,a,b,phrase]=pairs[key],pet=a===muscle,neuro=key==='neuro'
   el('h2',stage,t(question))
   if(neuro){
    el('p',stage,t('În ambele panouri FDG PET, de la stânga la dreapta · boala Alzheimer (AD), demență cu corpi Lewy (DLB), martor normal (NC).|Both FDG PET panels show Alzheimer’s disease (AD), dementia with Lewy bodies (DLB) and a normal control (NC), from left to right.'))
    link(stage,'McKeith et al. · Neurology 2017 · Fig. 4','https://doi.org/10.1212/WNL.0000000000004058')
   }else el('p',stage,t(pet?'Cazuri diferite. În A analizăm un tipar fiziologic, fără a declara întreaga examinare normală. Nu compara intensitatea culorilor între imagini.|Different cases. A illustrates a physiologic pattern only. The whole scan is not certified normal. Color scales differ.':'Cazuri diferite, fără aliniere, scară sau protocol comun. A este secțiunea de referință normală.|Different cases without matched scale, alignment or protocol. A is the normal reference section.'))
   if(!consent){
    const load=el('div',stage,'','ptLoad')
    button(load,'layers',tr('Încarcă imaginile','Load images'),()=>{consent=true;render()}).className='primary'
    el('small',load,t('Wikimedia Commons · conexiune externă doar la cerere, pentru această filă.|Wikimedia Commons · external requests enabled for this tab on demand.'))
   }
   const grid=el('div',stage,'',neuro?'ptGrid ptNeuro':'ptGrid')
   for(const [i,[file,author,lic,title,tip]] of [a,b].entries()){
    const card=el('section',grid,'','ptCard'),tag=i?'B':'A'
    const bar=el('div',card,'','ptBar')
    el('strong',bar,tag+'  /  '+t(neuro?(i?'Suprafață|Surface':'Axial'):i?'Exemplu|Example':pet?'Tipar fiziologic|Physiologic pattern':'Referință|Reference'))
    if(consent){
     const frame=el('div',card,'','ptFrame'),status=el('small',frame,t('Se încarcă…|Loading…'))
     const img=el('img',frame)
     img.hidden=true;img.referrerPolicy='no-referrer';img.alt=tag+' · '+t(pairs[key][0])
     img.onerror=()=>{status.textContent=t('Imagine indisponibilă. Deschide sursa de mai jos.|Image unavailable. Open the source below.')}
     img.onload=()=>{
      status.remove();img.hidden=false
      const zoom=button(bar,'',tr('Mărește','Enlarge'),()=>{
       const big=card.classList.toggle('ptZoom')
       for(const other of grid.children)if(other!==card)other.hidden=big
       zoom.textContent=big?tr('Alăturat','Side by side'):tr('Mărește','Enlarge')
       zoom.title=zoom.textContent;zoom.setAttribute('aria-label',zoom.textContent)
       bar.scrollIntoView({block:'nearest'})
      })
      img.onclick=()=>zoom.click()
     }
     img.src='https://upload.wikimedia.org/wikipedia/commons/'+file
    }
    const credit=el('small',card,'','ptCredit')
    link(credit,author,'https://commons.wikimedia.org/wiki/File:'+file.split('/').pop())
    if(lic===pd)el('span',credit,tr('Domeniu public','Public domain'))
    else link(credit,lic==='CC0'?lic:'CC '+lic.replace('/',' ').toUpperCase(),'https://creativecommons.org/'+(lic==='CC0'?'publicdomain/zero/1.0':'licenses/'+lic)+'/')
   }
   const reveal=el('details',stage,'','ptReveal')
   el('summary',reveal,t('Vezi explicația și formularea|Reveal findings & reporting example'))
   const notes=el('div',reveal,'','ptGrid')
   for(const [i,item] of [a,b].entries()){
    const d=el('div',notes);el('strong',d,(i?'B · ':'A · ')+t(item[3]));el('p',d,t(item[4]))
   }
   el('small',reveal,neuro?t('Exemplu descriptiv · DLB|Descriptive example · DLB'):t('Exemplu descriptiv · B|Descriptive example · B'))
   el('p',reveal,t(phrase),'ptPhrase')
   reveal.ontoggle=()=>{if(reveal.open)reveal.scrollIntoView({block:'nearest'})}
  }
  render()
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
  el('p',root,t('Același punct de plecare, două scenarii fictive la final de tratament. Datele nu provin din galerie. Bifează secțiunile verificate.|Same baseline, two fictional end-of-treatment scenarios. Values are independent of the gallery images. Check each section as you review it.'))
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
 window.vxPet={open,links}
})()
