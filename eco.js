'use strict'
// Voxira · Ecografie: a virtual convex probe on the body of a real patient. The 3D model, the CT slice and the
// simulated ultrasound image all come from the same labelled CT (tools/eco), so they always agree.
;(()=>{
const $=i=>document.getElementById(i),en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a,lang=t('ro','en')
const {Scanner,skin,add,cross,unit}=vxSono,calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const el=(tag,parent,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent?.append(e);return e}
const button=(parent,text,fn,cls='')=>{const b=el('button',parent,text);b.type='button';if(cls)b.className=cls;b.onclick=fn;return b}
const press=(b,on)=>b.setAttribute('aria-pressed',!!on)
document.documentElement.lang=lang;document.title=t('Voxira · Ecografie','Voxira · Ultrasound')
$('back').href='./?hub=home&lang='+lang
for(const [ro,enx,href] of [['Anatomie','Anatomy','./?hub=anatomy&lang='],['Ecografie','Ultrasound',''],['Cazuri','Cases','native.html?lang='],['Raport','Report','./?hub=report&lang=']]){const a=el('a',$('site'),t(ro,enx));a.href=href?href+lang:'?lang='+lang;if(!href)a.setAttribute('aria-current','page')}
$('site').setAttribute('aria-label',t('Secțiuni Voxira','Voxira sections'))
const other=$('other');other.textContent=t('EN','RO');other.title=t('English','Română');other.href='?lang='+t('en','ro');other.lang=t('en','ro')
const themed=()=>{const light=vxTheme.light(),name=light?t('Temă întunecată','Dark theme'):t('Temă deschisă','Light theme')
 $('theme').innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(light?'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z':'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 1 0 0-9M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5')+'"/></svg>';$('theme').title=name;$('theme').setAttribute('aria-label',name)}
$('theme').onclick=()=>{vxTheme.toggle();themed()};themed()

// key, title, where to put the probe, what to look for, common mistake. Probe positions are in eco/abdomen.json.
const WINDOWS=[
 ['rightkidney',t('Ficat – rinichi drept','Liver – right kidney'),
  t('Flancul drept, linia axilară medie sau posterioară, printre ultimele coaste. Markerul spre cap, rotit puțin spre spate, ca sonda să stea în lungul coastelor.','Right flank, mid or posterior axillary line, between the lower ribs. Marker to the head, turned slightly to the back so the probe lies along the ribs.'),
  t('Ficatul este fereastra. Rinichiul drept stă imediat sub el: cortex mai întunecat, sinus central luminos. Între ele trece spațiul Morison, unde se adună lichidul liber.','The liver is the window. The right kidney lies just deep to it: darker cortex, bright central sinus. Between them runs Morison’s pouch, where free fluid collects.'),
  t('Dungile negre verticale sunt umbre de coastă. Rotește sonda sau alunecă un spațiu intercostal.','Vertical black bands are rib shadows. Rotate the probe or slide by one intercostal space.')],
 ['gallbladder',t('Colecist','Gallbladder'),
  t('Sub rebordul costal drept, pe linia medioclaviculară. Găsește ficatul, apoi înclină sonda până apare o structură neagră.','Below the right costal margin, midclavicular line. Find the liver, then tilt until a black structure appears.'),
  t('Colecistul este anecogen, cu margini netede. Țesutul din spatele lui apare mai luminos (întărire posterioară), pentru că bila atenuează puțin.','The gallbladder is anechoic with a smooth outline. Tissue behind it looks brighter (posterior enhancement), because bile attenuates little.'),
  t('Duodenul cu gaz stă lângă colecist și poate imita calculi. Schimbă unghiul. La pacient ajută inspirul profund și decubitul lateral stâng.','The gas-filled duodenum lies next to the gallbladder and can mimic stones. Change the angle. In a patient, deep inspiration and left lateral decubitus help.')],
 ['portal',t('Vena portă','Portal vein'),
  t('Subcostal drept, aproape de linia mediană, transversal, cu markerul spre dreapta pacientului. Îndreaptă sonda spre hilul hepatic.','Right subcostal, close to the midline, transverse, marker to the patient’s right. Aim the probe at the porta hepatis.'),
  t('Vena portă este un tub negru care intră în ficat. Mai profund stau vena cavă inferioară și coloana.','The portal vein is a black tube entering the liver. The inferior vena cava and the spine lie deeper.'),
  t('Fără Doppler, aici nu poți verifica direcția fluxului. Calibrul se măsoară perpendicular pe vas.','There is no Doppler here, so flow direction cannot be checked. Measure the calibre perpendicular to the vessel.')],
 ['epigastric',t('Epigastru: pancreas','Epigastrium: pancreas'),
  t('Epigastru, transversal, markerul spre dreapta pacientului. Folosește lobul hepatic stâng ca fereastră.','Epigastrium, transverse, marker to the patient’s right. Use the left liver lobe as a window.'),
  t('Caută întâi vena splenică: pancreasul stă imediat în fața ei. Aorta și vena cavă sunt lângă coloană.','Look for the splenic vein first: the pancreas lies just in front of it. The aorta and vena cava are next to the spine.'),
  t('Gazul din stomac și colon ascunde des pancreasul. Mută sonda sau înclin-o spre cap ori spre picioare.','Gas in the stomach and colon often hides the pancreas. Move the probe or tilt it to the head or feet.')],
 ['aorta',t('Aortă longitudinal','Aorta, long axis'),
  t('Linia mediană, deasupra ombilicului, markerul spre cap.','Midline above the umbilicus, marker to the head.'),
  t('Aorta este un tub negru în fața coloanei. Din ea pleacă în față trunchiul celiac și artera mezenterică superioară. Corpii vertebrali dau linii luminoase cu umbră în spate.','The aorta is a black tube in front of the spine. The coeliac trunk and the superior mesenteric artery leave its front wall. The vertebral bodies give bright lines with shadow behind.'),
  t('Banda gri care întrerupe aorta vine de la gazul din stomac: apasă ușor sau mută sonda. Diametrul se măsoară în secțiune transversală pe axul vasului. Vena cavă inferioară stă în dreapta aortei; nu le confunda.','The grey band that interrupts the aorta comes from gas in the stomach: press gently or move the probe. Measure the diameter in a cross-section perpendicular to the vessel. The inferior vena cava lies to the right of the aorta; do not mix them up.')],
 ['spleen',t('Splină','Spleen'),
  t('Flancul stâng, mai sus și mai posterior decât pe dreapta, cu markerul spre cap și rotit puțin spre spate.','Left flank, higher and more posterior than on the right, marker to the head and turned slightly to the back.'),
  t('Splina este omogenă și stă sub diafragm. Mai jos și mai profund apare rinichiul stâng.','The spleen is homogeneous and lies below the diaphragm. The left kidney appears lower and deeper.'),
  t('Fereastra este îngustă, între coaste, plămân și colon. O sondă pusă prea anterior vede doar gaz.','The window is narrow, between ribs, lung and colon. A probe placed too far forward sees only gas.')],
 ['leftkidney',t('Rinichi stâng','Left kidney'),
  t('Flancul stâng, linia axilară posterioară, sub nivelul splinei. Markerul spre cap.','Left flank, posterior axillary line, below the level of the spleen. Marker to the head.'),
  t('Rinichiul are cortexul mai întunecat și sinusul central luminos. Compară-l cu cel drept: formă, dimensiune, ecogenitate.','The kidney has a darker cortex and a bright central sinus. Compare it with the right one: shape, size, echogenicity.'),
  t('Pe stânga lipsește fereastra largă a ficatului. Colonul descendent cu gaz acoperă ușor rinichiul; mută sonda mai posterior.','The left side lacks the wide window of the liver. The gas-filled descending colon easily covers the kidney; move the probe further back.')],
 ['bladder',t('Vezică transversal','Bladder, transverse'),
  t('Suprapubian, pe linia mediană, markerul spre dreapta pacientului. Înclină sonda spre picioare.','Suprapubic, midline, marker to the patient’s right. Tilt the probe towards the feet.'),
  t('Vezica plină este neagră și servește drept fereastră pentru organele pelvine din spatele ei.','The full bladder is black and serves as a window to the pelvic organs behind it.'),
  t('Simfiza pubiană face umbră dacă sonda stă prea jos. În spatele vezicii, câștigul prea mare poate ascunde lichidul liber.','The pubic symphysis casts a shadow if the probe is too low. Behind the bladder, too much gain can hide free fluid.')],
 ['bladderlong',t('Vezică longitudinal','Bladder, long axis'),
  t('Suprapubian, pe linia mediană, markerul spre cap.','Suprapubic, midline, marker to the head.'),
  t('Vezica se vede în lungul ei: partea dinspre cap în stânga imaginii, colul vezical în dreapta.','The bladder is seen along its length: the head side on the left of the image, the bladder neck on the right.'),
  t('Pentru volum se măsoară trei diametre, în cele două planuri perpendiculare.','For volume, measure three diameters in the two perpendicular planes.')]
]
// Practice: label id, window that shows it, name in the task
const TASKS=[[4,'gallbladder',t('vezica biliară','the gallbladder')],[2,'rightkidney',t('rinichiul drept','the right kidney')],[21,'bladder',t('vezica urinară','the bladder')],[1,'spleen',t('splina','the spleen')],[52,'aorta',t('aorta','the aorta')],[64,'portal',t('vena portă','the portal vein')],[3,'leftkidney',t('rinichiul stâng','the left kidney')],[7,'epigastric',t('pancreasul','the pancreas')]]
const SLIDERS=[['turn',t('Rotire','Rotate'),-180,180,'°'],['tilt',t('Înclinare','Tilt'),-60,60,'°'],['rock',t('Basculare','Rock'),-40,40,'°']]
const SCAN=[['depth',t('Adâncime','Depth'),80,220,' mm'],['gain',t('Amplificare','Gain'),-15,15,' dB'],['mhz',t('Frecvență','Frequency'),2,6,' MHz']]
let info,full,fast,S,ct,view3,names={},colors={},cur='',mode='learn',goal=null,won=false,tags=true,cal=null,dirty=false,moveAt=0,anim=0,step=0,shown=null
let st={turn:0,tilt:0,rock:0,depth:150,gain:0,mhz:3.5,point:null,normal:null}
const store={on:()=>{try{return localStorage.getItem('voxira.local.off')!=='1'}catch{return false}},get(){try{return new Set(JSON.parse(localStorage.getItem('voxira.work.eco.v1'))||[])}catch{return new Set()}},set(v){try{if(this.on())localStorage.setItem('voxira.work.eco.v1',JSON.stringify([...v]))}catch{}}}
const found=store.on()?store.get():new Set()

// ---------- panel
$('ecTitle').textContent=t('Ecografie abdominală','Abdominal ultrasound')
$('ecModes').setAttribute('aria-label',t('Mod','Mode'))
const learnB=button($('ecModes'),t('Ferestre','Windows'),()=>setMode('learn')),quizB=button($('ecModes'),t('Exercițiu','Practice'),()=>setMode('quiz'))
const slider=(box,[k,name,a,b,u])=>{const r=el('div',box);r.className='ecRow';const l=el('label',r,name),i=el('input',r),o=el('output',r);l.htmlFor=i.id='ec-'+k;i.type='range';i.min=a;i.max=b;i.step=k==='mhz'?.5:1;o.htmlFor=i.id;o.dataset.u=u
 i.oninput=()=>{st[k]=+i.value;if(SLIDERS.some(s=>s[0]===k)){cancelAnimationFrame(anim);moved()}else changed()};return [k,i,o]}
const inputs=[...SLIDERS.map(s=>slider($('ecSliders'),s)),...SCAN.map(s=>slider($('ecSet'),s))]
$('ecPad').setAttribute('aria-label',t('Mută sonda','Move the probe'));$('ecTools').setAttribute('aria-label',t('Unelte','Tools'));$('ecLayers').setAttribute('aria-label',t('Straturi 3D','3D layers'))
el('span',$('ecPad'),t('Mută spre:','Move to:'))
for(const [n,long,a,b] of [[t('Cap','Head'),t('Mută sonda spre cap','Move the probe to the head'),1,0],[t('Picioare','Feet'),t('Mută sonda spre picioare','Move the probe to the feet'),-1,0],[t('Dreapta','Right'),t('Mută sonda spre dreapta pacientului','Move the probe to the patient’s right'),0,1],[t('Stânga','Left'),t('Mută sonda spre stânga pacientului','Move the probe to the patient’s left'),0,-1]]){const x=button($('ecPad'),n,()=>slide(a,b));x.title=long;x.setAttribute('aria-label',long)}
const tagB=button($('ecTools'),t('Etichete','Labels'),()=>{tags=!tags;changed()}),calB=button($('ecTools'),t('Măsoară','Measure'),()=>{cal=cal?null:[];changed()})
button($('ecTools'),t('Resetează','Reset'),()=>{Object.assign(st,{gain:0,mhz:3.5,depth:shown?.depth||150});changed()})
const LAYERS=[['skin',t('Piele','Skin'),1],['bone',t('Oase','Bones'),1],['organ',t('Organe','Organs'),1],['vessel',t('Vase','Vessels'),1],['muscle',t('Mușchi','Muscles'),0]]
for(const [k,n,on] of LAYERS)press(button($('ecLayers'),n,e=>{const g=view3?.layers[k];if(!g)return;g.visible=!g.visible;press(e.currentTarget,g.visible);view3.touch()}),on)
$('ecDrag').textContent=t('Trage pe corp ca să muți sonda, pe fundal ca să rotești','Drag on the body to move the probe, on the background to rotate')
$('ecUsCap').textContent=t('Ecografie simulată','Simulated ultrasound');$('ecCtCap').textContent=t('CT în același plan · se încarcă','CT in the same plane · loading')
$('us').setAttribute('aria-label',t('Ecografie simulată','Simulated ultrasound'));$('ct').setAttribute('aria-label',t('CT în planul sondei','CT in the plane of the probe'))
$('ecLoad').textContent=t('Se încarcă corpul…','Loading the body…')
const note=$('ecNote');note.append(t('Imagine calculată dintr-un CT real, cu structuri marcate automat; nu este o ecografie înregistrată. Fără Doppler, respirație sau bătăi cardiace. Doar pentru învățare. ','Image computed from a real CT with automatically marked structures; not a recorded ultrasound. No Doppler, breathing or heartbeat. For learning only. '))
const src=el('a',note,t('Surse și limite','Sources and limits'));src.href='about.html?lang='+lang+'#sources'

function list(){
 const box=$('ecList');box.textContent='';press(learnB,mode==='learn');press(quizB,mode==='quiz')
 if(mode==='learn')for(const w of WINDOWS)press(button(box,w[1],()=>open(w[0])),w[0]===cur)
 else TASKS.forEach((q,i)=>{const b=button(box,'',()=>ask(i),found.has(q[0])?'ok':'');el('i',b);b.append(q[2][0].toUpperCase()+q[2].slice(1));if(found.has(q[0]))b.setAttribute('aria-label',q[2]+t(', găsit',', found'));press(b,goal===q)})
}
function say(title,rows=[],buttons=[],ok=''){
 const box=$('ecSay');box.textContent='';if(title)el('h2',box,title);if(ok)el('p',box,ok).className='ok'
 for(const [h,p] of rows){if(h)el('h3',box,h);el('p',box,p)}
 if(buttons.length){const d=el('div',box);for(const [n,fn,cls] of buttons)button(d,n,fn,cls)}
}
const tell=w=>[[t('Unde pui sonda','Where to put the probe'),w[2]],[t('Ce vezi','What you see'),w[3]],[t('Atenție','Watch out'),w[4]]]
function open(k){const w=WINDOWS.find(w=>w[0]===k);cur=k;shown=info.windows[k];list();say(w[1],tell(w));go(shown)}
function setMode(m){
 mode=m;document.body.dataset.mode=m;goal=null;won=false;tags=true;shown=null
 if(m==='learn'){open(WINDOWS[0][0]);return}
 cur='';const i=TASKS.findIndex(q=>!found.has(q[0]));ask(i<0?0:i)
}
function ask(i){
 const q=TASKS[i];goal=q;won=false;cur='';step=0;shown=null;cal=null
 // Reference: how large the structure is in its own window, measured by the same scanner.
 const w=info.windows[q[1]];full.scan(w,w.depth,0,3.5);goal.share=full.seen().get(q[0])?.share||.02
 cancelAnimationFrame(anim);Object.assign(st,start(i),{turn:0,tilt:0,rock:0,depth:150,gain:0,mhz:3.5});view3?.look(st.normal);list();prompt();changed()
}
const start=i=>{const c=info.size.map(x=>x*info.mm/2);return skin(full,[c[0],c[1],c[2]+(i%2?-10:35)],[i%3-1,-3,0])}
function prompt(){
 const q=goal,w=WINDOWS.find(w=>w[0]===q[1]),n=TASKS.filter(q=>found.has(q[0])).length,i=TASKS.indexOf(q)
 const next=[t('Următorul','Next'),()=>ask((i+1)%TASKS.length),'primary'],count=n+t(' din ',' of ')+TASKS.length+t(' găsite',' found')
 if(won){say(q[2][0].toUpperCase()+q[2].slice(1),[...tell(w).slice(1),['',count]],[next],t('Găsit.','Found.'));return}
 say(t('Găsește: ','Find: ')+q[2],[['',t('Adu structura în mijlocul imaginii. Etichetele apar după ce o găsești.','Bring the structure to the middle of the image. Labels appear once you find it.')],...(step?[[t('Indiciu','Hint'),w[2]]]:[]),['',count]],
  [...(step?[]:[[t('Indiciu','Hint'),()=>{step=1;prompt()}]]),[t('Arată-mi','Show me'),()=>{step=2;go(w0(q))}]])
}
const w0=q=>info.windows[q[1]]
// ---------- probe
function changed(){for(const [k,i,o] of inputs){i.value=st[k];o.textContent=(k==='mhz'?st[k].toLocaleString(lang):Math.round(st[k]))+o.dataset.u}press(tagB,tags);press(calB,cal);$('us').classList.toggle('cal',!!cal);dirty=true;moveAt=performance.now()}
function moved(){if(cur){cur='';list()}if(cal)cal=[];changed()}
function place(p){const z=p.point[2]/info.mm;if(z<12||z>info.size[2]-12)return;st.point=p.point;st.normal=p.normal;moved()}
function slide(a,b,mm=6){if(!S)return;cancelAnimationFrame(anim);const n=st.normal,h=unit(add([0,0,-1],n,n[2])),r=cross(h,n);place(skin(full,add(add(add(st.point,n,-50),h,a*mm),r,b*mm),n))}
function go(to){
 const from=structuredClone(st),t0=performance.now();cancelAnimationFrame(anim);if(cal)cal=[];view3?.look(to.normal)
 const f=now=>{const q=calm||!from.point?1:Math.min(1,(now-t0)/600),e=q*q*(3-2*q),m=(a,b)=>a+(b-a)*e
  for(const a of ['turn','tilt','rock','depth'])st[a]=m(from[a],to[a])
  if(q<1){const n=unit(from.normal.map((x,i)=>m(x,to.normal[i])+(i===1?-1e-3:0))),c=from.point.map((x,i)=>m(x-from.normal[i]*60,to.point[i]-to.normal[i]*60));Object.assign(st,skin(full,c,n));anim=requestAnimationFrame(f)}
  else{st.point=[...to.point];st.normal=[...to.normal]}
  changed()}
 f(t0)
}
// ---------- images
const cu=$('us'),cc=$('ct'),xu=cu.getContext('2d'),xc=cc.getContext('2d'),ic=xc.createImageData(cc.width,cc.height),pc=new Uint32Array(ic.data.buffer)
const rgb=h=>{const v=parseInt(h.slice(1),16);return (0xff000000|(v&255)<<16|(v>>8&255)<<8|v>>16)>>>0},font='Inter,"Segoe UI",system-ui,sans-serif'
let iu,pu
// The canvas takes the shape of its box, so that a wide box leaves room for labels beside the fan.
function shape(){const w=Math.round(cu.height*Math.min(1.7,Math.max(1.1,cu.parentNode.clientWidth/cu.parentNode.clientHeight||1.2)));if(iu&&w===cu.width)return;cu.width=w;iu=xu.createImageData(w,cu.height);pu=new Uint32Array(iu.data.buffer);if(cal)cal=[];dirty=true;moveAt=performance.now()}
shape();new ResizeObserver(shape).observe(cu.parentNode)
const fit=(g,depth,W,H)=>({mm:Math.max((depth+g.R*(1-Math.cos(g.half))+6)/H,2*(g.R+depth)*Math.sin(g.half)*1.03/W),top:g.R*Math.cos(g.half)-3})
const plain=()=>!tags||(goal&&!won)
let last=null
function draw(s){
 S=s;const {g,depth,contact}=s.scan(st,st.depth,st.gain,st.mhz),{out,lab,see,lines:L,samples:N}=s,W=cu.width,H=cu.height,{mm,top}=fit(g,depth,W,H),off=plain(),edge=new Uint8Array(L*N)
 last={g,depth,mm,top}
 if(!off)for(let l=1;l<L-1;l++)for(let i=1;i<N-1;i++){const o=l*N+i,a=lab[o];if(a!==lab[o+1]||a!==lab[o+N]){const k=colors[a]?a:colors[lab[o+1]]?lab[o+1]:lab[o+N];if(see[o]>.006&&colors[k]&&!info.quiet.includes(k))edge[o]=k}}
 for(let y=0,p=0;y<H;y++){const Y=y*mm+top;for(let x=0;x<W;x++,p++){
  const X=(x-W/2)*mm,r=Math.sqrt(X*X+Y*Y),l=(Math.atan2(X,Y)/g.half+1)/2*(L-1),i=(r-g.R)/depth*N
  if(l<0||l>=L-1||i<0||i>=N-1){pu[p]=0xff080505;continue}
  const a=l|0,b=i|0,o=a*N+b,u=l-a,v=i-b,k=edge[Math.round(l)*N+Math.round(i)]
  pu[p]=k?rgb(colors[k]):0xff000000|((out[o]*(1-v)+out[o+1]*v)*(1-u)+(out[o+N]*(1-v)+out[o+N+1]*v)*u|0)*65793}}
 xu.putImageData(iu,0,0)
 const at=(l,i)=>{const f=(l/(L-1)*2-1)*g.half,r=g.R+i/N*depth;return [Math.sin(f)*r/mm+W/2,(Math.cos(f)*r-top)/mm]}
 const px=1/Math.min(2,Math.max(.4,Math.min(cu.clientWidth/W,cu.clientHeight/H)||1)) // canvas pixels per screen pixel
 const [mx,my]=at(0,0);xu.fillStyle='#ff9a62';xu.beginPath();xu.arc(mx-12*px,my+5*px,5*px,0,7);xu.fill() // the side of the probe marker
 xu.font=`500 ${12*px}px `+font;xu.textAlign='right';xu.fillStyle='#c4c2d4'
 for(let c=2;c*10<=depth;c+=2){const y=(g.R+c*10-top)/mm;xu.fillRect(W-10,y-1,8,2);xu.fillText(c,W-14,y+4*px)}
 const seen=s.seen()
 xu.textAlign='center';xu.lineWidth=3*px;xu.lineJoin='round';xu.strokeStyle='#050508'
 if(!off)label([...seen].filter(([id,q])=>q.share>.006&&id!==119&&colors[id]&&!info.quiet.includes(id)).sort((a,b)=>b[1].share-a[1].share).slice(0,cu.clientWidth<500?6:8).map(q=>q[0]),px,(x,y)=>{
  const X=(x-W/2)*mm,Y=y*mm+top,r=Math.sqrt(X*X+Y*Y),l=Math.round((Math.atan2(X,Y)/g.half+1)/2*(L-1)),i=Math.round((r-g.R)/depth*N);return l<0||l>=L||i<0||i>=N||see[l*N+i]<.006?0:lab[l*N+i]},
  y=>Math.tan(g.half)*(y*mm+top)/mm)
 if(contact<.35){xu.font=`600 ${13*px}px `+font;xu.fillStyle='#ffb48c';xu.fillText(t('Sonda nu mai atinge pielea','The probe has lost contact'),W/2,H-18)}
 if(cal){xu.strokeStyle='#ffe08a';xu.lineWidth=2;for(const [x,y] of cal){xu.beginPath();xu.moveTo(x-8,y);xu.lineTo(x+8,y);xu.moveTo(x,y-8);xu.lineTo(x,y+8);xu.stroke()}
  if(cal.length===2){xu.setLineDash([5,5]);xu.beginPath();xu.moveTo(...cal[0]);xu.lineTo(...cal[1]);xu.stroke();xu.setLineDash([])}}
 $('ecRead').textContent=!cal?'':cal.length<2?t('Alege două puncte','Pick two points'):(Math.hypot(cal[0][0]-cal[1][0],cal[0][1]-cal[1][1])*mm).toFixed(1).replace('.',t(',','.'))+' mm'
 if(goal&&!won){const q=seen.get(goal[0]);if(q&&q.share>.4*goal.share&&Math.abs(q.l/L-.5)<.2){won=true;if(step<2){found.add(goal[0]);store.set(found)}list();prompt();dirty=true}}
 view3?.update(g,depth,s)
 if(ct)slice(g,depth,off)
}
// A name is written only on its own structure. If it does not fit there, a line leads from the structure to the name at the side.
function label(ids,px,at,half){
 const W=cu.width,H=cu.height,q=4,w=W/q|0,h=H/q|0,m=new Uint8Array(w*h),d=new Uint16Array(w*h),best=new Map(),side=[[],[]],line=15*px
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)m[y*w+x]=at(x*q,y*q)
 for(let o=w;o<w*h;o++)if(m[o])d[o]=1+Math.min(m[o-1]===m[o]?d[o-1]:0,m[o-w]===m[o]?d[o-w]:0,m[o-w-1]===m[o]?d[o-w-1]:0,m[o-w+1]===m[o]?d[o-w+1]:0)
 for(let o=w*h-w-1;o>0;o--)if(m[o]){d[o]=Math.min(d[o],1+Math.min(m[o+1]===m[o]?d[o+1]:0,m[o+w]===m[o]?d[o+w]:0,m[o+w+1]===m[o]?d[o+w+1]:0,m[o+w-1]===m[o]?d[o+w-1]:0));if(!(d[best.get(m[o])]>=d[o]))best.set(m[o],o)}
 xu.font=`600 ${13*px}px `+font
 const write=(s,x,y,id)=>{xu.lineWidth=3*px;xu.strokeStyle='#050508';xu.strokeText(s,x,y);xu.fillStyle=colors[id];xu.fillText(s,x,y)}
 for(const id of ids){
  const o=best.get(id);if(o===undefined)continue
  const cx=o%w,cy=o/w|0,n=Math.ceil((xu.measureText(names[id]).width/2+4*px)/q),v=Math.ceil(8*px/q);let inside=true
  for(let y=cy-v;y<=cy+v&&inside;y+=2)for(let x=cx-n;x<=cx+n;x+=2)if(m[y*w+x]!==id){inside=false;break}
  if(inside){xu.textAlign='center';write(names[id],cx*q,cy*q+4.5*px,id);continue}
  const words=names[id].split(' '),cut=names[id].length>12&&words.length>1?Math.ceil(words.length/2):words.length,rows=[words.slice(0,cut).join(' '),words.slice(cut).join(' ')].filter(Boolean)
  side[cx*q<W/2?0:1].push({id,x:cx*q,y:cy*q,rows,w:Math.max(...rows.map(r=>xu.measureText(r).width))})
 }
 side.forEach((list,r)=>{
  // Lowest first: each name goes beside its structure, or higher, where the fan leaves room.
  const wall=r?W-40*px:6*px;let floor=H-6*px
  list.sort((a,b)=>b.y-a.y)
  for(const e of list){const tall=e.rows.length*line;let y=Math.min(e.y+tall/2,floor);while(y>30*px+tall&&W/2-half(y)<(r?W-wall:wall)+e.w+6*px)y-=4;e.to=y;floor=y-tall-5*px}
  let roof=30*px;for(const e of list.reverse()){const tall=e.rows.length*line;e.to=Math.max(e.to,roof+tall);roof=e.to+5*px}
  for(const e of list){const x=r?wall-e.w-4*px:wall+e.w+4*px,y=e.to-e.rows.length*line/2
   for(const [c,k] of [['#050508',3.5],[colors[e.id],1.3]]){xu.strokeStyle=c;xu.lineWidth=k*px;xu.beginPath();xu.moveTo(x,y);xu.lineTo(e.x,e.y);xu.stroke();xu.fillStyle=c;xu.beginPath();xu.arc(e.x,e.y,(k>2?4:2.8)*px,0,7);xu.fill()}}
  xu.textAlign=r?'right':'left';for(const e of list)e.rows.forEach((s,i)=>write(s,wall,e.to-(e.rows.length-1-i)*line-3.5*px,e.id))
 })
 xu.textAlign='center'
}
function slice(g,depth,off){
 const W=cc.width,H=cc.height,{mm,top}=fit(g,depth,W,H),[w,h,d]=info.size,m=info.mm,s=w*h,row=new Uint8Array(W),ids=full.ids,k0=g.apex.map((a,k)=>a/m-.5),tan=Math.tan(g.half)
 for(let y=0,p=0;y<H;y++){const Y=y*mm+top;let prev=0;for(let x=0;x<W;x++,p++){
  const X=(x-W/2)*mm,a=k0[0]+(g.d[0]*Y-g.u[0]*X)/m,b=k0[1]+(g.d[1]*Y-g.u[1]*X)/m,c=k0[2]+(g.d[2]*Y-g.u[2]*X)/m,i=Math.floor(a),j=Math.floor(b),k=Math.floor(c)
  if(i<0||j<0||k<0||i>=w-1||j>=h-1||k>=d-1){pc[p]=0xff080505;row[x]=prev=0;continue}
  const o=(k*h+j)*w+i,u=a-i,v=b-j,q=c-k,f=n=>(ct[n]*(1-u)+ct[n+1]*u)*(1-v)+(ct[n+w]*(1-u)+ct[n+w+1]*u)*v,r2=X*X+Y*Y,inside=Math.abs(X)<tan*Y&&r2>g.R*g.R&&r2<(g.R+depth)**2
  const id=ids[(Math.round(c)*h+Math.round(b))*w+Math.round(a)],e=!off&&inside&&(id!==prev||id!==row[x])?(colors[id]?id:colors[prev]?prev:row[x]):0;prev=id;row[x]=id
  pc[p]=e&&colors[e]&&!info.quiet.includes(e)?rgb(colors[e]):0xff000000|(Math.min(255,(f(o)*(1-q)+f(o+s)*q)*(inside?1:.42))|0)*65793}}
 xc.putImageData(ic,0,0)
}
cu.addEventListener('pointerdown',e=>{if(!cal||!last)return;const b=cu.getBoundingClientRect(),k=Math.min(b.width/cu.width,b.height/cu.height),x=(e.clientX-b.left-(b.width-cu.width*k)/2)/k,y=(e.clientY-b.top-(b.height-cu.height*k)/2)/k
 if(x<0||y<0||x>cu.width||y>cu.height)return;if(cal.length>1)cal=[];cal.push([x,y]);changed()})
// ---------- 3D body. Scene axes: x to the patient's left, y to the head, z to the front.
const V=p=>[p[0],-p[2],-p[1]]
async function body(){
 const [T,{OrbitControls},buf]=await Promise.all([import('./vendor/three-r170/three.module.min.js'),import('./vendor/three-r170/OrbitControls.js'),file('mesh')]),box=$('ecBody')
 const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio));box.prepend(R.domElement);const cv=R.domElement;cv.setAttribute('role','img');cv.setAttribute('aria-label',t('Corp 3D cu sonda','3D body with the probe'))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,10,4000),mid=V(info.size.map(x=>x*info.mm/2)),con=new OrbitControls(cam,cv);con.target.set(...mid);con.enablePan=false;con.minDistance=250;con.maxDistance=1600
 scene.add(new T.HemisphereLight(0xffffff,0x50402f,1.5),cam);const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(-200,300,200);cam.add(sun)
 const layers={}
 for(const m of info.meshes){
  const q=new Uint16Array(buf,m.o,m.v*3),pos=new Float32Array(m.v*3)
  for(let i=0;i<pos.length;i+=3){pos[i]=(q[i]/64+m.at[0]+.5)*info.mm;pos[i+1]=-(q[i+2]/64+m.at[2]+.5)*info.mm;pos[i+2]=-(q[i+1]/64+m.at[1]+.5)*info.mm}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setIndex(new T.BufferAttribute(m.v<65536?new Uint16Array(buf,m.i,m.f*3):new Uint32Array(buf,m.i,m.f*3),1));G.computeVertexNormals()
  const sk=m.g==='skin',me=new T.Mesh(G,new T.MeshStandardMaterial(sk?{color:'#d9a892',transparent:true,opacity:.26,depthWrite:false,roughness:.6}:{color:m.c,roughness:.55,side:T.DoubleSide}));me.renderOrder=sk?5:0
  const L=layers[m.g]||=new T.Group();L.add(me);if(!L.parent)scene.add(L)
 }
 for(const [k,,on] of LAYERS)if(layers[k])layers[k].visible=!!on
 // convex probe: same face radius as the scanner, an orange ridge on the marker side
 const probe=new T.Group(),sh=new T.Shape();sh.absarc(0,-50,50,Math.PI/2-.54,Math.PI/2+.54,false);sh.lineTo(-24,-36);sh.lineTo(-13,-72);sh.lineTo(-12,-118);sh.lineTo(12,-118);sh.lineTo(13,-72);sh.lineTo(24,-36)
 const pg=new T.ExtrudeGeometry(sh,{depth:15,bevelEnabled:true,bevelSize:2,bevelThickness:2,bevelSegments:3,curveSegments:16});pg.translate(0,0,-7.5);probe.add(new T.Mesh(pg,new T.MeshStandardMaterial({color:'#f4f2ee',roughness:.35})))
 const mk=new T.Mesh(new T.CapsuleGeometry(2.6,16,4,10),new T.MeshStandardMaterial({color:'#ff7a45',emissive:'#ff7a45',emissiveIntensity:.5}));mk.position.set(25,-46,0);probe.add(mk);probe.matrixAutoUpdate=false;scene.add(probe)
 // the ultrasound image itself, standing in the body
 const n=48,tex=new Map(),fg=new T.BufferGeometry(),fp=new Float32Array((n+1)*6),uv=new Float32Array((n+1)*4),ix=[]
 const texture=s=>{let x=tex.get(s);if(!x){x=new T.DataTexture(new Uint8Array(s.out.length),s.samples,s.lines,T.RedFormat);x.minFilter=x.magFilter=T.LinearFilter;tex.set(s,x)}x.image.data.set(s.out);x.needsUpdate=true;return x}
 for(let i=0;i<=n;i++){uv.set([0,i/n,1,i/n],i*4);if(i<n)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
 fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('uv',new T.BufferAttribute(uv,2));fg.setIndex(ix)
 const fm=new T.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){float g=texture2D(t,u).r;gl_FragColor=vec4(vec3(1.,.86,.76)*(g*1.1+.06),.82);}',side:T.DoubleSide,transparent:true,depthTest:false})
 const fan=new T.Mesh(fg,fm);fan.frustumCulled=false;fan.renderOrder=6;scene.add(fan)
 let need=true,aim=null,drag=false;con.addEventListener('change',()=>need=true)
 const span=info.size[2]*info.mm,dist=()=>span*.62/Math.tan(cam.fov*Math.PI/360)/Math.min(1,cam.aspect*1.25)
 const goal3=n=>{const v=V(n);return new T.Vector3(v[0]+(v[0]<0?-.35:.35),.22,v[2]+.6).normalize()}
 const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();need=true},ro=new ResizeObserver(size);ro.observe(box);size()
 cam.position.copy(goal3(st.normal||[0,-1,0]).multiplyScalar(dist())).add(con.target);con.update()
 view3={layers,touch(){need=true},
  update(g,depth,s){const y=new T.Vector3(...V(g.d)),x=new T.Vector3(...V(g.u)),z=new T.Vector3().crossVectors(x,y);probe.matrix.makeBasis(x,y,z).setPosition(...V(add(g.apex,g.d,g.R)));probe.matrixWorldNeedsUpdate=true
   for(let i=0;i<=n;i++){const f=(i/n*2-1)*g.half,dir=add(g.d.map(v=>v*Math.cos(f)),g.u,-Math.sin(f));fp.set([...V(add(g.apex,dir,g.R)),...V(add(g.apex,dir,g.R+depth))],i*6)}
   fg.attributes.position.needsUpdate=true;fm.uniforms.t.value=texture(s);need=true},
  look(n){aim=goal3(n).multiplyScalar(cam.position.distanceTo(con.target)).add(con.target)},
  render(){if(aim){const d=cam.position.distanceTo(con.target);cam.position.lerp(aim,calm?1:.12).sub(con.target).setLength(d).add(con.target);con.update();need=true;if(cam.position.distanceTo(aim)<3)aim=null}if(need){need=false;R.render(scene,cam)}}}
 // Dragging on the body moves the probe: the pointer ray is followed through the voxels to the skin.
 const ray=new T.Raycaster(),aimRay=e=>{const b=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam)}
 const hit=()=>{const o=ray.ray.origin,d=ray.ray.direction,O=[o.x,-o.z,-o.y],D=[d.x,-d.z,-d.y];for(let s=100;s<2200;s+=1.5){const p=add(O,D,s),q=full.at(...p);if(q>=0&&full.tissue[q])return p}return null}
 const near=h=>{const n=[0,0,0];for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(let c=-4;c<=4;c++){const q=full.at(h[0]+a*5,h[1]+b*5,h[2]+c*5);if(q<0||!full.tissue[q]){n[0]+=a;n[1]+=b;n[2]+=c}}return unit(n)}
 const drop=h=>{const n=near(h);n[2]*=.5;place(skin(full,add(h,unit(n),-40),unit(n)))}
 cv.addEventListener('pointerdown',e=>{aim=null;if(e.button||!e.isPrimary)return;aimRay(e);const h=hit(),p=ray.intersectObject(probe,true).length;if(!h&&!p)return;drag=true;con.enabled=false;cancelAnimationFrame(anim);cv.setPointerCapture(e.pointerId);cv.classList.add('on');if(h&&!p)drop(h)},true)
 cv.addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;aimRay(e);const h=hit();if(h)drop(h)})
 for(const k of ['pointerup','pointercancel'])cv.addEventListener(k,()=>{drag=false;con.enabled=true;cv.classList.remove('on')})
 $('ecLoad').remove();dirty=true
}
addEventListener('keydown',e=>{if(!S||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea'))return;const m={ArrowUp:[1,0],ArrowDown:[-1,0],ArrowLeft:[0,1],ArrowRight:[0,-1]}[e.key];if(m){e.preventDefault();slide(...m)}})
// ---------- data
const file=async n=>{const r=await fetch('eco/abdomen-'+n+'.bin?h='+info.hash[n].slice(0,16));if(!r.ok)throw Error('HTTP '+r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
// While something moves, a lighter image is drawn if this device needs it; the full one follows at rest.
let slow=false
function loop(now){
 if(dirty){const moving=now-moveAt<140&&S;dirty=false;if(moving&&slow){draw(fast);rest=true}else{const a=performance.now();draw(full);const d=performance.now()-a;cost=cost?cost*.7+d*.3:d;slow=cost>38;rest=false}}
 else if(rest&&now-moveAt>=140){rest=false;draw(full)}
 view3?.render();requestAnimationFrame(loop)
}
let rest=false,cost=0
async function boot(){
 info=await (await fetch('eco/abdomen.json?v=1')).json();for(const s of info.names){names[s[0]]=t(s[1],s[2]);colors[s[0]]=s[3]}
 const [tissue,ids]=(await Promise.all([file('tissue'),file('ids')])).map(b=>new Uint8Array(b)),vol={tissue,ids,size:info.size,mm:info.mm};full=new Scanner(vol);fast=new Scanner(vol,112,260)
 $('ecLoad').textContent=t('Se încarcă modelul 3D…','Loading the 3D model…');shown=info.windows[WINDOWS[0][0]];Object.assign(st,structuredClone(shown));open(WINDOWS[0][0]);requestAnimationFrame(loop)
 body().catch(e=>{console.warn(e);$('ecLoad').textContent=t('Modelul 3D nu poate porni aici. Mută sonda cu butoanele de mai jos.','The 3D model cannot start here. Move the probe with the buttons below.')})
 file('ct').then(b=>{ct=new Uint8Array(b);$('ecCtCap').textContent=t('CT în același plan','CT in the same plane');document.body.dataset.ready='ct';dirty=true},()=>$('ecCtCap').textContent=t('CT-ul nu s-a încărcat','The CT did not load'))
}
boot().catch(()=>{$('ecLoad').textContent=t('Datele nu s-au încărcat. Verifică internetul și reîncarcă pagina.','The data did not load. Check your connection and reload the page.')})
})()
