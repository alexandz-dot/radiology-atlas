'use strict'
// Atlas study tools operate on the current volume, in its own voxel coordinates.
const glyphs={
 school:'M2 9l10-5 10 5-10 5L2 9Zm4 2v6q6 5 12 0v-6m4-2v7',
 stack:'M3 5h18v14H3zM7 5v14m4-9 3-2 3 2-3 2-3-2m0 4 3 2 3-2',
 collapseAll:'m6 4 6 6 6-6M6 20l6-6 6 6',openAll:'m6 9 6-6 6 6m-12 6 6 6 6-6',
 female:'M18 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0M12 14v8m-4-4h8',
 male:'M15 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0m-2-4 8-8m-7 0h7v7',
 head:'M8 22v-4c0-2-4-4-4-9 0-9 14-10 15-1l2 5h-3v4q0 1-2 1h-3v4M8 10a3 3 0 0 1 2-5 4 4 0 0 1 5 3c0 3-2 4-5 3',
 neck:'M7 2v7q0 4-5 5v6m15-18v7q0 4 5 5v6M7 10l5 8 5-8M9 4l3 2 3-2M3 15l6 3m12-3-6 3',
 chest:'M12 2v8m0 0-5 5m5-5 5 5M9 6C5 6 1 17 2 20c1 2 6 0 8-2V8M15 6c4 0 8 11 7 14-1 2-6 0-8-2V8',
 abdomen:'M5 2c3 7-3 11 0 20M19 2c-3 7 3 11 0 20M8 8q4 2 8 0M9 12h5c3 0 3 4 0 4h-4c-3 0-3 4 0 4h5',
 pelvis:'M9 12C9 6 6 3 2 5c-1 5 1 9 4 10l1 5q2 3 5-1 3 4 5 1l1-5c3-1 5-5 4-10-4-2-7 1-7 7l-3 3-3-3Zm0-6h6l-3 5-3-5Z',
 planes:'M4 5h16v14H4zM4 12h16',axial:'M2 12 12 6l10 6-10 6L2 12Z',coronal:'M5 4h14v16H5z',sagittal:'m8 2 9 4v16l-9-4Z',
}
const visitedCases=new Set()
function foldKey(a){return [studyIndex(),onlyHere?'slice':focusMode,a].join()}
function startGroups(){
 if(visitedCases.has(studyIndex()))return
 visitedCases.add(studyIndex())
 for(const [a,,arr] of anatomy[0])if(!arr.includes(10))folds.add([studyIndex(),'',a].join())
}
function layerTitle(){
 const title=$('layerTitle'),fold=$('foldAll')
 const name=nodal?tr('Ganglioni','Lymph nodes'):tab===3?tr('Salvate','Saved'):tab===1?tr('Repere','Landmarks'):focusMode?tr('Segmente','Segments'):tr('Straturi anatomice','Anatomy layers')
 title.firstChild.innerHTML=icon(nodal?'nodes':focusMode?'segments':'layers',19)+name
 const badge=title.children[1]
 badge.textContent=tab===0?enabled().length:''
 badge.title=tr('Straturi active','Active layers')
 fold.hidden=tab!==0||!!query.value
 const keys=layerGroups().filter(([,,arr])=>arr.some(i=>names[i]&&(!onlyHere||inSlice.has(i)))).map(([a])=>foldKey(a))
 const expand=keys.every(k=>folds.has(k))
 tool(fold,expand?'openAll':'collapseAll',expand?tr('Extinde grupele','Expand groups'):tr('Restrânge grupele','Collapse groups'),true)
 fold.onclick=()=>{for(const key of keys)if(expand)folds.delete(key);else folds.add(key);roster()}
}
let previewKey='',quizKey=''
function prepareAtlas(){
 Object.assign(icons,glyphs)
 previewKey=quizKey=''
 const add=(b,k)=>{if(!b.querySelector('svg'))b.insertAdjacentHTML('afterbegin',icon(k,18))}
 Array.from($('pair').children).forEach((b,i)=>add(b,i?'male':'female'))
 for(const b of $('zones').children)add(b,b.dataset.region)
 Array.from($('planes').children).forEach((b,i)=>add(b,['axial','coronal','sagittal'][i]))
 $('chapter').firstChild.innerHTML=icon('stack',18)+tr('Secțiuni cheie','Key slices')
 const all=tool($('showMarks'),'right',tr('Toate','View all'));all.onclick=allMarks
 tool($('shortcuts'),'stack',tr('Secțiuni cheie','Key slices'),true).onclick=allMarks
 tool($('quick3'),'cube',tr('Model 3D','3D model'),true).onclick=big3
}
function zoneOf(z){
 return bounds[studyIndex()].findLastIndex(c=>z>=c)
}
function mini(parent,j){
 const [a,b,group,,z,img]=cards[studyIndex()][j]
 const btn=el('button',parent,'','mini')
 btn.dataset.mark=j
 btn.onclick=()=>{modal.close();jump(j)}
 const thumb=el('div',btn,'','thumb')
 if(img){const i=el('img',thumb);i.src='data:image/webp;base64,'+img;i.alt=''}
 else thumb.innerHTML=icon('layers',22)
 const label=el('div',btn,'','miniText')
 el('b',label,tr(a,b))
 el('small',label,'Axial '+(z+1)+'  ·  '+group.filter(i=>items[i]).length+tr(' straturi',' layers'))
 btn.insertAdjacentHTML('beforeend',icon('right',15))
 btn.title=tr(a,b)+' · '+(z+1)
 mark(btn,axis===0&&z===pos[2])
}
function allMarks(){
 sheet(tr('Secțiuni cheie','Key slices')+' · '+caseId())
 const list=cards[studyIndex()]
 for(const i of [0,1,2,3,4]){
  const js=list.map((c,j)=>zoneOf(c[4])===i?j:-1).filter(j=>j>=0)
  if(!js.length)continue
  el('h4',modal,txt(zones[i].slice(1,3)))
  for(const j of js)mini(modal,j)
 }
}
function atlasFrame(){
 const region=currentZone(),list=cards[studyIndex()],key=[studyIndex(),region,lang].join()
 if(quizKey!==key){
  quizKey=key
 }
 const context=nodal||focusMode&&kindOf(picked)===focusMode
 const display=context?[key,nodal?.code,focusMode,picked].join():key
 if(previewKey!==display){
  $('chapter').firstChild.innerHTML=icon(context?'book':'stack',18)+(context?tr('Reper anatomic','Anatomy guide'):tr('Secțiuni cheie','Key slices'))
  const all=tool($('showMarks'),context?'target':'right',context?tr('Pe CT','Locate'):tr('Toate','View all'))
  all.onclick=allMarks
  if(context){
   previewKey=display
   const dest=$('miniList');dest.replaceChildren()
   studyContext(dest,all);dest.scrollTop=0;return
  }
  const rail=$('miniList');rail.replaceChildren()
  list.forEach((card,j)=>{if(zoneOf(card[4])===region)mini(rail,j)})
  rail.scrollTop=0;previewKey=key
 }
 if(context)return
 for(const b of $('miniList').children){
  const active=axis===0&&list[+b.dataset.mark][4]===pos[2]
  if(active!==b.classList.contains('active'))mark(b,active)
 }
}
function shuffle(values){
 const a=values.slice()
 for(let n=a.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]]}
 return a
}
// Regional anatomy quiz: highlighted structures plus reasoning questions, content in quiz.js.
// Base labels only. Never transfer an anchor to a different study or test an estimated territory.
function startQuiz(region){
 if(!Number.isInteger(region))region=currentZone()
 stop()
 const title=tr('Test de anatomie','Anatomy quiz')+' · '+txt(zones[region].slice(1,3)),prefix='atlas:'+region+':'
 const qvol=Object.create(vol)
 qvol.useParcels=new Set()
 const pool=quizRegions[region].filter(id=>items[id])
 // Missed questions that are due come first; about a third of the rest are reasoning questions.
 const facts=quizFacts[region].map(f=>({key:prefix+f.key,fact:f})),shapes=pool.map(id=>({key:prefix+id,id}))
 const today=vxExam.due(prefix),old=shuffle([...facts,...shapes].filter(q=>today.includes(q.key))).slice(0,6)
 const fresh=list=>shuffle(list.filter(q=>!today.includes(q.key))),text=fresh(facts),image=fresh(shapes)
 const count=Math.min(6,facts.length+shapes.length),rest=count-old.length,few=Math.max(rest-image.length,Math.min(2,rest))
 const questions=[...old,...shuffle([...text.slice(0,few),...image.slice(0,rest-Math.min(few,text.length))])]
 const need=[...new Set(questions.filter(q=>q.id).map(q=>Math.floor(items[q.id][2]/vol.step)))],missing=()=>need.filter(i=>!vol.blocks[i])
 const results=[]
 function wait(){
  need.forEach(i=>vol.want.add(i));vol.fail.clear();if(!vol.busy)load()
  sheet(title)
  const msg=el('p',modal);msg.setAttribute('role','status')
  const tick=()=>{
   if(!modal.open||!msg.isConnected||qvol.blocks!==vol.blocks)return
   if(!missing().length){question();return}
   if(vol.fail.size&&!vol.busy){msg.textContent=tr('Secțiunile nu s-au încărcat. Verifică conexiunea.','The slices did not load. Check the connection.');button(modal,'reset',tr('Reîncearcă','Retry'),wait).className='primary continue';return}
   msg.textContent=tr('Se încarcă secțiunile pentru test','Loading quiz slices')+' · '+(need.length-missing().length)+' / '+need.length
   if(!vol.busy)load()
   setTimeout(tick,250)
  }
  tick()
 }
 function summary(){
  sheet(title)
  const score=results.filter(a=>a.hit).length
  el('h2',modal,tr('Scor','Score')+' · '+score+' / '+results.length)
  if(score<results.length&&!localStorage.getItem('voxira.local.off'))el('p',modal,tr('Greșelile revin la repetare de mâine, pe acest dispozitiv.','Mistakes come back for review from tomorrow, on this device.'))
  for(const {q,hit,answer} of results){
   if(q.fact){
    const d=el('details',modal,'','quizFact '+(hit?'correct':'wrong'));el('summary',d,(hit?'✓ ':'✗ ')+txt(q.fact.q))
    el('p',d,tr('Corect: ','Correct: ')+txt(q.fact.options[0])+'. '+txt(q.fact.why));continue
   }
   const id=q.id,b=choice(hit?'check':'close',nameOf(id),'Axial '+(items[id][2]+1)+(hit?'':tr(' · Ai ales ',' · You chose ')+answer)+tr(' · Vezi în atlas',' · Show in the atlas'),()=>{
    modal.close();showList(false);body.classList.remove('big3');returnView=null;nodal=null;focusMode='';query.value='';tab=0;onlyHere=false;solo=false;shown=new Set([id]);tags=true;lines=false;overlay=1;locate(id)
   })
   b.classList.add(hit?'correct':'wrong')
  }
  button(modal,'reset',tr('Test nou','New quiz'),()=>startQuiz(region)).className='primary continue'
 }
 function picture(id){
  const [x,y,z]=items[id],pic=el('canvas',modal,'','question')
  pic.setAttribute('role','img');pic.setAttribute('aria-label',tr('Secțiune axială cu structura marcată în turcoaz','Axial slice with the target highlighted in turquoise'))
  const wi=id===90?0:id>=25&&id<=50||id>=91||id>=69&&id<=78?3:id>=10&&id<=14?2:1
  const f=qvol.slice(0,z,...presets[wi].slice(0,2))
  const ok=new Uint8Array(256);ok[id]=1
  const outline=contours(f,ok).get(id)
  const scale=3
  pic.width=f.w*scale;pic.height=f.h*scale
  const ctx=pic.getContext('2d')
  ctx.scale(scale,scale);ctx.drawImage(f.buf,0,0)
  ctx.strokeStyle='#4bfde1';ctx.fillStyle='#22f2cb66';ctx.lineWidth=1.35
  if(outline){ctx.fill(outline.path,'evenodd');ctx.stroke(outline.path)}
  ctx.beginPath();ctx.arc(x+.5,y+.5,Math.max(4,f.w*.018),0,2*Math.PI);ctx.strokeStyle='#001d1b';ctx.lineWidth=2.7;ctx.stroke();ctx.strokeStyle='#69ffdf';ctx.lineWidth=1.4;ctx.stroke()
  ctx.font='bold '+f.w*.04+'px sans-serif';ctx.fillStyle='white';ctx.shadowColor='black';ctx.shadowBlur=5
  ctx.fillText('R',4,f.h/2);ctx.fillText('L',f.w-14,f.h/2)
 }
 function question(){
  const n=results.length,q=questions[n],{id,fact}=q
  sheet(title)
  const top=el('div',modal,'','quizTop')
  el('span',top,(id?caseId()+' · Axial '+(items[id][2]+1):tr('Raționament','Reasoning'))+(old.includes(q)?tr(' · repetare',' · review'):''));el('b',top,(n+1)+' / '+questions.length)
  el('strong',modal,fact?txt(fact.q):tr('Ce structură este evidențiată?','Which structure is highlighted?'),'prompt')
  if(id)picture(id)
  // Wrong answers are neighbours and look-alikes; the first option of a reasoning question is the right one.
  const near=id?[...quizNotes[id].near,...shuffle(pool)].filter((x,i,a)=>x!==id&&items[x]&&a.indexOf(x)===i).slice(0,3):[]
  const choices=shuffle(id?[id,...near].map(x=>({text:nameOf(x),right:x===id})):fact.options.map((o,i)=>({text:txt(o),right:!i})))
  const grid=el('div',modal,'','answers'),feed=el('div',modal,'','feedback')
  feed.setAttribute('role','status')
  for(const [i,opt] of choices.entries()){
   const b=button(grid,'',opt.text,()=>{
    results.push({q,answer:opt.text,hit:opt.right});vxExam.record('anat',opt.right);vxExam.schedule(q.key,opt.right)
    for(const [k,e] of [...grid.children].entries()){
     e.disabled=true
     if(choices[k].right)e.classList.add('correct')
     else if(e===b)e.classList.add('wrong')
    }
    el('strong',feed,opt.right?tr('Corect.','Correct.'):tr('Răspuns corect: ','Correct answer: ')+choices.find(c=>c.right).text+'.')
    el('p',feed,txt(id?quizNotes[id].why:fact.why))
    const next=button(modal,'right',results.length===questions.length?tr('Vezi rezultatul','See results'):tr('Mai departe','Next'),results.length===questions.length?summary:question)
    next.className='primary continue';next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'})
   })
   b.dataset.letter='ABCD'[i]
  }
  if(id)el('small',modal,tr('Exercițiu pe măști anatomice orientative.','Practice with approximate anatomical masks.'),'quizNote')
  grid.firstChild.focus({preventScroll:true})
 }
 if(missing().length)wait();else question()
}

function studyContext(dest,locateButton){
 const node=nodal
 const entries=node?stations.filter(s=>s.region===node.region):focusIds()
 const index=entries.indexOf(node||picked)
 const go=i=>{
  const target=entries[i]
  if(node)goStation(target)
  else locate(target)
 }
 locateButton.onclick=()=>go(index)
 const detail=el('div',dest,'','lesson')
 el('small',detail,(node?nodalGroup(node):focusName(focusMode))+' · '+caseId())
 el('b',detail,node?stationName(node):nameOf(picked))
 el('p',detail,node?txt(node.tips):txt(parcelKinds[focusMode].data.about[index]))
 const nav=el('div',dest,'','lessonNav row')
 const prev=button(nav,'left',tr('Anterior','Previous'),()=>go(index-1))
 prev.disabled=index<1
 el('span',nav,(index+1)+' / '+entries.length)
 const next=button(nav,'right',tr('Următor','Next'),()=>go(index+1))
 next.disabled=index>=entries.length-1
}
