'use strict'
const param=new URLSearchParams(location.search)
let lang=param.get('lang')==='en'?1:0
const tr=(a,b)=>lang?b:a,txt=a=>a[lang],normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const string=(v,d=2)=>v.toFixed(d).replace('.',tr(',','.'))
const icons={...studioIcons,
 nodes:'M12 7a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5M5 21a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5M19 21a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5M12 7v4m-7 5v-2q0-3 3-3h8q3 0 3 3v2',
 down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',minus:'M5 12h14',plus:'M5 12h14M12 5v14',close:'M5 5l14 14M19 5L5 19',
 book:'M12 6C8 3 6 3 2 4v15c4-1 6-1 10 2 4-3 6-3 10-2V4c-4-1-6-1-10 2v15',
 file:'M14 3H5v18h14V8zM14 3v5h5M9 12h6m-6 4h6',info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 16v-5m0-3v.1',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',eye:'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 closed:'M3 3l18 18M10 5.2q7-1 12 6.8l-3 3M5 8l-3 4q6 10 14 6',contrast:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18M15 6v12M18 9v6',
 layout:'M3 4h18v16H3zM14 4v16M14 12h7',expand:'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6',collapse:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6',
 play:'M6 3l14 9-14 9z',pause:'M7 5v14M17 5v14',cube:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
 plane:'M2 12l10-5 10 5-10 5zM12 3v4m0 10v4',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',target:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 edge:'M5 6q6-6 12 0t1 11q-5 6-11 3T5 6z',tag:'M3 3h9l9 9-9 9-9-9zM8 8h.1',
 cross:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v6m0 8v6M2 12h6m8 0h6',
 pan:'M12 2v20M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
 ruler:'M2 16L16 2l6 6L8 22zM6 12l3 3m0-6 2 2m1-5 3 3',roi:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 12h4M12 10v4',
 pointer:'M4 3l16 8-7 2-3 7z',check:'M4 12l5 5L20 6',trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
 save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',copy:'M8 8h12v13H8zM4 17V4h12',dot:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
}
const icon=(k,n=17)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
function el(tag,parent,text='',cls=''){let e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e}
function tool(b,k,title,short=false){
 const key=k+title+short
 if(b.dataset.key!==key){b.dataset.key=key;b.innerHTML=k?icon(k):'';if(!short)el('span',b,title);b.title=title;b.setAttribute('aria-label',title)}
 return b
}
function button(p,k,title,fn,short=false){const b=tool(el('button',p),k,title,short);b.onclick=fn;return b}
function mark(b,on){b.classList.toggle('active',!!on);b.setAttribute('aria-pressed',!!on);return b}
function dot(p,id){const i=el('i',p);i.style.background=colors[id];p.prepend(i)}
const modal=$('modal'),query=$('query'),scan=$('scan'),slice=$('slice'),body=document.body
const small=matchMedia('(max-width: 930px)'),noRail=matchMedia('(max-width: 930px)')
const hdNames=[['Splină','Spleen'],['Rinichi drept','Right kidney'],['Rinichi stâng','Left kidney'],['Vezică biliară','Gallbladder'],['Esofag','Esophagus'],['Ficat','Liver'],['Stomac','Stomach'],['Aortă','Aorta'],['Venă cavă inferioară','Inferior vena cava'],['Pancreas','Pancreas'],['Suprarenală dreaptă','Right adrenal gland'],['Suprarenală stângă','Left adrenal gland'],['Duoden','Duodenum'],['Vezică urinară','Urinary bladder'],['Uter / prostată','Uterus / prostate']]
const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const anatomy=[
 [['Cap și gât','Head & neck',[90,91,17,57,58]],['Torace','Chest',[10,11,12,13,14,16,15,51,61]],['Vase','Vessels',[52,53,54,55,56,59,60,62,63,64,65,66,67,68]],['Abdomen și pelvis','Abdomen & pelvis',[5,4,7,1,2,3,8,9,6,19,18,20,21,22,23,24]],['Ficat · segmente Couinaud','Liver · Couinaud segments',seq(120,127)],['Plămâni · segmente bronhopulmonare','Lungs · bronchopulmonary segments',seq(128,145)],['Coloană','Spine',[79,...seq(25,50).reverse()]],['Schelet','Skeleton',[...seq(69,78),...seq(92,117)]],['Mușchi','Muscles',seq(80,89)]],
 [['Organe abdominale','Abdominal organs',[6,4,1,10,7,13,5]],['Ficat · segmente Couinaud','Liver · Couinaud segments',seq(120,127)],['Rinichi și suprarenale','Kidneys & adrenals',[2,3,11,12]],['Vase','Vessels',[8,9]],['Pelvis','Pelvis',[14,15]]]
]
const shades=['#eeab6b','#79cec9','#f68e9d','#ac9bec','#7ac2f8','#f4c565','#8ad2a0','#eca5d2']
const hdColors=['','#bd98fb','#55dace','#67bcff','#a2d86c','#e9ca9f','#ec916d','#f7b3b0','#ff626d','#8198fb','#ffd06e','#e7e67a','#dda7df','#f396ce','#6bcff2','#dda6bc']
const bodyColors={1:'#bb96e7',2:'#5dd4c7',3:'#71bcfc',5:'#ef936f',6:'#efa9ae',7:'#ffcd6c',10:'#45dec7',11:'#9c90ec',12:'#63bafa',13:'#f6c373',14:'#6ad394',16:'#f6cb90',51:'#ee8089',52:'#ff6974',53:'#83b5fa',62:'#7ba8fa',63:'#83a3ff',90:'#e599af',91:'#dcd4c1'}
const presets=[[95,40,'Cerebrală','Brain'],[400,50,'Țesuturi moi','Soft tissue'],[1500,-500,'Pulmonară','Lung'],[1800,400,'Osoasă','Bone'],[850,180,'Vasculară','Vascular'],[160,60,'Hepatică','Liver']]
const planeNames=()=>tr(['Axial','Coronal','Sagital'],['Axial','Coronal','Sagittal'])
const examName=h=>studyTitle(h?1:male?2:0)
let hd=true,vol,manifest,items,names,colors,ids,allIds,shown,solo,picked,pos,axis,windowId,ww,wc,zoom,pan,action,overlay=1,tags=true,lines=false,held=false,alpha=.16,tab=0,measure=null,drag=null,quick=false,stopTimer,playTimer,frame=0,mFrame=0,mFast=false,generation=0,modelKey='',hideTimer
let segMeshes={},modelTags=true,views=[],recs=[[],[],[]],markId=-1
const model=new Surface($('surface'),id=>locate(id),scheduleModel)
const active=()=>pos[2-axis],nameOf=id=>names[id]?txt(names[id]):'',caseId=()=>studies[studyIndex()]
const noteList=()=>recs[studyIndex()]
const enabled=()=>solo&&picked?[picked]:allIds.filter(i=>shown.has(i))
// Segment sets that replace an organ while shown: Couinaud on both cases, bronchopulmonary on s1380.
const lobes=[10,11,12,13,14]
const parcelKinds={
 liver:{data:couinaud,base:119,file:()=>'couinaud/'+(hd?'amos0358':'s1380'),info:()=>couinaud[hd?'amos0358':'s1380'],parents:()=>[vol.liver]},
 lung:{data:lungSegs,base:127,file:()=>'lungseg/s1380',info:()=>lungSegs.s1380,parents:()=>lobes}
}
const kinds=()=>male?[]:hd?['liver']:['liver','lung']
const kindOf=id=>male?null:id>=120&&id<128?'liver':id>=128&&id<146&&!hd?'lung':null
const isSegment=id=>!!kindOf(id)
const curWindow=()=>windowId<0?tr('Manuală','Custom'):presets[windowId][2+lang]
function message(s){clearTimeout(hideTimer);$('toast').hidden=false;$('toast').textContent=s;hideTimer=setTimeout(()=>$('toast').hidden=true,2300)}
function showList(on=true){if(on)panelMode(false);body.classList.toggle('listed',on);if(!on)query.blur()}
function windowTo(i){windowId=i;[ww,wc]=presets[i]}
function stop(){if(playTimer){clearInterval(playTimer);playTimer=null;tool($('play'),'play',tr('Redă','Play'),true)}}
function restore(){split=0;hidePeek();clearTimeout(stopTimer);quick=false;zoom=1;pan=[0,0];measure=null;drag=null;action='browse';stop()}
function defaults(){
 focusMode="";onlyHere=false;returnView=null
 nodal=null
 restore();model.reset();axis=0;pos=centerFor(hd?85:male?249:235);picked=0;solo=false;shown=new Set(hd?ids:[10,11,12,13,14,16,51,52])
 windowTo(hd?1:2);tags=true;lines=false;overlay=1;held=false;markId=-1;tab=0;query.value='';alpha=.16
}
function openExam(isHD,isMale=false){
 panelMode(false)
 modal.close();showList(false);vol?.controller.abort();hd=isHD;male=!hd&&isMale;views=[];generation++;modelKey=''
 vol=new Volume(hd,manifest,male)
 const entries=male?maleData.entries:hd?manifest.items.map((v,j)=>[j+1,...hdNames[j],...v]):structures
 items={};names={};colors={};ids=[]
 for(const [id,ro,en,...coords] of entries){
  const english=en.replace(/^Rib (left|right) (\d+)$/,(_,side,n)=>'Rib '+n+' '+side).replace(/^Lung /,'').replace('Iliac vena','Iliac vein').replace('Clavicula','Clavicle').replace('Autochthon','Deep back muscles').replace('Hip ','Hip bone ').replace(/^(.+) (left|right)$/,(_,what,side)=>side[0].toUpperCase()+side.slice(1)+' '+what.toLowerCase())
  ids.push(id);items[id]=coords;names[id]=[ro,hd?en:english]
  colors[id]=hd?hdColors[id]:(bodyColors[id]||((id>=25&&id<=50)||id>=92?'#e1d3b6':shades[id%8]))
 }
 allIds=[...ids];segMeshes={}
 for(const kind of kinds()){
  const {data,info}=parcelKinds[kind]
  data.ids.forEach((id,k)=>{items[id]=info().items[k];names[id]=data.names[k];colors[id]=data.colors[k]})
  allIds.push(...data.ids)
 }
 startGroups();defaults();model.open(vol);renderUI();load()
}
function load(){
 const current=vol
 updateProgress()
 vol.run(()=>pos[2],i=>{
  if(vol!==current)return
  updateProgress()
  if(i>=0){generation++;schedule()}
 })
}
function updateProgress(){
 projectLoaded(vol)
 const ready=vol.loaded===vol.hash.length
 $('progress').hidden=ready;$('progress').value=vol.loaded/vol.hash.length
 $('status').textContent=caseId()+' · '+(vol.fail.size?tr('Date incomplete','Incomplete'):ready?'16 bit HU':Math.floor(100*vol.loaded/vol.hash.length)+'%')
 $('retry').hidden=vol.busy||!vol.fail.size
}
function locate(id){
 if(focusMode&&kindOf(id)!==focusMode)focusMode=''
 if(tab===3)tab=0
 if(kindOf(id))parcelKinds[kindOf(id)].parents().forEach(p=>shown.delete(p))
 for(const k of kinds())if(parcelKinds[k].parents().includes(id))parcelKinds[k].data.ids.forEach(i=>shown.delete(i))
 if(nodal){nodal=null;tab=0;query.value=""}
 restore();picked=id;shown.add(id);if(!overlay)overlay=1
 pos=items[id].slice(0,3);axis=0;markId=-1
 if(!hd)windowTo(kindOf(id)==='lung'?2:isSegment(id)?1:id>=25&&id<=50||id>=91||id>=69&&id<=78?3:id===90?0:id>=10&&id<=14?2:1)
 showList(false);sync();revealLayer(id)
}
function jump(j){
 focusMode='';nodal=null;tab=0;onlyHere=false
 const c=cards[studyIndex()][j];restore();axis=0;markId=j;picked=0;solo=false;shown=new Set(c[2].filter(i=>items[i]));windowTo(c[3]);overlay=1;tags=true
 pos=centerFor(c[4]);query.value='';returnView=null;lines=false
 for(const [a,,group] of anatomy[+hd])if(group.some(id=>shown.has(id)))folds.delete(foldKey(a))
 showList(false);sync();if(shown.size)revealLayer([...shown][0])
}
function switchAxis(i){if(axis===i)return;restore();axis=i;sync()}
function scrub(n,fast=true){
 $('tooltip').hidden=true
 const d=2-axis
 pos[d]=clamp(Math.round(n),0,vol.size[d]-1);measure=null;markId=-1
 if(fast){quick=true;clearTimeout(stopTimer);stopTimer=setTimeout(()=>{quick=false;schedule();scheduleModel()},135)}
 schedule()
}
function noteButton(){tool($('notes'),'file',tr('Fișa mea','My notes')+(noteList().length?' · '+noteList().length:''))}
function renderUI(){
 document.documentElement.lang=tr('ro','en')
 const h=$('exam');h.replaceChildren();el('span',h,examName(hd));el('small',h,hd?string(1.25)+' mm':string(1.5,1)+' mm');h.insertAdjacentHTML('beforeend',icon('down',15))
 setupStudio()
 tool($('guides'),'book',tr('Ghiduri','Guides'));noteButton();$('language').textContent=tr('RO','EN');$('language').title=tr('English','Română')
 tool($('info'),'info',tr('Ajutor','Help'),true)
 $('browser').replaceChildren()
 ;[tr('Anatomie','Anatomy'),tr('Repere','Landmarks'),tr('Salvate','Saved')].forEach((s,i)=>button($('browser'),['layers','pin','bookmark'][i],s,()=>{showTab(i===2?3:i)}))
 if(!$('searchBox').querySelector('svg'))$('searchBox').insertAdjacentHTML('afterbegin',icon('search'))
 query.placeholder=tr('Caută în structuri','Search structures');query.setAttribute('aria-label',query.placeholder)
 tool($('done'),'check',tr('Înapoi la CT','Return to CT'))
 $('planes').replaceChildren();planeNames().forEach((n,j)=>button($('planes'),'',n,()=>switchAxis(j)))
 tool($('layout'),'layout',tr('Aspect','Layout'),true)
 tool($('minus'),'minus',tr('Micșorează','Zoom out'),true);tool($('plus'),'plus',tr('Mărește','Zoom in'),true)
 for(const [id,k,ro,en] of [['prev','left','Anterior','Previous'],['next','right','Următor','Next'],['play',playTimer?'pause':'play','Redare','Cine'],['link','plane','Plan CT','CT plane'],['fit','reset','Reașază modelul','Reset model']])tool($(id),k,tr(ro,en),true)
 slice.setAttribute('aria-label',tr('Secțiune','Slice'))
 $('modelbar').firstChild.innerHTML=icon('cube')+tr('Model 3D','3D model')
 const perspectives=$('views3');perspectives.replaceChildren()
 ;[tr('Anterior','Front'),tr('Posterior','Back'),tr('Lateral','Side')].forEach((s,i)=>button(perspectives,'',s,()=>{model.az=[0,Math.PI,Math.PI/2][i];model.el=0;scheduleModel()}))
 $('options').replaceChildren()
 for(const [id,k,ro,en] of [['plain','eye','CT','CT'],['outline','edge','Contur','Outline'],['fill','layers','Color','Fill'],['view',['eye','edge','layers'][overlay],[tr('CT','CT'),tr('Contur','Outline'),tr('Color','Fill')][overlay],[tr('CT','CT'),tr('Contur','Outline'),tr('Color','Fill')][overlay]],['labels','tag','Etichete','Labels'],['cross','cross','Linii','Lines'],['more','more','Mai mult','More'],['show3','cube','3D','3D']]){
  const b=button($('options'),k,tr(ro,en),()=>{
   if(id==='show3'){big3();return}
   if(id==='more'){moreSheet();return}
   if(id==='view'){split=0;overlay=(overlay+1)%3;sync();return}
   if(id==='labels'&&split){split=0;tags=true;sync();return}
   if(id==='plain')split=0
   if(id==='labels'){tags=!tags||!overlay;if(!overlay)overlay=1}
   else if(id==='cross')lines=!lines
   else overlay=['plain','outline','fill'].indexOf(id)
   sync()
  });b.id=id
 }
 $('instruments').replaceChildren()
 for(const [id,k,ro,en] of [['list','layers','Listă','List'],['browse','pointer','Explorează','Explore'],['window','contrast','Fereastră','Window'],['pan','pan','Mută','Pan'],['measure','ruler','Măsoară','Measure'],['ruler','ruler','Distanță','Length'],['roi','roi','ROI','ROI'],['reset','reset','Reset','Reset']]){
  const b=button($('instruments'),k,tr(ro,en),()=>{
   if(id==='list'){body.classList.remove('immersive','inspectorOff');showList(true);if(picked)revealLayer(picked);return}
   if(id==='reset'){defaults();sync();return}
   if(id==='window'){windowSheet();return}
   if(id==='measure'){measureSheet();return}
   if(['ruler','roi'].includes(id))split=0
   stop();action=action===id?'browse':id;measure=null;sync()
  });b.id=id
 }
 $('notice').textContent=tr('Educațional · Fără validare clinică','Educational · Not clinically validated')
 $('geometry').textContent=vol.size.join(' × ')+'   ·   '+string(vol.pitch[0],hd?3:1)+' × '+string(vol.pitch[1],hd?3:1)+' × '+string(vol.pitch[2],hd?2:1)+' mm'
 tool($('retry'),'reset',tr('Reîncearcă','Retry'))
 $('source').href=hd?'https://doi.org/10.5281/zenodo.7262581':'https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite'
 $('source').textContent=(hd?'AMOS':'CT-Lite')+' · CC BY 4.0'
 prepareAtlas();setupVoxira();updateProgress();sync()
}
function roster(){
 panelState();layerTitle()
 const r=$('roster'),top=r.scrollTop,term=normalize(query.value.trim()),batch=$('batch')
 r.replaceChildren();batch.replaceChildren()
 Array.from($('browser').children).forEach((b,j)=>mark(b,(j===2?3:j)===tab))
 studioState()
 body.classList.toggle('nodal',!!nodal);body.classList.toggle('bookmarks',tab===3);mark($('nodes'),!!nodal)
 query.placeholder=tab===3?tr('Caută în salvate','Search saved views'):nodal?tr('Cod, grupă sau reper','Code, group or landmark'):tr('Caută în structuri','Search structures')
 query.setAttribute('aria-label',query.placeholder)
 if(tab===3)return pinRoster(r,batch,term,top)
 if(nodal)return nodalRoster(r,batch,term,top)
 const matches=(a,b)=>!term||normalize(a+' '+b).includes(term)
 if(tab){
  el('span',batch,tr('Secțiuni cheie','Key slices'))
  button(batch,'',tr('Toate','All layers'),()=>{shown=new Set(ids);solo=false;tab=0;query.value='';sync()})
  cards[studyIndex()].forEach(([a,b,which,wi,z,img],j)=>{
   if(!matches(a,b))return
   let btn=button(r,'',tr(a,b),()=>jump(j));btn.className='landmark';mark(btn,markId===j)
   if(img){const pic=el('img',btn);pic.src='data:image/webp;base64,'+img;pic.alt='';btn.prepend(pic)}
   el('small',btn.lastChild,'Axial '+(z+1)+' · '+which.length+tr(' straturi',' layers'))
  })
 }else{
  anatomyBar(batch,term)
  for(const [a,b,arr] of layerGroups()){
   let list=arr.filter(i=>names[i]&&(matches(...names[i])||matches(a,b))&&(!onlyHere||term||inSlice.has(i)))
   if(!list.length||groupHeader(r,a,b,list,term))continue
   for(const id of list){
    let row=el('div',r,'','line'+(id===picked?' selected':''));row.dataset.id=id
    let label=button(row,'',nameOf(id),()=>locate(id));dot(label,id)
    let on=solo?picked===id:shown.has(id)
    let eye=button(row,on?'eye':'closed',(on?tr('Ascunde ','Hide '):tr('Arată ','Show '))+nameOf(id),()=>{
     changeLayers([id],!on)
    },true);eye.classList.toggle('off',!on);eye.setAttribute('aria-pressed',on)
   }
  }
 }
 if(!r.children.length)el('p',r,onlyHere&&!term?tr('Nicio structură etichetată pe această secțiune.','No labeled structures on this slice.'):tr('Niciun rezultat.','No results.'))
 r.scrollTop=term?0:top
 const legend=$('legend');legend.replaceChildren()
 if(picked){
  el('b',legend,nameOf(picked));dot(legend,picked)
  button(legend,'close',tr('Deselectează','Deselect'),()=>{picked=0;solo=false;sync()},true)
  el('small',legend,tr('Interval axial ','Axial range ')+(items[picked][3]+1)+'–'+(items[picked][4]+1))
  mark(button(legend,'target',solo?tr('Restabilește','Restore'):tr('Izolează','Isolate'),isolate),solo)
  button(legend,'pin',tr('Localizează','Locate'),()=>locate(picked))
  const kind=kindOf(picked)
  if(kind){const d=parcelKinds[kind].data;el('p',legend,txt(d.about[d.ids.indexOf(picked)]),'about')}
  if(!male&&!focusMode&&(picked===vol.liver||kind==='liver'))button(legend,'layers',kind?tr('Ficat întreg','Whole liver'):tr('Segmente Couinaud','Couinaud segments'),()=>liverMode(!kind))
  if(!male&&!focusMode&&!hd&&(lobes.includes(picked)||kind==='lung'))button(legend,'layers',kind?tr('Lobi pulmonari','Lung lobes'):tr('Segmente bronhopulmonare','Bronchopulmonary segments'),()=>lungMode(!kind))
 }
}
function isolate(){if(!picked)return;solo=!solo;if(!overlay)overlay=1;sync()}
// Shows the liver whole or as Couinaud segments; the slice and 3D views follow the visible layers.
function liverMode(on){
 if(male)return referenceModule('liver')
 if(!on)focusMode=''
 const segs=couinaud.ids
 if(on){shown.delete(vol.liver);segs.forEach(i=>shown.add(i));picked=segs[3];solo=false;pos=items[picked].slice(0,3);axis=0}
 else{segs.forEach(i=>shown.delete(i));shown.add(vol.liver);picked=vol.liver;solo=false}
 overlay=on?2:1;tab=0;nodal=null;showList(false);sync()
}
// Lobes or bronchopulmonary segments, all five lobes at once; the picked lobe opens on its first segment.
function lungMode(on){
 if(male)return referenceModule('lung')
 if(!on)focusMode=''
 const segs=lungSegs.ids
 if(on){
  const first=lobes.includes(picked)?segs[lungSegs.parents.indexOf(picked)]:segs[5]
  lobes.forEach(i=>shown.delete(i));segs.forEach(i=>shown.add(i));picked=first;pos=items[picked].slice(0,3);axis=0;windowTo(2)
 }else{
  const lobe=lungSegs.parents[segs.indexOf(picked)]||12
  segs.forEach(i=>shown.delete(i));lobes.forEach(i=>shown.add(i));picked=lobe
 }
 solo=false;overlay=on?2:1;tab=0;nodal=null;showList(false);sync()
}
function segmentState(){
 const on=enabled(),want=new Set(kinds().filter(k=>on.some(i=>kindOf(i)===k)))
 if([...want].join()!==[...vol.useParcels].join()){vol.useParcels=want;generation++}
 const v=vol
 for(const k of want){
  const c=parcelKinds[k]
  if(!v.parcelLoad[k])v.loadParcel(k,c.file()+'.bin',c.info(),c.base,c.parents()).then(()=>{if(v===vol){generation++;sync()}},e=>{if(v===vol){delete v.parcelLoad[k];console.error(e);message(tr('Segmentele nu s-au încărcat.','Segments failed to load.'))}})
  if(!segMeshes[k]){segMeshes[k]=true;model.extra(c.file()+'.mesh',v).catch(e=>{if(v===vol){delete segMeshes[k];console.error(e);message(tr('Modelul segmentelor nu s-a încărcat.','Segment model failed to load.'))}})}
 }
}
function sync(){
 segmentState()
 roster()
 Array.from($('planes').children).forEach((b,j)=>mark(b,j===axis))
 for(const b of $('instruments').children)mark(b,b.id===action||b.id==='measure'&&['ruler','roi'].includes(action))
 const view=$('view');if(view){tool(view,['eye','edge','layers'][overlay],[tr('CT','CT'),tr('Contur','Outline'),tr('Color','Fill')][overlay]);view.title=tr('Afișare: ','Display: ')+view.textContent}
 tool($('expand'),body.classList.contains('immersive')?'collapse':'expand',tr('Extinde sau restrânge','Expand or restore'),true)
 ;['plain','outline','fill'].forEach((k,j)=>mark($(k),j===overlay));mark($('labels'),tags&&overlay&&!split);mark($('cross'),lines)
 scan.style.cursor=action==='pan'?'grab':action==='window'?'ew-resize':'crosshair'
 slice.max=vol.size[2-axis]-1
 $('extent').hidden=axis!==0||!picked
 if(picked){const [x,y,z,lo,hi]=items[picked];$('extent').style.cssText='left:'+100*lo/vol.size[2]+'%;width:'+100*(hi-lo+1)/vol.size[2]+'%;background:'+colors[picked]}
 $('tooltip').hidden=true;modelKey='';schedule();scheduleModel()
}
function scheduleModel(fast=false){
 mFast=fast
 if(!mFrame)mFrame=requestAnimationFrame(()=>{
  mFrame=0
  if(!vol)return
  const enlarged=body.classList.contains('big3')
  tool($('large'),enlarged?'collapse':'expand',tr('Extinde sau restrânge','Expand or restore'),true)
  mark($('link'),model.lock)
  $('labels3').hidden=!enlarged;mark(tool($('labels3'),'tag',tr('Etichete 3D','3D labels'),true),modelTags)
  const pelvic=i=>i>=14&&i<120
  let list=enabled()
  for(const k of vol.useParcels){const p=parcelKinds[k].parents();list=list.filter(i=>!p.includes(i))}
  if(hd&&!axis&&!solo&&list.some(i=>!pelvic(i))&&list.some(pelvic)){
   list=list.filter(i=>pos[2]>=214?pelvic(i):!pelvic(i))
  }
  $('orient').textContent=hd?(list.some(i=>!pelvic(i))&&list.some(pelvic)?'0358':pelvic(list[0])?'Pelvis':'Abdomen'):caseId()
  $('solo3').hidden=!picked
  if(picked){tool($('solo3'),'target',solo?tr('Restabilește','Restore'):nameOf(picked)+' · '+tr('Izolează','Isolate'))}
  const msg=model.state==='error'?tr('Model indisponibil','Model unavailable'):model.state!=='ok'?tr('Se încarcă modelul…','Loading model…'):tr('Activează un strat','Show a layer')
  model.render(list,picked,colors,axis,pos,mFast,msg)
  model.boxes=[];if(!mFast&&body.classList.contains('big3')&&modelTags&&model.pick)labelModel()
 })
}
function schedule(){
 if(!measure)$('result').hidden=true
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!vol)return
  stationBar()
  const key=[axis,active(),model.lock,hd&&pos[2]>=214].join()
  if(key!==modelKey){modelKey=key;scheduleModel()}
  const i=active()
  slice.value=i;slice.style.setProperty('--p',100*i/(vol.size[2-axis]-1)+'%')
  $('count').textContent=(i+1)+' / '+vol.size[2-axis];$('prev').disabled=!i;$('next').disabled=i===vol.size[2-axis]-1
  $('zval').textContent=Math.round(zoom*100)+'%';tool($('preset'),'contrast',curWindow())
  $('minus').disabled=zoom<=.6;$('plus').disabled=zoom>=5
  const top=caseId()+'  ·  '+string(vol.pitch[2-axis],hd&&axis?3:hd?2:1)+' mm'
  if($('meta').dataset.key!==top+picked+lang+studyIndex()){
   $('meta').dataset.key=top+picked+lang+studyIndex();$('meta').replaceChildren()
   el('b',$('meta'),top);const l=el('span',$('meta'),picked?nameOf(picked):'');if(picked)l.style.color=colors[picked]
  }
  const hu=vol.sample(...pos)
  $('values').textContent='W '+ww+'   L '+wc+(lines&&hu&&!hu.padding?'   ·   '+hu.hu+' HU':'')
  $('loading').textContent=axis===0&&!hu?(vol.fail.has(Math.floor(pos[2]/vol.step))?tr('Secțiune indisponibilă','Slice unavailable'):tr('Se încarcă…','Loading…')):axis&&vol.loaded!==vol.hash.length?tr('MPR parțial','Partial MPR'):''
  draw(scan,axis,true)
  studioFrame();atlasFrame();voxFrame()
  const rest=[0,1,2].filter(j=>j!==axis)
  for(let k=0;k<2;k++){
   let c=$('aux'+k),a=rest[k]
   tool(c.nextElementSibling,'expand',planeNames()[a]);c.nextElementSibling.onclick=()=>switchAxis(a)
   c.parentElement.dataset.plane=a
   if(c.clientWidth)draw(c,a,false)
  }
 })
}
const indices=a=>[a===2?1:0,a?2:1,2-a]
function draw(c,a,main){
 const w=c.clientWidth,h=c.clientHeight
 if(!w||!h)return
 const ratio=Math.min(2,devicePixelRatio)
 if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)}
 const ctx=c.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h)
 const [u,v,t]=indices(a),pix=vol.pitch,cols=vol.size[u],rows=vol.size[v],index=pos[t]
 let vw=cols,vh=rows,cx=cols/2,cy=rows/2
 if(!a){
  if(hd){cy=pos[2]>204?257:273;vh=438}
  else if(male){
   const cranial=pos[2]<150
   vw=cranial?185:320;vh=cranial?182:240;cy=cranial?144:175
  }
  else if(pos[2]<150){vw=167;vh=162;cy=104}
  else {vh=217;cy=117}
 }
 const scale=Math.min(w/(vw*pix[u]),h/(vh*pix[v]))*(main?zoom:1)
 if(main&&zoom>1){cx=pos[u]+.5;cy=pos[v]+.5}
 const sx=pix[u]*scale,sy=pix[v]*scale,ox=w/2-cx*sx+(main?pan[0]:0),oy=h/2-cy*sy+(main?pan[1]:0)
 const key=[hd,a,index,ww,wc,a?generation:!!vol.blocks[Math.floor(index/vol.step)],[...vol.useParcels].filter(k=>vol.parcels[k]).join('+')].join()
 let f=views[a]
 if(!f||key!==f.key){f=views[a]=vol.slice(a,index,ww,wc);f.key=key;f.reformat=!!a}
 const X=x=>ox+sx*x,Y=y=>oy+sy*y
 c.map={a,u,v,t,w,h,scale,sx,sy,ox,oy,X,Y,boxes:[]}
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=quick?'low':'high'
 const fine=main&&!quick&&!drag&&!f.missing.includes(1)&&(sx*ratio>1.25||sy*ratio>1.25)
 const img=fine?detail(f,clamp(Math.round(sx*ratio),1,3),clamp(Math.round(sy*ratio),1,4),ww,wc):f.buf
 ctx.drawImage(img,ox,oy,cols*sx,rows*sy)
 const mode=held?0:overlay,labels=[]
 const boundary=main&&split&&mode&&!measure?Math.round(split*w):0
 if(boundary){ctx.save();ctx.beginPath();ctx.rect(boundary,0,w-boundary,h);ctx.clip()}
 if(mode&&(!quick||main)&&(main||picked)){
  const group=main?enabled():[picked],idKey=group.join()
  if(f.group!==idKey){
   let ok=new Uint8Array(256);group.forEach(id=>ok[id]=1)
   f.paths=contours(f,ok);f.group=idKey
  }
  ctx.save();ctx.translate(ox,oy);ctx.scale(sx,sy)
  ctx.lineJoin='round';ctx.lineCap='round'
  for(const [id,{path,anchor}] of f.paths){
   const selected=id===picked
   ctx.globalAlpha=selected?.98:picked?.52:.9
   ctx.strokeStyle=colors[id];ctx.lineWidth=(selected?2:main?1.22:.85)/Math.sqrt(sx*sy)
   if(mode===2||selected){ctx.fillStyle=colors[id];ctx.globalAlpha=selected?.28:alpha;ctx.fill(path,'evenodd');ctx.globalAlpha=selected?.98:picked?.48:.93}
   ctx.stroke(path)
   if(main&&tags&&anchor&&(f.sizes[id]>=15||selected)){
    let x=X(anchor[0]),y=Y(anchor[1])
    if(x>4&&x<w-4&&y>5&&y<h-5)labels.push({x,y,id,rank:f.sizes[id]+(selected?1e8:0)})
   }
  }
  ctx.restore()
 }
 if(boundary)ctx.restore()
 if(!main&&nodal&&!held)drawRegion(ctx,c.map,index,false)
 if((!main||lines)&&!held){
  const x=X(pos[u]+.5),y=Y(pos[v]+.5)
  ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,y-5);ctx.moveTo(x,y+5);ctx.lineTo(x,h);ctx.moveTo(0,y);ctx.lineTo(x-5,y);ctx.moveTo(x+5,y);ctx.lineTo(w,y)
  ctx.strokeStyle='#66f2d6c9';ctx.stroke()
 }
 if(main){
  const len=scale*50<Math.min(125,w*.3)?50:scale*20<w*.28?20:10
  $('scale').textContent=len+' mm';$('scale').style.width=len*scale+'px'
  if(boundary){
   if(nodal){
    ctx.save();ctx.beginPath();ctx.rect(boundary,0,w-boundary,h);ctx.clip()
    drawRegion(ctx,c.map,index,true);ctx.restore()
   }
   ctx.fillStyle='#061127aa';ctx.fillRect(boundary-1.5,0,3,h)
   ctx.fillStyle='#ecf4ff';ctx.fillRect(boundary-.75,0,1.5,h)
  }else{
  if(nodal&&!held)drawRegion(ctx,c.map,index,true)
  if(nodal)drawStations(ctx,c.map)
  else if(!quick&&!held&&!measure&&labels.length)annotate(ctx,c.map,labels)
  }
  if(measure&&!held)drawMeasure(ctx,c.map)
 }
 ctx.font=(main?'bold 12':'10')+'px system-ui';ctx.fillStyle='#e7f2ff';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=3
 ctx.fillText(a===2?'A':'R',10,h/2);ctx.fillText(a===2?'P':'L',w-10,h/2)
 if(w>240){ctx.fillText(a?'S':'A',w/2,17);ctx.fillText(a?'I':'P',w/2,h-9)}
 ctx.shadowBlur=0
}
function annotate(ctx,map,all){
 const {w,h}=map
 if(h<170)return
 const n=h<260?2:w<480?3:4
 ctx.font='550 '+(w<480?11:12)+'px system-ui';ctx.textAlign='center'
 const best=all.sort((a,b)=>b.rank-a.rank).slice(0,n).sort((a,b)=>a.y-b.y)
 if(map.a&&w>535&&h>360){
  const sides=[[],[]]
  for(const p of best){
   const prefer=+(p.x>w/2)
   sides[sides[prefer].length>=5?1-prefer:prefer].push(p)
  }
  for(const [side,pts] of sides.entries()){
   let y0=55
   for(const [j,p] of pts.entries()){
    const name=nameOf(p.id),color=colors[p.id],tw=Math.min(w*.24,ctx.measureText(name).width+18),th=26
    const y=clamp(p.y,y0,h-55-33*(pts.length-1-j));y0=y+33
    const x=side?w-tw/2-12:tw/2+12
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(x,y)
    ctx.lineWidth=3;ctx.strokeStyle='#0009';ctx.stroke();ctx.lineWidth=1.2;ctx.strokeStyle=color;ctx.stroke()
    ctx.beginPath();ctx.arc(p.x,p.y,3,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()
    ctx.beginPath();ctx.roundRect(x-tw/2,y-13,tw,th,6);ctx.fillStyle='#0a111bf5';ctx.fill();ctx.strokeStyle=color+'ad';ctx.stroke()
    ctx.fillStyle='#f9fcff';ctx.fillText(name,x,y+4,tw-12);map.boxes.push({x,y,tw,th,p})
   }
  }
  return
 }
 const groups=[best.slice(0,Math.ceil(best.length/2)),best.slice(Math.ceil(best.length/2))]
 ctx.font='550 '+(w<480?11:12)+'px system-ui';ctx.textAlign='center'
 const tags=[]
 for(let j=0;j<2;j++){
  const pts=groups[j].sort((a,b)=>a.x-b.x),width=w/pts.length
  for(let l=0;l<pts.length;l++){
   let p=pts[l],title=nameOf(p.id),tw=Math.min(width-10,ctx.measureText(title).width+26),th=w<480?24:28
   let x=clamp(p.x,l*width+tw/2+5,(l+1)*width-tw/2-5)
   let y=j?h-(h<300?43:58):(h<300?58:76)
   if(h>410){const pad=w<480?Math.min(126,Math.max(58,(h-w*.66)*.36)):Math.max(62,(h-w*.64)*.34);y=j?h-pad:pad}
   const col=colors[p.id],edge=y+(j?-1:1)*th/2
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(x,edge+(j?-1:1)*12);ctx.lineTo(x,edge)
   ctx.lineWidth=3.1;ctx.strokeStyle='#0009';ctx.stroke();ctx.lineWidth=1.15;ctx.strokeStyle=col;ctx.stroke()
   ctx.beginPath();ctx.arc(p.x,p.y,3.3,0,2*Math.PI);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#091019';ctx.stroke()
   tags.push({x,y,tw,th,p,col,title})
  }
 }
 for(const {x,y,tw,th,p,col,title} of tags){
  ctx.beginPath();ctx.roundRect(x-tw/2,y-th/2,tw,th,th/2);ctx.fillStyle=p.id===picked?'#f2edff':'#121117f7';ctx.fill()
  ctx.strokeStyle=col+'99';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(x-tw/2+11,y,3,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.fillStyle=p.id===picked?'#0c1820':'#eef7ff';ctx.fillText(title,x+5,y+4,tw-22)
  map.boxes.push({x,y,tw,th,p})
 }
}
function drawMeasure(ctx,{X,Y,sx,sy}){
 const {start:[x,y],end:[xx,yy],kind}=measure
 const ax=X(x+.5),ay=Y(y+.5),bx=X(xx+.5),by=Y(yy+.5)
 ctx.strokeStyle='#ffe28b';ctx.lineWidth=1.6;ctx.beginPath()
 if(kind==='roi')ctx.arc(ax,ay,Math.hypot(ax-bx,ay-by),0,Math.PI*2)
 else{ctx.moveTo(ax,ay);ctx.lineTo(bx,by)}
 ctx.stroke();ctx.fillStyle='#fed980'
 for(const [u,v] of [[ax,ay],[bx,by]]){ctx.beginPath();ctx.arc(u,v,3,0,2*Math.PI);ctx.fill()}
}
function computeMark(){
 const {start:[x,y],end:[x2,y2],kind}=measure
 const [u,v]=indices(axis),dx=vol.pitch[u],dy=vol.pitch[v],r=Math.hypot((x2-x)*dx,(y2-y)*dy)
 if(!r||axis&&vol.loaded!==vol.hash.length)return null
 if(kind==='ruler'){
  let p=pos.slice()
  for(const [a,b] of [[x,y],[x2,y2]]){p[u]=a;p[v]=b;let s=vol.sample(...p);if(!s||s.padding)return null}
  return {mm:r}
 }
 let n=0,sum=0,squares=0,point=pos.slice()
 for(let j=y-Math.floor(r/dy);j<=y+Math.floor(r/dy);j++)for(let i=x-Math.floor(r/dx);i<=x+Math.floor(r/dx);i++){
  if(((i-x)*dx)**2+((j-y)*dy)**2>r*r+1e-8)continue
  point[u]=i;point[v]=j
  const s=vol.sample(...point)
  if(!s||s.padding)return null
  n++;sum+=s.hu;squares+=s.hu*s.hu
 }
 return {n,avg:sum/n,sd:Math.sqrt(Math.max(0,squares/n-(sum/n)**2)),radius:r}
}
function describe(m){
 if(!m)return ''
 return m.mm?string(m.mm,1)+' mm':'ROI '+string(m.avg,1)+' ± '+string(m.sd,1)+' HU · n='+m.n
}
function result(){
 const r=$('result');r.hidden=!measure
 if(!measure)return
 r.replaceChildren()
 const value=measure.value
 el('span',r,value?describe(value):tr('Trasează în zona încărcată','Draw within the loaded area'))
 if(value)button(r,'file',tr('Adaugă în fișă','Add to notes'),()=>editNote(),true)
 button(r,'close',tr('Șterge','Clear'),()=>{measure=null;result();schedule()},true)
}
function position(c,x,y){
 const m=c.map;if(!m)return null
 const p=pos.slice()
 p[m.u]=Math.floor((x-m.ox)/m.sx);p[m.v]=Math.floor((y-m.oy)/m.sy)
 if(p.some((v,i)=>v<0||v>=vol.size[i]))return null
 return p
}
function setPoint(p){
 if(!p||!vol.sample(...p))return
 pos=p;markId=-1;measure=null
 const id=vol.sample(...p).id;picked=id
 if(id){
  if(focusMode&&kindOf(id)!==focusMode)focusMode=''
  shown.add(id)
 }else solo=false
 lines=true;sync()
}
function dragEnd(e){
 if(!drag)return
 const d=drag;drag=null;schedule()
 if(measure&&['roi','ruler'].includes(action)){measure.value=computeMark();result();schedule();return}
 if(d.moved||action!=='browse')return
 const hit=scan.map?.nodes?.find(o=>Math.abs(e.offsetX-o.u)<o.tw/2+4&&Math.abs(e.offsetY-o.v)<o.th/2+4)
 if(hit&&onReference()&&overlay&&tags&&!held)return goStation(hit.s)
 const b=scan.map?.boxes.find(o=>Math.abs(e.offsetX-o.x)<o.tw/2+4&&Math.abs(e.offsetY-o.y)<o.th/2+4)
 setPoint(position(scan,b?b.p.x:e.offsetX,b?b.p.y:e.offsetY))
}
function zoomBy(delta){
 zoom=clamp(Math.round((zoom+delta)*100)/100,.6,5)
 if(zoom<=1)pan=[0,0];schedule()
}
scan.onpointerdown=e=>{
 if(!vol||!scan.map)return
 stop();$('tooltip').hidden=true
 const p=position(scan,e.offsetX,e.offsetY),{u,v}=scan.map
 if(action==='roi'||action==='ruler'){
  if(axis&&vol.loaded!==vol.hash.length){message(tr('Așteaptă încărcarea tuturor secțiunilor.','Wait for the complete volume.'));return}
  if(!p||!vol.sample(...p))return
  measure={start:[p[u],p[v]],end:[p[u],p[v]],kind:action};$('result').hidden=true;schedule()
 }
 drag={x:e.clientX,y:e.clientY,last:e.clientY,pan,ww,wc,moved:false};scan.setPointerCapture(e.pointerId)
}
scan.onpointermove=e=>{
 const m=scan.map;if(!m)return
 const p=position(scan,e.offsetX,e.offsetY)
 if(!drag){
  if(measure||e.pointerType==='touch'||action!=='browse'||!p||held){$('tooltip').hidden=true;return}
  const s=vol.sample(...p),tip=$('tooltip')
  if(!s||s.padding){tip.hidden=true;return}
  tip.hidden=false;tip.textContent=(s.id&&overlay?nameOf(s.id)+' · ':'')+s.hu+' HU'
  tip.style.left=clamp(e.offsetX+12,2,m.w-tip.offsetWidth-5)+'px';tip.style.top=Math.max(2,e.offsetY-42)+'px';return
 }
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>3)drag.moved=true
 if(action==='browse'){
  const n=Math.trunc((e.clientY-drag.last)/(e.pointerType==='touch'?4:6))
  if(n){drag.last+=n*(e.pointerType==='touch'?4:6);scrub(active()-n)}return
 }
 if(action==='window'){
  ww=clamp(Math.round(drag.ww+dx*3),2,4096);wc=clamp(Math.round(drag.wc-dy*2),-1024,3071);windowId=-1
 }else if(action==='pan'){
  pan=[clamp(drag.pan[0]+dx,-m.w*.75,m.w*.75),clamp(drag.pan[1]+dy,-m.h*.75,m.h*.75)]
 }else if(measure&&p)measure.end=[p[m.u],p[m.v]]
 schedule()
}
scan.onpointerup=dragEnd
scan.onpointercancel=()=>{drag=null;if(measure&&!measure.value)measure=null;schedule()}
scan.onpointerleave=()=>$('tooltip').hidden=true
for(const c of [scan,$('aux0'),$('aux1')]){
 c.onwheel=e=>{
  e.preventDefault();stop();$('tooltip').hidden=true
  if(!c.map)return
  if(e.ctrlKey||e.metaKey)zoomBy(-Math.sign(e.deltaY)*.2)
  else if(c===scan)scrub(active()+Math.sign(e.deltaY))
  else{const i=c.map.t;pos[i]=clamp(pos[i]+Math.sign(e.deltaY),0,vol.size[i]-1);lines=true;sync()}
 }
 if(c!==scan)c.onclick=e=>{const p=position(c,e.offsetX,e.offsetY);if(p){pos=p;lines=true;measure=null;sync()}}
 new ResizeObserver(schedule).observe(c)
}
new ResizeObserver(()=>scheduleModel()).observe($('surface'))
function labelModel(){
 const c=model.c,w=c.clientWidth,h=c.clientHeight,ratio=c.width/w,ctx=c.getContext('2d')
 const marks=new Map(),skip=Math.max(2,Math.round(ratio*3))
 for(let y=0;y<c.height;y+=skip)for(let x=0;x<c.width;x+=skip){
  let id=model.pick[y*c.width+x];if(!id)continue
  if(!marks.has(id))marks.set(id,{id,x:0,y:0,n:0,pts:[]})
  let p=marks.get(id);p.x+=x;p.y+=y;p.n++;p.pts.push([x,y])
 }
 const chosen=Array.from(marks.values()).filter(p=>p.n>=20).sort((a,b)=>(b.id===picked?1e8:b.n)-(a.id===picked?1e8:a.n)).slice(0,w<500?4:8)
 for(const p of chosen){
  let mx=p.x/p.n,my=p.y/p.n,near=Infinity
  for(const [x,y] of p.pts){
   const dist=(x-mx)**2+(y-my)**2
   if(dist<near){p.x=x/ratio;p.y=y/ratio;near=dist}
  }
  p.rank=p.n
 }
 if(!chosen.length)return
 ctx.save();ctx.scale(ratio,ratio)
 let layout={w,h,a:1,boxes:[]};annotate(ctx,layout,chosen);model.boxes=layout.boxes
 ctx.restore()
}
function big3(){
 stop();showList(false)
 body.classList.toggle('big3');scheduleModel()
}
function sheet(title){
 stop();modal.replaceChildren()
 const bar=el('div',modal,'','sheetTitle')
 el('strong',bar,title);button(bar,'close',tr('Închide','Close'),()=>modal.close(),true)
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function choice(iconName,s,caption,fn,on=false){
 const b=typeof fn==='string'?el('a',modal,'','link'):el('button',modal,'','choice')
 if(typeof fn==='string'){b.href=fn;b.target='_blank';b.rel='noopener'}else b.onclick=fn
 b.innerHTML=icon(iconName,20);const label=el('div',b);el('b',label,s);if(caption)el('small',label,caption)
 if(on){b.classList.add('active');el('span',b,'','grow');b.insertAdjacentHTML('beforeend',icon('check'))}
 return b
}
$('exam').onclick=studyMenu
$('guides').onclick=()=>{
 sheet(tr('Ghiduri și module','Guides & modules'))
 choice('nodes',tr('Grupe ganglionare pe CT','Nodal groups on CT'),tr('Deschide harta în vizualizator','Open map in viewer'),()=>{modal.close();openNodes()})
 el('p',modal,tr('Se deschid separat pe cazurile de referință. Pozițiile și notele nu se transferă între cazuri.','Opens in a separate tab on the indicated reference case. Positions and notes stay with each case.'))
 for(const [hash,k,r,e,sub,eng] of [['report','file','Raport pe secțiuni','Report outline','25 de pași','25 steps'],['lymph','layers','Sistem limfatic','Lymphatic system','45 de repere','45 landmarks'],['atlas','book','Grupuri anatomice','Anatomical groups','Selecții personalizate','Custom sets']])choice(k,tr(r,e),'s1380 · '+tr(sub,eng),'guide.html?lang='+tr('ro','en')+'#'+hash)
 choice('cube',tr('Module de anatomie','Anatomy modules'),'s0050 · '+tr('Caz separat','Separate study'),'detalii/')
}
$('language').onclick=()=>{lang=1-lang;renderUI();result()}
$('info').onclick=()=>{
 sheet(tr('Ajutor și ghiduri','Help & guides'))
 el('h4',modal,tr('Ghiduri','Guides'))
 for(const [hash,k,r,e,sub,eng] of [['report','file','Raport pe secțiuni','Report outline','25 de pași','25 steps'],['lymph','layers','Sistem limfatic','Lymphatic system','45 de repere','45 landmarks'],['atlas','book','Grupuri anatomice','Anatomical groups','Selecții personalizate','Custom sets']])choice(k,tr(r,e),'s1380 · '+tr(sub,eng),'guide.html?lang='+tr('ro','en')+'#'+hash)
 choice('cube',tr('Module de anatomie','Anatomy modules'),'s0050 · '+tr('Caz separat','Separate study'),'detalii/')
 choice('globe',tr('English','Română'),tr('Schimbă limba','Change language'),()=>{modal.close();$('language').click()})
 el('h4',modal,tr('Utilizare','How to use'))
 el('p',modal,tr('Glisează pe localizator pentru a schimba secțiunea axială. Proiecția se calculează din CT-ul curent și servește doar orientării. Pe telefon, deschide-o din butonul din stânga planurilor.','Drag over the locator to change the axial slice. The projection is derived from the current CT for navigation only. On phones, tap the icon to the left of the planes.'))
 for(const line of tr([
  'Derulează sau glisează pe CT pentru secțiuni. Alege o etichetă sau apasă pe CT pentru identificare. Selectează un organ din listă sau din model pentru a-l localiza. Trage pentru a roti modelul. Rotița mărește modelul.',
  'C activează comparația. Trage separatorul pentru a vedea CT-ul simplu în stânga și straturile în dreapta. Esc închide comparația.',
  'Ctrl / ⌘ K deschide căutarea rapidă. B salvează vizualizarea în fila curentă. G deschide saltul la secțiune. Vizualizările salvate dispar la reîncărcare.',
  'Ține Space pentru CT fără suprapuneri. Tastele 1, 2 și 3 schimbă planul, săgețile schimbă secțiunea, / deschide căutarea, iar Ctrl + rotiță mărește CT. Fereastra se ajustează prin glisare, orizontal pentru lățime și vertical pentru nivel.',
  'Trasează distanța sau raza ROI. ROI afișează media și deviația standard a HU din cercul unui singur plan, la centrele voxelilor. Adaugă rezultatul în fișă cu pictograma documentului.',
  'Contururile și suprafețele sunt netezite vizual. Valorile și identificarea folosesc datele sursă. Modelul abdominal arată separat pelvisul la secțiunile inferioare. Măștile pot fi incomplete. Pasul între secțiuni nu confirmă grosimea de achiziție.',
  'Doar pentru învățare. Fără validare clinică. Nu introduce date identificabile. Descarcă fișa înainte de reîncărcare.'
 ],[
  'Scroll or swipe the CT to browse slices. Click a label or voxel to identify a structure. Select an organ in the list or on the model to locate it. Drag the model to rotate, scroll to zoom.',
  'C toggles comparison. Drag the divider to see the CT alone on the left and overlays on the right. Esc closes comparison.',
  'Ctrl / ⌘ K opens quick search. B saves the view in this tab. G jumps to a slice. Saved views are cleared on reload.',
  'Hold Space for a clean CT image. Keys 1–3 change planes, arrows change slices, / opens search and Ctrl + wheel zooms. In Window mode drag horizontally for width, vertically for level.',
  'Drag to measure a length or ROI radius. ROI shows mean and population SD in HU over voxel centres inside a single-plane circle. Use the document icon to add it to your notes.',
  'Contours and surfaces use visual smoothing. Values and picking use source voxels. The abdominal model shows the pelvis separately on lower slices. Labels may be incomplete. Slice spacing does not establish acquisition thickness.',
  'For learning only. No clinical validation. Do not enter identifiers. Download your notes before reloading.'
 ]))el('p',modal,line)
 choice('info','Ji et al. · AMOS 2022','AMOS 0358 · CC BY 4.0 · MedOtter · NIfTI → HU / 3D','https://doi.org/10.5281/zenodo.7262581')
 choice('info','Wasserthal et al. · TotalSegmentator','s1380 / s1397 · CC BY 4.0 · Y. Yao · NIfTI → HU / 3D','https://doi.org/10.5281/zenodo.10047292')
 choice('info',tr('Segmente Couinaud · TotalSegmentator','Couinaud segments · TotalSegmentator'),tr('Model liver_segments, Apache-2.0, aliniat la masca ficatului. Estimare, fără verificare clinică.','liver_segments model, Apache-2.0, fitted to the liver mask. An estimate, not clinically verified.'),'https://doi.org/10.1007/978-3-030-32692-0_32')
 choice('info',tr('Segmente bronhopulmonare · s1380','Bronchopulmonary segments · s1380'),tr('Estimare prin reguli din lobii pulmonari și arborele bronșic (TotalSegmentator lung_vessels). Fără verificare clinică.','Rule-based estimate from the lung lobes and the airway tree (TotalSegmentator lung_vessels). Not clinically verified.'),'https://github.com/alexandz-dot/radiology-atlas/tree/main/tools/lungseg')
 const a=el('a',modal,'CC BY 4.0');a.href='https://creativecommons.org/licenses/by/4.0/';a.target='_blank';a.rel='noopener'
}
function slider(label,min,max,value,fn){
 const row=el('label',modal,'','opt');el('span',row,label)
 const s=el('input',row);s.type='range';s.min=min;s.max=max;s.value=value
 const out=el('output',row,value);s.oninput=()=>{out.textContent=s.value;fn(+s.value);schedule()}
}
$('preset').onclick=()=>{
 sheet(tr('Fereastră și straturi','Window & layers'))
 slider(tr('Lățime','Width'),2,4096,ww,n=>{ww=n;windowId=-1})
 slider(tr('Nivel','Level'),-1024,3071,wc,n=>{wc=n;windowId=-1})
 slider(tr('Culoare %','Fill %'),5,85,Math.round(alpha*100),n=>{alpha=n/100;overlay=2;sync()})
 presets.forEach(([w,c,a,b],i)=>choice('contrast',tr(a,b),'W '+w+'   L '+c,()=>{windowTo(i);modal.close();schedule()},i===windowId))
}
// Window: presets, sliders and the drag tool share one sheet (the header button is gone).
function windowSheet(){
 $('preset').onclick()
 const drag=choice('contrast',tr('Ajustează prin glisare pe imagine','Adjust by dragging on the image'),tr('Orizontal: lățime · vertical: nivel','Horizontal: width · vertical: level'),()=>{modal.close();stop();action=action==='window'?'browse':'window';measure=null;split=0;sync()},action==='window')
 modal.querySelector('.sheetTitle')?.after(drag)
}
function measureSheet(){
 sheet(tr('Măsoară','Measure'))
 for(const [id,k,ro,en,cro,cen] of [['ruler','ruler','Distanță','Length','Trage între două puncte','Drag between two points'],['roi','roi','ROI circular','Circular ROI','Media și deviația HU','Mean and SD in HU']])
  choice(k,tr(ro,en),tr(cro,cen),()=>{modal.close();stop();split=0;action=action===id?'browse':id;measure=null;sync()},action===id)
 if(['ruler','roi'].includes(action))choice('close',tr('Oprește măsurarea','Stop measuring'),'',()=>{modal.close();action='browse';measure=null;sync()})
}
function moreSheet(){
 sheet(tr('Mai mult','More'))
 choice('bookmark',tr('Vizualizări salvate','Saved views'),caseId(),savedPanel)
 choice('globe',tr('Schimbă limba','Switch language'),tr('English','Română'),()=>{modal.close();$('language').click()})
 choice('school',tr('Test de anatomie','Anatomy quiz'),txt(zones[currentZone()].slice(1,3)),startQuiz)
 choice('stack',tr('Secțiuni cheie','Key slices'),caseId(),allMarks)
 choice('book',tr('Ghiduri și module','Guides & modules'),'',()=>$('guides').click())
 choice('cross',tr('Linii de referință','Reference lines'),tr('Arată poziția celorlalte planuri','Show where the other planes cut'),()=>{modal.close();lines=!lines;sync()},lines)
 choice('compare',tr('Compară CT cu straturile','Compare CT with layers'),'C',()=>{modal.close();$('compare').click()},!!split)
 if(small.matches)choice('pan',tr('Mută imaginea','Pan image'),'',()=>{modal.close();stop();action=action==='pan'?'browse':'pan';sync()},action==='pan')
 if(!small.matches)choice('layout',tr('Aspect','Layout'),tr('CT, model 3D și planuri','CT, 3D model and planes'),()=>{modal.close();$('layout').click()})
 choice('cube',tr('Model 3D mare','Large 3D model'),'',()=>{modal.close();big3()})
 choice('bookmark',tr('Salvează vizualizarea','Save view'),'B',()=>{modal.close();togglePin()})
 choice('reset',tr('Resetează vizualizarea','Reset view'),'',()=>{modal.close();defaults();sync()})
}
$('layout').onclick=()=>{
 sheet(tr('Aspect','Layout'))
 const arr=[['',tr('CT + model 3D + MPR','CT + 3D model + MPR')],['mpr',tr('Trei planuri','Three planes')],['modelOnly',tr('CT + model 3D','CT + 3D model')],['immersive',tr('Un singur plan','Single plane')]]
 for(const [k,s] of arr){
  if(noRail.matches&&k!=='immersive')continue
  choice('layout',s,'',()=>{body.classList.remove('mpr','modelOnly','immersive','inspectorOff');if(k)body.classList.add(k);modal.close();sync()},k?body.classList.contains(k):!body.matches('.mpr,.modelOnly,.immersive'))
 }
 choice('cube',tr('Model 3D extins','Large 3D model'),'',()=>{modal.close();big3()})
}
$('expand').onclick=()=>{body.classList.remove('inspectorOff');body.classList.toggle('immersive');sync()}
$('labels3').onclick=()=>{modelTags=!modelTags;scheduleModel()};$('large').onclick=big3;$('solo3').onclick=isolate
$('fit').onclick=()=>{model.reset();if(model.state==='error'){segMeshes={};model.open(vol)}segmentState();scheduleModel()}
$('link').onclick=()=>{model.lock=!model.lock;scheduleModel()}
$('minus').onclick=()=>zoomBy(-.2);$('plus').onclick=()=>zoomBy(.2)
$('prev').onclick=()=>{stop();scrub(active()-1)};$('next').onclick=()=>{stop();scrub(active()+1)}
slice.oninput=()=>{stop();scrub(+slice.value)}
$('play').onclick=()=>{
 if(playTimer){stop();return}
 tool($('play'),'pause',tr('Pauză','Pause'),true)
 playTimer=setInterval(()=>{
  const next=active()+1
  if(next>=vol.size[2-axis]||(!axis&&!vol.blocks[Math.floor(next/vol.step)])){stop();return}
  scrub(next)
 },125)
}
$('shade').onclick=$('done').onclick=()=>showList(false)
query.oninput=roster
query.onkeydown=e=>{if(e.key==='Enter')$('roster').querySelector('.line button,.landmark,.station,.pinCard')?.click()}
$('retry').onclick=load
document.addEventListener('keydown',e=>{
 if(modal.open||!vol)return
 if(body.classList.contains('big3')&&e.key!=='Escape')return
 if(e.target===$('divider')&&e.key.startsWith('Arrow'))return
 if(e.key==='Escape'){
  if(body.classList.contains('big3'))big3()
  else if(body.classList.contains('listed'))showList(false)
  else if(split){split=0;sync()}
  else if(query.value){query.value='';roster()}
  else{body.classList.remove('immersive');action='browse';stop();measure=null;sync()}
  return
 }
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();finder();return}
 if(e.target.matches('input:not([type=range]),textarea,select')||e.ctrlKey||e.altKey||e.metaKey)return
 if(!e.repeat&&e.key.toLowerCase()==='c'){e.preventDefault();$('compare').click();return}
 if(!e.repeat&&e.key.toLowerCase()==='b'){e.preventDefault();togglePin();return}
 if(!e.repeat&&e.key.toLowerCase()==='g'){e.preventDefault();jumpDialog();return}
 if(e.key==='/'){e.preventDefault();panelMode(false);body.classList.remove('inspectorOff');body.classList.remove('immersive');showList(small.matches);query.focus();query.select()}
 if(e.code==='Space'&&!e.repeat&&!e.target.matches('button:focus-visible')){held=true;$('tooltip').hidden=true;e.preventDefault();schedule()}
 if(e.key.startsWith('Arrow')){e.preventDefault();stop();scrub(active()+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1))}
 if(['1','2','3'].includes(e.key))switchAxis(+e.key-1)
})
function release(){if(held){held=false;schedule()}}
window.onkeyup=e=>{if(e.code==='Space')release()};window.onblur=()=>{release();stop()}
small.onchange=()=>showList(false)
const modelTip=el('span',$('model'),'','hover3');modelTip.hidden=true
$('surface').addEventListener('pointermove',e=>{
 const c=model.c
 if(e.pointerType==='touch'||e.buttons||!model.pick){modelTip.hidden=true;return}
 const id=model.pick[Math.floor(e.offsetY*c.height/c.clientHeight)*c.width+Math.floor(e.offsetX*c.width/c.clientWidth)]
 modelTip.hidden=!id
 if(id){modelTip.textContent=nameOf(id);modelTip.style.color=colors[id]}
})
$('surface').addEventListener('pointerleave',()=>modelTip.hidden=true)
$('surface').addEventListener('pointerdown',()=>modelTip.hidden=true)
async function init(){
 prepareMale()
 if(!body.matches('.mpr,.modelOnly,.immersive'))body.classList.add('modelOnly')
 try{
  manifest=await (await fetch('hd/manifest.json')).json()
  const target=stationByCode(param.get('nod'))
  const study=param.get('case'),area=zones.findIndex(z=>z[0]===param.get('region'))
  const amos=['amos','amos0358','hd'].includes(study)
  openExam(amos&&(!target||!!target.point[1])&&param.get('module')!=='lung',!target&&['male','s1397'].includes(study))
  if(area>=0&&!target)selectZone(area)
  if(target){goStation(target);return}
  if(['liver','lung'].includes(param.get('module'))){openFocus(param.get('module'));return}
  if(!hd&&param.has('at')){
   const p=param.get('at').split(',').map(Number)
   if(p.length===3&&p.every((v,i)=>Number.isInteger(v)&&v>=0&&v<vol.size[i])){
    pos=p;lines=true
    const a=Number(param.get('axis')),wi=Number(param.get('win')),id=Number(param.get('focus'))
    if([0,1,2].includes(a))axis=a
    if(presets[wi])windowTo(wi)
    if(param.has('layers'))shown=new Set(param.get('layers').split(',').map(Number).filter(x=>allIds.includes(x)))
    if(allIds.includes(id)){picked=id;shown.add(id)}
    tab=0;sync()
   }
  }
 }catch(e){console.error(e);$('loading').textContent=tr('Încărcare eșuată.','Loading failed.');$('retry').hidden=false;tool($('retry'),'reset',tr('Reîncearcă','Retry'));$('retry').onclick=()=>location.reload()}
}
const sections=()=>tr(['Context și tehnică','Cap și gât','Torace','Abdomen','Pelvis','Sistem limfatic','Oase și părți moi','Sinteză'],['Context & technique','Head and neck','Chest','Abdomen','Pelvis','Lymphatic system','Bones & soft tissues','Summary'])
function recordTitle(r){
 return [r.nodal?stationName(r.nodal):'',r.side?nodeSides()[r.side]:'',r.short?tr('Ax scurt ','Short axis ')+r.short.replace('.',tr(',','.'))+' mm':'',planeNames()[r.axis]+' '+(r.pos[2-r.axis]+1),r.picked?nameOf(r.picked):'',describe(r.measure?.value)].filter(Boolean).join(' · ')
}
function editNote(old=null){
 sheet(tr('Notă pe imagine','Image note'))
 const data=old||{focusMode,split,alpha,nodal:noteStation()||null,axis,pos:[...pos],picked,windowId,ww,wc,measure:measure?.value?structuredClone(measure):null,shown:[...shown],zoom,pan:[...pan],solo,tags,overlay,lines}
 el('p',modal,caseId()+' · '+recordTitle(data))
 const menu=el('select',modal);menu.setAttribute('aria-label',tr('Secțiune','Section'))
 sections().forEach((n,j)=>{if(!hd||![1,2].includes(j))menu.add(new Option(n,j))})
 menu.value=String(old?.section??(data.nodal?5:Math.max(1,currentZone())))
 const readFields=noteFields(data)
 const area=el('textarea',modal);area.maxLength=3500;area.value=old?.text||'';area.placeholder=tr('Observație opțională…','Optional observation…');area.setAttribute('aria-label',area.placeholder)
 el('p',modal,tr('Note de studiu, doar în această filă. Nu include date identificabile.','Study notes stay in this tab. Do not include identifiers.'))
 const bar=el('div',modal,'','row')
 button(bar,'',tr('Anulează','Cancel'),()=>old?review():modal.close())
 button(bar,'check',tr('Salvează','Save'),()=>{
  if(!readFields())return
  data.text=area.value.trim();data.section=+menu.value
  if(!old)noteList().push(data)
  noteButton();if(old)review();else{modal.close();message(tr('Salvat în fișa cazului','Saved to study notes'))}
 },false).className='primary'
}
function restoreNote(n){
 modal.close();restore();split=n.split||0;alpha=n.alpha??alpha;focusMode=n.focusMode||'';onlyHere=false;nodal=n.nodal||null;tab=nodal?2:0;query.value='';pos=n.pos.slice();axis=n.axis;picked=n.picked;ww=n.ww;wc=n.wc;windowId=n.windowId
 shown=new Set(n.shown);zoom=n.zoom;pan=[...n.pan];solo=n.solo;tags=n.tags;overlay=n.overlay;lines=n.lines;measure=structuredClone(n.measure)
 markId=-1;result();sync();if(nodal)centerStationRow()
}
function snapshot(){
 if(!vol.sample(...pos)||axis&&vol.loaded!==vol.hash.length)return
 const c=document.createElement('canvas'),s=Math.max(1,Math.min(2,scan.width/scan.clientWidth)),W=c.width=Math.max(scan.width,580*s),H=c.height=scan.height+112*s
 const ctx=c.getContext('2d')
 ctx.fillStyle='black';ctx.fillRect(0,0,W,H)
 ctx.drawImage(scan,Math.round((W-scan.width)/2),40*s)
 ctx.scale(s,s);ctx.fillStyle='#92ebda';ctx.font='600 14px system-ui'
 const head=caseId()+'   ·   '+planeNames()[axis]+' '+(active()+1)+' / '+vol.size[2-axis]+'   ·   W '+ww+'  L '+wc
 ctx.fillText('Voxira   /   '+head,14,26,W/s-28)
 ctx.font='13px system-ui';ctx.fillStyle='#f0f7ff'
 const text=[split?tr('CT simplu | Straturi','CT only | Layers'):'',onReference()&&scan.map?.nodes?.length?stationName(nodal):'',picked?nameOf(picked):'',describe(measure?.value),tr('Exercițiu educațional','Teaching image')].filter(Boolean).join('   ·   ')
 ctx.fillText(text,14,H/s-46,W/s-28)
 ctx.font='11px system-ui';ctx.fillStyle='#afc0d0'
 ctx.fillText((hd?'Ji et al. · AMOS · doi.org/10.5281/zenodo.7262581':'Y. Yao / Wasserthal et al. · TotalSegmentator · doi.org/10.5281/zenodo.10047292')+' · CC BY 4.0 · '+tr('adaptare','adapted'),14,H/s-27,W/s-28)
 ctx.fillText('creativecommons.org/licenses/by/4.0/ · '+tr('Fără validare clinică','Not clinically validated'),14,H/s-11)
 const a=document.createElement('a');a.download='Voxira-'+caseId().replace(' ','-')+'-'+planeNames()[axis]+'-'+(active()+1)+'.png';a.href=c.toDataURL();a.click()
}
// Lymph node notes in map order (neck, chest, abdomen, pelvis), with a short summary above them.
function nodeSummary(notes,out){
 const rank=n=>n.nodal?stations.findIndex(s=>s.code===n.nodal.code&&s.region===n.nodal.region):1e4
 notes=[...notes].sort((a,b)=>rank(a)-rank(b))
 const coded=notes.filter(n=>n.nodal),codes=[...new Set(coded.map(n=>n.nodal.code))]
 const large=coded.filter(n=>+n.short>=10).map(n=>n.nodal.code+(n.side?' '+nodeSides()[n.side].toLowerCase():'')+' '+n.short.replace('.',tr(',','.'))+' mm')
 const lines=[]
 if(codes.length)lines.push(tr('Grupe notate: ','Groups noted: ')+codes.join(', '))
 if(coded.some(n=>n.short))lines.push(tr('Ax scurt ≥ 10 mm: ','Short axis ≥ 10 mm: ')+(large.join('; ')||tr('niciunul','none'))+tr(' (prag orientativ; criteriile diferă pe regiuni)',' (rough threshold; criteria vary by region)'))
 if(lines.length){const box=el('div',modal,'','summary');lines.forEach(l=>el('small',box,l));out.push(...lines)}
 return notes
}
function review(){
 sheet(tr('Fișă de studiu','Study notes')+' · '+caseId())
 el('p',modal,tr('Selectează o notă pentru a reveni la imagine. Descarcă înainte de reîncărcare. Nu introduce date identificabile.','Select a note to return to its image. Download before reloading. Do not enter identifiers.'))
 const actions=el('div',modal,'','row')
 const add=button(actions,'plus',tr('Adaugă secțiunea','Add this slice'),()=>editNote());add.className='primary'
 const photo=button(actions,'save',tr('Imagine PNG','Save PNG'),snapshot)
 photo.disabled=add.disabled=!vol.sample(...pos)||!!(axis&&vol.loaded!==vol.hash.length)
 // Saved views live here too: the drawer no longer has a separate tab for them.
 if(pins().length){
  el('h4',modal,tr('Vizualizări salvate','Saved views')+' · '+pins().length)
  const grid=el('div',modal,'','pinGrid')
  for(const n of [...pins()].reverse()){
   const title=n.nodal?stationName(n.nodal):nameOf(n.picked)||(n.markId>=0?txt(cards[studyIndex()][n.markId]):examName(hd))
   const row=el('div',grid,'','pinRow')
   const b=el('button',row,'','pinCard');b.onclick=()=>{modal.close();recall(n)}
   const img=el('img',b);img.src=n.img;img.alt=''
   const t=el('div',b,title);el('small',t,planeNames()[n.axis]+' '+(n.pos[2-n.axis]+1))
   button(row,'trash',tr('Elimină','Remove'),()=>{pins().splice(pins().indexOf(n),1);sync();review()},true)
  }
 }
 const out=['Voxira · '+caseId()+' · '+tr('Exercițiu fără validare clinică','Study exercise, not clinically validated')]
 sections().forEach((title,i)=>{
  let notes=noteList().filter(n=>n.section===i)
  if(!notes.length)return
  el('h4',modal,title);out.push('\n'+title.toUpperCase())
  if(i===5)notes=nodeSummary(notes,out)
  for(const n of notes){
   const row=el('div',modal,'','memo row'),text=recordTitle(n)
   const b=el('button',row);b.onclick=()=>restoreNote(n)
   el('small',b,text);if(n.text)el('span',b,n.text)
   out.push(text+' · W '+n.ww+' L '+n.wc);if(n.text)out.push(n.text)
   button(row,'file',tr('Editează','Edit'),()=>editNote(n),true)
   button(row,'trash',tr('Șterge','Remove'),()=>{if(confirm(tr('Ștergi această notă?','Delete this note?'))){noteList().splice(noteList().indexOf(n),1);noteButton();review()}},true)
  }
 })
 if(!noteList().length)return
 const bottom=el('div',modal,'','row')
 const text=out.join('\n')
 button(bottom,'copy',tr('Copiază','Copy'),async()=>{try{await navigator.clipboard.writeText(text);message(tr('Copiat','Copied'))}catch{let b=el('textarea',modal);b.value=text;b.select()}})
 button(bottom,'save',tr('Descarcă TXT','Download TXT'),()=>{
  const a=document.createElement('a');a.download='Voxira-'+caseId().replace(' ','-')+'.txt'
  a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 })
}
$('notes').onclick=review
init()
