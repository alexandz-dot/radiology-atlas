'use strict'
// Voxira 3.1. Extend the existing finder and navigation. The comparison reads
// only the published reference volume and never transfers overlays across studies.
;(()=>{
 const refs=[
  ['Radiology Assistant · Cervical nodes','https://radiologyassistant.nl/head-neck/cervical-node-mapping/cervical-node-map'],
  ['IASLC · 9th edition, p. 12','https://www.lungecancer.dk/wp-content/uploads/2024/12/IASLC-Staging-Cards-9th-Ed.-2024-Lung-Cancer-incl-lipidic-SKS-koder.pdf#page=12'],
  nodalRefs[2],nodalRefs[3],nodalRefs[4]
 ]
 const pairs=[
  ['4R','10R','Vena azygos','Azygos vein','Marginea inferioară a venei azygos este limita de jos a stației 4R și limita de sus a stației 10R. Pentru 10R verifică și vecinătatea bronhiei principale drepte și a vaselor hilare.','The lower rim of the azygos vein is the lower limit of 4R and the upper limit of 10R. For 10R, also check proximity to the right main bronchus and hilar vessels.'],
  ['4L','5','Fereastra aortopulmonară','Aortopulmonary window','În fereastra aortopulmonară, 4L este medial de ligamentul arterial, iar 5 lateral. Ligamentul poate fi greu vizibil pe CT. Poziția între arc și artera pulmonară nu este suficientă singură.','In the aortopulmonary window, 4L is medial and 5 lateral to the ligamentum arteriosum. It can be difficult to see on CT. Position between the arch and pulmonary artery alone is insufficient.'],
  ['7','8','Limita subcarinală','Subcarinal boundary','Urmărește limita inferioară a stației 7. La dreapta este marginea inferioară a bronhiei intermediare, la stânga marginea superioară a bronhiei lobare inferioare. Stația 8 continuă caudal, pe lângă esofag.','Follow the lower limit of station 7. On the right use the lower edge of the bronchus intermedius, on the left the upper edge of the lower lobe bronchus. Station 8 continues below, beside the esophagus.'],
  ['IIa','IIb','Jugulara internă','Internal jugular vein','La nivelul II, folosește pe CT planul marginii posterioare a jugularei interne ca reper orientativ. IIb este posterior de acest plan.','At level II, use the plane of the posterior edge of the internal jugular vein as an approximate CT landmark. IIb is posterior to this plane.'],
  ['PA','AC','Aorta abdominală','Abdominal aorta','PA se află la stânga aortei, iar AC între aortă și vena cavă inferioară. Verifică orientarea R/L a pacientului.','PA lies to the left of the aorta. AC is between the aorta and inferior vena cava. Check patient R/L orientation.'],
  ['IE','OB','Fosa obturatoare','Obturator fossa','Compară traiectul vaselor iliace externe cu fosa obturatoare, mai profundă. Încadrarea ganglionilor obturatori depinde de nomenclatura utilizată.','Compare the course of the external iliac vessels with the deeper obturator fossa. Classification of obturator nodes depends on the nomenclature used.'],
  ['2R','4R','Vena brahiocefalică stângă','Left brachiocephalic vein','Intersecția marginii caudale a venei brahiocefalice stângi cu traheea delimitează 2R superior și 4R inferior.','The intersection of the caudal margin of the left brachiocephalic vein with the trachea separates 2R above from 4R below.'],
  ['2L','4L','Arcul aortic','Aortic arch','Marginea superioară a arcului aortic delimitează 2L superior și 4L inferior.','The top of the aortic arch separates 2L above from 4L below.'],
  ['4R','4L','Peretele stâng al traheei','Left tracheal wall','În regiunea paratraheală inferioară, limita dintre 4R și 4L urmează peretele lateral stâng al traheei. 4R include și teritoriul pretraheal până la acest perete.','The left lateral tracheal wall separates 4R and 4L in the lower paratracheal region. The pretracheal territory up to this wall belongs to 4R.'],
  ['4L','10L','Artera pulmonară stângă','Left pulmonary artery','Marginea superioară a arterei pulmonare principale stângi este limita inferioară a 4L și superioară a 10L. Verifică și raportul cu hilul.','The upper rim of the left main pulmonary artery marks the bottom of 4L and the top of 10L. Check the relationship to the hilum.'],
  ['5','6','Marginea inferioară a arcului','Lower border of the arch','Stația 5 este sub arcul aortic, lateral de ligamentul arterial. Stația 6 este anterior și lateral de aorta ascendentă și de arc, până la marginea inferioară a arcului.','Station 5 is under the arch, lateral to the ligamentum arteriosum. Station 6 lies anterior and lateral to the ascending aorta and arch down to the lower edge of the arch.'],
  ['10R','11R','Bronhii lobare drepte','Right lobar bronchi','10R este lângă bronhia principală și vasele hilare. Pentru 11R urmărește spațiile dintre originile bronhiilor lobare.','10R is adjacent to the main bronchus and hilar vessels. For 11R look between the origins of the lobar bronchi.'],
  ['10L','11L','Bronhii lobare stângi','Left lobar bronchi','10L este la hil, lângă bronhia principală și vase. 11L se află între originile bronhiilor lobare.','10L lies at the hilum beside the main bronchus and vessels. 11L lies between the lobar bronchial origins.'],
  ['AC','PC','Vena cavă inferioară','Inferior vena cava','AC se află între aortă și vena cavă inferioară. PC este lateral de venă, la dreapta pacientului.','AC lies between the aorta and inferior vena cava. PC is lateral to the vein on the patient’s right.'],
  ['PRE','AC','Spațiul preaortic','Preaortic space','PRE este anterior de aortă, iar AC între aortă și vena cavă inferioară.','PRE lies in front of the aorta. AC lies between the aorta and inferior vena cava.'],
  ['III','IVa','Cartilajul cricoid','Cricoid cartilage','Pe axul jugular, marginea inferioară a cricoidului delimitează nivelul III superior și IVa inferior.','Along the jugular chain the lower border of the cricoid separates level III above from IVa below.']
 ]
 const shortcuts=[
  ['4R 10R',/azyg|azig/],
  ['4L 5',/aorto ?pulmon|aort.*(?:arter.*pulm|\bap\b)|pulmon.*aort|ligament.*arter|\bap window\b/],
  ['7 8',/subcarin.*(?:esof|esoph)|(?:esof|esoph).*carin|bronchus intermedius|bronhi.*intermed/],
  ['IIa IIb',/jugular.*(?:intern|superior)|internal jugular|jugular.*posterior/],
  ['PA AC',/retroperit.*(?:para|latero) ?aort|para ?aort.*(?:abd|retroperit)|lateroaort/],
  ['IE OB',/obtur.*iliac|iliac.*obtur/],
  ['2R 4R',/brahiocefal|brachiocephal|innominate vein/],
  ['4R 4L',/pretra[hc]|perete.*stang.*trahe|left.*tracheal wall/],
  ['4L 10L',/(?:arter.*pulmon.*stang|left pulmonary artery)/],
  ['AC PC',/laterocav|paracav/],
  ['III IVa',/cricoid/]
 ]
 const pairFor=(a,b)=>pairs.find(p=>p.slice(0,2).includes(a)&&p.slice(0,2).includes(b))
 const preferred=s=>pairs.find(p=>p[0]===s.code||p[1]===s.code)?.slice(0,2)||[s.code,stations.find(x=>x.ref===s.ref&&x!==s).code]
 const joined=p=>p.join('  /  ')
 const clean=s=>normalize(s).replace(/[–—]/g,'-').replace(/[^a-z0-9-]+/g,' ').replace(/\s+/g,' ').trim()
 const words=s=>clean(s).replace(/(para|inter|pre|latero)[ -](aort|cav)/g,'$1$2').replace(/-/g,' ').split(' ').filter(x=>x.length>1&&!/^(de|in|din|sau|cu|la|pe|si|the|of|to|on|at|and|vs|node|nodes|lymph|sunt|este|care|unde|for|between|intre|dintre|station|level|nivel|grupa|grup|ganglion.*|adenopat.*|stati[ae].*)$/.test(x))
 const term=x=>x.replace(/^azig/,'azyg').replace(/^esoph/,'esof').replace(/^paratrach/,'paratrah').replace(/^paraaort/,'lateroaort').replace(/^aortocav/,'interaortocav').replace(/^paracav/,'laterocav').replace(/^dre(ap|p)t.*/,'right').replace(/^stang.*/,'left').replace(/^cervical.*/,'cervic').replace(/^retroperiton.*/,'retroperit').replace(/^aort.*/,'aort').replace(/^bron(ch|h).*/,'bronh').replace(/^pulmon.*/,'pulmon').replace(/^arter.*/,'arter').replace(/^ven[aei].*/,'vena')
 const tokens=s=>words(s).map(term)
 function findCodes(q){
  const words=q.replace(/\b(10|11|1|2|4)\s*([rl])\b/g,'$1$2').replace(/\b(ii|iv|vi|vii|v|x)\s+([abc])\b/g,'$1$2').replace(/12-14/g,'joint').replace(/-/g,' ').split(' ')
  return [...new Set(words.filter(k=>words.length===1||!/^(in|ce|me|im|ia|pa|pre)$/.test(k)||/\b(vs|sau|or|versus)\b/.test(q)||words.length===2&&words.every(w=>stationByCode(w))).map(k=>k==='joint'?stationByCode('12–14'):stationByCode(k)).filter(Boolean))]
 }
 function suggestions(value){
  const q=clean(value),hepatic=/hepat|ficat|liver|couinaud/.test(q)&&/segment|ven|couinaud/.test(q)&&!/gangli|lymph|adenop/.test(q)
  const codes=hepatic||/segment|bronhopulmon|bronchopulmon/.test(q)?[]:findCodes(q),ts=tokens(q),links=[],hits=[]
  function pair(a,b){
   if(a!==b&&stationByCode(a)&&stationByCode(b)&&!links.some(p=>p.includes(a)&&p.includes(b)))links.push([a,b])
  }
  if(codes.length===2)pair(...codes.map(s=>s.code))
  if(!codes.length)for(const [ab,re] of shortcuts)if(re.test(q))pair(...ab.split(' '))
  if(codes.length===1&&q){const key=codes[0].code
   for(const p of pairs)if(p.slice(0,2).includes(key))pair(...p.slice(0,2))
  }
  if(!q||/^(compara|comparatie|comparatii|compare|comparison|vs|statii|stations)$/.test(q))for(const p of pairs.slice(0,6))pair(...p.slice(0,2))
  const force=new Map()
  function boost(keys,score){for(const k of keys.split(' '))force.set(k,Math.max(score,force.get(k)||0))}
  if(!codes.length){
   if(/aort.*(?:cava|ivc|vci)|(?:cava|ivc|vci).*aort/.test(q))boost('AC',130)
   if(/retroperit/.test(q))boost('AC PA PC PRE',52)
   if(/para ?aort/.test(q))boost(/torac|thorac/.test(q)?'6':/abdom|retroperit/.test(q)?'PA':'PA 6',100)
   if(/\b(azyg|azig)/.test(q))boost('4R 10R',110)
   if(/\bap window\b|fereastra aorto|aorto ?pulmon/.test(q))boost('5 4L',102)
   if(/\b(ijv|vji)\b/.test(q))boost('IIa IIb III IVa',90)
   if(/\b(ivc|vci)\b/.test(q))boost('AC PC',78)
   if(/\b(svc|vcs)\b/.test(q))boost('3A',85)
   if(/supradiafragm|supradiaphragm/.test(q))boost(stations.filter(s=>s.region<2).map(s=>s.code).join(' '),60)
   if(/subdiafragm|infradiafragm|infradiaphragm/.test(q))boost(stations.filter(s=>s.region>1).map(s=>s.code).join(' '),60)
  }
  for(const s of stations){
   const names=tokens(s.name.join(' ')),text=tokens([...s.tips,...territories[s.region],nodalGroup(s)].join(' '))
   const match=(t,k)=>t===k||Math.min(t.length,k.length)>=3&&(k.startsWith(t)||t.startsWith(k)||Math.min(t.length,k.length)>=6&&k.slice(0,Math.min(k.length,t.length)-2)===t.slice(0,Math.min(k.length,t.length)-2))
   let count=0,score=0
   for(const t of ts){
    if(names.some(k=>match(t,k))){score+=12;count++}
    else if(text.some(k=>match(t,k))){score+=4;count++}
   }
   if(codes.includes(s))score=220
   else if(codes.length||!ts.length||count!==ts.length)score=0
   score=Math.max(score,force.get(s.code)||0)
   if(score>0)hits.push({s,score})
  }
  hits.sort((a,b)=>b.score-a.score)
  return {links,hits:hits.map(r=>r.s),codes,hepatic}
 }
 function toStation(s){
  modal.close();showList(false)
  if(!nodal&&!focusMode)rememberAtlas()
  body.classList.remove('inspectorOff','immersive')
  goStation(s)
  panelMode(false)
 }
 const original=finder
 finder=function(){
  original()
  const input=modal.querySelector('.finderInput'),results=modal.querySelector('.results'),base=input.oninput
  const samples=el('div',modal,'','clExamples')
  input.after(samples)
  input.placeholder=tr('Reper, structură, stație sau două coduri…','Landmark, structure, station or two codes…')
  input.setAttribute('aria-label',input.placeholder)
  const prompt=q=>{input.value=q;update();input.focus()}
  for(const s of [tr('4R sau 10R?','4R or 10R?'),tr('Fereastra aortopulmonară','AP window'),tr('Retroperitoneu','Retroperitoneum')])button(samples,'',s,()=>prompt(s))
  let active=0
  function select(index,scroll=true){
   const all=results.querySelectorAll('button')
   if(!all.length)return
   all[active]?.classList.remove('active');active=(index+all.length)%all.length
   all[active].classList.add('active')
   if(scroll)all[active].scrollIntoView({block:'nearest'})
  }
  function update(){
   base()
   const q=clean(input.value)
   const {links,hits,codes,hepatic}=suggestions(input.value)
   const native=[...results.querySelectorAll('button')].filter(b=>!(codes.length||hepatic?stations:hits).some(s=>b.getAttribute('aria-label')===stationName(s)))
   results.replaceChildren()
   function pair(p){
    const rules=pairFor(...p)
    const b=button(results,'duet',joined(p),()=>openPair(...p))
    b.className='clHit'
    el('small',b,rules?rules[2+lang]:tr('Compară pe CT','Compare on CT'))
    b.title=p.map(k=>stationName(stationByCode(k))).join(' / ')
   }
   function station(s){
    const b=button(results,'nodes',stationName(s),()=>toStation(s))
    el('small',b,txt(territories[s.region])+' · '+'s1380')
   }
   if(codes.length===1)station(codes[0])
   links.slice(0,q?5:1).forEach(pair)
   if(hepatic){
    const number=q.match(/\b(viii|vii|vi|iv|iii|ii|v|i|[1-8])\b/)?.[1]
    const id=number?(Number(number)||['','i','ii','iii','iv','v','vi','vii','viii'].indexOf(number)):0
    const anterior=/dreapt|drept|right|rhv/.test(q)&&/mijloci|mediana|middle|mhv/.test(q)
    const options=id?[id]:anterior?(/deasupra|above|superior/.test(q)?[8]:/sub |below|inferior/.test(q)?[5]:[5,8]):[0]
    for(const n of options){
     const label=n?txt(couinaud.names[n-1])+' · '+tr('Ficat','Liver'):tr('Segmente hepatice · Couinaud','Liver segments · Couinaud')
     const c=button(results,'liver',label,()=>{
      modal.close();showList(false)
      const before=male?captureView():null
      if(before)openExam(false)
      openFocus('liver')
      if(n)locate(couinaud.ids[n-1])
      if(before)returnView=before
     })
     el('small',c,(n?txt(couinaud.about[n-1])+' · ':'')+'s1380')
    }
    if(!id&&/ven/.test(q))el('p',results,tr('Identifică venele și planul portal. Între vena hepatică dreaptă și cea mijlocie, urmărește VIII superior și V inferior.','Identify the veins and portal plane. Between the right and middle hepatic veins, look for VIII above and V below.'))
   }
   const extra=hepatic?[]:hits.filter(s=>!codes.includes(s)||codes.length>1)
   const useful=q&&(/gangli|nodal|lymph|adenop|stati|nivel/.test(q)||!native.length||links.length>0)
   if(useful)extra.forEach(station)
   for(const b of native){b.classList.remove('active');results.append(b)}
   if(!useful)extra.forEach(station)
   if(!results.children.length)el('p',results,tr('Niciun rezultat. Încearcă un cod sau un reper anatomic.','No results. Try a code or an anatomical landmark.'))
   active=0;select(0,false);results.scrollTop=0
  }
  input.oninput=update
  input.onkeydown=e=>{
   if(e.isComposing)return
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();select(active+(e.key==='ArrowDown'?1:-1))}
   if(e.key==='Enter'){e.preventDefault();results.querySelector('button.active')?.click()}
  }
  update()
 }
 let lastPair=['4R','10R'],initial=true,dispose=null
 function openPair(a,b){
  if(!stationByCode(a)||!stationByCode(b)||a===b)return
  dispose?.()
  sheet(tr('Compară grupe ganglionare','Compare nodal groups'))
  const root=el('div',modal,'','clCompare'),ref=new Volume(),pending=new Map()
  const chips=el('div',root,'','clExamples clPairs')
  const full=button(chips,'expand',tr('Ecran complet','Full screen'),()=>{mark(full,root.classList.toggle('wxWide'))})
  const guideList=el('select',chips)
  guideList.setAttribute('aria-label',tr('Toate comparațiile ghidate','All guided comparisons'))
  guideList.append(new Option(tr('Toate · ','All · ')+pairs.length,''))
  pairs.forEach((p,i)=>guideList.append(new Option(joined(p.slice(0,2))+' · '+p[2+lang],String(i))))
  guideList.onchange=()=>{if(guideList.value!=='')choose(...pairs[+guideList.value].slice(0,2));guideList.value=''}
  const menus=el('div',root,'','clGrid')
  const cue=el('div',root,'','clCue')
  cue.setAttribute('aria-live','polite')
  const bar=el('div',root,'','clBar')
  el('span',bar,tr('CT de referință · s1380','Reference CT · s1380'))
  const grid=el('div',root,'','clGrid clPictures')
  function expand(side){
   const zoom=side<0||grid.dataset.zoom===String(side)?'':String(side)
   grid.dataset.zoom=zoom
   panes.forEach((p,i)=>{
    const label=zoom===String(i)?tr('Revino la comparație','Back to comparison'):tr('Mărește imaginea','Enlarge image')
    p.zoom.title=label;p.zoom.setAttribute('aria-label',label)
    p.zoom.textContent=zoom===String(i)?'↙':'↗'
   })
  }
  const foot=el('div',root,'','clFoot')
  const links=el('div',root,'','clSources')
  let marked=true,same=false,group=[],indices=[],epoch=0
  const stopReading=()=>{
   ref.controller.abort();ref.blocks=[];ref.regions={}
   modal.removeEventListener('close',closed);dispose=null
  }
  const closed=()=>{if(!modal.open||!root.isConnected)stopReading()}
  dispose=stopReading
  modal.addEventListener('close',closed)
  function request(i){
   if(ref.blocks[i])return
   if(!male&&vol.blocks[i]){ref.blocks[i]=vol.blocks[i];return}
   if(!pending.has(i))pending.set(i,ref.block(i).finally(()=>pending.delete(i)))
   return pending.get(i)
  }
  const presets=pairs.slice(0,6).map(([x,y])=>button(chips,'',joined([x,y]),()=>choose(x,y)))
  const sameBtn=button(bar,'',tr('Același plan','Same slice'),()=>{
   same=!same;mark(sameBtn,same)
   indices[1]=same?indices[0]:group[1].point[0][0];paint()
  })
  const toggle=button(bar,'',tr('Marcaje','Overlays'),()=>{marked=!marked;mark(toggle,marked);paint()})
  mark(toggle,true)
  const panes=[0,1].map(side=>{
   const sel=el('select',menus)
   sel.setAttribute('aria-label',tr('Grupa ','Group ')+(side+1))
   territories.forEach((name,region)=>{
    const g=el('optgroup',sel);g.label=txt(name)
    for(const s of stations)if(s.region===region)g.append(new Option(stationName(s),s.code))
   })
   sel.onchange=()=>side?choose(lastPair[0],sel.value):choose(sel.value,lastPair[1])
   const pane=el('section',grid,'','clPane')
   const title=el('div',pane,'','clName')
   const frame=el('div',pane,'','clFrame')
   const canvas=el('canvas',frame,'','clCT')
   canvas.width=720;canvas.height=450
   canvas.setAttribute('role','img')
   el('span',frame,'R','clR');el('span',frame,'L','clL')
   const status=el('div',frame,'','clStatus')
   const zoom=button(frame,'','',()=>expand(side))
   zoom.className='clZoom';canvas.onclick=()=>expand(side)
   const retry=button(frame,'reset',tr('Reîncearcă','Retry'),paint)
   retry.hidden=true
   function move(d){
    const target=group[side].point[0][0]
    indices[side]=d?clamp(indices[side]+d,0,ref.size[2]-1):target
    if(same)indices[1-side]=indices[side]
    paint()
   }
   const nav=el('div',pane,'','clNav')
   const back=button(nav,'','−',()=>move(-1))
   const reset=button(nav,'reset','',()=>move(0))
   const next=button(nav,'','+',()=>move(1))
   back.setAttribute('aria-label',tr('Secțiunea precedentă','Previous slice'))
   next.setAttribute('aria-label',tr('Secțiunea următoare','Next slice'))
   frame.addEventListener('wheel',e=>{
    if(e.ctrlKey||!e.deltaY)return
    e.preventDefault();move(Math.sign(e.deltaY))
   },{passive:false})
   const tip=el('p',pane)
   const go=button(pane,'nodes',tr('Deschide în atlas','Open in atlas'),()=>toStation(group[side]))
   return {sel,zoom,canvas,title,tip,status,back,next,reset,retry,go,color:side?'#67ece5':'#ffce83'}
  })
  function choose(x,y){
   expand(-1);lastPair=[x,y];group=lastPair.map(stationByCode);indices=group.map(s=>s.point[0][0])
   const guide=pairFor(x,y)
   presets.forEach((btn,i)=>mark(btn,guide===pairs[i]))
   same=false;mark(sameBtn,false)
   sameBtn.disabled=Math.abs(indices[0]-indices[1])>42||group[0].region!==group[1].region
   cue.replaceChildren()
   el('strong',cue,guide?guide[2+lang]:tr('Comparație liberă','Free comparison'))
   el('span',cue,guide?guide[4+lang]:tr('Consultă reperele fiecărei grupe. Această pereche nu are o delimitare comună descrisă.','Review each group’s landmarks. There is no shared boundary described for this pair.'))
   group.forEach((s,i)=>{
    const p=panes[i];p.sel.value=s.code
    for(const opt of p.sel.options)opt.disabled=opt.value===lastPair[1-i]
    p.title.replaceChildren();el('b',p.title,s.code);el('span',p.title,txt(s.name))
    p.tip.textContent=txt(s.tips)
    p.go.title=stationName(s)+' · s1380'
   })
   foot.textContent=tr('Material didactic. Marcajele sunt orientative și nu identifică ganglioni individuali.','Teaching reference. Overlays are approximate and do not identify individual nodes.')
   if(group.some(s=>s.ref>=2))foot.textContent+=tr(' Abrevierile extramediastinale sunt convenții ale atlasului.','Extramediastinal abbreviations are atlas shorthand.')
   links.replaceChildren()
   for(const id of new Set(group.map(s=>s.ref))){
    for(const [name,url] of id<2?[refs[id],nodalRefs[id]]:[refs[id]]){
     const link=el('a',links,name+' ↗');link.href=url;link.target='_blank';link.rel='noopener noreferrer'
    }
   }
   const url=new URL(location.href);url.search='';url.hash=''
   url.searchParams.set('pair',lastPair.join(','));if(lang)url.searchParams.set('lang','en')
   const share=el('a',links,tr('Link către pereche ↗','Pair link ↗'));share.href=url;share.target='_blank';share.rel='noopener'
   paint()
  }
  function paint(){
   const token=++epoch
   const keep=indices.map(z=>Math.floor(z/ref.step))
   ref.blocks.forEach((_,i)=>{if(!keep.some(n=>Math.abs(i-n)<=1))delete ref.blocks[i]})
   group.forEach((s,side)=>render(s,side,token))
  }
  async function render(s,side,token){
   const z=indices[side],i=Math.floor(z/ref.step),[anchor,x,y]=s.point[0]
   const {canvas,status,back,next,reset,retry,color}=panes[side]
   reset.querySelector('span').textContent=tr('Axială ','Axial ')+(z+1)
   reset.title=tr('Revino la reper','Return to landmark')
   reset.setAttribute('aria-label',reset.title+' · '+(z+1))
   back.disabled=z===0;next.disabled=z===ref.size[2]-1
   const ctx=canvas.getContext('2d')
   ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
   status.textContent=tr('Se încarcă…','Loading…');retry.hidden=true
   const name=['neck','chest','abdomen','pelvis'][s.region],map=nodeRegions[name]
   const extent=map?.extent[s.code],check=marked&&extent&&extent[0]<=z&&z<=extent[1]
   try{
    await Promise.all([request(i),check&&ref.loadRegions(name)])
    if(token!==epoch||!modal.open||!root.isConnected)return
    const slice=ref.slice(0,z,400,50)
    const [,u,v]=group[1-side].point[0]
    const shared=group[0].region===group[1].region&&Math.abs(x-u)<62&&Math.abs(y-v)<46
    const w=s.region===0?132:s.region===1?150:192,h=w*canvas.height/canvas.width
    const cx=clamp((shared?(x+u)/2:x)+.5,w/2,slice.w-w/2),cy=clamp((shared?(y+v)/2:y)+.5,h/2,slice.h-h/2)
    const scale=canvas.width/w
    ctx.setTransform(scale,0,0,scale,scale*(w/2-cx),scale*(h/2-cy))
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
    ctx.drawImage(slice.buf,0,0)
    let path
    if(check){
     const k=map.codes.indexOf(s.code)+1,allowed=new Uint8Array(256)
     if(k){allowed[k]=1;path=contours(ref.regionSlice(name,0,z),allowed).get(k)?.path}
    }
    const point=marked&&!path&&z===anchor
    if(path||point){
     if(point){path=new Path2D();path.arc(x+.5,y+.5,4,0,Math.PI*2)}
     ctx.strokeStyle='#0009';ctx.lineWidth=6/scale;ctx.stroke(path)
     ctx.strokeStyle=color;ctx.lineWidth=3.5/scale;ctx.stroke(path)
     if(!point){ctx.fillStyle=color+'44';ctx.fill(path)}
    }
    status.textContent=!marked?tr('Fără marcaje','No overlay'):point?tr('Reper orientativ','Landmark only'):path?tr('Teritoriu estimat','Estimated territory'):tr('Fără marcaj aici','No mark here')
    canvas.setAttribute('aria-label',stationName(s)+' · CT s1380 · '+(z+1)+' · '+status.textContent)
   }catch(e){
    if(token!==epoch||ref.controller.signal.aborted)return
    if(!ref.regions[name])delete ref.regionLoad[name]
    status.textContent=tr('Imagine indisponibilă','Image unavailable');retry.hidden=false
   }
  }
  choose(a,b)
 }
 const setup=setupVoxira
 setupVoxira=function(){
  icons.duet='M3 4h7v16H3zM14 4h7v16h-7zM6 9v6m11-6v6'
  setup()
  const btn=tool($('pairTool'),'duet',tr('Compară','Compare'))
  btn.title=tr('Compară grupe ganglionare','Compare nodal groups')
  btn.onclick=()=>openPair(...(nodal?preferred(nodal):lastPair))
  if(initial){
   initial=false
   const codes=(param.get('pair')||'').split(',').map(k=>stationByCode(k.trim())?.code)
   if(codes.length===2&&codes.every(Boolean)&&codes[0]!==codes[1])requestAnimationFrame(()=>openPair(...codes))
  }
 }
})()
