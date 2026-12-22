'use strict'
// Voxira · measurements and report on the user's own CT.
// Everything stays in memory and is gone when the CT is closed: it may describe a real patient, so nothing is stored.
;(()=>{
const $=id=>document.getElementById(id),en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a
const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e}
const go=$('measures'),panel=$('casePanel'),body=document.body,LIMIT=50
let marks=[],draft='',fresh=null,last=null,before=null,tab='list',limits=false,count=0
const mine=()=>!!vxMPR.volume()&&!body.classList.contains('case')
const opened=()=>body.classList.contains('own')
// The organ search shows its progress and its stop button in the same panel; do not cover them.
const busy=()=>body.classList.contains('organs')&&!!panel.querySelector('progress')
const num=x=>en?String(x):String(x).replace('.',',')
const plane=a=>t(['axial','coronal','sagital'],['axial','coronal','sagittal'])[a]
const unit=()=>vxMPR.unit()?' '+vxMPR.unit():''
const size=m=>m.roi?num(m.roi.avg)+' ± '+num(m.roi.sd)+unit():num(m.mm)+' mm'
const where=m=>plane(m.a)+t(', secțiunea ',', slice ')+(m.p[2-m.a]+1)
const line=m=>m.name+': '+size(m)+(m.roi?t(' (cerc de ',' (circle of ')+num(m.roi.area)+' cm², ':' (')+where(m)+')'
const total=()=>{const s=marks.filter(m=>m.sum);return s.length?t('Suma diametrelor alese: ','Sum of selected diameters: ')+num(Math.round(s.reduce((a,m)=>a+m.mm,0)*10)/10)+' mm ('+s.length+')':''}
function label(){go.textContent=t('Măsurători și raport','Measurements and report')+(marks.length?' · '+marks.length:'');go.setAttribute('aria-pressed',opened())}
function show(){vxMPR.marks(marks.slice());label()}
function close(){body.classList.remove('own');panel.hidden=true;panel.replaceChildren();label()}
function open(next=tab){
 if(busy())return
 body.classList.remove('organs');$('organs').setAttribute('aria-pressed',false);body.classList.add('own')
 tab=next;panel.hidden=false;vxDictate.stop();panel.replaceChildren();label()
 const head=el('div',panel,null,'cpHead');el('h1',head,t('CT-ul meu','My CT'))
 el('p',head,t('Măsurătorile și textul rămân doar până închizi CT-ul. Nu se salvează și nu se trimit nicăieri.','Measurements and text stay only until you close the CT. They are not saved or sent anywhere.'))
 const tabs=el('div',panel,null,'cpTabs')
 for(const [k,x] of [['list',t('Măsurători','Measurements')],['report',t('Raport','Report')]]){const b=el('button',tabs,x);b.setAttribute('aria-pressed',k===tab);b.onclick=()=>open(k)}
 el('button',tabs,t('Ascunde','Hide')).onclick=close
 const box=el('div',panel,null,'cpBody')
 if(tab==='report')report(box);else list(box)
}
function list(box){
 if(fresh)unsaved(box)
 else if(!marks.length)el('p',box,t('Alege Distanță sau Densitate în bara de sus, apoi trage pe imagine. Pentru leziuni mici, mărește întâi imaginea.','Choose Distance or Density in the top bar, then drag on the image. For small lesions, zoom in first.'))
 if(!marks.length)return
 el('h2',box,t('Salvate','Saved'))
 marks.forEach((m,i)=>{
  const item=el('div',box,null,'cpMark'),b=el('button',item,null,'cpItem')
  el('strong',b,(i+1)+'. '+m.name);el('small',b,size(m)+' · '+where(m))
  if(m.roi)el('span',b,t('Interval: ','Range: ')+num(m.roi.min)+t(' până la ',' to ')+num(m.roi.max)+unit()+' · '+num(m.roi.area)+' cm²')
  b.onclick=()=>vxMPR.go(m.roi?m.p:m.p.map((x,j)=>j===2-m.a?x:(x+m.q[j])/2))
  const row=el('div',item,null,'cpRow')
  if(!m.roi){const l=el('label',row),c=el('input',l);c.type='checkbox';c.checked=m.sum;el('span',l,t('în sumă','in sum'));c.onchange=()=>{m.sum=c.checked;open()}}
  const del=el('button',row,t('Șterge','Delete'));del.setAttribute('aria-label',t('Șterge măsurătoarea ','Delete measurement ')+(i+1))
  del.onclick=()=>{marks.splice(i,1);show();open()}
 })
 const sum=total();if(sum)el('p',box,sum,'cpScore')
 const add=el('button',box,t('Adaugă în raport','Add to report'));add.className='primary'
 add.onclick=()=>{
  const text=(draft.trimEnd()+(draft.trim()?'\n\n':'')+t('MĂSURĂTORI:','MEASUREMENTS:')+'\n'+marks.map(line).concat(sum||[]).join('\n'))
  if(text.length>10000){add.textContent=t('Raportul este plin','The report is full');return}
  draft=text;open('report')
 }
}
function unsaved(box){
 const f=fresh,card=el('div',box,null,'cpCheck');el('strong',card,size(f)+' · '+plane(f.a))
 if(f.roi)el('p',card,t('Interval: ','Range: ')+num(f.roi.min)+t(' până la ',' to ')+num(f.roi.max)+unit()+' · '+num(f.roi.area)+' cm² · '+f.roi.n+t(' voxeli',' voxels'),'cpNote')
 if(f.roi&&!unit())el('p',card,t('Fișierul NIfTI nu spune dacă valorile sunt HU.','The NIfTI file does not say whether its values are HU.'),'cpNote')
 const field=el('label',card,t('Nume, fără date de identificare','Name, without identifying data'),'cpField'),name=el('input',field)
 name.maxLength=80;name.placeholder=(f.roi?t('Densitate ','Density '):t('Leziune ','Lesion '))+(count+1)
 const row=el('div',card,null,'cpRow'),keep=el('button',row,t('Salvează','Save'));keep.className='primary';keep.disabled=marks.length>=LIMIT
 keep.onclick=()=>{count++;marks.push({...f,name:name.value.trim()||name.placeholder,sum:false});fresh=null;show();open()}
 name.onkeydown=e=>{if(e.key==='Enter'&&!keep.disabled)keep.onclick()}
 el('button',row,t('Renunță','Discard')).onclick=()=>{fresh=null;show();open()}
 if(f.roi)return
 const more=el('details',card);el('summary',more,t('Praguri pentru această mărime','Thresholds for this size'))
 vxSizes.mount(more,{mm:f.mm,before,kind:'',lang:+en});more.open=limits;more.ontoggle=()=>{limits=more.open}
}
const footer=()=>t('Exercițiu educațional Voxira, nu este un raport clinic.','Voxira teaching exercise, not a clinical report.')
function report(box){
 const area=el('textarea',box);area.rows=14;area.maxLength=10000;area.value=draft;area.placeholder=t('Scrie aici. Nu include nume, CNP sau alte date de identificare.','Write here. Do not include names, ID numbers or other identifying data.')
 area.setAttribute('aria-label',t('Raport','Report'))
 const row=el('div',box,null,'cpRow'),mic=el('button',row);vxDictate.attach(mic,area,en)
 const copy=el('button',row,t('Copiază','Copy')),txt=el('button',row,t('Descarcă TXT','Download TXT')),print=el('button',row,t('Tipărește / PDF','Print / PDF'))
 copy.onclick=()=>navigator.clipboard?.writeText(draft.trim()).then(()=>{copy.textContent=t('Copiat','Copied')},()=>{copy.textContent=t('Copierea a eșuat','Copy failed')})
 txt.onclick=()=>{const a=document.createElement('a');a.download='Voxira-'+t('raport','report')+'.txt';a.href=URL.createObjectURL(new Blob(['\ufeff'+draft.trim()+'\n\n'+footer()],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 print.onclick=()=>{$('printDoc')?.remove();const d=el('section',body);d.id='printDoc';el('h1',d,t('Raport CT','CT report'));el('pre',d,draft.trim());el('small',d,footer());window.print();d.remove()}
 const sync=()=>{for(const b of [copy,txt,print])b.disabled=!draft.trim()}
 area.oninput=()=>{draft=area.value;sync()};sync()
}
go.onclick=()=>{if(opened())close();else{open();panel.scrollIntoView({block:'nearest'})}}
document.addEventListener('voxira:volume',()=>{
 vxDictate.stop();marks=[];draft='';fresh=last=before=null;tab='list';count=0
 if(opened())close()
 go.hidden=!mine();label()
})
// Opening the panel with the tool, not after the first line, keeps the image from moving under the pointer.
document.addEventListener('voxira:tool',({detail:tool})=>{if(tool&&mine()&&(!opened()||tab!=='list'))open('list')})
document.addEventListener('voxira:measure',({detail:m})=>{
 if(!mine())return
 if(!m.roi){before=last;last=m.mm}
 fresh=m;open('list')
})
const work=()=>mine()&&(marks.length||draft.trim())
// On window, so that it runs before the handlers that already start closing the CT.
addEventListener('click',e=>{
 if(e.target.id==='reset'&&work()&&!confirm(t('Închizi CT-ul? Măsurătorile și raportul nesalvat se pierd.','Close the CT? Measurements and the unsaved report will be lost.'))){e.stopImmediatePropagation();e.preventDefault()}
},true)
addEventListener('beforeunload',e=>{if(work())e.preventDefault()})
})()
