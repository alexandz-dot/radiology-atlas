'use strict'
// Index 0 is s1380, 1 is the separate AMOS series, 2 is s1397.
// Regional entry points are independent slice presets, not registration.
let male=false
const studyIndex=()=>male?2:+hd
const isBody=i=>i===0||i===2
const studies=['s1380','AMOS 0358','s1397']
const studyTitle=i=>[tr('Feminin','Female'),tr('Abdomen și pelvis','Abdomen & pelvis'),tr('Masculin','Male')][i]
const zones=[
 ['head','Cap','Head',[77,null,63],0,[90,91]],
 ['neck','Gât','Neck',[160,null,181],1,[16,17,57,58,79,44,45,46,47]],
 ['chest','Torace','Chest',[235,null,249],2,[10,11,12,13,14,16,51,52]],
 ['abdomen','Abdomen','Abdomen',[322,85,351],1,[1,2,3,4,5,6,7,8,9,19,52,63,64]],
 ['pelvis','Pelvis','Pelvis',[465,284,493],1,[21,22,25,65,66,67,68,77,78]]
]
const bounds=[[0,134,190,299,413],[0,0,0,0,214],[0,149,201,323,445]]
function currentZone(){
 const z=pos[2],cuts=bounds[studyIndex()]
 return cuts.findLastIndex(v=>z>=v)
}
function centerFor(z){
 if(hd)return [255,285,z]
 if(male)return [160,z<150?145:174,z]
 return [144,z<150?100:116,z]
}
function selectZone(i){
 body.classList.remove("mapOpen")
 if(hd&&i<3){openExam(false);message(tr('CT feminin · s1380','Female CT · s1380'))}
 const [key,ro,en,at,win,which]=zones[i]
 restore();model.reset();nodal=null;focusMode='';returnView=null;markId=-1;tab=0;query.value=''
 picked=0;solo=false;held=false;tags=true;lines=false;overlay=1;axis=0;onlyHere=true
 windowTo(win)
 pos=centerFor(at[studyIndex()])
 const layers=hd?(i===4?[14,15]:ids.filter(v=>v<14)):which
 shown=new Set(layers.filter(id=>items[id]))
 showList(false);sync();$('roster').scrollTop=0
}
function changeStudy(i){
 modal.close()
 if(i===studyIndex())return
 const zone=currentZone()
 const prevId=!focusMode&&!nodal&&!hd&&isBody(i)&&picked&&picked<120&&items[picked]&&pos[2]>=items[picked][3]&&pos[2]<=items[picked][4]?picked:0
 openExam(i===1,i===2)
 selectZone(hd?Math.max(3,zone):zone)
 if(prevId&&items[prevId]){
  locate(prevId)
  message(nameOf(prevId)+' · '+caseId())
 }
}
function setupStudies(){
 const strip=$('pair'),bar=$('zones'),exam=$('exam')
 strip.replaceChildren();bar.replaceChildren()
 strip.setAttribute('aria-label',tr('Caz CT','CT case'))
 bar.setAttribute('aria-label',tr('Salt la regiune','Jump to region'))
 for(const i of [0,2]){
  const b=mark(button(strip,'',studyTitle(i),()=>changeStudy(i)),i===studyIndex())
  b.dataset.letter=i?'M':'F'
  b.title=studyTitle(i)+' · '+studies[i]+' · '+tr('cap–pelvis','head–pelvis')
 }
 exam.replaceChildren()
 el('span',exam,hd?'AMOS':string(1.5,1)+' mm')
 exam.insertAdjacentHTML('beforeend',icon('down',15))
 exam.title=tr('Examinări și acoperire · ','Studies & coverage · ')+caseId()
 exam.setAttribute('aria-label',exam.title);mark(exam,hd)
 zones.forEach(([key,ro,en,at],i)=>{
  const b=button(bar,'',tr(ro,en),()=>selectZone(i))
  b.dataset.region=key
  b.title=tr(ro,en)+' · '+studies[at[studyIndex()]===null?0:studyIndex()]+' · Axial '+((at[studyIndex()]??at[0])+1)
  if(hd&&i<3)el('small',b,'F')
 })
 regionIndicator()
}
function regionIndicator(){
 const i=currentZone()
 for(const [j,b] of [...$('zones').children].entries()){
  if(b.classList.contains('active')!==(i===j))mark(b,i===j)
 }
}
function studyMenu(){
 sheet(tr('Examinări CT','CT studies'))
 el('p',modal,tr('Alege cazul. La schimbare, atlasul caută structura selectată sau deschide aceeași regiune. Planurile celor două persoane nu sunt aliniate.','Switch studies at the selected structure or region. The two people’s scans are not registered.'))
 for(const i of [0,2]){
  const m=i===2
  choice('atlas',studyTitle(i)+' · '+studies[i],tr('Cap – pelvis','Head – pelvis')+' · '+(m?'320 × 320 × 547':'288 × 224 × 543')+' · '+string(1.5,1)+' mm · '+(m?115:113)+tr(' structuri',' structures'),()=>changeStudy(i),studyIndex()===i)
 }
 el('p',modal,tr('Ambele studii ajung la coapsele proximale. Membrele inferioare nu sunt incluse integral. Regiunile sunt repere de navigare. În metadate, s1397 este marcat cu patologie tumorală osoasă. Cazurile nu sunt etaloane de normalitate.','Both studies extend to the proximal thighs. The full legs are not covered. Regions are navigation landmarks. The s1397 metadata flags a bone tumor. These are not reference scans of normal anatomy.'))
 el('h4',modal,tr('Serie suplimentară','Additional series'))
 choice('layers',studyTitle(1)+' · AMOS 0358','512 × 512 × 321 · '+string(1.25)+' mm · 15 '+tr('structuri','structures'),()=>changeStudy(1),hd)
 el('p',modal,tr('Fișele și vizualizările salvate rămân separate pentru fiecare caz. Segmentele detaliate și harta ganglionară au propriile cazuri de referință.','Notes and saved views are separate for each study. Detailed segments and lymph node maps use their own reference studies.'))
}
function referenceModule(k){
 const nodes=k==='nodes'
 sheet(nodes?tr('Ganglioni','Lymph nodes'):tr('Segmente','Segments'))
 el('p',modal,tr('Pe CT-ul masculin sunt disponibile structurile anatomice proprii. Hărțile detaliate de mai jos aparțin cazului feminin s1380. Cu Anatomie revii la imaginea curentă.','The male CT has its own anatomical labels. The detailed maps below belong to female case s1380. Use Anatomy to return to this view.'))
 const area=currentZone()
 if(!nodes){
  choice('liver',tr('Ficat și venă portă','Liver & portal vein'),'s1397',()=>{modal.close();jump(8)})
  choice('lung',tr('Lobi pulmonari','Lung lobes'),'s1397',()=>{modal.close();jump(0)})
 }
 function launch(which){
  const before=captureView()
  openExam(false)
  if(which==='nodes')goStation(stationByCode(['IIa','IIa','7','AC','OB'][area]),true,false)
  else openFocus(which)
  returnView=before
 }
 if(nodes)choice('nodes',tr('Deschide harta ganglionară','Open lymph node map'),studyTitle(0)+' · s1380',()=>launch('nodes'))
 else for(const what of ['liver','lung'])choice(what,what==='liver'?tr('Segmente Couinaud','Couinaud segments'):tr('Segmente bronhopulmonare','Bronchopulmonary segments'),studyTitle(0)+' · s1380',()=>launch(what))
}
function prepareMale(){
 const labels=new Map(structures.map(([id,a,b])=>[id,[a,b]]))
 labels.set(4,['Vezică biliară','Gallbladder']);labels.set(22,['Prostată','Prostate'])
 maleData.entries=maleData.items.map(([id,...p])=>[id,...labels.get(id),...p])
 cards[2]=maleData.cards.map(([z,image],j)=>[...cards[0][j].slice(0,4),z,image])
 cards[2].push(['Prostată și vezică','Prostate and bladder',[21,22,25,77,78],1,514,''])
}
