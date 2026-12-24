'use strict'
// Original teaching landmarks. Voxel coordinates z,x,y in each case's display grid.
// A dot points to a neighbourhood or a landmark, never to a detected node.
let nodal=null
const territories=[['Cap și gât','Head & neck'],['Torace','Chest'],['Abdomen','Abdomen'],['Pelvis','Pelvis']]
const nodalRefs=[
 ['Grégoire et al. · Head & neck levels','https://pubmed.ncbi.nlm.nih.gov/24183870/'],
 ['Kim et al. · IASLC lymph node map','https://pmc.ncbi.nlm.nih.gov/articles/PMC4499584/'],
 ['Kumar et al. · Abdominal lymph nodes','https://pmc.ncbi.nlm.nih.gov/articles/PMC9200479/'],
 ['Pelvic sidewall · Anatomical landmarks','https://pmc.ncbi.nlm.nih.gov/articles/PMC11693842/'],
 ['UCLA Radiology · Breast anatomy','https://www.uclahealth.org/departments/radiology/education/breast-imaging-teaching-resources/screening-mammogram/breast-anatomy']
]
const stations=`
0|Ia|Submentonieri|Submental|148,139,62|Între pântecele anterioare ale digastricilor, sub milohioidian, de la mandibulă spre hioid.|Between the anterior digastric bellies, below mylohyoid, from mandible to hyoid.
0|Ib|Submandibulari|Submandibular|141,121,82|În triunghiul dintre mandibulă și cele două pântece ale digastricului, în jurul glandei submandibulare.|In the triangle between the mandible and both digastric bellies, around the submandibular gland.
0|IIa|Jugulari superiori anteriori|Upper jugular, anterior|124,121,97|De la baza craniului la marginea inferioară a hioidului. Pe CT, urmărește planul posterior al venei jugulare interne pentru separarea de IIb.|Skull base to lower hyoid. Use the plane of the posterior margin of the internal jugular vein as an imaging landmark for IIb.
0|IIb|Jugulari superiori posteriori|Upper jugular, posterior|124,119,107|Posterior de planul marginii posterioare a jugularei interne, profund de sternocleidomastoidian. Acest plan este un reper imagistic aproximativ.|Behind the posterior plane of the internal jugular vein, deep to sternocleidomastoid. The venous plane is an imaging approximation.
0|III|Jugulari mijlocii|Middle jugular|155,121,101|De la marginea inferioară a hioidului la marginea inferioară a cricoidului, de-a lungul jugularei interne.|Along the internal jugular vein from lower hyoid to lower cricoid.
0|IVa|Jugulari inferiori|Lower jugular|170,124,104|Pe axul jugular, de la marginea inferioară a cricoidului până la 2 cm deasupra manubriului în schema Grégoire.|Along the jugular chain from lower cricoid to 2 cm above the manubrium in the Grégoire scheme.
0|IVb|Supraclaviculari mediali|Medial supraclavicular|183,129,101|Prelungirea caudală a nivelului IVa către marginea superioară a manubriului. Folosește separat harta IASLC pentru torace.|Caudal continuation of IVa toward the upper manubrium. Use the separate IASLC map for the chest.
0|Va|Triunghi posterior superior|Upper posterior triangle|155,112,110|Între marginea posterioară a sternocleidomastoidianului și trapez, deasupra planului inferior al cricoidului.|Between posterior sternocleidomastoid and trapezius, above the lower cricoid plane.
0|Vb|Triunghi posterior inferior|Lower posterior triangle|170,114,111|Sub planul inferior al cricoidului, în triunghiul posterior, până la vasele cervicale transverse.|Below the lower cricoid plane in the posterior triangle, down to the transverse cervical vessels.
0|Vc|Supraclaviculari laterali|Lateral supraclavicular|176,105,100|De-a lungul vaselor cervicale transverse spre claviculă, lateral de lanțul jugular inferior.|Along transverse cervical vessels toward the clavicle, lateral to the lower jugular chain.
0|VIa|Jugulari anteriori|Anterior jugular|155,142,76|Plan anterior superficial, între marginile anterioare ale sternocleidomastoidienilor, de-a lungul venelor jugulare anterioare.|Superficial anterior plane between the anterior margins of the sternocleidomastoids along the anterior jugular veins.
0|VIb|Compartiment central profund|Deep central compartment|170,139,92|Grupuri prelaringiene, pretraheale și paratraheale între carotide. Reperul arată regiunea pretraheală.|Prelaryngeal, pretracheal and paratracheal groups between the carotids. The example shows the pretracheal region.
0|VIIa|Retrofaringieni|Retropharyngeal|110,132,91|Între peretele posterior al faringelui și musculatura prevertebrală, medial de spațiul carotidian.|Between posterior pharyngeal wall and prevertebral muscles, medial to the carotid space.
0|VIIb|Retrostilieni|Retrostyloid|110,121,95|În jurul vaselor de la baza craniului, posterior de procesul stiloid, cranial de nivelul II.|Around the skull base vessels behind the styloid process, cranial to level II.
0|VIII|Parotidieni|Parotid|124,109,101|În și în jurul parotidei. Identifică ramul mandibular și conductul auditiv extern.|Within and around the parotid gland. Identify the mandibular ramus and external auditory canal.
0|IX|Bucali și faciali|Buccofacial|116,113,67|Urmărește vasele faciale la marginea anterioară a maseterului. Detaliile superficiale ale feței sunt limitate în acest caz.|Follow facial vessels near the anterior masseter. Superficial facial detail is limited in this study.
0|Xa|Retroauriculari|Retroauricular|97,103,110|Posterior de pavilionul urechii, superficial față de mastoidă. Reperul osos ajută la orientare.|Behind the ear, superficial to the mastoid. Use the bone for orientation.
0|Xb|Occipitali|Occipital|108,121,137|În țesuturile superficiale occipitale, de-a lungul vaselor occipitale, posterior de grupul retroauricular.|In the superficial occipital tissues, along the occipital vessels behind the retroauricular group.
1|1R|Cervicali inferiori drepți|Right low cervical|183,113,99|De la marginea inferioară a cricoidului la clavicule și marginea superioară a manubriului. Linia mediană a traheei separă 1R de 1L.|Lower cricoid to clavicles and upper manubrium. The tracheal midline separates 1R from 1L.
1|1L|Cervicali inferiori stângi|Left low cervical|183,153,95|Supraclavicular, la stânga liniei mediane traheale. Limita inferioară urmează claviculele și marginea superioară a manubriului.|Supraclavicular, left of the tracheal midline. Lower boundary along clavicles and upper manubrium.
1|2R|Paratraheali superiori drepți|Right upper paratracheal|195,128,106|Până la intersecția marginii caudale a venei brahiocefalice stângi cu traheea. 2R ajunge până la peretele stâng al traheei.|Down to where the caudal left brachiocephalic vein crosses the trachea. 2R extends to the left tracheal wall.
1|2L|Paratraheali superiori stângi|Left upper paratracheal|195,141,111|La stânga peretelui lateral stâng al traheei, până la marginea superioară a arcului aortic.|Left of the left tracheal wall, down to the upper border of the aortic arch.
1|3A|Prevasculari|Prevascular|214,131,91|Între stern și vasele mari, până la carină. Repere posterioare sunt vena cavă superioară la dreapta și carotida comună stângă la stânga.|Between sternum and great vessels down to the carina. Posterior landmarks are the SVC on the right and left common carotid on the left.
1|3P|Retrotraheali|Retrotracheal|195,132,121|Posterior de trahee, de la apexurile pulmonare până la carină.|Posterior to the trachea from the lung apices to the carina.
1|4R|Paratraheali inferiori drepți|Right lower paratracheal|223,120,120|De la intersecția venei brahiocefalice stângi cu traheea la marginea inferioară a venei azygos. Se extind până la peretele stâng traheal.|From the left brachiocephalic vein crossing the trachea to the lower azygos border. Extends to the left tracheal wall.
1|4L|Paratraheali inferiori stângi|Left lower paratracheal|223,133,122|Între marginea superioară a arcului aortic și cea a arterei pulmonare stângi, medial de ligamentul arterial.|Between the upper borders of the aortic arch and left pulmonary artery, medial to the ligamentum arteriosum.
1|5|Subaortici|Subaortic|223,142,113|Fereastra aortopulmonară, lateral de ligamentul arterial, sub arc și deasupra arterei pulmonare stângi. Ligamentul este greu de văzut pe CT.|Aortopulmonary window lateral to the ligamentum arteriosum, below the arch and above the left pulmonary artery. The ligament is hard to see on CT.
1|6|Paraaortici toracici|Thoracic para-aortic|214,142,97|Anterior și lateral de aorta ascendentă și de arc, între planurile marginilor superioară și inferioară ale arcului.|Anterior and lateral to ascending aorta and arch, between the upper and lower arch planes.
1|7|Subcarinali|Subcarinal|234,125,132|Sub carină, între bronhiile principale. Inferior, urmărește marginea superioară a bronhiei lobare inferioare stângi și marginea inferioară a bronhiei intermediare drepte.|Below the carina between the main bronchi. Lower limits are the upper edge of the left lower lobe bronchus and lower edge of the right bronchus intermedius.
1|8|Paraesofagieni|Paraesophageal|275,139,135|Adiacent esofagului, sub limitele inferioare ale stației 7, până la diafragmă.|Adjacent to the esophagus below station 7 down to the diaphragm.
1|9|Ligament pulmonar|Pulmonary ligament|285,146,132|În ligamentul pulmonar, sub vena pulmonară inferioară până la diafragmă. Săgeata indică regiunea bazală de căutare, ligamentul fiind slab vizibil.|In the pulmonary ligament below the inferior pulmonary vein to the diaphragm. The arrow shows the basal search area as the ligament is poorly seen.
1|10R|Hilari drepți|Right hilar|234,108,130|Lângă bronhia principală și vasele hilare, sub marginea inferioară a venei azygos până în regiunea interlobară.|Beside the main bronchus and hilar vessels, below the lower azygos border to the interlobar region.
1|10L|Hilari stângi|Left hilar|234,145,132|De la marginea superioară a arterei pulmonare stângi până la regiunea interlobară, lângă bronhie și vase.|Upper rim of the left pulmonary artery to the interlobar region, adjacent to bronchus and vessels.
1|11R|Interlobari drepți|Right interlobar|249,106,131|Între originile bronhiilor lobare. 11s se află între bronhia lobară superioară și cea intermediară, iar 11i între cele lobare mijlocie și inferioară.|Between lobar origins. 11s lies between upper lobe bronchus and bronchus intermedius, 11i between middle and lower lobe bronchi.
1|11L|Interlobari stângi|Left interlobar|240,151,134|Între originile bronhiilor lobare superioară și inferioară stângi.|Between the origins of the left upper and lower lobe bronchi.
1|12–14|Intrapulmonari|Intrapulmonary|258,162,144|Reper bronșic comun. Urmărește bronhiile lobare pentru 12, segmentare pentru 13 și subsegmentare pentru 14. Subdiviziunile nu sunt marcate individual.|Shared airway landmark. Follow lobar bronchi for 12, segmental for 13 and subsegmental for 14. Subdivisions are not individually marked.
1|AxI|Axilari I|Axillary I|199,59,101|Inferolateral de marginea laterală a pectoralului mic, în grăsimea axilară.|Inferolateral to the lateral edge of pectoralis minor in the axillary fat.
1|AxII|Axilari II|Axillary II|199,79,99|Profund de pectoralul mic, între marginile sale laterală și medială.|Deep to pectoralis minor between its lateral and medial edges.
1|AxIII|Axilari III|Axillary III|188,99,94|Superomedial de marginea medială a pectoralului mic, către apexul axilei.|Superomedial to the medial border of pectoralis minor toward the axillary apex.
1|IM|Mamari interni|Internal mammary|214,127,82|Parasternal, de-a lungul vaselor toracice interne, posterior de cartilajele costale.|Parasternal along the internal thoracic vessels behind the costal cartilages.
2|RC|Retrocrurali|Retrocrural|305,132,135|În spatele pilierilor diafragmatici, lângă aortă la traversarea hiatusului.|Behind the diaphragmatic crura beside the aorta as it crosses the hiatus.
2|CE|Celiaci|Celiac|316,148,114|Anterior de aortă, în jurul originii trunchiului celiac. Urmărește ramurile pe secțiunile vecine.|Anterior to the aorta around the celiac origin. Trace the branches on adjacent sections.
2|PG|Perigastrici|Perigastric|316,153,100|De-a lungul curburilor gastrice. Exemplul urmărește regiunea micii curburi.|Along the gastric curvatures. The example uses the lesser curvature region.
2|HP|Periportali|Periportal|326,139,107|În jurul venei porte în ligamentul hepatoduodenal, către hilul hepatic.|Around the portal vein in the hepatoduodenal ligament toward the porta hepatis.
2|PP|Peripancreatici|Peripancreatic|326,161,103|De-a lungul marginilor pancreasului. Urmărește raportul cu vasele splenice și mezenterice.|Along the pancreatic margins. Check relationships to splenic and mesenteric vessels.
2|HS|Hilari splenici|Splenic hilar|316,190,135|În jurul vaselor splenice la intrarea în hil, în vecinătatea cozii pancreasului.|Around the splenic vessels at the hilum near the pancreatic tail.
2|ME|Mezenterici|Mesenteric|355,144,99|În grăsimea mezenterică, de la rădăcină spre arcadele vasculare ale intestinului subțire.|In mesenteric fat from the root toward the small bowel vascular arcades.
2|PRE|Preaortici|Preaortic|374,153,106|Imediat anterior de aortă. Compară cu AC între vase și PA la stânga aortei.|Directly anterior to the aorta. Compare AC between the vessels and PA left of the aorta.
2|AC|Interaortocavi|Aortocaval|374,146,115|Între vena cavă inferioară, la dreapta pacientului, și aortă, la stânga. Compară cu grupurile laterocav și lateroaortic.|Between the inferior vena cava on the patient's right and aorta on the left. Compare with the lateral caval and aortic groups.
2|PA|Lateroaortici stângi|Left para-aortic|374,162,115|Lateral de aortă, la stânga pacientului. Urmărește spațiul până la marginea medială a psoasului.|Lateral to the aorta on the patient's left. Follow the space toward the medial psoas border.
2|PC|Laterocavi drepți|Right paracaval|374,128,116|Lateral de vena cavă inferioară, la dreapta pacientului. Separă-i de grupul interaortocav.|Lateral to the inferior vena cava on the patient's right. Distinguish from the aortocaval group.
3|IC|Iliaci comuni|Common iliac|402,171,117|De-a lungul vaselor iliace comune, între bifurcația aortică și diviziunea arterei iliace comune.|Along common iliac vessels from the aortic bifurcation to the common iliac artery division.
3|IE|Iliaci externi|External iliac|449,107,115|Pe traiectul vaselor iliace externe, la marginea bazinului, până la ligamentul inghinal.|Along external iliac vessels at the pelvic brim down to the inguinal ligament.
3|IInt|Iliaci interni|Internal iliac|435,115,143|Pe traiectul vaselor iliace interne și al ramurilor lor, posteromedial de lanțul extern.|Along the internal iliac vessels and their branches, posteromedial to the external chain.
3|OB|Obturatori|Obturator|470,114,142|În fosa obturatoare, profund de vasele iliace externe, medial de mușchiul obturator intern.|In the obturator fossa deep to the external iliac vessels, medial to obturator internus.
3|PR|Presacrali|Presacral|435,140,168|Anterior de sacru, posterior de fascia mezorectală. Verifică raportul cu sacrul și în plan sagital.|Anterior to the sacrum, behind the mesorectal fascia. Check the relationship to the sacrum on sagittal views.
3|MR|Mezorectali|Mesorectal|470,140,174|În grăsimea din jurul rectului, în interiorul fasciei mezorectale. Fascia poate fi greu vizibilă pe CT.|In fat around the rectum within the mesorectal fascia. This fascia may be difficult to see on CT.
3|IN|Inghinali|Inguinal|495,108,93|Sub ligamentul inghinal, în raport cu vasele femurale. Fascia lata separă grupurile superficial și profund.|Below the inguinal ligament near the femoral vessels. Fascia lata separates superficial and deep groups.
`.trim().split('\n').map(line=>{
 const [region,code,ro,en,a,tip,hint]=line.split('|')
 const ref=region==='1'&&/^(Ax|IM)/.test(code)?4:+region
 return {region:+region,code,name:[ro,en],point:[a.split(',').map(Number)],tips:[tip,hint],ref}
})
const stationByCode=code=>stations.find(s=>s.code===code)||stations.find(s=>normalize(s.code)===normalize(code||''))
const stationName=s=>s.code+' · '+txt(s.name)
// Estimated territory for a station, when the case has one (neck levels and IASLC stations on s1380).
const regionOf=s=>{const n=!male&&s&&['neck','chest','abdomen','pelvis'][s.region];return n&&nodeRegions[n]?.extent[s.code]?n:null}
const regionViews=[]
function drawRegion(ctx,m,index,main){
 const name=regionOf(nodal)
 if(!name||!overlay||quick&&!main)return
 if(!vol.regions[name]){if(!vol.regionLoad[name])vol.loadRegions(name)?.then(()=>sync(),()=>{});return}
 const key=[name,m.a,index].join()
 let f=regionViews[m.a]
 if(!f||f.key!==key){f=regionViews[m.a]=vol.regionSlice(name,m.a,index);f.key=key;f.paths=contours(f,new Uint8Array(256).fill(1))}
 const codes=nodeRegions[name].codes,k=codes.indexOf(nodal.code)+1,lw=1/Math.sqrt(m.sx*m.sy)
 ctx.save();ctx.translate(m.ox,m.oy);ctx.scale(m.sx,m.sy);ctx.lineJoin='round'
 ctx.setLineDash([3*lw,2.5*lw]);ctx.strokeStyle='#b1e6ff';ctx.lineWidth=lw;ctx.globalAlpha=.72
 for(const [id,{path}] of f.paths)if(id!==k){ctx.strokeStyle=window.vxWork?.tint(codes[id-1])||'#b1e6ff';ctx.stroke(path)}
 ctx.setLineDash([])
 const own=f.paths.get(k)
 if(own){
  ctx.globalAlpha=.3;ctx.fillStyle='#ffd27d';ctx.fill(own.path,'evenodd')
  ctx.globalAlpha=.95;ctx.strokeStyle='#ffd27d';ctx.lineWidth=(main?1.7:1.1)*lw;ctx.stroke(own.path)
 }
 ctx.restore()
 // Off the reference slice the arrows are gone: name the territories in place instead.
 if(!main||!tags||split||onReference()||m.w<200)return
 ctx.save();ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
 for(const [id,{anchor}] of f.paths){
  if(!anchor||f.sizes[id]<(id===k?4:25))continue
  const x=m.X(anchor[0]),y=m.Y(anchor[1]),chosen=id===k,code=codes[id-1]
  if(x<12||y<12||x>m.w-12||y>m.h-12)continue
  const tw=ctx.measureText(code).width+10
  ctx.globalAlpha=chosen?1:.8;ctx.beginPath();ctx.roundRect(x-tw/2,y-9,tw,18,6)
  ctx.fillStyle=chosen?'#ffd27d':'#0d2032d9';ctx.fill()
  ctx.fillStyle=chosen?'#241805':'#b1e6ff';ctx.fillText(code,x,y+.5)
 }
 ctx.restore()
}
// Station whose territory holds a voxel, from the same map as the open station.
function territoryAt(x,y,z){
 const name=regionOf(nodal),r=name&&vol.regions[name]
 if(!r)return null
 const [x0,y0,z0,w,h,d]=r.box;x-=x0;y-=y0;z-=z0
 if(x<0||y<0||z<0||x>=w||y>=h||z>=d)return null
 const k=r.m[(z*h+y)*w+x],code=k&&nodeRegions[name].codes[k-1]
 return code?stations.find(s=>s.region===nodal.region&&s.code===code)||null:null
}
// A note on the node map belongs to the reference landmark, or to the territory under the crosshair.
const noteStation=()=>nodal&&(onReference()?nodal:territoryAt(...pos))
const onReference=()=>nodal&&axis===0&&nodal.point[0]?.[0]===pos[2]
const nodalGroup=s=>[tr('Niveluri cervicale','Neck levels'),'IASLC',tr('Grupe abdominale','Abdominal groups'),tr('Grupe pelvine','Pelvic groups'),tr('Axilă și sân','Axilla & breast')][s.ref]
function nodalLayers(s){
 if(s.region===0)return s.point[0][0]<150?[91,79,57,58]:[16,17,57,58,55,56]
 if(s.ref===4)return [73,74,55,56,59,60,116]
 if(s.region===1)return ['8','9'].includes(s.code)?[15,52,53]:[16,15,52,62,59,60,53]
 if(s.region===3)return [65,66,67,68,25,21]
 const base=[52,63]
 if(['PG','PP','HS','HP','CE'].includes(s.code))base.push(7,6,1,64)
 return base
}
function goStation(s,keepList=false){
 if(male){const prev=returnView;openExam(false);returnView=prev}
 restore();nodal=s;axis=0;tab=2;markId=-1;picked=0;solo=false;held=false;tags=true;lines=false;overlay=1
 const [z,x,y]=s.point[0];pos=[x,y,z]
 zoom=s.region===0&&z<150?1.48:s.region===1&&s.ref!==4?1.98:1.55
 windowTo(['11R','11L','12–14','9'].includes(s.code)?2:1)
 shown=new Set(nodalLayers(s).filter(id=>items[id]))
 query.value='';sync();showList(keepList&&small.matches)
 centerStationRow()
}
function centerStationRow(){
 const r=$('roster'),b=r.querySelector('.station.active')
 if(!b||!r.clientHeight)return
 const d=b.getBoundingClientRect().top-r.getBoundingClientRect().top
 if(d<5||d+b.offsetHeight>r.clientHeight-5)r.scrollTop+=d-(r.clientHeight-b.offsetHeight)/2
}
function openNodes(){
 if(male)return referenceModule("nodes")
 body.classList.remove('immersive')
 if(!nodal)goStation(stationByCode(pos[2]<180?'IIa':pos[2]<300?'7':pos[2]<395?'AC':'OB'),true)
 else{tab=2;query.value='';sync();showList(small.matches);centerStationRow()}
}
function nodalRoster(r,batch,term,top){
 const region=nodal.region
 territories.forEach((title,i)=>{
  const remembered=region===i?nodal:null
  mark(button(batch,'',txt(title),()=>goStation(remembered||stationByCode(['IIa','7','AC','OB'][i]),true)),region===i&&!term)
 })
 const rows=stations.filter(s=>term?normalize([s.code,...s.name,...territories[s.region],nodalGroup(s),...s.tips].join(' ')).includes(term):s.region===region)
 if(term)rows.sort((a,b)=>Number(normalize(b.code)===term)-Number(normalize(a.code)===term))
 let last=-1
 for(const s of rows){
  if(last!==s.ref){
   last=s.ref
   const title=el('div',r,nodalGroup(s),'stationGroup')
   el('span',title,tr('Secț.','Slice'))
  }
  const b=el('button',r,'','station')
  b.onclick=()=>goStation(s);mark(b,s===nodal)
  el('b',b,s.code);el('span',b,txt(s.name))
  const p=s.point[0]
  el('small',b,(p[0]+1));b.title=stationName(s)+' · '+'s1380'+' · Axial '+(p[0]+1)
 }
 if(!rows.length)el('p',r,tr('Nicio grupă găsită.','No groups found.'))
 r.scrollTop=term?0:top
 const l=$('legend');l.replaceChildren()
 const tip=el('div',l,txt(nodal.tips),'stationHint')
 tip.title=stationName(nodal)
 button(l,'info',tr('Detalii','Details'),nodalInfo)
}
function nodalInfo(){
 const s=nodal
 sheet(stationName(s))
 el('h4',modal,nodalGroup(s)+' · '+caseId()+' · Axial '+(s.point[0][0]+1))
 el('p',modal,txt(s.tips))
 el('p',modal,tr('Săgețile indică orientativ teritorii sau repere anatomice, uneori pe o singură parte. Contururile și modelul 3D aparțin structurilor vecine. Harta nu identifică ganglioni individuali și nu este validată pentru diagnostic sau stadializare.','Arrows indicate approximate territories or landmarks, sometimes on one side only. Contours and 3D meshes show adjacent structures. The map does not detect individual nodes and is not validated for diagnosis or staging.'))
 if(regionOf(s))el('p',modal,tr('Zona aurie este teritoriul estimat al grupei, construit automat prin reguli din măștile anatomice deschise (TotalSegmentator), după reperele din referința de mai jos. Derulează secțiunile pentru a-i urmări extinderea; contururile punctate sunt grupele vecine. Este o aproximare didactică, nu un contur validat.','The gold area is the estimated territory of the group, built automatically by rules from open anatomical masks (TotalSegmentator), following the landmarks in the reference below. Scroll through the slices to follow its extent; dotted outlines are neighbouring groups. It is a teaching approximation, not a validated contour.'))
 if(s.region>=2)el('p',modal,tr('Codurile sunt prescurtări locale. Fiecare caz are propria fișă și propriile repere.','Codes are local abbreviations. Each study has separate notes and landmarks.'))
 choice('target',tr('Centrează reperul','Center landmark'),stationName(s),()=>{modal.close();goStation(s)})
 const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('nod',s.code);url.searchParams.set('lang',tr('ro','en'))
 url.searchParams.set('case','s1380')
 choice('copy',tr('Copiază linkul','Copy link'),url.search,async()=>{try{await navigator.clipboard.writeText(url.href);modal.close();message(tr('Link copiat','Link copied'))}catch{const t=el('textarea',modal);t.value=url.href;t.select()}})
 const [name,href]=nodalRefs[s.ref];choice('book',name,tr('Referință anatomică ↗','Anatomical reference ↗'),href)
}
function stationBar(){
 const bar=$('nodeBar');bar.hidden=!nodal
 if(!nodal){bar.dataset.key='';return}
 const s=nodal,here=onReference(),ready=!!vol.sample(...pos)
 const inside=!here&&noteStation()
 const key=[s.code,lang,here,ready,overlay,tags,!!split,!!measure,inside?.code].join()
 if(bar.dataset.key===key)return
 bar.dataset.key=key;bar.replaceChildren()
 const rows=stations.filter(t=>s.region===t.region),i=rows.indexOf(s)
 const move=d=>goStation(rows[(i+d+rows.length)%rows.length])
 button(bar,'left',tr('Grupa precedentă','Previous group'),()=>move(-1),true)
 const home=el('button',bar,'','nodeHome');home.onclick=()=>goStation(s)
 const visible=here&&overlay&&tags&&!measure&&!split
 el('b',home,stationName(s))
 const span=regionOf(s)&&nodeRegions[regionOf(s)].extent[s.code]
 el('small',home,(visible?tr('Orientativ','Landmark'):inside?tr('În teritoriul ','Inside ')+inside.code:tr('Revino la reper','Return to landmark'))+' · Axial '+(s.point[0][0]+1)+(span?' · '+tr('teritoriu ','territory ')+(span[0]+1)+'–'+(span[1]+1):''))
 home.title=tr('Centrează reperul','Center landmark')
 button(bar,'right',tr('Grupa următoare','Next group'),()=>move(1),true)
 button(bar,'info',tr('Repere și sursă','Landmarks & source'),nodalInfo,true)
 const add=button(bar,'file',tr('Adaugă în fișă','Add to notes'),()=>editNote(),true);add.disabled=!(here||inside)||!ready
 button(bar,'close',tr('Închide harta','Close map'),()=>{nodal=null;tab=0;query.value='';sync()},true)
}
// Lay out short codes in screen space, recomputing after each pan or zoom.
function drawStations(ctx,m){
 if(!onReference()||!tags||!overlay||held||measure||quick||!vol.sample(...pos))return
 const {w,h,X,Y}=m
 if(w<120||h<100)return
 const group=stations.filter(s=>s.region===nodal.region&&s.point[0]?.[0]===pos[2])
 const marks=group.map(s=>{const [,x,y]=s.point[0];return {s,x:X(x+.5),y:Y(y+.5)}})
  .filter(p=>p.x>3&&p.x<w-3&&p.y>3&&p.y<h-3).sort((a,b)=>(b.s===nodal)-(a.s===nodal))
 const placed=m.nodes=[]
 const cx=marks.reduce((v,p)=>v+p.x,0)/marks.length,cy=marks.reduce((v,p)=>v+p.y,0)/marks.length
 const distance=(x,y,a,b,c,d)=>{
  const t=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1),0,1)
  return Math.hypot(x-a-t*(c-a),y-b-t*(d-b))
 }
 ctx.save();ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
 for(const p of marks){
  const {s,x,y}=p,tw=Math.max(36,Math.ceil(ctx.measureText(s.code).width)+19),th=26
  let best=null,score=Infinity
  const spread=Math.min(134,Math.max(58,Math.min(w,h)*.26))
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12,dx=Math.cos(a),dy=Math.sin(a)
   const u=clamp(x+spread*dx,tw/2+21,w-tw/2-21),v=clamp(y+spread*.8*dy,h>190?60:24,h-(h>190?46:24))
   let cost=3*Math.abs(dy)+Math.abs(Math.abs(dy)-.54)*12+Math.max(0,spread*.68-Math.hypot(u-x,v-y))
   // Prefer fanning the arrows outwards to keep the anatomy visible.
   cost-=.45*(dx*(x-cx)+dy*(y-cy))
   for(const q of marks){
    if(q!==p)cost+=Math.max(0,16-distance(q.x,q.y,x,y,u,v))*3
    if(Math.abs(q.x-u)<tw/2+10&&Math.abs(q.y-v)<24)cost+=300
   }
   for(const q of placed){
    if(Math.abs(q.u-u)<(q.tw+tw)/2+7&&Math.abs(q.v-v)<th+6)cost+=1000
    if(distance(q.u,q.v,x,y,u,v)<q.tw/2+6||distance(u,v,q.x,q.y,q.u,q.v)<tw/2+6)cost+=120
    if(distance(x,y,q.x,q.y,q.u,q.v)<12)cost+=10
    for(const t of [.2,.4,.6,.8])if(distance(x+(u-x)*t,y+(v-y)*t,q.x,q.y,q.u,q.v)<9)cost+=30
   }
   if(cost<score){score=cost;best={s,x,y,u,v,tw,th}}
  }
  if(best&&(score<900||p.s===nodal))placed.push(best)
 }
 for(const {s,x,y,u,v,tw,th} of [...placed].reverse()){
  const chosen=s===nodal,color=chosen?'#ffd27d':'#b1e6ff',a=Math.atan2(v-y,u-x)
  ctx.save();ctx.translate(x,y);ctx.rotate(a)
  const len=Math.hypot(u-x,v-y)
  ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(len,0)
  ctx.strokeStyle='#07101c';ctx.lineWidth=chosen?4:3;ctx.stroke()
  ctx.strokeStyle=color;ctx.lineWidth=chosen?2:1.3;ctx.stroke()
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(11,-4);ctx.lineTo(9,0);ctx.lineTo(11,4);ctx.closePath()
  ctx.fillStyle=color;ctx.strokeStyle='#07101c';ctx.lineWidth=2;ctx.stroke();ctx.fill();ctx.restore()
  ctx.beginPath();ctx.roundRect(u-tw/2,v-th/2,tw,th,7)
  ctx.fillStyle=chosen?color:'#0d2032';ctx.strokeStyle=chosen?'#282015':color;ctx.lineWidth=1.3;ctx.fill();ctx.stroke()
  ctx.fillStyle=chosen?'#241805':color;ctx.fillText(s.code,u,v+.5)
 }
 ctx.restore()
}
const nodeSides=()=>tr(['Nespecificată','Dreapta','Stânga','Bilateral','Median'],['Unspecified','Right','Left','Bilateral','Midline'])
function noteFields(data){
 if(!data.nodal)return ()=>true
 const row=el('div',modal,'','nodeFields')
 const side=el('select',el('label',row,tr('Lateralitate','Side')))
 const fixed=/^[0-9]+[RL]$/.test(data.nodal.code)
 nodeSides().forEach((label,i)=>{if(!fixed||!i||i===(data.nodal.code.endsWith('R')?1:2))side.add(new Option(label,i))})
 side.value=String(data.side||0)
 const short=el('input',el('label',row,tr('Ax scurt (mm)','Short axis (mm)')))
 short.inputMode='decimal';short.placeholder=tr('Opțional','Optional');short.value=data.short?.replace('.',tr(',','.'))||''
 short.oninput=()=>short.setCustomValidity('')
 return ()=>{
  const n=short.value.trim().replace(',','.')
  if(n&&(!/^\d+(\.\d+)?$/.test(n)||!Number.isFinite(+n)||+n<=0)){
   short.setCustomValidity(tr('Introdu o valoare pozitivă în mm sau lasă câmpul liber.','Enter a positive value in mm or leave blank.'))
   short.reportValidity();return false
  }
  data.short=n;data.side=+side.value;return true
 }
}
// Lymph pathways: an outline of the usual course, with the stations along it. Ducts are not drawn on the CT.
const drains=`
Cap și gât|Head and neck|Ia,Ib,IIa,III,IVa|De la planșeul bucal spre grupele submentoniere sau submandibulare, apoi pe lanțul jugular profund. Există variante și drenaj bilateral.|From the floor of the mouth to the submental or submandibular groups, then along the deep jugular chain. Routes vary and may cross sides.
Plămân|Lung|12–14,11R,10R,7,4R|De la grupele intrapulmonare spre hil și mediastin. Traseul este orientativ: ganglionii mediastinali pot fi afectați și fără cei hilari.|From the intrapulmonary groups to the hilum and mediastinum. This is a guide only: mediastinal nodes may be involved without hilar ones.
Trunchiuri lombare și intestinale|Lumbar and intestinal trunks|PA,AC,ME,CE,RC|Se unesc prevertebral, în abdomenul superior, și continuă cu canalul toracic. La confluență poate exista o dilatație, cisterna chyli, cu anatomie variabilă.|They join in front of the spine in the upper abdomen and continue as the thoracic duct. The confluence may be dilated as the cisterna chyli, with variable anatomy.
Canalul toracic|Thoracic duct|RC,8,1L|Urcă de la hiatusul aortic prin mediastinul posterior până la unghiul venos stâng.|Ascends from the aortic hiatus through the posterior mediastinum to the left venous angle.
Unghiurile venoase|Venous angles|1R,1L|Limfa din jumătatea dreaptă a capului, gâtului și toracelui și din membrul superior drept ajunge de regulă la dreapta. Restul corpului drenează de obicei la stânga.|The right half of the head, neck and chest and the right upper limb usually drain to the right. The rest of the body usually drains to the left.
`.trim().split('\n').map(line=>{const [ro,en,codes,tip,hint]=line.split('|');return {name:[ro,en],codes:codes.split(','),text:[tip,hint]}})
function drainage(){
 sheet(tr('Drenaj limfatic','Lymphatic drainage'))
 el('p',modal,tr('Trasee obișnuite. Alege o stație ca să o vezi pe CT.','Usual pathways. Choose a station to see it on the CT.'))
 for(const d of drains){
  el('h3',modal,txt(d.name),'vxPathway');el('p',modal,txt(d.text))
  const row=el('div',modal,'','drain');row.setAttribute('role','group');row.setAttribute('aria-label',txt(d.name))
  for(const code of d.codes){const s=stationByCode(code),b=button(row,'',code,()=>{modal.close();if(!nodal&&!focusMode)rememberAtlas();goStation(s)});b.title=stationName(s);b.setAttribute('aria-label',stationName(s))}
 }
}
