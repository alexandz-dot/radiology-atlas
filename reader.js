'use strict'
// Voxira · blind reading of a teaching case: no outlines, no list, no title. The reader marks suspicious
// lesions, then sees what was found, missed and added, and whether the level of a missed lesion was ever on screen.
globalThis.window??=globalThis
window.vxReader=(()=>{
// A mark counts for the closest outlined lesion within this distance.
const REACH=10,STORE='voxira.read.v1'
// Distance in mm from a voxel to every label below 10 that lies within r.
function near(vol,p,r=REACH){
 const s=vol.spacing,d=s.map(x=>Math.floor(r/x)),out={}
 for(let z=-d[2];z<=d[2];z++)for(let y=-d[1];y<=d[1];y++)for(let x=-d[0];x<=d[0];x++){
  const q=[p[0]+x,p[1]+y,p[2]+z];if(q.some((n,j)=>n<0||n>=vol.shape[j]))continue
  const mm=Math.hypot(x*s[0],y*s[1],z*s[2]);if(mm>r)continue
  const l=vol.value(vol.index(q));if(l>0&&l<10&&!(out[l]<=mm))out[l]=mm
 }
 return out
}
// hits[i] is the lesion of mark i, or 0. Each mark counts once; a second mark on a lesion is a repeat, not an extra.
function score(marks,vol,lesions){
 const hits=marks.map(p=>{const best=Object.entries(near(vol,p)).filter(([l])=>lesions.includes(+l)).sort((a,b)=>a[1]-b[1])[0];return best?+best[0]:0})
 return {hits,found:lesions.filter(l=>hits.includes(l)),missed:lesions.filter(l=>!hits.includes(l)),extra:hits.flatMap((l,i)=>l?[]:[i]),repeat:hits.flatMap((l,i)=>l&&hits.indexOf(l)<i?[i]:[])}
}
// How long each axial level was on screen: a list of {from,to,ms}, several slices at once with MIP.
function tracker(count){
 const seen=[];let last=null
 const pause=now=>{if(last&&now>last.now)seen.push({from:last.from,to:last.to,ms:now-last.now});if(last)last.now=now}
 return {
  see(z,half,now){pause(now);last={from:Math.max(0,z-half),to:Math.min(count-1,z+half),now}},
  stop(now){pause(now);last=null},
  share(){const on=new Uint8Array(count);for(const s of seen)on.fill(1,s.from,s.to+1);return on.reduce((a,b)=>a+b,0)/count},
  on:(a,b)=>seen.reduce((sum,s)=>s.from<=b&&s.to>=a?sum+s.ms:sum,0)
 }
}
// First and last axial slice of each label.
function extent(vol,lesions){
 const out={},[X,Y,Z]=vol.shape
 for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0,i=vol.index([0,y,z]);x<X;x++,i+=vol.step[0]){const l=vol.value(i);if(l>0&&l<10&&lesions.includes(l)){if(!out[l])out[l]=[z,z];out[l][1]=z}}
 return out
}
const core={REACH,near,score,tracker,extent}
if(typeof document==='undefined'){module.exports=core;return core}

let now=null,active=0,since=0
const touch=matchMedia('(pointer:coarse)').matches
const off=()=>localStorage.getItem('voxira.local.off')
const results=()=>{try{return JSON.parse(localStorage.getItem(STORE))||{}}catch{return {}}}
const clock=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
// ctx: {c, ct, labels, panel, el, t, L, fmt, paint, open(id, blind), leave}
function start(ctx){
 now={...ctx,marks:[],lesions:ctx.c.structures.filter(s=>s.kind==='lesion').map(s=>s.label),track:tracker(ctx.ct.shape[2]),traps:ctx.c.traps||[],result:null,ask:false}
 active=0;since=performance.now();pins()
}
function stop(){now=null}
const running=()=>!!now&&!now.result
function seen(pos){
 if(!running()||document.hidden)return
 const slab=+document.getElementById('slab').value
 now.track.see(pos[2],slab?Math.floor(slab/2/now.ct.spacing[2]):0,performance.now())
}
document.addEventListener('visibilitychange',()=>{
 if(!running())return
 const at=performance.now()
 if(document.hidden){now.track.stop(at);active+=at-since}else{since=at;seen(vxMPR.pos())}
})
const COLOR={ok:'#5fe0a5',extra:'#ffb84d',repeat:'#c9c6da'}
function pins(){
 const r=now.result
 vxMPR.marks(now.marks.map((p,i)=>({pin:true,p,n:i+1,color:r?r.extra.includes(i)?COLOR.extra:r.repeat.includes(i)?COLOR.repeat:COLOR.ok:'#7fd8ff'})))
}
function mark(){
 if(!running()||now.marks.length>=40)return
 const p=vxMPR.pos();if(!now.marks.some(m=>m.join()===p.join()))now.marks.push(p)
 now.ask=false;pins();render();document.querySelector('.rdMark')?.focus({preventScroll:true})
}
async function finish(){
 const me=now,at=performance.now()
 me.track.stop(at);if(!document.hidden)active+=at-since
 me.result=score(me.marks,me.labels,me.lesions);me.sec=active;me.levels=extent(me.labels,me.lesions)
 vxMPR.idle();vxMPR.unmeasure();pins();me.paint();render()
 me.panel.scrollTop=0;me.panel.querySelector('h1').focus()
 if(!off())try{localStorage.setItem(STORE,JSON.stringify({...results(),[me.c.id]:{found:me.result.found.length,total:me.lesions.length,extra:me.result.extra.length,sec:Math.round(active/1000)}}))}catch{}
 // The physiologic foci of the PET study explain some of the extra marks.
 if(me.c.pet&&me.result.extra.length)try{
  const r=await fetch('patho/'+me.c.id+'/pet.json',{credentials:'omit'}),foci=r.ok?(await r.json()).foci.filter(f=>f.is==='trap'):[]
  me.traps=[...me.traps,...foci];if(now===me)render()
 }catch{}
}
const colour=l=>!now?.result?null:now.result.found.includes(l)?COLOR.ok:'#ff6b6b'
function render(){
 const {c,panel,el,t,L}=now,top=panel.scrollTop
 panel.hidden=false;panel.replaceChildren()
 now.result?report():reading()
 panel.scrollTop=top
 function goButton(parent,text,detail,p){
  const b=el('button',parent,null,'cpItem');el('strong',b,text);if(detail)el('span',b,detail);b.onclick=()=>vxMPR.go(p);return b
 }
 function reading(){
  const head=el('div',panel,null,'cpHead');el('h1',head,t('Citire fără indicii','Blind reading'));el('p',head,L(c.read))
  if(c.pet)vxPetCt.bar(panel)
  const body=el('div',panel,null,'cpBody')
  el('p',body,t('Pune reperul pe fiecare leziune suspectă, apoi apasă „Marchează”'+(touch?'':' (tasta M)')+'. Numărul leziunilor nu este spus; poate fi și zero.','Put the crosshair on each suspicious lesion, then press “Mark”'+(touch?'':' (key M)')+'. The number of lesions is not given; it may be zero.'),'cpNote')
  const add=el('button',body,t('＋ Marchează','＋ Mark'),'rdMark');add.classList.add('primary');add.onclick=mark
  if(c.pet&&vxPetCt.ready())vxPetCt.mip(body)
  el('h2',body,t('Marcajele mele · ','My marks · ')+now.marks.length)
  if(!now.marks.length)el('p',body,t('Niciun marcaj încă.','No marks yet.'),'cpNote')
  now.marks.forEach((p,i)=>{
   const row=el('div',body,null,'rdRow')
   goButton(row,(i+1)+t(' · secțiunea ',' · slice ')+(p[2]+1),null,p)
   const del=el('button',row,t('Șterge','Delete'));del.setAttribute('aria-label',t('Șterge marcajul ','Delete mark ')+(i+1))
   del.onclick=()=>{now.marks.splice(i,1);pins();render();panel.querySelector('.rdMark').focus({preventScroll:true})}
  })
  const end=el('div',body,null,'cpCheck')
  if(now.ask){
   el('strong',end,now.marks.length?t('Închei citirea? Apar răspunsurile.','Finish reading? The answers will be shown.'):t('Închei fără niciun marcaj? Apar răspunsurile.','Finish with no marks? The answers will be shown.'))
   const row=el('div',end,null,'cpRow'),yes=el('button',row,t('Da, arată rezultatul','Yes, show the result'),'primary');yes.onclick=finish
   el('button',row,t('Mai citesc','Keep reading')).onclick=()=>{now.ask=false;render();panel.querySelector('.rdEnd').focus()}
  }else el('button',end,t('Încheie citirea','Finish reading'),'rdEnd').onclick=()=>{now.ask=true;render();panel.querySelector('.cpCheck .primary').focus()}
 }
 function report(){
  const r=now.result,lesion=l=>c.structures.find(s=>s.label===l),head=el('div',panel,null,'cpHead'),h=el('h1',head,t('Rezultat: ','Result: ')+(now.lesions.length?r.found.length+' / '+now.lesions.length+t(' leziuni găsite',' lesions found'):r.extra.length?t('caz fără leziuni conturate','a case with no outlined lesion'):t('corect, nicio leziune','correct, no lesion')));h.tabIndex=-1
  el('p',head,L(c.title))
  if(c.pet)vxPetCt.bar(panel)
  const body=el('div',panel,null,'cpBody'),facts=el('dl',body,null,'rdFacts')
  for(const [k,v] of [[t('Omise','Missed'),r.missed.length],[t('Marcate în plus','Extra marks'),r.extra.length],[t('Timp','Time'),clock(now.sec)],[t('Secțiuni axiale văzute','Axial slices seen'),Math.round(now.track.share()*100)+'%']]){const d=el('div',facts);el('dt',d,k);el('dd',d,v)}
  if(r.missed.length){
   el('h2',body,t('Omise','Missed'))
   for(const l of r.missed){
    const s=lesion(l),ms=now.track.on(...now.levels[l]),b=goButton(body,L(s.name),L(s.location),s.center);b.classList.add('rdMiss')
    el('small',b,ms<1000?t('Nivelul ei a fost pe ecran mai puțin de o secundă: căutare incompletă.','Its level was on screen for less than a second: incomplete search.'):t('Nivelul ei a fost pe ecran ','Its level was on screen for ')+clock(ms)+t(' (min:s), dar nu ai marcat-o.',' (min:s), but you did not mark it.'))
   }
  }
  if(r.found.length){
   el('h2',body,t('Găsite','Found'))
   for(const l of r.found){const s=lesion(l),b=goButton(body,L(s.name),L(s.location),s.center);b.classList.add('rdOk');el('small',b,t('Marcajul ','Mark ')+r.hits.flatMap((h,i)=>h===l?[i+1]:[]).join(', '))}
  }
  if(r.extra.length){
   el('h2',body,t('Marcate în plus','Extra marks'))
   for(const i of r.extra){
    const p=now.marks[i],l=now.labels.value(now.labels.index(p)),s=l>10&&lesion(l),mm=q=>Math.hypot(...q.map((x,j)=>(x-p[j])*now.ct.spacing[j])),trap=now.traps.filter(f=>mm(f.at)<=12).sort((a,b)=>mm(a.at)-mm(b.at))[0]
    const b=goButton(body,t('Marcajul ','Mark ')+(i+1)+(s?' · '+L(s.name):''),trap?L(trap.why):t('Neconturat în setul de date.','Not outlined in the dataset.'),p);b.classList.add('rdExtra')
   }
   el('p',body,t('„În plus” nu înseamnă greșit: setul de date conturează doar leziunile urmărite de autorii lui și poate omite altele.','“Extra” does not mean wrong: the dataset outlines only the lesions its authors looked for and may leave others out.'),'cpNote')
  }
  el('p',body,t('Un marcaj se potrivește cu leziunea cea mai apropiată, la cel mult ','A mark matches the closest lesion, up to ')+REACH+t(' mm de contur. Pe imagine: verde găsit, roșu omis, portocaliu în plus.',' mm from its outline. On the image: green found, red missed, orange extra.'),'cpNote')
  if(c.reading){
   // No full case behind it, so the explanation and the whole source are shown here.
   el('h2',body,t('Despre caz','About this case'));el('p',body,L(c.about))
   const more=el('details',body,null,'rdSource'),s=c.source;el('summary',more,t('Sursă: ','Source: ')+s.collection+' · '+s.license)
   for(const x of [t('Pacient (anonimizat): ','Subject (de-identified): ')+s.subject,L(s.segmentation),L(s.processing),L(s.citation)])el('p',more,x,'cpNote')
   for(const [text,url] of s.links){const a=el('a',el('p',more),text+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
  }else el('p',body,t('Sursă: ','Source: ')+c.source.collection+' · '+c.source.license,'cpNote')
  const row=el('div',body,null,'cpRow')
  if(!c.reading)el('button',row,t('Deschide cazul complet','Open the full case'),'primary').onclick=()=>now.open(c.id,false)
  el('button',row,t('Citește din nou','Read again')).onclick=()=>now.open(c.id,true)
  el('button',row,t('Alt caz','Another case')).onclick=now.leave
 }
}
// On the start page: neutral descriptions only, so the list does not give the diagnosis.
function chooser(before,ready,{el,t,L,open},button){
 const box=el('section',null,null,'review rdPick');before.before(box);button.disabled=before.hidden=true
 const h=el('h3',box,t('Citire fără indicii','Blind reading'));h.tabIndex=-1
 el('p',box,t('Alege un caz fără să-i vezi diagnosticul. Marchezi leziunile suspecte, apoi vezi ce ai găsit, ce ai omis și ce ai marcat în plus. Se măsoară și timpul.','Pick a case without seeing its diagnosis. Mark the suspicious lesions, then see what you found, missed and added. Your time is measured too.'))
 const list=el('div',box,null,'rdList'),past=results()
 for(const c of ready.filter(c=>c.read)){
  const b=el('button',list),r=past[c.id];el('strong',b,L(c.read));el('small',b,r?t('Ultima citire: ','Last reading: ')+(r.total?r.found+' / '+r.total:r.extra?r.extra+(r.extra===1?t(' marcaj în plus',' extra mark'):t(' marcaje în plus',' extra marks')):t('corect','correct'))+' · '+clock(r.sec*1000):t('Necitit','Not read yet'));b.onclick=()=>open(c.id,true)
 }
 const row=el('div',box,null,'cpRow'),fresh=ready.filter(c=>c.read&&!past[c.id]),pool=fresh.length?fresh:ready.filter(c=>c.read)
 el('button',row,t('Caz la întâmplare','Random case'),'primary').onclick=()=>open(pool[Math.floor(Math.random()*pool.length)].id,true)
 el('button',row,t('Închide','Close')).onclick=()=>{box.remove();button.disabled=before.hidden=false;button.focus()}
 h.focus();box.scrollIntoView({block:'nearest'})
}
document.addEventListener('keydown',e=>{
 if(!running()||e.key.toLowerCase()!=='m'||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||e.target.matches('input,textarea,select'))return
 e.preventDefault();mark()
})
return {...core,start,stop,seen,render,chooser,colour,running,active:()=>!!now}
})()
