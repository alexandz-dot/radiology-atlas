'use strict'
// Voxira · teaching cases with real pathology (open CC BY data from NCI Imaging Data Commons).
// Each case: patho/<id>/case.json, ct.nii.gz and labels.nii.gz on the same grid.
;(()=>{
const $=id=>document.getElementById(id),en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a
const L=x=>x&&typeof x==='object'?(en?x.en:x.ro)??x.ro:x??''
const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e}
const LIST=['lung','lymphoma','liver','kidney']
let index=[],current=null,labels=null,state=null
const panel=$('casePanel')

async function json(url){const r=await fetch(url,{credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
async function volume(url){
 const r=await fetch(url,{credentials:'omit'})
 if(!r.ok)throw Error('HTTP '+r.status)
 return vxMPR.parse(await vxMPR.unpack(await r.blob()))
}
const rgb=hex=>{const n=parseInt(hex.slice(1),16);return (n>>16&255)|(n&0xff00)|(n&255)<<16}

async function cards(){
 const box=$('cases');if(!box)return
 el('h2',box,t('Cazuri cu patologie reală','Real pathology cases'))
 el('p',box,t('CT-uri publice cu leziunile conturate de experți. Navighează, măsoară, răspunde la întrebări și compară cu raportul model.','Public CTs with expert-drawn lesions. Browse, measure, answer questions and compare with the model report.'),'lead')
 const grid=el('div',box,null,'caseGrid')
 index=await Promise.all(LIST.map(id=>json('patho/'+id+'/case.json').then(c=>({...c,id})).catch(()=>null)))
 for(const c of index.filter(Boolean)){
  const b=el('button',grid,null,'caseCard')
  const img=el('img',b);img.alt='';img.src='patho/'+c.id+'/thumb.webp'
  const done=localStorage.getItem('voxira.case.'+c.id)
  el('strong',b,L(c.title));el('span',b,L(c.subtitle));el('small',b,c.source.collection+' · '+c.source.license)
  if(done)el('em',b,t('Rezolvat · ','Solved · ')+done)
  b.onclick=()=>open(c.id)
 }
}
async function open(id){
 const c=index.find(x=>x?.id===id)||{...await json('patho/'+id+'/case.json'),id}
 const status=$('state');status.textContent=t('Se încarcă cazul…','Loading case…')
 try{
  const [ct,lab]=await Promise.all([volume('patho/'+id+'/'+c.ct),volume('patho/'+id+'/'+c.labels)])
  if(ct.shape.join()!==lab.shape.join())throw Error('grid')
  current=c;labels=lab
  state={show:true,only:0,answers:{},version:0}
  document.body.classList.add('case')
  vxMPR.open(ct,L(c.footer)+' · '+c.source.collection+' ('+c.source.license+')')
  status.textContent=L(c.title)+' · '+ct.shape.join(' × ')+' · '+ct.spacing.map(x=>+x.toFixed(2)).join(' × ')+' mm'
  vxMPR.window(...c.window)
  paint();render('lesions')
  const first=c.structures.find(s=>s.kind==='lesion')
  if(first)vxMPR.go(first.center)
  history.replaceState(null,'','?case='+id+(en?'&lang=en':''))
 }catch(e){status.textContent=t('Cazul nu s-a deschis · ','Could not open case · ')+e.message}
}
function paint(){
 const colors={}
 for(const s of current.structures){
  if(state.only&&state.only!==s.label&&s.kind==='lesion')continue
  if(s.kind!=='lesion'&&!state.anatomy)continue
  colors[s.label]=rgb(s.color)
 }
 vxMPR.overlay({vol:labels,colors,show:state.show,version:++state.version})
}
function render(tab){
 panel.hidden=false;panel.replaceChildren()
 const head=el('div',panel,null,'cpHead')
 el('h2',head,L(current.title))
 el('p',head,L(current.context))
 const tabs=el('div',panel,null,'cpTabs')
 for(const [k,ro,enx] of [['lesions','Leziuni','Lesions'],['quiz','Întrebări','Questions'],['report','Raport','Report'],['about','Sursă','Source']]){
  const b=el('button',tabs,t(ro,enx));b.setAttribute('aria-pressed',k===tab);b.onclick=()=>render(k)
 }
 const body=el('div',panel,null,'cpBody')
 if(tab==='lesions'){
  const row=el('div',body,null,'cpToggles')
  const toggle=(text,key,fn)=>{const l=el('label',row);const i=el('input',l);i.type='checkbox';i.checked=!!state[key];el('span',l,text);i.onchange=()=>{state[key]=i.checked;fn?.();paint()}}
  toggle(t('Arată conturările','Show outlines'),'show')
  if(current.structures.some(s=>s.kind!=='lesion'))toggle(t('Repere anatomice','Anatomy'),'anatomy')
  for(const group of ['lesion','anatomy']){
   const items=current.structures.filter(s=>(s.kind==='lesion')===(group==='lesion'))
   if(!items.length||group==='anatomy'&&!state.anatomy)continue
   el('h3',body,group==='lesion'?t('Leziuni conturate','Outlined lesions'):t('Repere','Landmarks'))
   for(const s of items){
    const b=el('button',body,null,'cpItem')
    b.style.setProperty('--c',s.color)
    if(state.only===s.label)b.classList.add('on')
    el('strong',b,L(s.name))
    if(s.location)el('span',b,L(s.location))
    const m=s.measures
    if(m)el('small',b,[m.long&&t('ax lung ','long ')+fmt(m.long)+' mm',m.short&&t('ax scurt ','short ')+fmt(m.short)+' mm',m.volume&&fmt(m.volume)+' mL'].filter(Boolean).join(' · '))
    b.onclick=()=>{vxMPR.go(s.center);if(s.kind==='lesion'){state.only=state.only===s.label?0:s.label;paint();render('lesions')}}
   }
  }
  el('p',body,t('Clic pe o leziune: centrează cele trei planuri și o evidențiază. Măsurătorile sunt calculate din conturare, în plan axial.','Click a lesion to centre the three planes and highlight it. Measurements come from the outline, in the axial plane.'),'cpNote')
 }else if(tab==='quiz'){
  let score=0
  current.questions.forEach((q,i)=>{
   const box=el('div',body,null,'cpQ')
   el('strong',box,(i+1)+'. '+L(q.q))
   const picked=state.answers[i]
   q.options.forEach((o,j)=>{
    const b=el('button',box,L(o))
    if(picked!=null){b.disabled=true;if(j===q.answer)b.className='right';else if(j===picked)b.className='wrong'}
    b.onclick=()=>{state.answers[i]=j;render('quiz')}
   })
   if(picked!=null){el('p',box,L(q.explain),'cpExplain');if(picked===q.answer)score++}
  })
  const done=Object.keys(state.answers).length
  if(done)el('p',body,t('Scor: ','Score: ')+score+' / '+done,'cpScore')
  // 5.1: a finished quiz is remembered on this device (unless local saving is off) and shown on the start page.
  if(done===current.questions.length&&!localStorage.getItem('voxira.local.off'))try{localStorage.setItem('voxira.case.'+current.id,score+' / '+done)}catch{}
  if(done)el('button',body,t('Reia întrebările','Reset questions')).onclick=()=>{state.answers={};render('quiz')}
 }else if(tab==='report'){
  el('p',body,t('Scrie întâi raportul tău, apoi compară-l cu modelul.','Write your own report first, then compare with the model.'),'cpNote')
  const area=el('textarea',body);area.rows=7;area.maxLength=6000;area.value=state.draft||'';area.placeholder=t('Raportul meu…','My report…')
  area.oninput=()=>{state.draft=area.value;check.disabled=area.value.trim().length<20}
  // 5.1: rule-based feedback, looks for the key findings of the model report; it does not grade wording.
  const row=el('div',body,null,'cpRow')
  const check=el('button',row,t('Verifică raportul meu','Check my report'));check.disabled=(state.draft||'').trim().length<20
  check.onclick=()=>{state.checked=true;render('report')}
  if(state.checked&&current.checklist){
   const text=(state.draft||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
   const hits=current.checklist.map(i=>i.any.some(r=>new RegExp(r,'iu').test(text)))
   const box=el('div',body,null,'cpCheck')
   el('strong',box,t('Elemente cheie găsite: ','Key findings covered: ')+hits.filter(Boolean).length+' / '+hits.length)
   const ul=el('ul',box)
   current.checklist.forEach((i,k)=>{const li=el('li',ul,(hits[k]?'✓ ':'○ ')+L(i.label));li.className=hits[k]?'ok':'miss'})
   el('small',box,t('Verificarea caută localizări, măsurători și stadii din raportul model. Nu evaluează formularea; compară și cu modelul.','The check looks for sites, measurements and stages from the model report. It does not grade wording; compare with the model too.'))
  }
  const show=el('button',row,state.reveal?t('Ascunde modelul','Hide model'):t('Arată raportul model','Show model report'))
  show.className='primary';show.onclick=()=>{state.reveal=!state.reveal;render('report')}
  if(state.reveal){
   const pre=el('div',body,null,'cpReport')
   for(const line of L(current.report).split('\n')){if(/^[A-ZĂÂÎȘȚ ]{4,}:?$/.test(line.trim()))el('h4',pre,line);else el('p',pre,line)}
   el('button',body,t('Copiază modelul','Copy model')).onclick=()=>navigator.clipboard?.writeText(L(current.report))
  }
 }else{
  const s=current.source
  el('p',body,L(current.about))
  const dl=el('dl',body)
  for(const [k,v] of [[t('Colecție','Collection'),s.collection],[t('Pacient (anonimizat)','Subject (de-identified)'),s.subject],[t('Licență','License'),s.license],[t('Conturare','Segmentation'),L(s.segmentation)],[t('Procesare','Processing'),L(s.processing)]]){el('dt',dl,k);el('dd',dl,v)}
  for(const [text,url] of s.links){const a=el('a',body,text+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
  el('p',body,L(s.citation),'cpNote')
 }
}
const fmt=x=>en?String(x):String(x).replace('.',',')
document.addEventListener('click',e=>{if(e.target.id==='reset'){document.body.classList.remove('case');panel.hidden=true;current=null;history.replaceState(null,'',en?'?lang=en':'?')}},true)
cards().then(()=>{const id=new URLSearchParams(location.search).get('case');if(LIST.includes(id))open(id)})
})()
