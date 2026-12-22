'use strict'
// Scoped teaching aids. Each result depends on explicit eligibility checks.
const vxCriteria=(()=>{
 const keys=['fleischner','lung','measure','tnm','bosniak','liver','aast','recist','irecist']
 const sentences={
  tiny:['Sub 6 mm. În acest scenariu nu se indică urmărire de rutină.','Under 6 mm. No routine follow-up in this scenario.'],
  tinyHigh:['Sub 6 mm. CT opțional la 12 luni.','Under 6 mm. Optional CT at 12 months.'],
  medium:['6–8 mm. CT la 6–12 luni. Se poate lua în calcul CT la 18–24 luni.','6–8 mm. CT at 6–12 months. Consider CT at 18–24 months.'],
  mediumHigh:['6–8 mm. CT la 6–12 și 18–24 luni.','6–8 mm. CT at 6–12 and 18–24 months.'],
  large:['Peste 8 mm. Se pot considera CT, PET/CT sau prelevare tisulară în jurul a 3 luni.','Over 8 mm. Consider CT, PET/CT or tissue sampling around 3 months.']
 }
 const solid=(size,risk)=>size<6?risk?'tinyHigh':'tiny':size<=8?risk?'mediumHigh':'medium':'large'
 const baseline=n=>n<6?'2':n<8?'3':n<15?'4A':'4B'
 const lymph=(n1,n2,n3)=>n3?'N3':n2>=2?'N2b':n2===1?'N2a':n1?'N1':'N0'
 const depth=mm=>mm<10?'I':mm<=30?'II':'III'
 const renal=(wall,septa)=>wall==='nodule'?'IV':wall==='thick'?'III':wall==='minimal'||septa==='many'?'IIF':septa==='few'?'II':null
 const numeric=v=>/^\d{1,3}([.,]\d)?$/.test(v)&&parseFloat(v.replace(',','.'))>0?Math.round(Number(v.replace(',','.'))*10):null
 function mount(box,key,sizes=[]){
  const item=vxRead.library[key],t=s=>s.split('|')[lang]
  const link=(name,url)=>{const a=el('a',box,name+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
  const note=x=>el('p',box,t(x))
  el('strong',box,item.name)
  const required=[],checks=[]
  let output,run
  function select(title,options){
   const f=el('select',el('label',box,t(title)))
   f.add(new Option('—',''))
   for(const [k,v] of Object.entries(options))f.add(new Option(t(v),k))
   required.push(f);return ()=>f.value
  }
  function size(title){
   const f=el('input',el('label',box,t(title)));f.inputMode='decimal';f.placeholder='mm';f.maxLength=5;f.value=sizes.shift()??''
   required.push(f);return ()=>numeric(f.value.trim())
  }
  function check(text){
   const b=el('label',box,'','wxCheck'),c=el('input',b);c.type='checkbox'
   el('span',b,t(text));checks.push(c)
  }
  const yesno={yes:'Da|Yes',no:'Nu|No'}
  if(['recist','irecist'].includes(key)){
   el('p',box,t(item.limit))
   button(box,'target',tr('Deschide inventarul','Open inventory'),()=>voxiraOncology.open(false,key==='irecist')).className='primary'
  }else if(['lung','measure','fleischner'].includes(key)){
   const screening=key==='lung'
   if(screening)check('Screening la examinarea inițială. Nodul solid obișnuit, fără morfologie benignă specifică, suspiciune de infecție sau criterii suplimentare de suspiciune.|Baseline screening. Ordinary solid nodule without specific benign morphology, suspected infection or additional suspicious features.')
   if(key==='fleischner')check('Nodul solid unic incidental, ≥35 ani, fără cancer cunoscut sau suspectat, imunosupresie ori screening. Fără morfologie specială.|Single incidental solid nodule, age ≥35, no known or suspected cancer, immunosuppression or screening. No special morphology.')
   note('Exercițiu pe secțiuni subțiri. Două axe perpendiculare în același plan. Introdu maximum o zecimală.|Thin-section exercise. Two perpendicular axes in the same plane. Enter up to one decimal place.')
   const a=size('Ax lung · mm|Long axis · mm'),b=size('Ax scurt · mm|Short axis · mm')
   const risk=key==='fleischner'?select('Risc evaluat|Assessed risk',{low:'Scăzut|Low',high:'Crescut|High'}):null
   run=()=>{
    if(a()<b())return tr('Verifică ordinea axelor.','Check axis order.')
    const mean=(a()+b())/20,rounded=Math.round(mean)
    const result=tr('Media ','Mean ')+String(mean).replace('.',tr(',','.'))+' mm'
    if(a()>300)return result+' · '+tr('Peste 30 mm. În afara exercițiului.','Over 30 mm. Outside this exercise.')
    if(screening){
     const n=Math.round((a()+b())/2)/10
     return (mean===n?tr('Media ','Mean '):result+' → ')+n.toFixed(1).replace('.',tr(',','.'))+' mm · '+tr('criteriu de dimensiune pentru ','size criterion for ')+baseline(n)+tr('. Verifică leziunea cea mai suspectă și criteriile complete.','. Check the most suspicious lesion and full criteria.')
    }
    if(a()>100)return result+' · '+tr('Peste 10 mm pe axul lung. Documentează ambele axe și consultă ghidul complet.','Long axis over 10 mm. Document both axes and consult the full guide.')
    return result+(rounded===mean?'':' → '+rounded+' mm')+(risk?' · '+sentences[solid(rounded,risk()==='high')][lang]:'')
   }
  }else if(key==='tnm'){
   note('Cancer pulmonar · doar componenta N. Numără stațiile distincte, nu ganglionii. N3 are prioritate.|Lung cancer · N component only. Count distinct stations, not individual nodes. N3 takes priority.')
   check('Am evaluat stațiile regionale și partea tumorii primare. Afectarea este stabilită separat de dimensiune.|Regional nodes and primary side assessed. Involvement established independently of size.')
   const n1=select('Hilari sau intrapulmonari ipsilaterali afectați|Ipsilateral hilar or intrapulmonary involvement',yesno)
   const n2=select('Stații mediastinale ipsilaterale sau subcarinală afectate|Involved ipsilateral mediastinal or subcarinal stations',{'0':'0|0','1':'1|1','2':'≥2|≥2'})
   const n3=select('Mediastinali sau hilari contralaterali, scaleni ori supraclaviculari de orice parte afectați|Contralateral mediastinal or hilar, or either scalene or supraclavicular involvement',yesno)
   run=()=>tr('Exercițiu N · ','N exercise · ')+lymph(n1()==='yes',+n2(),n3()==='yes')+tr(' · fără grup de stadiu',' · no stage group')
  }else if(key==='bosniak'){
   note('Bosniak v2019 · numai perete, septuri și noduli. Evaluează cea mai suspectă componentă cu priză de contrast.|Bosniak v2019 · only wall, septa and nodules. Assess the most suspicious enhancing component.')
   check('Masă renală chistică, sub 25% țesut cu priză de contrast, protocol renal adecvat. Excluse infecția, inflamația, cauza vasculară, tumora solidă necrozată și sindroamele ereditare.|Cystic renal mass, under 25% enhancing tissue, adequate renal protocol. Infection, inflammation, vascular causes, necrotic solid mass and hereditary syndromes excluded.')
   const wall=select('Caracteristica dominantă cu priză|Dominant enhancing feature',{thin:'Netedă, ≤2 mm|Smooth, ≤2 mm',minimal:'Netedă, 3 mm|Smooth, 3 mm',thick:'≥4 mm grosime sau neregularitate fără nodul|≥4 mm thick or irregular without nodule',nodule:'Nodul cu priză de contrast|Enhancing nodule'})
   const septa=select('Septuri cu priză|Enhancing septa',{none:'0|0',few:'1–3|1–3',many:'≥4|≥4'})
   note('Proeminență convexă cu priză de contrast. Margini acute la orice dimensiune sau obtuze la ≥4 mm pentru nodul. Cu margini obtuze și ≤3 mm, neregularitate.|Enhancing convex protrusion. Acute margins at any size or obtuse margins at ≥4 mm indicate a nodule. Obtuse margins at ≤3 mm indicate irregularity.')
   run=()=>renal(wall(),septa())?tr('Criteriu morfologic pentru categoria ','Morphologic criterion for category ')+renal(wall(),septa())+tr('. Verifică toate celelalte caracteristici.','. Review all remaining features.'):tr('Aspect insuficient. Verifică conținutul, calcificările și omogenitatea.','Insufficient features. Review contents, calcifications and homogeneity.')
  }else if(key==='liver'){
   check('Adult eligibil LI-RADS, observație netratată, protocol multifazic adecvat. Excluse ciroza de cauză vasculară, fibroza hepatică congenitală, leziunea benignă, LR-M și tumora în venă.|Eligible adult, untreated observation, adequate multiphasic protocol. Vascular cirrhosis, congenital hepatic fibrosis, benign entity, LR-M and tumour in vein excluded.')
   note('Exercițiu limitat la criteriile majore LR-5. Verifică eligibilitatea, inclusiv ciroza, hepatita B cronică sau antecedentele de HCC, și fazele specifice contrastului.|LR-5 major feature exercise only. Check eligibility including cirrhosis, chronic hepatitis B or HCC history, and agent-specific phases.')
   const n=size('Diametru · mm|Diameter · mm')
   const art=select('Hipercaptare arterială non-periferică (nonrim APHE)|Nonrim arterial phase hyperenhancement',yesno)
   const wash=select('Washout non-periferic|Nonperipheral washout',yesno)
   const cap=select('Capsulă cu priză de contrast|Enhancing capsule',yesno)
   const growth=select('Creștere ≥50% în ≤6 luni|Growth ≥50% in ≤6 months',yesno)
   run=()=>art()==='yes'&&n()>=100&&(wash()==='yes'||growth()==='yes'||n()>=200&&cap()==='yes')?
    tr('Combinație de criterii majore compatibilă cu LR-5. Confirmă eligibilitatea și algoritmul complet.','Major feature pattern compatible with LR-5. Confirm eligibility and the complete algorithm.'):
    tr('Acest set nu îndeplinește pragul LR-5 evaluat aici. Continuă algoritmul complet.','This set does not meet the LR-5 threshold evaluated here. Continue the full algorithm.')
  }else if(key==='aast'){
   note('OIS splină · revizia 2018. Exercițiu limitat la profunzimea unei lacerații unice.|Spleen OIS · 2018 revision. Single laceration depth exercise only.')
   check('Fără leziuni multiple, hematom, afectare vasculară, sângerare activă, devascularizare sau fragmentare.|No multiple injuries, haematoma, vascular injury, active bleeding, devascularisation or shattering.')
   const d=size('Profunzime · mm|Depth · mm')
   run=()=>tr('Criteriu de profunzime · ','Depth criterion · ')+depth(d()/10)+tr('. Verifică separat celelalte criterii OIS.','. Check remaining OIS criteria separately.')
  }
  if(run){
   output=el('div',box,'','wxResult');output.setAttribute('role','status')
   const update=()=>{
    output.textContent=checks.some(x=>!x.checked)?tr('Verifică aplicabilitatea. Dacă există incertitudini, folosește ghidul complet.','Check applicability. If uncertain, use the full guide.'):
     required.some(x=>x.tagName==='INPUT'?!numeric(x.value.trim()):!x.value)?tr('Completează toate câmpurile. Dimensiuni pozitive în mm, maximum o zecimală.','Complete all fields. Positive mm, up to one decimal place.'):run()
   }
   for(const x of [...checks,...required])x.oninput=update
   update()
  }
  note('Doar exercițiu. Fără validare clinică sau transfer automat în raport.|Teaching only. No clinical validation or automatic report entry.')
  link(tr('Sursă și limite','Source and scope'),item.url)
  const more={tnm:'PMC12515044',liver:'PMC6677371',aast:'PMC11703699'}
  if(more[key])link(tr('Articol','Article'),'https://pmc.ncbi.nlm.nih.gov/articles/'+more[key]+'/')
 }
 return {keys,mount,solid,baseline,lymph,depth,renal,numeric}
})()
