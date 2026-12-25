'use strict'
// Reading routes reuse the viewer’s native case-specific landmarks, never coordinates
// from another study. A route is a teaching checklist, not evidence of a scan protocol.
;(()=>{
 const split=s=>s.split('|'),label=s=>txt(split(s))
 const exam=(key,title,cover,caption,sequence,refs)=>({key,title,cover,caption,steps:sequence.split(' '),refs:refs.split(' ')})
 const plans=[
  exam('brain','CT cerebral|Brain CT',4,'Teritorii, nuclei și cisterne|Territories, nuclei and cisterns','context brain deep spaces skull summary','brain'),
  exam('neck','CT cervical|Neck CT',5,'Spații și lanțuri ganglionare|Spaces and nodal chains','context airway neck thyroid cervical spine summary','neck'),
  exam('chest','CT toracic|Chest CT',0,'Segmente, mediastin și hiluri|Segments, mediastinum and hila','context lungs air mediastinum hila pleura ribs summary','lung fleischner tnm measure'),
  exam('abdomen','CT abdominal|Abdominal CT',8,'Ficat, vase și retroperitoneu|Liver, vessels and retroperitoneum','context liver pancreas renal bowel portal retro summary','liver bosniak incidental recist'),
  exam('pelvis','CT pelvin|Pelvic CT',14,'Compartimente și grupe iliace|Compartments and iliac groups','context bladder pelvic iliac pelvisNodes hip summary','incidental recist'),
  exam('tap','CT oncologic TAP|Oncology CAP CT',2,'Localizări și comparații|Sites and comparisons','context targets lungs mediastinum hila liver pancreas renal bowel retro pelvic pelvisNodes bones follow summary','recist irecist tnm liver')
 ]
 const steps={}
 function step(id,section,card,title,prompt,win=1,mode=''){
  steps[id]={id,section,card,title,prompt,win,mode}
 }
 step('context',0,null,'Context și tehnică|Context and technique','Verifică indicația, acoperirea, fazele disponibile, limitele și comparațiile.|Review indication, coverage, available phases, limitations and prior studies.')
 step('brain',1,4,'Teritorii vasculare|Vascular territories','Compară emisferele și diferențierea cortico-subcorticală. Teritoriile sunt repere de lectură, fără contur dedicat.|Compare hemispheres and grey–white differentiation. Territories are reading prompts without individual masks.',0)
 step('deep',1,4,'Nuclei și linie mediană|Deep nuclei and midline','Urmărește nucleii bazali, talamusul, capsula internă și linia mediană. Identificare manuală.|Review basal ganglia, thalami, internal capsules and midline manually.',0)
 step('spaces',1,4,'Ventriculi și cisterne|Ventricles and cisterns','Parcurge sistemul ventricular, cisternele bazale și spațiile extraaxiale.|Review ventricles, basal cisterns and extra-axial spaces.',0)
 step('skull',1,4,'Craniu și sinusuri|Skull and sinuses','Urmărește calota, baza craniului, sinusurile și țesuturile extracraniene.|Review the vault, skull base, sinuses and extracranial soft tissues.',3)
 step('airway',1,5,'Căi aerodigestive|Aerodigestive tract','Urmărește faringele, laringele, traheea și esofagul cervical.|Trace pharynx, larynx, trachea and cervical esophagus.')
 step('neck',1,5,'Spații cervicale|Neck spaces','Compară spațiile parafaringiene, retrofaringian și carotidiene. Delimitare manuală.|Compare parapharyngeal, retropharyngeal and carotid spaces manually.')
 step('thyroid',1,5,'Glande și vase|Glands and vessels','Verifică glandele salivare, tiroida și raporturile vasculare.|Review salivary glands, thyroid and vascular relationships.')
 step('cervical',5,5,'Niveluri cervicale|Cervical levels','Urmărește fiecare nivel bilateral. Verifică separat IIa și IIb.|Follow each level on both sides. Review IIa and IIb separately.',1,'IIa')
 step('spine',6,6,'Coloană cervicală|Cervical spine','Verifică aliniamentul și elementele osoase în mai multe planuri.|Check alignment and bones in multiple planes.',3)
 step('lungs',2,0,'Lobi și segmente|Lobes and segments','Parcurge bilateral lobii și segmentele pulmonare. Contururile segmentare sunt estimative.|Review both lungs by lobe and segment. Segment outlines are estimates.',2,'lung')
 step('air',2,0,'Arbore bronșic|Airways','Urmărește traheea, carina, bronhiile principale și lobare.|Follow trachea, carina, main and lobar bronchi.',2)
 step('mediastinum',2,2,'Mediastin și vase|Mediastinum and vessels','Verifică compartimentele mediastinale, esofagul, cordul, pericardul și vasele mari.|Review mediastinal compartments, esophagus, heart, pericardium and great vessels.')
 step('hila',5,2,'Ganglioni toracici|Thoracic nodes','Parcurge stațiile IASLC, hilurile și axilele. Compară 4R și 10R la vena azygos.|Review IASLC stations, hila and axillae. Compare 4R and 10R at the azygos vein.',1,'4R')
 step('pleura',2,0,'Pleure și diafragm|Pleura and diaphragm','Urmărește pleurele, scizurile și recesurile costofrenice.|Trace pleura, fissures and costophrenic recesses.',2)
 step('ribs',6,3,'Perete toracic|Chest wall','Verifică părțile moi, coastele, sternul și coloana toracică.|Review soft tissues, ribs, sternum and thoracic spine.',3)
 step('liver',3,8,'Ficat și căi biliare|Liver and bile ducts','Localizează segmentul Couinaud, apoi urmărește căile biliare și raporturile vasculare.|Locate the Couinaud segment, then trace bile ducts and vascular relationships.',1,'liver')
 step('pancreas',3,9,'Pancreas și splină|Pancreas and spleen','Parcurge pancreasul, canalul pancreatic, splina și hilul splenic.|Review pancreas, pancreatic duct, spleen and splenic hilum.',1,'')
 step('renal',3,10,'Rinichi și suprarenale|Kidneys and adrenals','Compară parenchimul renal, sistemele colectoare și suprarenalele.|Compare renal parenchyma, collecting systems and adrenal glands.',1,'')
 step('bowel',3,11,'Tub digestiv și peritoneu|Bowel and peritoneum','Urmărește tubul digestiv, mezenterul și spațiile peritoneale.|Trace the gastrointestinal tract, mesentery and peritoneal spaces.',1,'')
 step('portal',3,12,'Vase abdominale|Abdominal vessels','Urmărește aorta, ramurile vizibile, vena cavă și sistemul port.|Trace the aorta, visible branches, vena cava and portal system.',4,'')
 step('retro',5,12,'Retroperitoneu|Retroperitoneum','Verifică grupele preaortice, lateroaortice, interaortocave și paracave.|Review preaortic, para-aortic, aortocaval and paracaval groups.',1,'AC')
 step('bladder',4,15,'Compartiment anterior|Anterior compartment','Parcurge vezica, ureterele distale și spațiul prevezical.|Review bladder, distal ureters and prevesical space.',1,'')
 step('pelvic',4,15,'Organe pelvine și rect|Pelvic organs and rectum','Identifică organele prezente în acest caz, rectul, mezorectul și spațiul presacrat.|Identify organs present in this study, rectum, mesorectum and presacral space.',1,'')
 step('iliac',4,15,'Axe iliace|Iliac vessels','Urmărește bifurcațiile și axele iliace interne și externe, cât permite seria.|Follow bifurcations and internal and external iliac vessels as coverage allows.',4,'')
 step('pelvisNodes',5,15,'Ganglioni pelvini|Pelvic nodes','Verifică lanțurile iliace, obturatoare, mezorectale și inghinale.|Review iliac, obturator, mesorectal and inguinal groups.',1,'OB')
 step('hip',6,14,'Bazin osos|Bony pelvis','Urmărește inelul pelvin, sacrul, șoldurile și țesuturile moi.|Review pelvic ring, sacrum, hips and soft tissues.',3,'')
 step('targets',2,null,'Inventarul leziunilor|Lesion inventory','Verifică protocolul, examinarea de bază și localizările urmărite. Identifică separat leziunile țintă și non-țintă.|Check protocol, baseline and tracked sites. Distinguish target and non-target lesions.')
 step('follow',7,null,'Comparație oncologică|Oncology comparison','Verifică aceleași localizări, măsurătorile și eventualele leziuni noi. Selectează criteriile aplicabile în Reference.|Review the same sites, measurements and possible new lesions. Check the applicable criteria in Reference.')
 step('summary',7,null,'Concluzii|Impression','Revizuiește observațiile și redactează concluziile proprii. Bifele nu introduc text în raport.|Review observations and write your own impression. Check marks never insert report text.')
 const library={}
 function ref(key,name,topic,limit,url){library[key]={key,name,topic,limit,url}}
 const acr='https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Reporting-and-Data-Systems/'
 const ra='https://radiologyassistant.nl/'
 ref('recist','RECIST 1.1','Tumori solide • leziuni țintă și non-țintă|Solid tumours • target and non-target lesions','În protocolul RECIST, măsoară ganglionii pe axul scurt. Eligibilitatea ca țintă la bază cere cel puțin 15 mm. Acest prag nu stabilește malignitatea.|In RECIST, use the short axis for nodes. Baseline target eligibility requires at least 15 mm. This threshold does not establish malignancy.','https://recist.eortc.org/recist-1-1/')
 ref('irecist','iRECIST · 2017','Studii de imunoterapie • evoluție în timp|Immunotherapy trials • longitudinal response','Verifică protocolul și regulile de confirmare a progresiei. Nu se aplică automat oricărui tratament.|Check the protocol and progression confirmation rules. Not automatically applicable to all therapies.','https://recist.eortc.org/irecist/')
 ref('tnm','TNM · IASLC 9','Stadializare toracică • hartă ganglionară|Thoracic staging • nodal map','Selectează schema specifică tumorii. Un cod de stație nu stabilește singur categoria N.|Choose the tumour-specific scheme. A station code alone does not establish the N category.','https://www.iaslc.org/research-education/publications-resources-guidelines/staging-cards-thoracic-oncology-9th-edition')
 ref('lung','Lung-RADS · v2022','Screening pulmonar CT|CT lung screening','Verifică examinarea anterioară și eligibilitatea în program. Nu folosi pentru noduli descoperiți incidental.|Check priors and screening eligibility. Not for incidentally detected nodules.',acr+'Lung-RADS')
 ref('fleischner','Fleischner · 2017','Noduli pulmonari incidentali la CT|Incidental pulmonary nodules on CT','În afara screeningului. Nu aplica la persoane sub 35 de ani, imunodeprimate sau cu cancer cunoscut.|Outside screening. Excludes patients under 35, immunocompromised patients and those with known cancer.','https://pubmed.ncbi.nlm.nih.gov/28240562/')
 ref('bosniak','Bosniak · v2019','Mase renale chistice • CT și IRM|Cystic renal masses • CT and MRI','Verifică protocolul și captarea de contrast. Exclude cauzele infecțioase, inflamatorii și vasculare înaintea clasificării.|Check protocol and enhancement. Exclude infectious, inflammatory and vascular causes before classification.','https://pmc.ncbi.nlm.nih.gov/articles/PMC6677285/')
 ref('liver','LI-RADS · CT/MRI v2018','Diagnostic • populații cu risc de carcinom hepatocelular|Diagnosis • populations at risk of hepatocellular carcinoma','Verifică eligibilitatea și fazele disponibile. Evaluarea răspunsului după tratament are algoritmi separați.|Check eligibility and available phases. Treatment response uses separate algorithms.',acr+'LI-RADS')
 ref('aast','AAST · OIS','Traumă • revizii specifice organului|Trauma • organ-specific revisions','Verifică ediția pentru organul evaluat, inclusiv rinichi 2025, pancreas 2024 și ficat sau splină 2018. Fără gradare automată.|Check the organ revision, including kidney 2025, pancreas 2024 and liver or spleen 2018. No automatic grading.','https://www.aast.org/resources/trauma-tools/organ-injury-scale.html')
 ref('incidental','ACR · Incidental Findings','Recomandări separate pentru fiecare organ|Organ-specific recommendations','Selectează documentul corespunzător organului și verifică anul, contextul, includerile și excluderile.|Select the organ-specific paper and check year, setting, inclusion and exclusion criteria.','https://www.acr.org/clinical-resources/clinical-tools-and-reference/Incidental-Findings')
 ref('measure','Fleischner · CT 2017','Tehnica măsurării nodulilor pulmonari|Pulmonary nodule measurement technique','Verifică reconstrucția și planul de măsurare. Instrumentele locale pentru distanță și ROI sunt educaționale.|Check reconstruction and measurement plane. Local distance and ROI tools are educational.','https://pubmed.ncbi.nlm.nih.gov/28650738/')
 ref('trauma','RCR · 2024','Imagistică în trauma majoră la adult|Adult major trauma imaging','Consultă protocolul local. Traseul este un exercițiu de revizuire, fără rol de triaj.|Consult local protocol. The route is a review exercise only, not triage.','https://www.rcr.ac.uk/media/mbzdxefx/rcr-major-adult-trauma-guidance-2024.pdf')
 ref('brain','Radiology Assistant','Teritorii vasculare cerebrale|Cerebral vascular territories','Exemple externe ilustrate. Teritoriile nu sunt segmentate în Voxira.|External illustrated examples. Territories are not segmented in Voxira.',ra+'neuroradiology/brain-ischemia/vascular-territories')
 ref('neck','Grégoire et al. · 2013','Delimitarea nivelurilor cervicale|Neck node level boundaries','Repere de delimitare. Verifică nomenclatura specifică indicației.|Boundary landmarks. Verify nomenclature for the indication.',nodalRefs[0][1])
 ref('variant','PET/CT · 2015','Variante vasculare mediastinale|Mediastinal vascular variants','Exemple ilustrate externe. Nicio variantă nu este atribuită automat cazului curent.|External illustrations. No variant is automatically assigned to this study.','https://pmc.ncbi.nlm.nih.gov/articles/PMC4392536/')
 const examples=[
  ['brain','Teritorii și ischemie cerebrală|Vascular territories and cerebral ischemia',4,library.brain.url],
  ['variant','Variante ale arcului aortic|Aortic arch variants',7,library.variant.url],
  ['fleischner','Noduli pulmonari|Pulmonary nodules',0,ra+'chest/plumonary-nodules/fleischner-2017-guideline'],
  ['bosniak','Mase renale chistice|Cystic renal masses',10,ra+'abdomen/kidney/bozniak-2019'],
  ['couinaud','Segmente hepatice|Liver segments',8,ra+'abdomen/liver/segmental-anatomy']
 ]
 const routes=studies.map(()=>new Map()),activePlans=studies.map(()=>null)
 const stateFor=p=>routes[studyIndex()].get(p.key)
 const current=()=>activePlans[studyIndex()]
 const part=p=>steps[p.steps[stateFor(p).index]]
 const rail=el('div',document.body,'','vxRail')
 rail.hidden=true;rail.setAttribute('role','region');rail.setAttribute('aria-label','Voxira')
 document.querySelector('header').after(rail)
 const modeName=p=>label(p.title)
 const count=p=>stateFor(p)?.done.size||0
 const position=p=>count(p)+' / '+p.steps.length
 const onMap=s=>!!s.mode&&s.mode!=='liver'&&s.mode!=='lung'
 function showStep(p,index){
  const state=stateFor(p)
  state.index=clamp(index,0,p.steps.length-1)
  const s=part(p)
  modal.close();showList(false)
  body.classList.remove('inspectorOff','immersive')
  let anchor=s.card===null?p.cover:s.card
  if(s.id==='summary'||s.id==='follow')anchor=null
  if(anchor!==null){
   jump(anchor)
   if(s.card!==null)windowTo(s.win)
   // Case-specific starting levels, not segmentations or registered points.
   {
    const levels={brain:[42,54],deep:[54,66],spaces:[65,78],airway:[156,180],neck:[143,166]}
    if(levels[s.id]){
     const z=levels[s.id][+male]
     pos=centerFor(z);markId=-1
     if(s.card===4){pos[0]=items[90][0];pos[1]=items[90][1];zoom=1.48;overlay=0}
    }
   }
   if(s.mode&&!male){
    if(onMap(s)){
     const group=stationByCode(s.mode)
     if(group)goStation(group)
    }else openFocus(s.mode)
   }
   sync()
  }
  renderRail()
 }
 function begin(p){
  if(!stateFor(p))routes[studyIndex()].set(p.key,{index:0,done:new Set()})
  activePlans[studyIndex()]=p
  showStep(p,stateFor(p).index)
 }
 function leave(){
  activePlans[studyIndex()]=null;rail.hidden=true;rail.replaceChildren();window.vxWork?.route(null);schedule()
 }
 function oncologyLink(parent,compact=false){
  const b=button(parent,'target',compact?tr('Inventar','Inventory'):tr('Oncologie · RECIST','Oncology · RECIST'),()=>voxiraOncology.open())
  b.title=tr('Urmărire oncologică (O)','Oncology follow-up (O)');b.className='ocLink'
 }
 function renderRail(){
  const p=current()
  rail.replaceChildren();rail.hidden=!p
  if(!p){window.vxWork?.route(null);return}
  const s=part(p),state=stateFor(p),i=state.index
  const name=button(rail,'read',modeName(p),()=>hub('read'))
  name.className='vxName'
  el('small',name,position(p))
  const previous=button(rail,'left',tr('Pas anterior','Previous step'),()=>showStep(p,i-1),true)
  previous.disabled=i===0
  const text=el('div',rail,'','vxStep')
  const go=el('select',text)
  go.setAttribute('aria-label',tr('Pas de lectură','Reading step'))
  p.steps.forEach((key,j)=>go.add(new Option((state.done.has(j)?'✓ ':'')+(j+1)+'. '+label(steps[key].title),j)))
  go.value=String(i);go.onchange=()=>showStep(p,+go.value)
  const detail=el('button',text,label(s.prompt),'vxPrompt')
  detail.onclick=()=>outline(p)
  detail.title=label(s.prompt)
  button(rail,i===p.steps.length-1?'book':'right',tr('Pas următor','Next step'),()=>i===p.steps.length-1?outline(p):showStep(p,i+1),true)
  const done=state.done.has(i)
  const flag=mark(button(rail,'check',done?tr('Revizuit','Reviewed'):tr('Bifează','Check'),()=>{
   if(done)state.done.delete(i)
   else state.done.add(i)
   renderRail()
  }),done)
  flag.className+=' vxFlag'
  // 5.0: Reference stays in the step menu and the report stays in the header, so the bar keeps one action per job.
  if(p.key==='tap')oncologyLink(rail,true)
  button(rail,'side',tr('Spațiu de lucru (W)','Workspace (W)'),()=>vxWork.toggle(),true).className='vxWorkBtn'
  if(s.section!==0&&s.section!==7)button(rail,'file',tr('Formulare','Phrase'),()=>phrase(p)).className='vxPhrase'
  button(rail,'more',tr('Toți pașii','All steps'),()=>outline(p),true).className='vxMore'
  button(rail,'close',tr('Închide traseul','Close reading path'),leave,true).className='vxExit'
  storeProgress(p)
  window.vxWork?.route(p)
 }
 function outline(p){
  sheet(modeName(p))
  const wrap=el('div',modal,'','vxOutline'),state=stateFor(p)
  el('strong',wrap,caseId()+' · '+position(p)+tr(' pași revizuiți',' steps reviewed'))
  el('p',wrap,label(part(p).prompt))
  const actions=el('div',wrap,'','vxActions')
  if(p.key==='tap')oncologyLink(actions)
  if(![0,7].includes(part(p).section))button(actions,'file',tr('Formulare','Phrase'),()=>phrase(p)).className='primary'
  button(actions,'report',tr('Raport','Report'),()=>voxiraReport.open(part(p).section))
  button(actions,'target',tr('Recentrează pasul','Recenter step'),()=>showStep(p,state.index))
  button(actions,'book',tr('Referințe','Reference'),()=>hub('reference'))
  button(actions,'close',tr('Închide traseul','End path'),()=>{leave();modal.close()})
  if(male)el('p',wrap,tr('Pe s1397, pașii folosesc anatomia proprie. Hărțile ganglionare și segmentele detaliate sunt pe s1380.','On s1397, steps use its own anatomy. Nodal maps and detailed segments are on s1380.'))
  p.steps.forEach((k,i)=>{
   const row=el('div',wrap,'','vxRow')
   const tick=el('input',row)
   tick.type='checkbox';tick.checked=state.done.has(i);tick.setAttribute('aria-label',label(steps[k].title))
   tick.onchange=()=>{
    if(tick.checked)state.done.add(i);else state.done.delete(i)
    wrap.firstChild.textContent=caseId()+' · '+position(p)+tr(' pași revizuiți',' steps reviewed')
    renderRail()
   }
   mark(button(row,'',(i+1)+'. '+label(steps[k].title),()=>showStep(p,i)),i===state.index)
  })
  const foot=el('div',wrap,'','vxActions')
  button(foot,'reset',tr('Resetează bifele','Clear checks'),()=>{
   if(confirm(tr('Ștergi bifele acestui traseu? Raportul se păstrează.','Clear checks for this route? The report is kept.'))){state.done.clear();renderRail();outline(p)}
  })
  button(foot,'right',tr('Primul pas nebifat','First unchecked step'),()=>{
   const next=p.steps.findIndex((k,i)=>!state.done.has(i))
   if(next<0)voxiraReport.open(7);else showStep(p,next)
  })
 }
 function phrase(p){
  const s=part(p),study=studyIndex()
  sheet(tr('Formulare asistată','Assisted phrasing'))
  const box=el('div',modal,'','vxForm')
  el('strong',box,caseId()+' · '+label(s.title))
  el('p',box,tr('Selectează doar ce ai observat. Verifică textul înainte de inserare. Nu introduce date identificabile.','Select only what you observed. Review before inserting. Do not enter identifiers.'))
  function field(title,options){
   const parent=el('label',box,title)
   const input=el(options?'select':'input',parent)
   if(options)for(const [a,b] of options)input.add(new Option(a,b))
   else{input.maxLength=200;input.autocomplete='off'}
   return input
  }
  const section=field(tr('În raport','Report section'),sections().map((t,i)=>[t,i]).filter(([,i])=>i>0&&i<7))
  section.value=String(s.section)
  const kind=field(tr('Element observat','Observed finding'),[
   [tr('Alege…','Choose…'),''],[tr('Nodul','Nodule'),'Nodul|Nodule'],[tr('Ganglion','Lymph node'),'Ganglion|Lymph node'],
   [tr('Leziune','Lesion'),'Leziune|Lesion'],[tr('Opacitate','Opacity'),'Opacitate|Opacity'],
   [tr('Colecție','Collection'),'Colecție|Collection'],[tr('Descriere liberă','Free description'),'free']
  ])
  const anatomy=field(tr('Structură sau localizare','Structure or location'))
  const list=el('datalist',box);list.id='vxAnatomy';anatomy.setAttribute('list',list.id)
  const local=noteStation()
  const labels=[...(local?[stationName(local)]:[]),...Array.from(shown).map(nameOf),...allIds.map(nameOf),...(!male?stations.map(stationName):[])]
  for(const name of new Set(labels.filter(Boolean)))list.append(new Option(name,name))
  anatomy.placeholder=tr('Alege sau scrie…','Select or type…')
  anatomy.value=local?stationName(local):picked?nameOf(picked):''
  const side=field(tr('Lateralitate','Side'),nodeSides().map((t,i)=>[t,i]))
  const appearance=field(tr('Aspect','Appearance'),['Nespecificat|Unspecified','solid|solid','chistic|cystic','mixt|mixed','omogen|homogeneous','heterogen|heterogeneous'].map((t,i)=>[label(t),i?t:'']))
  const size=field(tr('Diametru (mm)','Diameter (mm)'))
  size.inputMode='decimal';size.placeholder=tr('Opțional','Optional')
  const description=field(tr('Detalii suplimentare','Additional details'))
  const status=el('p',box,'','vxStatus')
  status.setAttribute('role','status')
  const out=el('textarea',el('label',box,tr('Text editabil','Editable text')))
  out.maxLength=2500;out.placeholder=tr('Completează câmpurile sau redactează direct…','Complete the fields or write here…')
  const actions=el('div',box,'','vxActions')
  button(actions,'reset',tr('Reformulează','Rebuild'),()=>generate(true))
  const copy=button(actions,'copy',tr('Copiază','Copy'),async()=>{
   try{await navigator.clipboard.writeText(out.value.trim());status.textContent=tr('Copiat','Copied')}
   catch{out.focus();out.select();status.textContent=tr('Copiază textul selectat.','Copy the selected text.')}
  })
  const insert=button(actions,'plus',tr('Adaugă în raport','Insert into report'),()=>{
   if(!voxiraReport.insert(study,+section.value,out.value))status.textContent=tr('Verifică lungimea textului și cazul activ.','Check text length and current study.')
  })
  insert.className='primary'
  let manual=false,stale=false,invalid=false
  function ready(){insert.disabled=copy.disabled=invalid||stale||!out.value.trim()}
  out.oninput=()=>{manual=!!out.value.trim();stale=false;status.textContent='';ready()}
  function generate(force=false){
   const value=size.value.trim().replace(',','.')
   const node=kind.value==='Ganglion|Lymph node'
   size.parentElement.firstChild.nodeValue=node?tr('Ax scurt (mm)','Short axis (mm)'):tr('Diametru (mm)','Diameter (mm)')
   const code=stations.find(x=>stationName(x)===anatomy.value.trim())?.code||''
   const structure=allIds.find(id=>nameOf(id)===anatomy.value.trim())
   const term=structure?normalize(names[structure].join(' ')):''
   const fixed=/^\d+R$/.test(code)||code==='PC'||/\b(right|rul|rml|rll)\b/.test(term)?1:/^\d+L$/.test(code)||code==='PA'||/\b(left|lul|lll)\b/.test(term)?2:0
   invalid=false;status.textContent=''
   if(value&&(!/^\d{1,4}(\.\d{1,3})?$/.test(value)||+value<=0)){
    status.textContent=tr('Diametru pozitiv în mm, maximum 3 zecimale.','Enter positive mm, up to 3 decimals.');invalid=true
   }else if(fixed&&+side.value&&+side.value!==fixed){
    status.textContent=tr('Verifică lateralitatea față de grupa selectată.','Check side against the selected group.');invalid=true
   }
   if(manual&&!force){
    stale=true
    if(!invalid)status.textContent=tr('Ai editat textul. Apasă Reformulează pentru a aplica modificările sau actualizează manual textul.','You edited the text. Rebuild to use new selections or update it manually.')
    ready();return
   }
   if(force&&manual&&!confirm(tr('Înlocuiești textul editat cu formularea din câmpuri?','Replace edited text with the field-based phrase?')))return
   manual=stale=false
   const location=anatomy.value.trim(),detail=description.value.trim()
   out.value=''
   if(!invalid&&kind.value&&location&&(kind.value!=='free'||detail)){
    const parts=[kind.value==='free'?location:label(kind.value)+' — '+location]
    if(+side.value&&!fixed)parts.push(nodeSides()[+side.value].toLowerCase())
    if(appearance.value)parts.push(tr('aspect '+label(appearance.value),label(appearance.value)+' appearance'))
    if(value)parts.push((node?tr('ax scurt de ','short axis '):tr('diametru de ','diameter '))+value.replace('.',tr(',','.'))+' mm')
    if(detail)parts.push(detail)
    out.value=parts.join(', ').replace(/[.]+$/,'')+'.'
   }
   ready()
  }
  for(const x of [kind,anatomy,side,appearance,size,description])x.oninput=()=>generate()
  generate()
 }
 function source(parent,title,url){
  const a=el('a',parent,title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
 }
 function thumbnail(parent,index,study=0){
  const card=cards[study][index]
  if(!card?.[5])return
  const img=el('img',parent);img.alt='';img.src='data:image/webp;base64,'+card[5]
 }
 function diameters(parent){
  const box=el('div',parent,'','vxDiameters')
  el('span',box,tr('Exercițiu 2D pentru nodul pulmonar. Introdu două diametre perpendiculare din același plan, la dimensiunea maximă.','2D pulmonary nodule exercise. Enter perpendicular diameters on the same image in the plane of greatest dimensions.'))
  const fields=[tr('Ax lung (mm)','Long axis (mm)'),tr('Ax scurt (mm)','Short axis (mm)')].map(t=>{
   const input=el('input',el('label',box,t));input.inputMode='decimal';input.maxLength=8;input.autocomplete='off'
   return input
  })
  const result=el('strong',box);result.setAttribute('aria-live','polite')
  box.oninput=()=>{
   const [a,b]=fields.map(x=>x.value.trim().replace(',','.'))
   result.textContent=''
   if(!a||!b)return
   if(![a,b].every(t=>/^\d{1,4}(\.\d{1,3})?$/.test(t)&&+t>0)||+a<+b){
    result.textContent=tr('Verifică valorile și ordinea axelor.','Check measurements and axis order.');return
   }
   const mean=(Math.round(+a*1000)+Math.round(+b*1000))/2000
   result.textContent=tr('Media ','Mean ')+String(mean).replace('.',tr(',','.'))+' mm → '+Math.round(mean)+' mm'
  }
 }
 // One list of every key, opened with "?".
 function keysSheet(){
  sheet(tr('Scurtături de tastatură','Keyboard shortcuts'))
  const dl=el('dl',modal,'','vxKeys')
  for(const [k,ro,enx] of [['1 · 2 · 3','Axial, coronal, sagital','Axial, coronal, sagittal'],['↑ ↓ ← →','Secțiunea anterioară / următoare','Previous / next slice'],['Space','Ascunde contururile cât ții apăsat','Hide outlines while held'],['Ctrl K','Caută orice','Search everything'],['/','Caută în listă','Search the list'],['G','Mergi la secțiune','Go to slice'],['B','Salvează vizualizarea','Save view'],['C','Compară','Compare'],['W','Spațiu de lucru','Workspace'],['F','Doar imaginea','Image only'],['R','Raport CT','CT report'],['O','Inventar oncologic','Oncology inventory'],['Esc','Închide sau revino','Close or go back'],['?','Această listă','This list']]){
   el('kbd',el('dt',dl),k);el('dd',dl,tr(ro,enx))
  }
 }
 document.addEventListener('keydown',e=>{
  if(e.key!=='?'||modal.open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input:not([type=range]),textarea,select,[contenteditable]'))return
  e.preventDefault();keysSheet()
 })
 // Four doors: anatomy, ultrasound (eco.html), cases (native.html) and report. Everything else sits on the page it belongs to.
 const pages={anatomy:['body','Anatomie','Anatomy'],eco:['probe','Ecografie','Ultrasound'],cases:['target','Cazuri','Cases'],report:['report','Raport','Report']}
 const parent={compare:'anatomy',reference:'report'}
 // Older links: ?hub=explore, nodes, learn, read.
 const moved={explore:'anatomy',nodes:'anatomy',learn:'anatomy',read:'home'}
 const pageName=v=>v==='compare'?tr('Comparații','Comparisons'):v==='reference'?tr('Fișe de referință','Reference cards'):pages[v]?tr(pages[v][1],pages[v][2]):tr('Acasă','Home')
 // The cases that open next to the atlas or fused with their PET (patho.js reads ?atlas and ?pet).
 const realCases=[
  ['liver','atlas','Metastaze hepatice|Liver metastases','Cinci leziuni, segmente Couinaud|Five lesions, Couinaud segments'],
  ['kidney','atlas','Masă renală solidă|Solid renal mass','Rinichiul stâng|Left kidney'],
  ['lung','atlas','Cancer pulmonar|Lung cancer','Masă perihilară stângă|Left perihilar mass'],
  ['lymphoma','pet','Limfom mediastinal|Mediastinal lymphoma','FDG · mediastin și axile|FDG · mediastinum and axillae'],
  ['lung','pet','Cancer pulmonar|Lung cancer','FDG · masă și stațiile 7 și 4L|FDG · mass and stations 7 and 4L'],
  ['psma','pet','Cancer de prostată|Prostate cancer','PSMA · ganglioni iliaci și retroperitoneali|PSMA · iliac and retroperitoneal nodes']
 ]
 const casesUrl=()=>'native.html?lang='+tr('ro','en')
 function hub(view='home'){
  view=moved[view]||view
  if(view==='cases'){location.href=casesUrl();return}
  if(view==='eco'){location.href='eco.html?lang='+tr('ro','en');return}
  if(!pages[view]&&!parent[view])view='home'
  const home=view==='home'
  sheet('Voxira')
  modal.addEventListener('close',()=>{document.title='Voxira · '+tr('Atlas CT','CT atlas')},{once:true})
  document.title='Voxira · '+(home?tr('Atlas 3D, CT, ecografie și cazuri oncologice','3D atlas, CT, ultrasound and oncology cases'):pageName(view))
  const root=el('div',modal,'','vxHub');root.dataset.view=view
  if(home)root.classList.add('vxHome')
  const bar=modal.querySelector('.sheetTitle')
  el('span',bar,'','vxVersion')
  const language=button(bar,'globe',lang?'RO':'EN',()=>{$('language').click();hub(view)})
  bar.querySelector('button').before(bar.querySelector('.vxVersion'),language)
  if(!home){
   const tabs=el('div',root,'','vxTabs')
   button(tabs,'left',tr('Acasă','Home'),()=>hub()).dataset.view='home'
   for(const [key,[iconName]] of Object.entries(pages)){
    const b=mark(button(tabs,iconName,pageName(key),()=>hub(key)),(parent[view]||view)===key)
    b.dataset.view=key
   }
  }
  const page=el('div',root,'','vxPage')
  const heading=(title,desc)=>{el('h2',page,title);if(desc)el('p',page,desc)}
  const go=fn=>{modal.close();showList(false);fn()}
  const p=current()
  const due=atlas=>{try{return vxExam.due().filter(k=>k.startsWith('atlas:')===atlas).length}catch{return 0}}
  // Heading with the choice between the two CTs.
  const studyHead=(title,desc)=>{
   const top=el('div',page,'','vxStart'),caption=el('div',top)
   el('h2',caption,title);el('small',caption,desc)
   const study=el('div',top,'','vxCases')
   study.setAttribute('role','group');study.setAttribute('aria-label',tr('Caz CT','CT case'))
   for(const i of studyIds){
    const b=mark(button(study,'',studyTitle(i),()=>{if(studyIndex()!==i){changeStudy(i);hub(view)}}),i===studyIndex())
    b.dataset.study=i;b.removeAttribute('aria-label');el('small',b,studies[i])
   }
  }
  const photoCard=(grid,cover,title,desc,note,fn)=>{
   const b=el('button',grid,'','vxCard'),media=el('div',b,'','vxPhoto')
   thumbnail(media,cover,studyIndex())
   const text=el('div',b);el('b',text,title);if(desc)el('span',text,desc);if(note)el('small',text,note)
   b.onclick=fn;return b
  }
  const realCards=how=>{
   const grid=el('div',page,'','vxCards vxThree vxReal')
   for(const [id,mode,title,desc] of realCases)if(mode===how){
    const b=el('a',grid,'','vxCard'),img=el('img',el('div',b,'','vxPhoto')),text=el('div',b)
    b.href=casesUrl()+'&case='+id+'&'+how+'=1';b.dataset.case=id
    img.src='patho/'+id+'/thumb.webp';img.alt='';img.width=img.height=240
    el('b',text,label(title));el('span',text,label(desc))
   }
  }
  if(home){
   el('p',page,tr('Anatomie CT, ecografie și citire oncologică. Alege ce vrei să faci.','CT anatomy, ultrasound and oncology reading. Choose what you want to do.'),'vxLead')
   if(p)button(page,'read',tr('Continuă · ','Continue · ')+modeName(p)+' · '+position(p),()=>begin(p)).className='vxContinue'
   const doors=el('div',page,'','vxDoors')
   for(const [key,cover,ro,en,n] of [
    ['anatomy','atlas3d/cover.webp','Atlas 3D al corpului, CT de referință pe regiuni, segmente și stații ganglionare','3D body atlas, reference CT by region, segments and nodal stations',due(true)],
    ['eco','home/eco.webp','Sondă virtuală pe un corp 3D: ferestre standard și exerciții','Virtual probe on a 3D body: standard windows and practice',0],
    ['cases','home/cases.webp','Cazuri reale cu leziuni conturate, citire fără indicii, examen și CT propriu','Real cases with outlined lesions, blind reading, exam and your own CT',due(false)],
    ['report','home/report.webp','Citire ghidată pas cu pas, raport, RECIST și fișe de referință','Step-by-step guided reading, report, RECIST and reference cards',0]
   ]){
    const b=el('button',doors,'','vxDoor');b.dataset.view=key
    const i=el('img',b);i.src=cover;i.alt='';i.width=640;i.height=360
    el('strong',b,pageName(key));el('span',b,tr(ro,en))
    if(n)el('small',b,n+tr(' de repetat azi',' due for review today'))
    b.onclick=()=>hub(key)
   }
   button(page,'search',tr('Caută o structură, o stație sau un criteriu…','Search a structure, a station or a criterion…'),finder).className='vxFind'
   const whole=vol.loaded===vol.hash.length,foot=el('div',page,'','vxActions')
   if('serviceWorker' in navigator)button(foot,whole?'check':'save',whole?tr('CT disponibil offline','CT available offline'):tr('Descarcă CT-ul pentru offline','Download the CT for offline use'),()=>{if(!whole){loadAll();message(tr('Se descarcă tot CT-ul…','Downloading the whole CT…'))}}).disabled=whole
   if(vxRefresh.touch||vxRefresh.installed)button(foot,'reset',tr('Reîncarcă pagina','Reload the page'),()=>location.reload())
   button(foot,'info',tr('Scurtături','Shortcuts'),keysSheet)
   button(foot,'book',tr('Despre Voxira','About Voxira'),()=>{location.href='about.html?lang='+tr('ro','en')})
   vxLocal.panel(page,()=>hub(view))
   el('small',page,tr('Doar educațional, fără validare clinică.','Teaching only, not clinically validated.'),'vxNote')
  }else if(view==='anatomy'){
   const body3=el('button',page,'','vxBody3');body3.onclick=()=>{location.href='atlas3d.html?lang='+tr('ro','en')};{const i=el('img',body3);i.src='atlas3d/cover.webp';i.alt='';i.width=800;i.height=420}
   {const d=el('div',body3);el('strong',d,tr('Atlas 3D al corpului','3D body atlas'));el('span',d,tr('Peste 1.700 de structuri, stații ganglionare, secțiuni și test','Over 1,700 structures, nodal stations, sections and a quiz'))}
   studyHead(tr('Alege regiunea','Choose a region'),tr('CT de referință cu structuri conturate','Reference CT with outlined structures'))
   const grid=el('div',page,'','vxCards vxThree')
   zones.forEach((zone,i)=>{photoCard(grid,plans[i].cover,txt(zone.slice(1,3)),'','',()=>go(()=>{leave();selectZone(i)})).dataset.zone=i})
   photoCard(grid,plans[5].cover,tr('Tot corpul','Whole body'),'','',()=>go(leave))
   el('h3',page,tr('Hărți','Maps'))
   const maps=el('div',page,'','vxActions')
   button(maps,'nodes',tr('Stații ganglionare','Nodal stations'),()=>go(()=>{rememberAtlas();openNodes()}))
   button(maps,'segments',tr('Segmente hepatice','Liver segments'),()=>go(()=>openFocus('liver')))
   button(maps,'segments',tr('Segmente pulmonare','Lung segments'),()=>go(()=>openFocus('lung')))
   button(maps,'duet',tr('Compară două stații','Compare two stations'),()=>vxPair())
   button(maps,'nodes',tr('Drenaj limfatic','Lymphatic drainage'),drainage)
   if(male)el('small',page,tr('Hărțile se deschid pe CT-ul feminin, s1380.','The maps open on the female CT, s1380.'),'vxMale')
   el('h3',page,tr('Test de anatomie','Anatomy quiz'))
   const tests=el('div',page,'','vxQuiz')
   for(const [i,z] of zones.entries()){
    const again=vxExam.due('atlas:'+i+':').length,b=button(tests,'',tr(z[1],z[2]),()=>startQuiz(i));b.dataset.region=z[0]
    b.removeAttribute('aria-label')
    el('small',b,again?again+tr(' de repetat',' to review'):quizRegions[i].filter(id=>items[id]).length+quizFacts[i].length+tr(' întrebări',' questions'))
    if(again)b.classList.add('due')
   }
   const actions=el('div',page,'','vxActions vxMore')
   button(actions,'duet',tr('Normal și patologic','Normal and abnormal'),()=>hub('compare'))
   button(actions,'layers',tr('Despre CT-urile de referință','About the reference CTs'),studyMenu)
  }else if(view==='report'){
   studyHead(tr('Citire ghidată','Guided reading'),tr('Pași de verificat și raport separat pentru fiecare examinare','Steps to check and a separate report for each exam'))
   const grid=el('div',page,'','vxCards vxThree')
   for(const plan of plans){
    const b=photoCard(grid,plan.cover,modeName(plan),label(plan.caption),stateFor(plan)?tr('Reia · ','Resume · ')+position(plan):plan.steps.length+tr(' pași',' steps'),()=>begin(plan))
    b.dataset.plan=plan.key
    if(p===plan)b.classList.add('active')
   }
   const write=el('div',page,'','vxActions')
   button(write,'report',tr('Deschide raportul CT','Open the CT report'),()=>voxiraReport.open(p?part(p).section:0)).className='primary'
   button(write,'side',tr('Spațiu de lucru','Workspace'),()=>go(()=>vxWork.show('path')))
   if(p)button(write,'check',tr('Progres','Progress')+' · '+position(p),()=>outline(p))
   el('h3',page,tr('Măsurători și criterii','Measurements and criteria'))
   const tools=el('div',page,'','vxActions')
   oncologyLink(tools)
   button(tools,'book','PET/CT · Deauville & PERCIST',()=>vxPet.open('criteria','report'))
   button(tools,'ruler',tr('Distanță și ROI','Length and ROI'),measureSheet)
   button(tools,'book',tr('Fișe de referință','Reference cards'),()=>hub('reference'))
  }else if(view==='reference'){
   heading(tr('Fișe de referință','Reference cards'),tr('Fișe de orientare și surse originale. Verifică ediția și criteriile complete înainte de utilizare. Fără încadrare automată.','Orientation cards and primary sources. Check editions and full criteria before use. No automatic classification.'))
   const tools=el('div',page,'','vxFilter')
   const search=el('input',tools)
   search.type='search';search.autocomplete='off'
   search.placeholder=tr('Caută ghid, organ sau criteriu…','Search by guideline, organ or criterion…')
   search.setAttribute('aria-label',search.placeholder)
   const scope=el('select',tools)
   scope.setAttribute('aria-label',tr('Domeniu','Topic'))
   const groups={
    all:[tr('Toate fișele','All references'),Object.keys(library)],
    ...(p?{here:[tr('Traseu activ','Active path'),p.refs]}:{}),
    chest:[tr('Torace','Chest'),['tnm','lung','fleischner','measure','variant']],
    abdomen:[tr('Abdomen','Abdomen'),['bosniak','liver','incidental']],
    onc:[tr('Oncologie','Oncology'),['recist','irecist','tnm','liver']],
    head:[tr('Cap și gât','Head & neck'),['brain','neck']],
    trauma:[tr('Traumă','Trauma'),['aast','trauma']]
   }
   for(const [id,[name]] of Object.entries(groups))scope.add(new Option(name,id))
   const list=el('div',page,'','vxRefs')
   const topics={renal:'bosniak',hila:'tnm',mediastinum:'tnm',cervical:'neck',follow:'irecist',targets:'recist',lungs:p?.key==='tap'?'recist':'fleischner',liver:'liver',pancreas:'incidental'}
   const related=p?topics[part(p).id]:null
   const keys=[...new Set([related,...(p?.refs||[]),...Object.keys(library)].filter(Boolean))]
   for(const key of keys){
    const item=library[key],d=el('details',list)
    d.dataset.topic=key
    const h=el('summary',d)
    el('b',h,item.name);el('span',h,label(item.topic))
    if(p?.refs.includes(key))d.className='vxRelated'
    if(key===keys[0])d.open=true
    el('p',d,label(item.limit))
    if(key==='measure')diameters(d)
    if(vxCriteria.keys.includes(key))button(d,'ruler',tr('Exercițiu interactiv','Interactive exercise'),()=>go(()=>vxWork.show('ref',key))).className='wxTry'
    const jumpTo={recist:'targets',irecist:'follow',tnm:'hila',lung:'lungs',fleischner:'lungs',bosniak:'renal',liver:'liver',aast:'liver',incidental:'pancreas',measure:'lungs',brain:'brain',neck:'cervical'}[key]
    const path=[p,...plans].find(plan=>plan?.steps.includes(jumpTo)&&plan.refs.includes(key))||plans.find(plan=>plan.steps.includes(jumpTo))
    if(path){
     const link=button(d,'right',modeName(path)+' · '+label(steps[jumpTo].title),()=>{
      if(!stateFor(path))routes[studyIndex()].set(path.key,{index:0,done:new Set()})
      activePlans[studyIndex()]=path
      showStep(path,path.steps.indexOf(jumpTo))
     })
     link.className='vxJump'
    }
    source(d,tr('Sursa','Source'),item.url)
    const article=examples.find(e=>e[0]===(key==='measure'?'fleischner':key)&&e[3]!==item.url)
    if(article)source(d,tr('Exemple ilustrate','Illustrated examples'),article[3])
   }
   const empty=el('p',page,tr('Nicio fișă găsită. Încearcă alt termen sau domeniu.','No matches. Try another term or topic.'))
   empty.hidden=true;empty.setAttribute('role','status')
   function filter(){
    const words=normalize(search.value).split(/\s+/).filter(Boolean)
    const match=[]
    for(const d of list.children){
     const key=d.dataset.topic,entry=library[key]
     const index=normalize([entry.name,entry.topic,entry.limit,key,...Object.values(groups).filter(g=>g[1].includes(key)).map(g=>g[0])].join(' '))
     d.hidden=!groups[scope.value][1].includes(key)||!words.every(w=>index.includes(w))
     if(!d.hidden)match.push(d)
    }
    empty.hidden=!!match.length
    if(match.length&&!match.some(d=>d.open))match[0].open=true
   }
   search.oninput=filter;scope.onchange=filter
  }else{
   heading(tr('Normal și patologic','Normal and abnormal'),tr('Cazul se deschide cu atlasul CT alături, la același nivel.','The case opens with the CT atlas next to it, at the same level.'))
   realCards('atlas')
   heading(tr('PET/CT · captare și CT','PET/CT · uptake and CT'),tr('Examinări reale, cu fuziune și SUV.','Real studies, with fusion and SUV.'))
   realCards('pet')
   const actions=el('div',page,'','vxActions')
   button(actions,'book',tr('Criterii FDG','FDG criteria'),()=>vxPet.open('criteria','compare'))
   button(actions,'report',tr('Raport PET/CT','PET/CT report'),()=>vxPet.open('report','compare'))
   heading(tr('Două persoane, același nivel','Two people, same level'),tr('CT-ul feminin și cel masculin din atlas. Linkurile duc la exemple ilustrate pe alte site-uri.','The female and the male CT of the atlas. The links lead to illustrated examples on other sites.'))
   for(const [,title,index,url] of examples){
    const row=el('div',page,'','vxLesson')
    const info=el('div',row);el('strong',info,label(title))
    source(info,tr('Exemple ilustrate','Illustrated examples'),url)
    for(const i of [0,2]){
     const card=el('button',row)
     thumbnail(card,index,i);el('small',card,studies[i]+' · '+(cards[i][index][4]+1))
     card.onclick=()=>go(()=>{if(i!==studyIndex())changeStudy(i);leave();jump(index)})
    }
   }
  }
 }
 // The restore payload is limited to pathway keys, indices and reviewed step IDs.
 const savedKey='voxira.paths.v1'
 // The module picker opens by itself only on the first visit; the wordmark and Read reopen it.
 function seen(){
  try{if(localStorage.getItem('voxira.seen'))return true;localStorage.setItem('voxira.seen','1')}catch{}
  return false
 }
 // Paths follow the same local-saving switch as notes and reports (persist.js).
 function storeProgress(){
  if(!window.vxLocal?.enabled())return
  try{
   const data={}
   for(const i of studyIds)data[studies[i]]=Object.fromEntries([...routes[i]].map(([key,v])=>[key,[v.index,[...v.done]]]))
   localStorage.setItem(savedKey,JSON.stringify(data))
  }catch{message(tr('Salvare indisponibilă','Storage unavailable'))}
 }
 try{
  const data=JSON.parse(localStorage.getItem(savedKey))
  if(data&&typeof data==='object'&&localStorage.getItem('voxira.local.off')!=='1'){
   for(const i of studyIds)for(const p of plans){
    const row=data[studies[i]]?.[p.key]
    const ok=n=>Number.isInteger(n)&&n>=0&&n<p.steps.length
    if(Array.isArray(row)&&ok(row[0])&&Array.isArray(row[1]))routes[i].set(p.key,{index:row[0],done:new Set(row[1].filter(ok))})
   }
  }
 }catch{}
 window.vxRead={library,plans,steps,current,part,stateFor,showStep,renderRail,begin,hub,pageName,leave,phrase,position,modeName}
 const setup=setupVoxira
 let initial=true,lastStudy=-1
 function install(){
  if(studyIndex()!==lastStudy){activePlans[studyIndex()]=null;lastStudy=studyIndex()}
  icons.read='M3 5h4v4H3zM3 15h4v4H3zM11 7h10M11 17h10M4 12h2'
  icons.home='M4 11l8-7 8 7v9h-5v-6H9v6H4z'
  const b=tool($('readTool'),'home',tr('Acasă','Home'))
  b.hidden=false;b.onclick=()=>hub();b.title=tr('Pagina de start','Start page')
  tool($('learnTool'),'target',tr('Cazuri','Cases')).onclick=()=>hub('cases')
  $('learnTool').title=tr('Cazuri reale, citire fără indicii și examen','Real cases, blind reading and exam')
  const home=$('wordmark')
  home.setAttribute('role','button');home.tabIndex=0;home.title=tr('Pagina de start','Start page')
  home.onclick=()=>hub()
  home.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();hub()}}
  const report=$('report'),standard=report.onclick
  report.onclick=()=>current()?voxiraReport.open(part(current()).section):standard()
  renderRail()
  if(initial){
   initial=false
   requestAnimationFrame(()=>{
    if(!modal.open&&param.has('oncology')&&!param.has('report')&&!param.has('pair')){
     if(param.get('read')==='tap')begin(plans.find(x=>x.key==='tap'))
     voxiraOncology.open(param.get('oncology')==='demo');return
    }
    const again=place&&plans.find(x=>x.key===place.get('read'))
    if(again)begin(again)
    if(!modal.open&&place?.has('hub')){hub(place.get('hub'));return}
    if(again)return
    if(modal.open||['pair','nod','report','at','module','region','case'].some(k=>param.has(k)))return
    if(param.has('pet')||param.has('compare')){
     if(['criteria','report'].includes(param.get('pet')))vxPet.open(param.get('pet'));else hub('compare')
     return
    }
    if(param.has('desk')){
     const plan=plans.find(x=>x.key===param.get('read'))
     if(plan)begin(plan)
     vxWork.show(param.get('desk'),param.get('tool'));return
    }
    const plan=plans.find(x=>x.key===param.get('read')),page=param.get('hub')
    if(plan)begin(plan)
    else if(page!=='off'&&(page||!seen()))hub(page||'home')
   })
  }
 }
 addEventListener('pagehide',()=>{try{
  if(!vol)return
  const p=new URLSearchParams(lang?{lang:'en'}:{}),open=modal.open&&modal.querySelector('.vxHub')
  if(nodal)p.set('nod',nodal.code)
  else if(!male&&['liver','lung'].includes(focusMode))p.set('module',focusMode)
  else for(const [k,v] of Object.entries({case:male?'male':'female',at:pos.join(),axis,win:windowId,layers:[...shown].join(),focus:picked}))p.set(k,v)
  if(current())p.set('read',current().key)
  if(open)p.set('hub',open.dataset.view)
  sessionStorage.setItem('voxira.place',p)
 }catch{}})
 setupVoxira=function(){setup();install()}
 if(vol)install()
})()
// 5.1: offline copy of the app and of the CT data already opened (see sw.js).
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
