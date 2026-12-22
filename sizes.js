'use strict'
// Voxira · size thresholds for a ruler measurement. Shared by the atlas (index.html) and the MPR page (native.html).
// It only shows which size band a value falls in. The reader decides what was measured, on which axis, and the category.
// Values and edges are in tenths of a millimetre, so a value shown as 15,0 mm is compared as exactly 15,0.
const vxSizes=(()=>{
 // Edges: ['<',n] = below n, ['≤',n] = up to and including n. The last band has no edge.
 const rules={
  recistNode:{name:'RECIST 1.1 · ganglion la examinarea inițială|RECIST 1.1 · node at baseline',edges:[['<',100],['<',150]],
   bands:['Nepatologic|Non-pathological','Patologic, non-țintă|Pathological, non-target','Poate fi țintă|Can be a target'],
   note:'Ax scurt, în plan axial. Mărimea nu dovedește și nu exclude afectarea.|Short axis, axial plane. Size neither proves nor excludes involvement.',url:'https://recist.eortc.org/'},
  recist:{name:'RECIST 1.1 · leziune la examinarea inițială|RECIST 1.1 · lesion at baseline',edges:[['<',100]],
   bands:['Nemăsurabilă|Non-measurable','Măsurabilă|Measurable'],
   note:'Ax lung, în plan axial, secțiuni de cel mult 5 mm. La secțiuni mai groase, pragul este de două ori grosimea.|Long axis, axial plane, slices of 5 mm or less. With thicker slices, the threshold is twice the slice thickness.',url:'https://recist.eortc.org/'},
  luganoNode:{name:'Lugano 2014 · ganglion|Lugano 2014 · node',edges:[['≤',150]],
   bands:['Nemăsurabil|Not measurable','Măsurabil|Measurable'],
   note:'Ax lung, în plan axial.|Long axis, axial plane.',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4979083/'},
  luganoBulk:{name:'Lugano 2014 · masă bulky, limfom Hodgkin|Lugano 2014 · bulky mass, Hodgkin lymphoma',edges:[['<',1000]],
   bands:['Sub pragul de mărime|Below the size threshold','Bulky|Bulky'],
   note:'Contează și raportul: peste o treime din diametrul transtoracic. La alte limfoame pragul diferă.|The ratio also counts: over one third of the transthoracic diameter. Other lymphomas use other thresholds.',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4979083/'},
  luganoExtra:{name:'Lugano 2014 · leziune extraganglionară|Lugano 2014 · extranodal lesion',edges:[['≤',100]],
   bands:['Nemăsurabilă|Not measurable','Măsurabilă|Measurable'],
   note:'Ax lung, în plan axial.|Long axis, axial plane.',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4979083/'},
  fleischner:{name:'Fleischner 2017 · nodul solid unic, incidental|Fleischner 2017 · single solid nodule, incidental',form:'fleischner',whole:true,edges:[['<',60],['≤',80]],
   bands:['Mic|Small','Intermediar|Intermediate','Mare|Large'],
   note:'Media axelor, rotunjită la milimetru. Doar de la 35 de ani, fără cancer cunoscut sau imunosupresie. Conduita depinde și de risc.|Mean of the axes, rounded to a millimetre. Age 35 or over only, no known cancer or immunosuppression. Management also depends on risk.',url:'https://pubmed.ncbi.nlm.nih.gov/28240562/'},
  lungrads:{name:'Lung-RADS v2022 · nodul solid, prima examinare de screening|Lung-RADS v2022 · solid nodule, baseline screening',form:'lung',edges:[['<',60],['<',80],['<',150]],
   bands:['2|2','3|3','4A|4A','4B|4B'],
   note:'Media axelor, cu o zecimală. Doar în programul de screening.|Mean of the axes, one decimal. Screening programme only.',url:'https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Reporting-and-Data-Systems/Lung-RADS'},
  lungT:{name:'Plămân · T după mărime, TNM 9|Lung · T by size, TNM 9',edges:[['≤',100],['≤',200],['≤',300],['≤',400],['≤',500],['≤',700]],
   bands:['T1a','T1b','T1c','T2a','T2b','T3','T4'],
   note:'Diametrul maxim, în orice plan. La leziunile subsolide, doar componenta solidă. Invazia, atelectazia sau alți noduli pot ridica T.|Largest diameter, any plane. In subsolid lesions, the solid part only. Invasion, atelectasis or other nodules can raise T.',url:'https://www.iaslc.org/research-education/publications-resources-guidelines/staging-cards-thoracic-oncology-9th-edition'},
  kidneyT:{name:'Rinichi · T după mărime, TNM 8|Kidney · T by size, TNM 8',edges:[['≤',400],['≤',700],['≤',1000]],
   bands:['T1a','T1b','T2a','T2b'],
   note:'Diametrul maxim, doar dacă tumora este limitată la rinichi. Extensia în grăsime sau vene înseamnă cel puțin T3a.|Largest diameter, only if the tumour is limited to the kidney. Extension into fat or veins means at least T3a.',url:'https://uroweb.org/guidelines/renal-cell-carcinoma/chapter/staging-and-classification-systems'},
  renalR:{name:'Scor R.E.N.A.L. · componenta R|R.E.N.A.L. score · R component',edges:[['≤',400],['<',700]],
   bands:['1 punct|1 point','2 puncte|2 points','3 puncte|3 points'],
   note:'Diametrul maxim. Celelalte patru componente se evaluează separat.|Largest diameter. The other four components are assessed separately.',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3124570/'},
  pancreasT:{name:'Pancreas · T după mărime, TNM 8|Pancreas · T by size, TNM 8',edges:[['≤',200],['≤',400]],
   bands:['T1','T2','T3'],
   note:'Adenocarcinom, diametrul maxim. Afectarea trunchiului celiac, a arterei mezenterice superioare sau a arterei hepatice comune înseamnă T4 la orice mărime.|Adenocarcinoma, largest diameter. Involvement of the coeliac axis, superior mesenteric or common hepatic artery means T4 at any size.',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5527751/'},
  lirads:{name:'LI-RADS v2018 · criteriul de mărime|LI-RADS v2018 · size criterion',form:'liver',edges:[['<',100],['<',200]],
   bands:['LR-5 exclus|LR-5 excluded','LR-5 posibil|LR-5 possible','LR-5 posibil, contează și capsula|LR-5 possible, capsule also counts'],
   note:'Doar la risc de carcinom hepatocelular și cu protocol multifazic. LR-5 cere hipercaptare arterială non-periferică și criterii suplimentare.|Only in patients at risk of hepatocellular carcinoma, with a multiphasic protocol. LR-5 requires nonrim arterial hyperenhancement and additional features.',url:'https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Reporting-and-Data-Systems/LI-RADS'},
  thyroidYoung:{name:'ACR 2015 · sub 35 de ani|ACR 2015 · under 35 years',edges:[['<',100]],
   bands:['Fără ecografie doar pentru mărime|No ultrasound for size alone','Ecografie tiroidiană|Thyroid ultrasound'],note:'',url:''},
  thyroid:{name:'ACR 2015 · de la 35 de ani|ACR 2015 · 35 years and over',edges:[['<',150]],
   bands:['Fără ecografie doar pentru mărime|No ultrasound for size alone','Ecografie tiroidiană|Thyroid ultrasound'],
   note:'Nodul incidental la CT, la un pacient fără speranță de viață limitată. Semnele suspecte, de exemplu ganglionii patologici, cer ecografie la orice mărime.|Incidental nodule on CT, in a patient without limited life expectancy. Suspicious features, such as abnormal nodes, call for ultrasound at any size.',url:'https://pubmed.ncbi.nlm.nih.gov/25456025/'}
 }
 const kinds={
  nodeShort:['Ganglion · ax scurt|Node · short axis','recistNode'],
  nodeLong:['Ganglion sau masă în limfom · ax lung|Node or mass in lymphoma · long axis','luganoNode luganoBulk'],
  extranodal:['Leziune extraganglionară în limfom · ax lung|Extranodal lesion in lymphoma · long axis','luganoExtra'],
  nodule:['Nodul pulmonar solid|Solid lung nodule','fleischner lungrads'],
  lung:['Tumoră pulmonară|Lung tumour','lungT recist'],
  liver:['Observație hepatică, risc de HCC|Liver observation, HCC risk','lirads'],
  kidney:['Tumoră renală solidă|Solid renal tumour','kidneyT renalR'],
  pancreas:['Tumoră pancreatică|Pancreatic tumour','pancreasT recist'],
  thyroid:['Nodul tiroidian incidental|Incidental thyroid nodule','thyroidYoung thyroid'],
  other:['Altă leziune, de exemplu metastază · ax lung|Other lesion, such as a metastasis · long axis','recist']
 }
 const tenths=mm=>Math.round(mm*10)
 // Accepts what people type: 7, 7.9, 7,9. Returns tenths or null.
 const parse=v=>/^\d{1,3}([.,]\d)?$/.test(v)&&+v.replace(',','.')>0?tenths(+v.replace(',','.')):null
 const band=(rule,n)=>{const i=rule.edges.findIndex(([op,e])=>op==='<'?n<e:n<=e);return i<0?rule.edges.length:i}
 const near=(rule,n)=>rule.edges.find(([,e])=>Math.abs(n-e)<=10)
 function judge(key,n){const rule=rules[key],v=rule.whole?Math.round(n/10)*10:n;return {value:v,band:band(rule,v),near:near(rule,n)?.[1]??null}}
 const num=(n,lang)=>(n/10).toFixed(n%10?1:0).replace('.',lang?'.':',')
 function range(rule,i,lang){
  const lo=rule.edges[i-1],hi=rule.edges[i],f=n=>num(n,lang)
  if(!lo)return hi[0]+' '+f(hi[1])
  const from=lo[0]==='<'?'≥ ':'> '
  return hi?from+f(lo[1])+(lang?' and ':' și ')+hi[0]+' '+f(hi[1]):from+f(lo[1])
 }
 // o: mm, before (previous measurement, mm), kind (suggested, may be ''), lang 0/1, form(key,[long,short]) opens a prefilled exercise.
 function mount(box,o){
  const lang=o.lang,t=s=>{const p=s.split('|');return p[lang]??p[0]},make=(tag,p,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;p.append(e);return e}
  const root=make('div',box,'','vz'),main=tenths(o.mm)
  const label=make('label',root,t('Ce ai măsurat?|What did you measure?')),pick=make('select',label)
  pick.add(new Option(t('Alege…|Choose…'),''));for(const [k,v] of Object.entries(kinds))pick.add(new Option(t(v[0]),k))
  const second=make('div',root,'','vzSecond'),out=make('div',root,'','vzOut');out.setAttribute('role','status')
  let axis=null
  function pair(){
   second.replaceChildren();second.hidden=pick.value!=='nodule';axis=null
   if(second.hidden)return
   const l=make('label',second,t('Axa perpendiculară, în același plan · mm|Perpendicular axis, same plane · mm')),f=make('input',l)
   f.inputMode='decimal';f.maxLength=5;f.oninput=()=>{axis=parse(f.value.trim());draw()}
   if(o.before){const b=make('button',second,t('Folosește măsurătoarea anterioară · |Use the previous measurement · ')+num(tenths(o.before),lang)+' mm');b.type='button';b.onclick=()=>{f.value=num(tenths(o.before),lang);f.oninput()}}
  }
  function draw(){
   out.replaceChildren();const kind=kinds[pick.value];if(!kind)return
   let n=main
   if(pick.value==='nodule'){
    if(!axis){make('p',out,t('Criteriile pentru noduli folosesc media a două axe perpendiculare.|Nodule criteria use the mean of two perpendicular axes.'));return}
    n=Math.round((main+axis)/2)
    make('p',out,t('Media: |Mean: ')+num(n,lang)+' mm','vzMean')
    if(Math.max(main,axis)>300){make('p',out,t('Peste 30 mm nu mai este nodul. Alege „Tumoră pulmonară”.|Over 30 mm is no longer a nodule. Choose “Lung tumour”.'));return}
   }
   for(const key of kind[1].split(' ')){
    const rule=rules[key],r=judge(key,n),card=make('section',out,'','vzRule')
    make('strong',card,t(rule.name))
    const list=make('ul',card)
    rule.bands.forEach((b,i)=>{
     const li=make('li',list);make('b',li,t(b));make('span',li,range(rule,i,lang)+' mm')
     if(i===r.band){li.className='on';li.setAttribute('aria-current','true');li.append(make('em',li,num(r.value,lang)+' mm'))}
    })
    if(r.near!=null)make('p',card,t('Foarte aproape de pragul de |Very close to the threshold of ')+num(r.near,lang)+t(' mm. Repetă măsurătoarea.| mm. Repeat the measurement.'),'vzNear')
    if(rule.note)make('p',card,t(rule.note))
    const foot=make('div',card,'','vzFoot')
    if(rule.form&&o.form){const b=make('button',foot,t('Continuă cu celelalte criterii|Continue with the other criteria'));b.type='button';b.onclick=()=>o.form(rule.form,pick.value==='nodule'?[Math.max(main,axis),Math.min(main,axis)].map(x=>num(x,lang)):[num(main,lang)])}
    if(rule.url){const a=make('a',foot,t('Sursă|Source')+' ↗');a.href=rule.url;a.target='_blank';a.rel='noopener noreferrer'}
    if(!foot.childNodes.length)foot.remove()
   }
   make('p',out,t('Doar mărimea, în scop educațional. Încadrarea finală îți aparține.|Size only, for teaching. The final category is yours.'),'vzEnd')
  }
  const choose=k=>{pick.value=k in kinds?k:'';pair();draw()}
  pick.onchange=()=>choose(pick.value);choose(o.kind||'')
  return {choose}
 }
 return Object.freeze({rules,kinds,judge,range,parse,mount})
})()
