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
 for(const [a,,arr] of anatomy[+hd])if(!arr.includes(hd?6:10))folds.add([studyIndex(),'',a].join())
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
 $('quiz').onclick=startQuiz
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
  const q=$('quiz')
  q.innerHTML=icon('school',23)
  const label=el('span',q)
  el('b',label,tr('Test de anatomie','Anatomy quiz'))
  el('small',label,txt(zones[region].slice(1,3))+' · '+caseId())
  q.insertAdjacentHTML('beforeend',icon('right',17))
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
// Base labels only. Never transfer an anchor to a different study or test an estimated territory.
function startQuiz(){
 stop()
 const region=currentZone(),title=tr('Test de anatomie','Anatomy quiz')+' · '+txt(zones[region].slice(1,3))
 const qvol=Object.create(vol)
 qvol.useParcels=new Set()
 const byRegion=hd?[[],[],[],seq(1,13),[14,15]]:[
  [90,91],[17,55,56,57,58,...seq(44,50),79],
  [10,11,12,13,14,15,16,51,52,53,54,59,60,61,62,71,72,73,74],
  [1,2,3,4,5,6,7,8,9,18,19,20,63,64,86,87,88,89],
  [21,22,25,26,65,66,67,68,75,76,77,78,...seq(80,85)]]
 const pool=byRegion[region].filter(id=>items[id]&&zoneOf(items[id][2])===region)
 const available=pool.filter(id=>qvol.sample(...items[id].slice(0,3))?.id===id)
 if(available.length<Math.min(5,pool.length)&&vol.loaded!==vol.hash.length){
  sheet(title)
  const msg=el('p',modal)
  const tick=()=>{
   msg.textContent=tr('Se încarcă secțiunile pentru test','Loading quiz slices')+' · '+Math.floor(100*vol.loaded/vol.hash.length)+'%'
   if(!modal.open||!msg.isConnected||qvol.blocks!==vol.blocks)return
   if(vol.loaded===vol.hash.length||!vol.busy){startQuiz();return}
   setTimeout(tick,250)
  }
  if(vol.busy){tick();return}
 }
 const first=shuffle(available.filter(i=>i<25||i>50&&i<92))
 const questions=[...first,...shuffle(available.filter(i=>!first.includes(i)))].slice(0,5)
 if(!questions.length){sheet(title);el('p',modal,tr('Nu există repere disponibile în această regiune.','No landmarks available in this region.'));return}
 const results=[]
 function summary(){
  sheet(title)
  const score=results.filter(a=>a.hit).length
  el('h2',modal,tr('Scor','Score')+' · '+score+' / '+results.length)
  el('p',modal,tr('Alege o structură pentru a o localiza în atlas.','Choose a structure to locate it in the atlas.'))
  for(const {id,hit,answer} of results){
   const b=choice(hit?'check':'close',nameOf(id),'Axial '+(items[id][2]+1)+(hit?'':tr(' · Ai ales ',' · You chose ')+nameOf(answer)),()=>{
    modal.close();showList(false);body.classList.remove('big3');returnView=null;nodal=null;focusMode='';query.value='';tab=0;onlyHere=false;solo=false;shown=new Set([id]);tags=true;lines=false;overlay=1;locate(id)
   })
   b.classList.add(hit?'correct':'wrong')
  }
  button(modal,'reset',tr('Repetă testul','Try again'),startQuiz).className='primary continue'
 }
 function question(){
  const n=results.length,id=questions[n],[x,y,z]=items[id]
  sheet(title)
  const top=el('div',modal,'','quizTop')
  el('span',top,caseId()+' · Axial '+(z+1));el('b',top,(n+1)+' / '+questions.length)
  el('strong',modal,tr('Ce structură este evidențiată?','Which structure is highlighted?'),'prompt')
  const pic=el('canvas',modal,'','question')
  pic.setAttribute('aria-label',tr('Secțiune axială cu structura marcată în turcoaz','Axial slice with the target highlighted in turquoise'))
  const wi=hd?1:id===90?0:id>=25&&id<=50||id>=91||id>=69&&id<=78?3:id>=10&&id<=14?2:1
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
  const grid=el('div',modal,'','answers'),feed=el('div',modal,'','feedback')
  feed.setAttribute('role','status')
  const choices=shuffle([...new Set([...shuffle(pool.filter(i=>i!==id)),...shuffle(ids.filter(i=>i!==id&&i<92))])].slice(0,3).concat(id))
  for(const [i,opt] of choices.entries()){
   const b=button(grid,'',nameOf(opt),()=>{
    results.push({id,answer:opt,hit:opt===id})
    for(const [k,e] of [...grid.children].entries()){
     e.disabled=true
     if(choices[k]===id)e.classList.add('correct')
     else if(e===b)e.classList.add('wrong')
    }
    feed.textContent=(opt===id?tr('Corect. ','Correct. '):tr('Răspuns corect — ','Correct answer — '))+nameOf(id)+' · '+names[id][1-lang]
    const next=button(modal,'right',results.length===questions.length?tr('Vezi rezultatul','See results'):tr('Mai departe','Next'),results.length===questions.length?summary:question)
    next.className='primary continue';next.focus()
   })
   b.dataset.letter='ABCD'[i]
  }
  el('small',modal,tr('Exercițiu pe măști anatomice orientative.','Practice with approximate anatomical masks.'),'quizNote')
  grid.firstChild.focus({preventScroll:true})
 }
 question()
}

function studyContext(dest,locateButton){
 const node=nodal
 const entries=node?stations.filter(s=>s.region===node.region&&s.point[+hd]):focusIds()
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
