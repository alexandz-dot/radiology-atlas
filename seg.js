'use strict'
// Voxira · organs on the user's own CT (experiment, anatomy exercise). The network runs in a worker on
// this device: the CT is never sent anywhere. No volumes or measurements are shown on purpose.
;(()=>{
const $=id=>document.getElementById(id),en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a
const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e}
const go=$('organs'),panel=$('casePanel'),VERSION=1
// The service worker keeps the model for the next visit, also for people who start on this page.
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
let worker=null,job=0,view=null
go.textContent=t('Organe · experiment','Organs · experiment')
go.onclick=()=>{if(document.body.classList.contains('organs')&&!worker)close();else if(!worker)open()}
function stop(){job++;worker?.terminate();worker=null}
function close(){document.body.classList.remove('organs');go.setAttribute('aria-pressed',false);panel.hidden=true;panel.replaceChildren();vxMPR.overlay(null)}
document.addEventListener('voxira:volume',()=>{
 const mine=!!vxMPR.volume()&&!document.body.classList.contains('case')
 stop();view=null
 if(document.body.classList.contains('organs'))close()
 go.hidden=!mine
})
function frame(){
 document.body.classList.remove('own');document.body.classList.add('organs');go.setAttribute('aria-pressed',true);panel.hidden=false;panel.replaceChildren()
 const head=el('div',panel,null,'cpHead');el('h1',head,t('Organe pe CT','Organs on CT'))
 el('p',head,t('Exercițiu de anatomie, experimental. Conturul este estimat de un model la 6 mm și poate greși, mai ales lângă leziuni, după operații sau pe volume incomplete. Nu este pentru diagnostic sau măsurători.','Anatomy exercise, experimental. A 6 mm model estimates the outlines and can be wrong, especially near lesions, after surgery or on partial volumes. Not for diagnosis or measurement.'))
 return el('div',panel,null,'cpBody')
}
function open(){
 if(view){results();return}
 const body=frame()
 el('p',body,t('Modelul se descarcă o singură dată, aproximativ 34 MB, apoi rulează pe acest dispozitiv. CT-ul nu este trimis nicăieri. Durează de obicei între 10 secunde și un minut pe calculator. Pe telefon nu a fost testat.','The model downloads once, about 34 MB, then runs on this device. The CT is not sent anywhere. It usually takes 10 seconds to a minute on a computer. Not tested on phones.'),'cpNote')
 const row=el('div',body,null,'cpRow'),b=el('button',row,t('Caută organele','Find the organs'));b.className='primary';b.onclick=run
 el('button',row,t('Închide','Close')).onclick=close
}
async function run(){
 const body=frame(),vol=vxMPR.volume(),id=++job
 const text=el('p',body,t('Pregătesc CT-ul…','Preparing the CT…'));text.setAttribute('role','status')
 const bar=el('progress',body,null,'organBar');bar.setAttribute('aria-label',t('Progres','Progress'))
 const cancel=el('button',body,t('Oprește','Stop'));cancel.onclick=()=>{stop();close()}
 const fail=why=>{
  if(id!==job)return
  stop();console.error('organs:',why);const b=frame()
  el('p',b,t('Nu a reușit. Verifică conexiunea sau încearcă pe un calculator cu mai multă memorie.','It did not work. Check the connection or try a computer with more memory.'))
  const r=el('div',b,null,'cpRow'),again=el('button',r,t('Încearcă din nou','Try again'));again.className='primary';again.onclick=run
  el('button',r,t('Închide','Close')).onclick=close
 }
 try{
  await new Promise(r=>setTimeout(r,30))
  const core=await import('./seg/core.mjs?v='+VERSION),grid=core.resample(vol)
  if(id!==job)return
  if(core.plan(grid).length>40)throw Error('too many passes')
  worker=new Worker('seg/worker.mjs?v='+VERSION,{type:'module'})
  worker.onerror=e=>{e.preventDefault();fail(e.message)}
  worker.onmessage=({data:m})=>{
   if(id!==job)return
   if(m.step==='load'){bar.value=m.part;text.textContent=t('Descarc modelul… ','Downloading the model… ')+Math.round(m.part*100)+'%'}
   else if(m.step==='start'){bar.removeAttribute('value');text.textContent=t('Pornesc modelul…','Starting the model…')}
   else if(m.step==='run'){if(m.k)bar.value=m.k/m.n;text.textContent=t('Caut organele · zona ','Finding organs · area ')+(m.k+1)+t(' din ',' of ')+m.n}
   else if(m.step==='error')fail(m.text)
   else{
    stop()
    const s=core.sampler(m.result,vol);view={sampler:s,groups:core.GROUPS,found:s.found(),off:new Set(),only:0,show:true}
    results()
   }
  }
  worker.postMessage(grid,[grid.data.buffer])
 }catch(e){fail(e)}
}
const rgb=hex=>{const n=parseInt(hex.slice(1),16);return (n>>16&255)|(n&0xff00)|(n&255)<<16}
let version=0
function paint(){
 const colors={}
 for(const f of view.found)if(!view.off.has(f.group)&&(!view.only||view.only===f.group))colors[f.group]=rgb(view.groups[f.group-1].color)
 vxMPR.overlay({plane:view.sampler.plane,colors,show:view.show,version:++version})
}
function results(){
 const body=frame();paint()
 if(!view.found.length){el('p',body,t('Nu am găsit organe cunoscute în acest volum.','No known organs were found in this volume.'));el('button',body,t('Închide','Close')).onclick=close;return}
 const l=el('label',el('div',body,null,'cpToggles')),c=el('input',l);c.type='checkbox';c.checked=view.show;el('span',l,t('Arată contururile','Show outlines'));c.onchange=()=>{view.show=c.checked;paint()}
 el('h2',body,t('Structuri găsite · ','Structures found · ')+view.found.length)
 for(const f of view.found){
  const g=view.groups[f.group-1],name=t(...g.name),row=el('div',body,null,'organ')
  const box=el('input',row);box.type='checkbox';box.checked=!view.off.has(f.group);box.setAttribute('aria-label',t('Arată: ','Show: ')+name)
  box.onchange=()=>{if(box.checked)view.off.delete(f.group);else view.off.add(f.group);paint()}
  const b=el('button',row,null,'cpItem');b.style.setProperty('--c',g.color);el('strong',b,name);b.setAttribute('aria-pressed',view.only===f.group)
  b.onclick=()=>{view.only=view.only===f.group?0:f.group;vxMPR.go(f.center);const y=panel.scrollTop;results();panel.scrollTop=y}
 }
 el('p',body,t('Clic pe un nume: centrează planurile și arată doar acea structură. Al doilea clic le readuce pe toate.','Click a name to centre the planes and show only that structure. Click again to bring all back.'),'cpNote')
 const a=el('a',body,'TotalSegmentator · Wasserthal et al. ↗');a.href='https://doi.org/10.1148/ryai.230024';a.target='_blank';a.rel='noopener noreferrer'
 el('button',body,t('Închide','Close')).onclick=close
}
})()
