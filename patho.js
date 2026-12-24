'use strict'
// Voxira · teaching cases with real pathology (open CC BY data from NCI Imaging Data Commons).
// Each case: patho/<id>/case.json, ct.nii.gz and labels.nii.gz on the same grid.
;(()=>{
const $=id=>document.getElementById(id),en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a
const L=x=>x&&typeof x==='object'?(en?x.en:x.ro)??x.ro:x??''
const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e}
const WORK='voxira.work.',off=()=>localStorage.getItem('voxira.local.off')
const LEVELS=[null,['Începător','Beginner'],['Intermediar','Intermediate'],['Avansat','Advanced']]
const LIST=['lung','lymphoma','psma','liver','kidney','followup']
// Cases only for blind reading: no card, questions or model report. The address uses the position in BLIND, so only add at the end.
const READING=['r1','r2','r3','r4','r5','r6'],BLIND=[...LIST,...READING]
// A collection is only a link: ?list=lung,liver&name=Title. Nothing is stored on a server.
const params=new URLSearchParams(location.search)
const collection=(()=>{
 const ids=[...new Set((params.get('list')||'').split(','))].filter(id=>LIST.includes(id))
 return ids.length?{ids,name:(params.get('name')||'').replace(/\s+/g,' ').trim().slice(0,80)}:null
})()
const listQuery=c=>c?'list='+c.ids.join(',')+(c.name?'&name='+encodeURIComponent(c.name):''):''
const address=(...parts)=>{const q=[...parts,en?'lang=en':'',listQuery(collection)].filter(Boolean).join('&');return '?'+q}
const solved=id=>{try{return localStorage.getItem('voxira.case.'+id)}catch{return null}}
let index=[],extras=null,current=null,labels=null,state=null,visits=[]
// A follow-up case has two examinations; structures keep the second one under "next".
const at=(s,v=state.visit)=>v&&s.next||s
const visitName=v=>L(current.followup.names[v])
const panel=$('casePanel')

async function json(url){const r=await fetch(url,{credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
async function volume(url,tick){
 const r=await fetch(url,{credentials:'omit'})
 if(!r.ok)throw Error('HTTP '+r.status)
 let blob
 if(tick&&r.body){const parts=[],from=r.body.getReader();for(let x;!(x=await from.read()).done;){parts.push(x.value);tick(x.value.length)}blob=new Blob(parts)}else blob=await r.blob()
 return vxMPR.parse(await vxMPR.unpack(blob))
}
const {schedule,due}=vxExam
const rgb=hex=>{const n=parseInt(hex.slice(1),16);return (n>>16&255)|(n&0xff00)|(n&255)<<16}

async function cards(){
 const box=$('cases');if(!box)return
 el('h2',box,collection?collection.name||t('Colecție de cazuri','Case collection'):t('Cazuri cu patologie reală','Real pathology cases'))
 if(collection)collectionHead(box)
 else el('p',box,t('CT-uri publice cu leziunile conturate de experți. Navighează, măsoară, răspunde la întrebări și compară cu raportul model.','Public CTs with expert-drawn lesions. Browse, measure, answer questions and compare with the model report.'),'lead')
 const extra=el('div',box,null,'learnRow')
 const grid=el('div',box,null,'caseGrid')
 index=await Promise.all((collection?.ids||LIST).map(load))
 const ready=index.filter(Boolean),day=!collection&&ready.length&&vxExam.caseOfDay(ready)
 for(const c of ready){
  const b=el('button',grid,null,'caseCard')
  const img=el('img',b);img.alt='';img.src='patho/'+c.id+'/thumb.webp'
  const done=solved(c.id);b.dataset.id=c.id
  el('strong',b,L(c.title));el('span',b,L(c.subtitle));el('small',b,[LEVELS[c.level]&&t(...LEVELS[c.level]),c.minutes&&'~'+c.minutes+' min',c.pet&&'PET/CT',c.source.collection].filter(Boolean).join(' · '))
  if(c===day){b.classList.add('day');el('em',b,t('Cazul zilei','Case of the day'))}
  if(done)el('em',b,t('Rezolvat · ','Solved · ')+done)
  b.onclick=()=>open(c.id)
 }
 if(ready.length){
  const go=el('button',extra,t('Examen · ','Exam · ')+vxExam.size(ready)+t(' întrebări · ',' questions · ')+vxExam.size(ready)+' min');go.className='primary'
  const blind=el('button',extra,t('Citire fără indicii','Blind reading'),'rdStart');blind.onclick=()=>pick()
  go.onclick=()=>vxExam.start(ready,{el,t,L,schedule,open,done:refresh})
  el('small',extra,collection?t('Întrebări amestecate din cazurile colecției. Răspunsurile corecte apar la final.','Mixed questions from the cases in this collection. Answers are shown at the end.'):t('Întrebări amestecate din toate cazurile. Răspunsurile corecte apar la final.','Mixed questions from every case. Answers are shown at the end.'))
 }
 if(!collection){maker(el('div',box,null,'learnRow'),grid,ready);reviewBox(box);vxExam.skills(box,{el,t})}
}
const load=id=>json('patho/'+id+'/case.json').then(c=>({...c,id})).catch(()=>null)
async function pick(){
 const b=document.querySelector('.rdStart');if(!b||b.disabled)return
 b.disabled=true
 if(!collection&&!extras){const found=await Promise.all(READING.map(load));if(found.every(Boolean))extras=found;else return show(found)}
 show(extras||[])
 function show(more){if(b.isConnected)vxReader.chooser(document.querySelector('.caseGrid'),[...index,...more].filter(Boolean),{el,t,L,open},b)}
}
function collectionHead(box){
 const n=collection.ids.filter(solved).length,all=collection.ids.length
 el('p',box,t('Listă de cazuri pregătită pentru tine. Rezolvate: ','A list of cases prepared for you. Solved: ')+n+' / '+all+'.','lead')
 const row=el('div',box,null,'learnRow'),next=collection.ids.find(id=>!solved(id))
 const go=el('button',row,n?t('Continuă','Continue'):t('Începe','Start'));go.className='primary';go.disabled=!next;go.onclick=()=>open(next)
 const a=el('a',row,t('Toate cazurile','All cases'));a.href=en?'?lang=en':'?'
}
// Teacher: tick cases, name the list, copy the link.
function maker(row,grid,ready){
 const start=el('button',row,t('Pregătește o colecție','Prepare a collection'))
 start.onclick=()=>{
  start.disabled=true
  const box=el('section',null,null,'review maker');grid.before(box)
  el('h3',box,t('Colecție pentru studenți','Collection for students'))
  el('p',box,t('Alege cazurile, în ordinea dorită, dă un nume și trimite linkul. Progresul rămâne pe dispozitivul fiecărui student; aplicația nu îl trimite nicăieri.','Pick the cases in the order you want, name the list and send the link. Progress stays on each student’s device; the app sends it nowhere.'))
  const chosen=[],list=el('div',box,null,'makerList')
  for(const c of ready){
   const l=el('label',list),i=el('input',l);i.type='checkbox';const tag=el('span',l,L(c.title))
   i.onchange=()=>{if(i.checked)chosen.push(c.id);else chosen.splice(chosen.indexOf(c.id),1);sync()}
   l.dataset.id=c.id;tag.dataset.title=L(c.title)
  }
  const field=el('label',box,t('Numele colecției','Collection name'),'cpField'),name=el('input',field);name.type='text';name.maxLength=80;name.placeholder=t('de ex. Seminar ficat','e.g. Liver seminar');name.oninput=()=>sync()
  const out=el('label',box,t('Link','Link'),'cpField'),link=el('input',out);link.type='text';link.readOnly=true;link.onfocus=()=>link.select()
  const bar=el('div',box,null,'cpRow'),copy=el('button',bar,t('Copiază linkul','Copy link'));copy.className='primary'
  el('button',bar,t('Închide','Close')).onclick=()=>{box.remove();start.disabled=false;start.focus()}
  function sync(){
   for(const l of list.children){const n=chosen.indexOf(l.dataset.id),s=l.lastChild;s.textContent=(n>=0?n+1+'. ':'')+s.dataset.title}
   link.value=chosen.length?location.origin+location.pathname+'?'+(en?'lang=en&':'')+listQuery({ids:chosen,name:name.value.trim()}):''
   copy.disabled=!chosen.length;copy.textContent=t('Copiază linkul','Copy link')
  }
  copy.onclick=()=>{const fail=()=>{link.focus();copy.textContent=t('Copiază manual din câmp','Copy it from the field')};if(!navigator.clipboard)return fail();navigator.clipboard.writeText(link.value).then(()=>{copy.textContent=t('Link copiat','Link copied')},fail)}
  sync();list.querySelector('input').focus()
 }
}
function refresh(){$('cases').replaceChildren();return cards()}
// Due questions from any case, one at a time, on the launch screen.
function reviewBox(box){
 const keys=due().filter(k=>{const [id,i]=k.split(':');return index.find(c=>c?.id===id)?.questions[+i]})
 if(!keys.length)return
 const wrap=el('section',null,null,'review');box.querySelector('.caseGrid').before(wrap)
 const start=()=>{
  let n=0,right=0
  const step=()=>{
   wrap.textContent=''
   if(n>=keys.length){el('h3',wrap,t('Repetare încheiată','Review done'));el('p',wrap,t('Corecte: ','Correct: ')+right+' / '+keys.length+'. ',null).append(t('Greșelile revin mâine.','Mistakes come back tomorrow.'));return}
   const [id,i]=keys[n].split(':'),c=index.find(x=>x?.id===id),q=c.questions[+i]
   el('small',wrap,(n+1)+' / '+keys.length+' · '+L(c.title),'reviewMeta')
   const qb=el('div',wrap,null,'cpQ');el('strong',qb,L(q.q))
   q.options.forEach((o,j)=>{const b=el('button',qb,L(o));b.onclick=()=>{
    const ok=j===q.answer;if(ok)right++;schedule(keys[n],ok);vxExam.record(q.skill,ok)
    qb.querySelectorAll('button').forEach((x,k)=>{x.disabled=true;if(k===q.answer)x.className='right';else if(k===j)x.className='wrong'})
    el('p',qb,L(q.explain),'cpExplain')
    const next=el('button',qb,n+1<keys.length?t('Următoarea','Next'):t('Gata','Done'));next.className='primary';next.onclick=()=>{n++;step()};next.focus()
   }})
  }
  step()
 }
 el('h3',wrap,t('De repetat azi','Due for review today'))
 el('p',wrap,keys.length+' '+(keys.length===1?t('întrebare greșită anterior revine azi.','question you missed before is due today.'):t('întrebări greșite anterior revin azi.','questions you missed before are due today.')))
 const go=el('button',wrap,t('Începe repetarea','Start review'));go.className='primary';go.onclick=start
}
async function open(id,blind=false){
 const c=[...index,...extras||[]].find(x=>x?.id===id)||{...await json('patho/'+id+'/case.json'),id}
 blind||=!!c.reading
 const status=$('state'),wait=$('opening');let got=0
 const tick=n=>{got+=n;wait.lastChild.textContent=t('Se încarcă cazul · ','Loading case · ')+fmt((got/1e6).toFixed(1))+' MB'}
 wait.replaceChildren();el('strong',wait,blind?t('Citire fără indicii','Blind reading'):L(c.title));el('span',wait,t('Se încarcă cazul…','Loading case…'));wait.hidden=false
 $('launch').hidden=true;document.body.classList.remove('wait')
 try{
  const [ct,lab]=await Promise.all([volume('patho/'+id+'/'+c.ct,tick),volume('patho/'+id+'/'+c.labels,tick)])
  if(ct.shape.join()!==lab.shape.join())throw Error('grid')
  const more=c.followup&&!blind?await Promise.all([volume('patho/'+id+'/'+c.followup.ct,tick),volume('patho/'+id+'/'+c.followup.labels,tick)]):null
  if(more&&more[0].shape.join()!==more[1].shape.join())throw Error('grid')
  current=c;labels=lab;visits=more?[{ct,labels:lab},{ct:more[0],labels:more[1]}]:[]
  vxReader.stop();state={blind,show:true,only:0,answers:{},version:0,visit:0,tab:'lesions',...restoreWork(id)}
  document.body.classList.add('case')
  // Blind reading: the footer, the source and the address would give the case away.
  vxMPR.open(ct,blind?t('Doar educațional · sursa și licența imaginilor apar la rezultat.','Teaching only · the image source and licence are shown with the result.'):L(c.footer)+' · '+c.source.collection+' ('+c.source.license+')')
  status.textContent=blind?t('Citire fără indicii','Blind reading'):L(c.title)
  status.title=ct.shape.join(' × ')+' · '+ct.spacing.map(x=>fmt(+x.toFixed(2))).join(' × ')+' mm';document.title='Voxira · '+status.textContent
  vxMPR.window(...c.window)
  if(!blind)showMarks();if(c.pet)vxPetCt.open(id,ct,lab,()=>render(state.tab));else vxPetCt.close()
  if(blind){
   vxReader.start({c,ct,labels:lab,panel,el,t,L,paint,open,leave:()=>{$('reset').click();closing.then(pick)}})
   vxMPR.onMeasure(null);vxMPR.onView(p=>{vxReader.seen(p);vxPetCt.view(p)})
   paint();vxReader.render();history.replaceState(null,'',address('read='+(BLIND.indexOf(id)+1)));return
  }
  const side=visits.length?drawOther:c.atlas?drawAtlas:null
  vxMPR.onView((...a)=>{side?.(...a);vxPetCt.view(a[0])});vxMPR.onMeasure(m=>{if(m.suv===null)return;if(!m.roi&&!m.suv){state.before=state.last;state.last=m.mm}state.fresh=m;render('measure')})
  paint();render('lesions')
  const first=c.structures.find(s=>s.kind==='lesion')
  if(first)vxMPR.go(first.center)
  history.replaceState(null,'',address('case='+id))
 }catch(e){if(!document.body.classList.contains('case'))$('launch').hidden=false;status.textContent=t('Cazul nu s-a deschis · ','Could not open case · ')+e.message}
 finally{wait.hidden=true}
}
const showMarks=()=>vxMPR.marks(state.marks.filter(m=>(m.v||0)===state.visit))
// Slices are paired by the selected lesion, else by the mean shift of all lesions.
function shift(from){
 const list=current.structures.filter(s=>s.next&&(!state.only||s.label===state.only))
 return [0,1,2].map(i=>Math.round(list.reduce((a,s)=>a+at(s,1-from).center[i]-at(s,from).center[i],0)/list.length))
}
function visit(v,p){
 if(v===state.visit&&!p)return
 const d=shift(state.visit),q=p||vxMPR.pos().map((n,i)=>n+d[i])
 state.visit=v;state.fresh=null;state.last=null;labels=visits[v].labels
 vxMPR.swap(visits[v].ct,q);showMarks();paint();render(state.tab)
}
// The other examination, same level and window, in the side panel.
let otherKey=''
function drawOther(pos,ww,wc){
 const c=panel.querySelector('.cpOther canvas');if(!c||!visits.length)return
 const o=1-state.visit,{ct,labels:lab}=visits[o],[W,H,D]=ct.shape,z=Math.max(0,Math.min(D-1,pos[2]+shift(state.visit)[2]))
 const key=[o,z,ww,wc,state.show,state.only,c.dataset.id].join();if(key===otherKey)return
 otherKey=key;c.width=W;c.height=H
 const ctx=c.getContext('2d'),im=ctx.createImageData(W,H),px=new Uint32Array(im.data.buffer),ids=new Uint8Array(W*H),colors={}
 for(const s of current.structures)if(!state.only||s.label===state.only)colors[s.label]=0xff000000|rgb(s.color)
 for(let y=0,n=0;y<H;y++)for(let x=0;x<W;x++,n++){
  const i=ct.index([x,y,z]);px[n]=0xff000000|Math.max(0,Math.min(255,Math.round((ct.value(i)-wc+.5)/(ww-1)*255+127.5)))*65793
  if(state.show)ids[n]=lab.value(lab.index([x,y,z]))
 }
 for(let n=W;n<ids.length-W;n++){const k=ids[n];if(k&&colors[k]&&(ids[n-1]!==k||ids[n+1]!==k||ids[n-W]!==k||ids[n+W]!==k))px[n]=colors[k]}
 ctx.putImageData(im,0,0)
 c.nextElementSibling.textContent=visitName(o)+' · axial '+(z+1)+' / '+D
}
// The reference atlas at the matching level, outlined in the colours of this case's landmarks.
function drawAtlas(pos,ww,wc){
 if(!state.atlas||!current)return
 const colors={};for(const s of current.structures)for(const k of current.atlas.ids[s.label]||[])colors[k]=rgb(s.color)
 vxBeside.draw(pos,ww,wc,labels.spacing[2],colors)
}
// On a phone the other two planes make room, so that the case and the atlas fit on one screen (native.css).
const bothInView=()=>{if(state.atlas)$('planes').scrollIntoView({block:'start'})}
function atlasBar(parent){
 const b=el('button',parent,state.atlas?t('Închide atlasul','Close the atlas'):t('Compară cu atlasul','Compare with the atlas'),'cpCompare');b.setAttribute('aria-expanded',!!state.atlas)
 b.onclick=()=>{state.atlas=!state.atlas;render(state.tab);panel.querySelector('.cpCompare').focus({preventScroll:state.atlas});bothInView()}
 if(state.atlas){vxBeside.mount(parent,current,state,()=>vxMPR.refresh());vxMPR.refresh()}
}
let paneId=0
function visitBar(parent){
 const row=el('div',parent,null,'cpVisits');row.setAttribute('role','group');row.setAttribute('aria-label',t('Examinare','Examination'))
 for(const v of [0,1]){const b=el('button',row,visitName(v));b.setAttribute('aria-pressed',v===state.visit);b.onclick=()=>visit(v)}
 const fig=el('figure',parent,null,'cpOther'),c=el('canvas',fig);c.dataset.id=++paneId
 c.setAttribute('role','img');c.setAttribute('aria-label',t('Cealaltă examinare, la același nivel','The other examination at the same level'))
 el('figcaption',fig);c.onclick=()=>visit(1-state.visit)
 vxMPR.refresh()
}
function paint(){
 const colors={}
 if(state.blind){
  for(const s of current.structures){const c=vxReader.colour(s.label);if(s.kind==='lesion'&&c)colors[s.label]=rgb(c)}
  vxMPR.overlay({vol:labels,colors,show:!vxReader.running(),version:++state.version});return
 }
 for(const s of current.structures){
  if(state.only&&state.only!==s.label&&s.kind==='lesion')continue
  if(s.kind!=='lesion'&&!state.anatomy)continue
  colors[s.label]=rgb(s.color)
 }
 vxMPR.overlay({vol:labels,colors,show:state.tab==='pet'?vxPetCt.outlines():state.show,version:++state.version})
}
// Measurements and the report draft of each case survive a reload.
function restoreWork(id){
 let w={};if(!off())try{w=JSON.parse(localStorage.getItem(WORK+id))||{}}catch{}
 const point=x=>Array.isArray(x)&&x.length===3&&x.every(Number.isInteger)
 return {draft:typeof w.draft==='string'?w.draft.slice(0,6000):'',marks:(Array.isArray(w.marks)?w.marks:[]).filter(m=>m&&[0,1,2].includes(m.a)&&point(m.p)&&point(m.q)&&[undefined,0,1].includes(m.v)&&m.mm>0&&typeof m.name==='string'&&(!m.roi||['avg','sd'].every(k=>Number.isFinite(m.roi[k])))&&(!m.suv||['max','peak'].every(k=>Number.isFinite(m.suv[k])))).slice(0,30)}
}
function saveWork(){
 if(off()||!current)return
 try{if(state.draft||state.marks.length)localStorage.setItem(WORK+current.id,JSON.stringify({draft:state.draft,marks:state.marks}));else localStorage.removeItem(WORK+current.id)}catch{}
}
const planeName=a=>t(['axial','coronal','sagital'],['axial','coronal','sagittal'])[a]
const area=m=>m.roi||m.suv
const sizeText=m=>m.suv?'SUVmax '+fmt(m.suv.max)+' · SUVpeak '+fmt(m.suv.peak):m.roi?fmt(m.roi.avg)+' ± '+fmt(m.roi.sd)+' HU':fmt(m.mm)+' mm'
const markText=m=>(visits.length?visitName(m.v||0)+' · ':'')+m.name+': '+sizeText(m)+' ('+planeName(m.a)+t(', secțiunea ',', slice ')+(m.p[2-m.a]+1)+')'
// What each outlined lesion is, so the size thresholds open on the right criterion. The reader can change it.
const measured={lung:{1:'lung',any:'nodeShort'},lymphoma:{any:'nodeLong'},psma:{5:'other',any:'nodeShort'},liver:{any:'other'},kidney:{any:'kidney'},followup:{any:'other'}}
function measures(body){
 const start=el('button',body,t('Măsoară pe imagine','Measure on the image'));start.className='primary';start.onclick=()=>vxMPR.ruler(true)
 el('p',body,t('Trage o linie pe oricare plan, apoi dă-i un nume.','Draw a line on any plane, then name it.'),'cpNote')
 const f=state.fresh
 if(f){
  const box=el('div',body,null,'cpCheck');el('strong',box,sizeText(f)+' · '+planeName(f.a))
  if(f.roi)el('p',box,t('Interval: ','Range: ')+fmt(f.roi.min)+t(' până la ',' to ')+fmt(f.roi.max)+' HU · '+fmt(f.roi.area)+' cm²','cpNote')
  if(f.suv)el('p',box,t('Sferă cu raza de ','Sphere with a radius of ')+fmt(f.mm)+' mm · '+t('peste 41% din maxim: medie ','above 41% of the maximum: mean ')+fmt(f.suv.mean)+', '+fmt(f.suv.volume)+' cm³','cpNote')
  const label=el('label',box,t('Nume','Name'),'cpField'),sel=el('select',label)
  for(const s of current.structures.filter(s=>s.kind==='lesion'))sel.add(new Option(L(s.name),s.label))
  sel.add(new Option(t('Altă măsurătoare','Other measurement'),0))
  if(state.only)sel.value=state.only
  const row=el('div',box,null,'cpRow'),keep=el('button',row,t('Salvează','Save'));keep.className='primary'
  keep.disabled=state.marks.length>=30
  keep.onclick=()=>{state.marks.push({a:f.a,p:f.p,q:f.q,mm:f.mm,...(f.roi?{roi:f.roi}:f.suv?{suv:f.suv}:{}),name:sel.selectedOptions[0].text,label:+sel.value,v:state.visit,sum:!area(f)&&!!current.structures.find(s=>s.label===+sel.value)?.target});state.fresh=null;vxMPR.ruler(false);vxMPR.idle();showMarks();saveWork();render('measure')}
  el('button',row,t('Renunță','Discard')).onclick=()=>{state.fresh=null;showMarks();render('measure')}
  if(!area(f)){
  const more=el('details',box),guess=()=>(measured[current.id]||{})[sel.value]||(+sel.value&&measured[current.id]?.any)||''
  el('summary',more,t('Praguri pentru această mărime','Thresholds for this size'))
  const limits=vxSizes.mount(more,{mm:f.mm,before:state.before,kind:guess(),lang:+en});sel.onchange=()=>limits.choose(guess())
  more.open=state.limits;more.ontoggle=()=>{state.limits=more.open}
  }
 }
 if(!state.marks.length)return
 el('h2',body,t('Măsurători salvate','Saved measurements'))
 state.marks.forEach((m,i)=>{
  const item=el('div',body,null,'cpMark'),go=el('button',item,null,'cpItem')
  el('strong',go,(i+1)+'. '+m.name);el('small',go,sizeText(m)+' · '+planeName(m.a)+' · '+(m.p[2-m.a]+1)+(visits.length?' · '+visitName(m.v||0):''))
  const known=m.a===0&&!area(m)&&current.structures.find(s=>s.label===m.label),ref=known&&at(known,m.v||0).measures?.long
  if(ref)el('span',go,t('Ax lung din conturare: ','Long axis from the outline: ')+fmt(ref)+' mm ('+(m.mm>=ref?'+':'−')+fmt(Math.abs(Math.round((m.mm-ref)*10)/10))+')')
  go.onclick=()=>{const c=area(m)?m.p:m.p.map((x,j)=>j===2-m.a?x:(x+m.q[j])/2);if((m.v||0)!==state.visit)visit(m.v||0,c);else vxMPR.go(c)}
  const row=el('div',item,null,'cpRow'),l=el('label',row),c=el('input',l);c.type='checkbox';c.checked=!!m.sum;el('span',l,t('în sumă','in sum'));if(area(m))l.remove()
  c.onchange=()=>{m.sum=c.checked;saveWork();render('measure')}
  const del=el('button',row,t('Șterge','Delete'));del.setAttribute('aria-label',t('Șterge măsurătoarea ','Delete measurement ')+(i+1))
  del.onclick=()=>{state.marks.splice(i,1);showMarks();saveWork();render('measure')}
 })
 const picked=state.marks.filter(m=>m.sum),sum=v=>Math.round(picked.filter(m=>(m.v||0)===v).reduce((s,m)=>s+m.mm,0)*10)/10
 const sums=[]
 if(picked.length&&!visits.length)sums.push(t('Suma diametrelor alese: ','Sum of selected diameters: ')+fmt(sum(0))+' mm ('+picked.length+')')
 if(picked.length&&visits.length){
  const names=v=>picked.filter(m=>(m.v||0)===v).map(m=>m.name).sort().join('|')
  for(const v of [0,1])sums.push(t('Suma · ','Sum · ')+visitName(v)+': '+fmt(sum(v))+' mm')
  if(names(0)&&names(0)===names(1)){
   const r=vxExam.recist(sum(0),sum(1)),word={PD:['progresie','progressive disease'],PR:['răspuns parțial','partial response'],CR:['răspuns complet','complete response'],SD:['boală stabilă','stable disease']}[r.code]
   sums.push(t('Ținte: ','Targets: ')+(r.diff>=0?'+':'−')+fmt(Math.abs(r.diff))+' mm, '+(r.pct>=0?'+':'−')+fmt(Math.abs(r.pct))+'% · '+t(...word))
  }else el('p',body,t('Pentru răspuns, măsoară aceleași ținte la ambele examinări, câte o dată fiecare.','For a response, measure the same targets on both scans, once each.'),'cpNote')
 }
 for(const s of sums)el('p',body,s,'cpScore')
 if(picked.length)el('p',body,t('RECIST 1.1: cel mult 5 ținte, cel mult 2 pe organ; ax lung la leziuni, ax scurt la ganglioni. Aplicația nu verifică alegerea țintelor','RECIST 1.1: at most 5 targets, at most 2 per organ; long axis for lesions, short axis for nodes. The app does not check your choice of targets')+(visits.length?t(', leziunile non-țintă sau leziunile noi.',', non-target lesions or new lesions.'):'.'),'cpNote')
 const add=el('button',body,t('Adaugă în raportul meu','Add to my report'))
 add.onclick=()=>{
  const lines=[...state.marks].sort((a,b)=>(a.v||0)-(b.v||0)).map(markText).concat(sums)
  const text=((state.draft||'').trimEnd()+(state.draft?'\n':'')+t('MĂSURĂTORI:','MEASUREMENTS:')+'\n'+lines.join('\n'))
  if(text.length>6000){add.textContent=t('Raportul este plin','The report is full');return}
  state.draft=text;saveWork();render('report')
 }
}
const reportText=()=>L(current.title)+'\n\n'+(state.draft||'').trim()+'\n\n'+t('Exercițiu educațional Voxira, nu este un raport clinic.','Voxira teaching exercise, not a clinical report.')
function printReport(){
 document.getElementById('printDoc')?.remove()
 const doc=el('section',document.body);doc.id='printDoc'
 el('h1',doc,L(current.title));el('p',doc,new Date().toLocaleDateString(en?'en-GB':'ro-RO'));el('pre',doc,(state.draft||'').trim())
 el('small',doc,t('Exercițiu educațional Voxira, nu este un raport clinic.','Voxira teaching exercise, not a clinical report.'))
 window.print()
}
function render(tab){
 if(state.blind){vxReader.render();return}
 vxDictate.stop();state.tab=tab
 if(current.pet)paint()
 panel.hidden=false;panel.replaceChildren()
 const head=el('div',panel,null,'cpHead')
 el('h1',head,L(current.title))
 el('p',head,L(current.context))
 if(collection){
  const at=collection.ids.indexOf(current.id),next=collection.ids[at+1],row=el('div',head,null,'cpRow')
  if(at>=0)el('small',row,(collection.name||t('Colecție','Collection'))+' · '+(at+1)+' / '+collection.ids.length)
  if(next)el('button',row,t('Cazul următor','Next case')).onclick=()=>open(next)
 }
 if(visits.length)visitBar(panel)
 else if(current.atlas)atlasBar(panel)
 if(current.pet)vxPetCt.bar(panel)
 const tabs=el('div',panel,null,'cpTabs')
 for(const [k,ro,enx] of [['lesions','Leziuni','Lesions'],...(current.pet?[['pet','PET/CT','PET/CT']]:[]),['measure','Măsurători','Measure'],['quiz','Întrebări','Questions'],['report','Raport','Report'],['about','Sursă','Source']]){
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
   el('h2',body,group==='lesion'?t('Leziuni conturate','Outlined lesions'):t('Repere','Landmarks'))
   for(const s of items){
    const b=el('button',body,null,'cpItem')
    b.style.setProperty('--c',s.color)
    if(state.only===s.label)b.classList.add('on')
    el('strong',b,L(s.name))
    if(s.location)el('span',b,L(s.location))
    const m=at(s).measures||(vxPetCt.suv(s.label)?{}:null)
    if(m&&s.next){const a=s.measures.long,z=s.next.measures.long;el('small',b,fmt(a)+' → '+fmt(z)+' mm'+(s.target?' ('+(z>=a?'+':'−')+Math.round(Math.abs(z/a-1)*100)+'%)':''))}
    else if(m)el('small',b,[m.long&&t('ax lung ','long ')+fmt(m.long)+' mm',m.short&&t('ax scurt ','short ')+fmt(m.short)+' mm',m.volume&&fmt(m.volume)+' mL',vxPetCt.suv(s.label)&&'SUVmax '+fmt(vxPetCt.suv(s.label))].filter(Boolean).join(' · '))
    b.onclick=()=>{vxMPR.go(at(s).center);if(s.kind==='lesion'){state.only=state.only===s.label?0:s.label;paint();render('lesions')}}
   }
  }
  el('p',body,t('Clic pe o leziune: centrează cele trei planuri și o evidențiază. ','Click a lesion to centre the three planes and highlight it. ')+(current.measured==='ct'?t('Dimensiunile sunt măsurate pe CT, în plan axial; conturul vine de pe PET.','Sizes were measured on CT, in the axial plane; the outline comes from PET.'):t('Măsurătorile sunt calculate din conturare, în plan axial.','Measurements come from the outline, in the axial plane.')),'cpNote')
 }else if(tab==='pet')vxPetCt.tab(body)
 else if(tab==='measure')measures(body)
 else if(tab==='quiz'){
  let score=0
  current.questions.forEach((q,i)=>{
   const box=el('div',body,null,'cpQ')
   el('strong',box,(i+1)+'. '+L(q.q))
   const picked=state.answers[i]
   q.options.forEach((o,j)=>{
    const b=el('button',box,L(o))
    if(picked!=null){b.disabled=true;if(j===q.answer)b.className='right';else if(j===picked)b.className='wrong'}
    b.onclick=()=>{state.answers[i]=j;schedule(current.id+':'+i,j===q.answer);vxExam.record(q.skill,j===q.answer);render('quiz')}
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
  area.setAttribute('aria-label',t('Raportul meu','My report'))
  const tools=el('div',body,null,'cpRow'),mic=el('button',tools);vxDictate.attach(mic,area,en)
  const copy=el('button',tools,t('Copiază','Copy')),txt=el('button',tools,t('Descarcă TXT','Download TXT')),print=el('button',tools,t('Tipărește / PDF','Print / PDF'))
  copy.onclick=()=>navigator.clipboard?.writeText(reportText()).then(()=>{copy.textContent=t('Copiat','Copied')},()=>{copy.textContent=t('Copierea a eșuat','Copy failed')})
  txt.onclick=()=>{const a=document.createElement('a');a.download='Voxira-'+current.id+'-'+t('raport','report')+'.txt';a.href=URL.createObjectURL(new Blob(['\ufeff'+reportText()],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
  print.onclick=printReport
  const sync=()=>{const none=!area.value.trim();copy.disabled=txt.disabled=print.disabled=none}
  sync()
  area.oninput=()=>{state.draft=area.value;check.disabled=area.value.trim().length<20;sync();saveWork()}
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
   for(const line of L(current.report).split('\n')){if(/^[A-ZĂÂÎȘȚ ]{4,}:?$/.test(line.trim()))el('h2',pre,line);else el('p',pre,line)}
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
let closing=null
document.addEventListener('click',e=>{if(e.target.id==='reset'){document.body.classList.remove('case');document.title=pageTitle;$('state').title='';vxDictate.stop();vxMPR.onMeasure(null);vxMPR.onView(null);vxPetCt.close();vxReader.stop();visits=[];panel.hidden=true;current=null;closing=refresh();history.replaceState(null,'',address())}},true)
const pageTitle=document.title=t('Voxira · Cazuri CT și PET/CT','Voxira · CT and PET/CT cases')
cards().then(()=>{
 const q=new URLSearchParams(location.search),id=q.get('case'),blind=BLIND[q.get('read')-1]
 if((collection?.ids||LIST).includes(id))open(id).then(()=>{
  // ?atlas=1 opens the atlas next to the case, ?pet=1 the fusion: the links on the comparison page.
  if(current?.id!==id)return
  if(q.has('atlas')&&current.atlas){state.atlas=true;render(state.tab);bothInView()}
  if(q.has('pet')&&current.pet)vxPetCt.show('fusion')
 })
 else if((collection?.ids||BLIND).includes(blind))open(blind,true)
 else document.body.classList.remove('wait')
 if(q.has('reading')){history.replaceState(null,'',address());pick()}
 else if(q.has('exam')){history.replaceState(null,'',en?'?lang=en':'?');document.querySelector('.learnRow .primary')?.click()}
})
})()
