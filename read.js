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
  exam('tap','CT oncologic TAP|Oncology CAP CT',2,'Localizări și comparații|Sites and comparisons','context targets lungs mediastinum hila liver pancreas renal bowel retro pelvic pelvisNodes bones follow summary','recist irecist tnm liver'),
  exam('angio','Angio-CT|CT angiography',7,'Traseu vascular de studiu|Vascular anatomy review','context arterial arch thoracic abdominal iliac variant summary','variant'),
  exam('trauma','CT politraumă|Trauma CT',13,'Verificare sistematică|Systematic review','context critical brain skull spine lungs mediastinum liver pancreas renal bowel pelvic hip bones review summary','aast trauma')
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
 step('arterial',2,null,'Acoperire și opacifiere|Coverage and opacification','Identifică faza și limitele opacifierii. Aceste volume de studiu nu sunt serii angio-CT dedicate.|Identify phase and opacification limits. These teaching volumes are not dedicated CTA acquisitions.')
 step('arch',1,7,'Arc aortic și ramuri|Aortic arch and branches','Urmărește originea și traseul vaselor supra-aortice.|Trace the origins and course of supra-aortic vessels.',4)
 step('thoracic',2,1,'Aortă toracică|Thoracic aorta','Urmărește aorta ascendentă, arcul și aorta descendentă în mai multe planuri.|Follow ascending aorta, arch and descending aorta in multiple planes.',4)
 step('abdominal',3,12,'Aortă abdominală|Abdominal aorta','Urmărește aorta până la bifurcație și identifică ramurile vizibile.|Trace the aorta to its bifurcation and identify visible branches.',4)
 step('variant',2,7,'Variante de ramificare|Branching variants','Compară originile vasculare cu exemplele publicate. Nu presupune prezența unei variante.|Compare vessel origins with published examples. Do not assume a variant is present.',4)
 step('critical',0,null,'Evaluare inițială|Initial review','Reia acoperirea și limitele seriilor. Exercițiu de anatomie, fără evaluare de urgență sau protocol de triaj.|Review coverage and limitations. Anatomy exercise only, not for emergency assessment or triage.')
 step('bones',6,13,'Schelet și părți moi|Skeleton and soft tissues','Parcurge coloana, centurile, peretele toracoabdominal și țesuturile moi vizibile.|Review spine, girdles, chest and abdominal walls and visible soft tissues.',3)
 step('review',7,null,'A doua parcurgere|Second review','Reia zonele de tranziție și elementele rămase neexaminate. Verifică limitele de acoperire.|Revisit transition zones and outstanding items. Check coverage limits.')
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
 rail.hidden=true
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
  if(s.id==='summary'||s.id==='follow'||s.id==='review')anchor=null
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
 const pathoCases=[
  ['lung','Cancer pulmonar și ganglioni','Lung cancer and nodes','Stațiile 7 și 4L · TNM 9','Stations 7 and 4L · TNM 9'],
  ['lymphoma','Limfom mediastinal','Mediastinal lymphoma','Lugano · boală voluminoasă','Lugano · bulky disease'],
  ['liver','Metastaze hepatice','Liver metastases','Couinaud · RECIST 1.1','Couinaud · RECIST 1.1'],
  ['kidney','Masă renală','Renal mass','Stadiu T · scor RENAL','T stage · RENAL score']
 ]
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
 function hub(view='read'){
  sheet('Voxira')
  const root=el('div',modal,'','vxHub')
  const bar=modal.querySelector('.sheetTitle')
  el('small',bar,view==='read'?'':caseId(),'vxVersion')
  const language=button(bar,'globe',lang?'RO':'EN',()=>{$('language').click();hub(view)})
  bar.querySelector('button').before(bar.querySelector('.vxVersion'),language)
  const tabs=el('div',root,'','vxTabs')
  for(const [key,iconName,title] of [['explore','body',tr('Explorează','Explore')],['read','read',tr('Citire','Read')],['nodes','nodes',tr('Ganglioni','Nodes')],['reference','book',tr('Referințe','Reference')],['learn','school',tr('Învață','Learn')]]){
   const b=mark(button(tabs,iconName,title,()=>hub(key)),view===key)
   b.dataset.view=key
  }
  const page=el('div',root,'','vxPage')
  const heading=(title,desc)=>{el('h2',page,title);el('p',page,desc)}
  const go=fn=>{modal.close();showList(false);fn()}
  const p=current()
  if(view==='read'){
   // 5.2: the three things people come for, before the long lists.
   const paths=el('div',page,'','vxPaths')
   if(p)button(paths,'read',tr('Continuă · ','Continue · ')+modeName(p)+' · '+position(p),()=>begin(p)).className='primary'
   button(paths,'target',tr('Cazuri cu patologie','Pathology cases'),()=>caseHead.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}))
   button(paths,'school',tr('Examen · 10 întrebări','Exam · 10 questions'),()=>{location.href='native.html?exam=1&lang='+tr('ro','en')})
   const top=el('div',page,'','vxStart')
   const caption=el('div',top)
   el('h2',caption,tr('Alege examinarea','Choose an exam'))
   el('small',caption,tr('Cap–pelvis · pas de 1,5 mm · rapoarte separate','Head to pelvis · 1.5 mm spacing · separate reports'))
   const study=el('div',top,'','vxCases')
   study.setAttribute('role','group');study.setAttribute('aria-label',tr('Caz CT','CT case'))
   for(const i of studyIds){
    const b=mark(button(study,'',studyTitle(i),()=>{if(studyIndex()!==i){changeStudy(i);hub(view)}}),i===studyIndex())
    b.dataset.study=i;b.removeAttribute('aria-label');el('small',b,studies[i])
   }
   if(male)el('small',page,tr('Segmentele detaliate și harta ganglionară sunt disponibile pe s1380.','Detailed segments and the nodal map are on s1380.'),'vxMale')
   const grid=el('div',page,'','vxCards')
   for(const plan of plans){
    const b=el('button',grid,'','vxCard')
    b.dataset.plan=plan.key
    const media=el('div',b,'','vxPhoto')
    thumbnail(media,plan.cover,studyIndex())
    const body=el('div',b)
    el('b',body,modeName(plan));el('span',body,label(plan.caption))
    el('small',body,stateFor(plan)?tr('Reia · ','Resume · ')+position(plan):plan.steps.length+tr(' pași',' steps'))
    b.insertAdjacentHTML('beforeend',icon('right',16))
    b.onclick=()=>begin(plan)
    if(p===plan)b.classList.add('active')
   }
   // 5.1: real pathology cases sit on the start page, not only under Learn.
   const caseHead=el('div',page,'','vxStart')
   const caseCaption=el('div',caseHead)
   el('h2',caseCaption,tr('Cazuri cu patologie','Pathology cases'))
   el('small',caseCaption,tr('CT reale · leziuni conturate · întrebări și raport model','Real CTs · outlined lesions · questions and model report'))
   let dueNow=0
   try{const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);dueNow=Object.values(JSON.parse(localStorage.getItem('voxira.review.v1'))||{}).filter(r=>r.due<=day).length}catch{}
   if(dueNow){const a=el('a',caseHead,dueNow+tr(' de repetat azi',' due for review today'),'vxDue');a.href='native.html?lang='+tr('ro','en')}
   const caseGrid=el('div',page,'','vxCards')
   for(const [id,ro,en,dro,den] of pathoCases){
    const b=el('button',caseGrid,'','vxCard')
    b.dataset.case=id
    const media=el('div',b,'','vxPhoto')
    const img=el('img',media);img.alt='';img.loading='lazy';img.src='patho/'+id+'/thumb.webp'
    const body=el('div',b)
    el('b',body,tr(ro,en));el('span',body,tr(dro,den))
    const done=localStorage.getItem('voxira.case.'+id)
    el('small',body,done?tr('Rezolvat · ','Solved · ')+done:tr('Caz real · CT','Real case · CT'))
    b.insertAdjacentHTML('beforeend',icon('right',16))
    b.onclick=()=>{location.href='native.html?case='+id+'&lang='+tr('ro','en')}
   }
   const actions=el('div',page,'','vxActions')
   // 5.0: PET/CT and comparisons live in Learn, high-resolution CT in Explore, RECIST in Reference.
   button(actions,'side',tr('Spațiu de lucru','Workspace'),()=>go(()=>vxWork.show('path'))).className='primary'
   button(actions,'atlas',tr('Explorare liberă','Free exploration'),()=>go(leave))
   if(p)button(actions,'check',tr('Progres','Progress')+' · '+position(p),()=>outline(p))
   button(actions,'report',tr('Raport CT','CT report'),()=>voxiraReport.open(p?part(p).section:0))
   button(actions,'info',tr('Scurtături','Shortcuts'),keysSheet)
   vxLocal.panel(page,()=>hub(view))
   el('small',page,tr('Exerciții pe cazuri de studiu, fără validare clinică. Angio-CT și politraumă nu au achiziții dedicate.','Teaching cases only, not clinically validated. No dedicated CTA or trauma acquisitions.'),'vxNote')
  }else if(view==='explore'){
   heading(tr('Explorează anatomia','Explore anatomy'),tr('Deschide o regiune în cazul activ sau alege un alt CT.','Open a region in the active study or choose another CT.'))
   const grid=el('div',page,'','vxCards')
   zones.forEach((zone,i)=>{
    const b=button(grid,'target',txt(zone.slice(1,3)),()=>go(()=>{leave();selectZone(i)}))
    b.className='vxOption'
   })
   const actions=el('div',page,'','vxActions')
   button(actions,'stack',tr('CT propriu (DICOM / NIfTI) · local','Your own CT (DICOM / NIfTI) · local'),()=>window.open('native.html?lang='+tr('ro','en'),'_blank','noopener,noreferrer')).className='primary'
   button(actions,'layers',tr('Cazuri și acoperire','Cases and coverage'),studyMenu)
   button(actions,'search',tr('Caută în atlas','Search atlas'),finder)
   button(actions,'ruler',tr('Măsoară','Measure'),measureSheet)
  }else if(view==='nodes'){
   heading(tr('Grupe ganglionare','Nodal groups'),tr('58 de grupe pe s1380. Comparațiile folosesc repere și teritorii estimative, fără detecție sau stadializare.','58 groups on s1380. Comparisons use approximate landmarks and regions, without detection or staging.'))
   const grid=el('div',page,'','vxCards')
   for(const [a,b] of [['4R','10R'],['4L','5'],['IIa','IIb'],['7','8'],['PA','AC'],['IE','OB']]){
    const link=el('a',grid,a+'  /  '+b+'   ↗','vxOption')
    link.href='?pair='+a+','+b+'&lang='+tr('ro','en');link.target='_blank';link.rel='noopener'
   }
   const actions=el('div',page,'','vxActions')
   button(actions,'nodes',tr('Deschide harta','Open map'),()=>go(()=>{rememberAtlas();openNodes()}))
   button(actions,'duet',tr('Compară','Compare'),()=>$('pairTool').click())
   button(actions,'report',tr('Sistem limfatic','Lymphatic system'),()=>voxiraReport.open(5))
  }else if(view==='reference'){
   heading(tr('Referințe','Reference'),tr('Fișe de orientare și surse originale. Verifică ediția și criteriile complete înainte de utilizare. Fără încadrare automată.','Orientation cards and primary sources. Check editions and full criteria before use. No automatic classification.'))
   const actions=el('div',page,'','vxActions')
   oncologyLink(actions)
   button(actions,'book','PET/CT · Deauville & PERCIST',()=>vxPet.open('criteria','reference'))
   button(actions,'ruler',tr('Distanță și ROI','Length and ROI'),measureSheet)
   button(actions,'duet',tr('Stații ganglionare','Nodal stations'),()=>$('pairTool').click())
   if(p)button(actions,'read',modeName(p),()=>outline(p))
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
   const topics={renal:'bosniak',hila:'tnm',mediastinum:'tnm',cervical:'neck',follow:'irecist',targets:'recist',variant:'variant',lungs:p?.key==='tap'?'recist':'fleischner',liver:p?.key==='trauma'?'aast':'liver',pancreas:p?.key==='trauma'?'aast':'incidental'}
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
    const jumpTo={recist:'targets',irecist:'follow',tnm:'hila',lung:'lungs',fleischner:'lungs',bosniak:'renal',liver:'liver',aast:'critical',incidental:'pancreas',measure:'lungs',trauma:'critical',brain:'brain',neck:'cervical',variant:'variant'}[key]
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
   // 5.0: the quiz and guides left the side rail, so they lead this page.
   const actions=el('div',page,'','vxActions')
   button(actions,'school',tr('Test pe regiunea activă','Quiz on current region'),()=>{modal.close();startQuiz()}).className='primary'
   button(actions,'book',tr('Ghiduri','Guides'),()=>$('guides').click())
   button(actions,'stack',tr('Cazuri cu patologie · plămân, ficat, limfom, rinichi','Pathology cases · lung, liver, lymphoma, kidney'),()=>window.open('native.html?lang='+tr('ro','en'),'_blank','noopener,noreferrer'))
   vxPet.links(actions,'learn')
   window.vxCases?.mount(page)
   heading(tr('Repere și exemple','Landmarks and examples'),tr('Compară două persoane la repere similare. Miniaturile nu sunt înregistrate anatomic și nu reprezintă un standard de normalitate. Variantele și patologia se deschid la sursa externă.','Compare two people at similar landmarks. Thumbnails are not anatomically registered or certified normal. Variants and pathology open at the external source.'))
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
 window.vxRead={library,plans,steps,current,part,stateFor,showStep,renderRail,begin,hub,leave,phrase,position,modeName}
 const setup=setupVoxira
 let initial=true,lastStudy=-1
 function install(){
  if(studyIndex()!==lastStudy){activePlans[studyIndex()]=null;lastStudy=studyIndex()}
  icons.read='M3 5h4v4H3zM3 15h4v4H3zM11 7h10M11 17h10M4 12h2'
  const b=tool($('readTool'),'read',tr('Citire','Read'))
  b.hidden=false;b.onclick=()=>hub();b.title=tr('Trasee și module','Paths and modules')
  tool($('learnTool'),'school',tr('Învață','Learn')).onclick=()=>hub('learn')
  $('learnTool').title=tr('Teste, ghiduri, PET/CT și comparații','Quizzes, guides, PET/CT and comparisons')
  const home=$('wordmark')
  home.setAttribute('role','button');home.tabIndex=0;home.title=tr('Module Voxira','Voxira modules')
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
    if(modal.open||['pair','nod','report','at','module','region','case'].some(k=>param.has(k)))return
    if(param.has('pet')||param.has('compare')){
     vxPet.open(param.get('compare')||param.get('pet'));return
    }
    if(param.has('desk')){
     const plan=plans.find(x=>x.key===param.get('read'))
     if(plan)begin(plan)
     vxWork.show(param.get('desk'),param.get('tool'));return
    }
    const plan=plans.find(x=>x.key===param.get('read')),page=param.get('hub')
    if(plan)begin(plan)
    else if(page!=='off'&&(page||!seen()))hub(['explore','nodes','learn','reference'].includes(page)?page:'read')
   })
  }
 }
 setupVoxira=function(){setup();install()}
 if(vol)install()
})()
// 5.1: offline copy of the app and of the CT data already opened (see sw.js).
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
