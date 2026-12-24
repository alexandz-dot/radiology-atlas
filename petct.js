'use strict'
// Voxira · real PET next to the CT of a teaching case: fusion, SUV and "what is under this focus".
// Files per case: pet.json, pet.nii.gz (SUV × 100), anatomy.nii.gz (kinds below, PET grid), mip.png. Built by tools/pet/build.py.
globalThis.window??=globalThis
window.vxPetCt=(()=>{
const KINDS=[null,'spleen','kidney','liver','stomach','pancreas','adrenal','lung','oesophagus','trachea','thyroid','bowel','heart','vessel','vertebra','rib','sternum','bone','muscle','cartilage','cord','gallbladder','bladder','prostate']
// Radius of a 1 cm³ sphere: SUVpeak is its highest mean.
const PEAK=6.2
// name, usual uptake, what to look for on CT, pitfall
const NOTES={
 lesion:[['Leziune conturată în setul de date','Lesion outlined in the dataset'],null,
  ['Măsoară pe CT și descrie marginea, densitatea și raportul cu structurile vecine. SUV nu înlocuiește dimensiunea.','Measure it on CT and describe margin, density and relation to its neighbours. SUV does not replace size.'],
  ['Captarea intensă nu înseamnă automat malignitate: infecția și granuloamele captează și ele.','Intense uptake is not proof of malignancy: infection and granulomas take up FDG too.']],
 fat:[['Densitate de grăsime','Fat density'],
  ['Grăsimea albă aproape nu captează. Captare clară în grăsime: gândește-te la grăsime brună activă, cervical, supraclavicular, axilar, mediastinal sau paravertebral, de obicei simetric.','White fat takes up almost nothing. Clear uptake in fat suggests active brown fat: neck, supraclavicular, axillary, mediastinal or paravertebral, usually symmetric.'],
  ['Confirmă densitatea negativă (aproximativ −150 până la −50 HU) și absența unui nodul de țesut moale exact sub focar.','Confirm the negative density (about −150 to −50 HU) and that no soft-tissue nodule lies exactly under the focus.'],
  ['Un ganglion mic se poate ascunde în grăsimea brună. Decalajul de câțiva milimetri între PET și CT poate muta focarul.','A small node can hide inside brown fat. A few millimetres of PET/CT mismatch can move the focus.']],
 soft:[['Țesut moale, structură neetichetată','Soft tissue, structure not labelled'],
  ['Mușchiul și vasele captează puțin.','Muscle and vessels take up little.'],
  ['Caută un ganglion: măsoară axul scurt, verifică hilul gras și urmărește structura pe secțiunile vecine ca să o deosebești de un vas.','Look for a node: measure its short axis, check the fatty hilum and follow it through nearby slices to tell it from a vessel.'],
  ['Un ganglion de dimensiuni normale care captează poate fi afectat, dar și inflamator.','A normal-sized node with uptake may be involved, or inflammatory.']],
 air:[['Aer','Air'],null,
  ['Nu există țesut aici pe CT. Verifică secțiunile vecine și peretele structurii apropiate.','There is no tissue here on CT. Check nearby slices and the wall of the closest structure.'],
  ['Un focar fără corespondent poate veni din mișcarea respiratorie dintre CT și PET.','A focus without a correlate can come from breathing between CT and PET.']],
 lung:[['Plămân','Lung'],['Parenchimul normal captează foarte puțin.','Normal lung takes up very little.'],
  ['Treci pe fereastra pulmonară și caută un nodul, o condensare sau o atelectazie la același nivel.','Switch to the lung window and look for a nodule, consolidation or atelectasis at the same level.'],
  ['Nodulii mici și cei în sticlă mată pot fi fals negativi. Lângă diafragm, verifică decalajul respirator.','Small and ground-glass nodules can be false negatives. Near the diaphragm, check for respiratory mismatch.']],
 oesophagus:[['Esofag','Oesophagus'],['Captarea liniară, ușoară și difuză este frecvent fiziologică sau legată de reflux.','Mild, linear, diffuse uptake is often physiologic or due to reflux.'],
  ['Caută îngroșare focală a peretelui și ganglioni alăturați.','Look for focal wall thickening and adjacent nodes.'],
  ['Captarea focală nu se atribuie automat refluxului: se descrie și se corelează endoscopic.','Do not put focal uptake down to reflux by default: describe it and correlate with endoscopy.']],
 trachea:[['Trahee și bronhii mari','Trachea and main bronchi'],['Peretele normal captează puțin.','The normal wall takes up little.'],
  ['Caută îngroșare de perete, leziune în lumen sau ganglion lipit de perete.','Look for wall thickening, a lesion in the lumen or a node against the wall.'],
  ['Secrețiile și inflamația pot capta; repetă aprecierea pe secțiunile vecine.','Secretions and inflammation can take up FDG; check the nearby slices.']],
 thyroid:[['Tiroidă','Thyroid'],['De obicei captare absentă sau slabă.','Usually absent or faint uptake.'],
  ['Caută un nodul și mărirea difuză a glandei.','Look for a nodule and diffuse enlargement.'],
  ['Difuz: frecvent tiroidită. Focal: descoperire incidentală care cere ecografie.','Diffuse: often thyroiditis. Focal: an incidental finding that needs ultrasound.']],
 heart:[['Cord','Heart'],['Miocardul variază mult, după post și insulină: de la aproape deloc la foarte intens.','Myocardium varies widely with fasting and insulin: from almost none to very intense.'],
  ['Urmărește conturul cardiac și pericardul; caută revărsat sau o masă.','Follow the cardiac contour and pericardium; look for effusion or a mass.'],
  ['Captarea intensă miocardică poate masca leziuni vecine. Septul interatrial gras poate capta ca grăsimea brună.','Intense myocardial uptake can hide nearby lesions. A fatty interatrial septum can take up FDG like brown fat.']],
 vessel:[['Vas mare','Large vessel'],['Sângele circulant este reperul de comparație: captare mică, uniformă.','Blood pool is the reference: low, even uptake.'],
  ['Caută tromb, placă sau un ganglion lipit de perete.','Look for thrombus, plaque or a node against the wall.'],
  ['Captarea peretelui apare în ateromatoză sau vasculită. Vena injectată poate rămâne foarte activă.','Wall uptake occurs in atheroma or vasculitis. The injected vein can stay very hot.']],
 liver:[['Ficat','Liver'],['Captare moderată, uniformă, ușor granulară: al doilea reper de comparație.','Moderate, even, slightly grainy uptake: the second reference.'],
  ['Caută o leziune hipodensă la același nivel și numește segmentul.','Look for a hypodense lesion at the same level and name the segment.'],
  ['Leziunile mici sau mucinoase pot avea captare ca ficatul. La dom, verifică decalajul respirator.','Small or mucinous lesions can match the liver. At the dome, check for respiratory mismatch.']],
 spleen:[['Splină','Spleen'],['În mod normal cel mult cât ficatul.','Normally no more than the liver.'],
  ['Măsoară splina și caută leziuni focale.','Measure the spleen and look for focal lesions.'],
  ['Captarea difuz crescută apare și după factori de creștere sau în infecție, nu doar în limfom.','Diffusely raised uptake also follows growth factors or infection, not only lymphoma.']],
 kidney:[['Rinichi','Kidney'],['Excreție urinară: calicele și ureterele sunt intens active.','Urinary excretion: calyces and ureters are very hot.'],
  ['Caută o masă de parenchim pe CT.','Look for a parenchymal mass on CT.'],
  ['Urina activă poate ascunde o tumoră renală; ureterul poate imita un ganglion.','Hot urine can hide a renal tumour; the ureter can mimic a node.']],
 stomach:[['Stomac','Stomach'],['Peretele captează variabil, mai mult când este colabat.','The wall varies, more when collapsed.'],
  ['Caută îngroșare focală asimetrică.','Look for asymmetric focal thickening.'],['Gastrita captează difuz.','Gastritis takes up FDG diffusely.']],
 bowel:[['Intestin','Bowel'],['Captare variabilă, segmentară; crescută la pacienții cu metformin.','Variable, segmental uptake; raised with metformin.'],
  ['Caută îngroșare de perete, polip sau stenoză.','Look for wall thickening, a polyp or a stricture.'],
  ['Un focar colonic izolat cere colonoscopie.','An isolated colonic focus calls for colonoscopy.']],
 pancreas:[['Pancreas','Pancreas'],['Captare mică.','Low uptake.'],['Caută o masă, dilatarea ductului și atrofie.','Look for a mass, duct dilatation and atrophy.'],['Pancreatita poate capta focal sau difuz.','Pancreatitis can take up FDG, focally or diffusely.']],
 adrenal:[['Suprarenală','Adrenal'],['De obicei cel mult cât ficatul.','Usually no more than the liver.'],['Caută un nodul și măsoară densitatea pe CT nativ.','Look for a nodule and measure its density on unenhanced CT.'],['Unele adenoame captează, iar metastazele mici pot să nu capteze.','Some adenomas take up FDG, and small metastases may not.']],
 vertebra:[['Vertebră','Vertebra'],['Măduva captează uniform, de regulă sub ficat.','Marrow takes up FDG evenly, usually below the liver.'],
  ['Treci pe fereastra osoasă: liză, scleroză, tasare sau modificări degenerative.','Switch to the bone window: lysis, sclerosis, collapse or degenerative change.'],
  ['O metastază medulară precoce poate să nu aibă semn pe CT. Difuz crescut: stimulare medulară.','An early marrow metastasis may have no CT sign. Diffusely raised: marrow stimulation.']],
 rib:[['Coastă','Rib'],['Captare mică.','Low uptake.'],['Pe fereastra osoasă, caută linie de fractură, calus, liză sau scleroză.','On the bone window, look for a fracture line, callus, lysis or sclerosis.'],
  ['Fracturile în vindecare captează; focarele aliniate pe coaste vecine sugerează traumatism.','Healing fractures take up FDG; foci in line on adjacent ribs suggest trauma.']],
 sternum:[['Stern','Sternum'],['Măduva captează uniform, puțin.','Marrow takes up FDG evenly, a little.'],['Verifică corticala pe fereastra osoasă și țesutul moale din jur.','Check the cortex on the bone window and the soft tissue around it.'],
  ['O masă vecină foarte activă „curge” peste stern prin rezoluția limitată a PET-ului.','A very hot mass next to it spills over the sternum because PET resolution is limited.']],
 bone:[['Os','Bone'],['Captare mică.','Low uptake.'],['Folosește fereastra osoasă: liză, scleroză, fractură, articulație vecină.','Use the bone window: lysis, sclerosis, fracture, adjacent joint.'],['Artroza și inflamația periarticulară captează frecvent.','Arthritis and periarticular inflammation often take up FDG.']],
 muscle:[['Mușchi','Muscle'],['Captare mică în repaus.','Low uptake at rest.'],['Caută o masă; mușchiul normal are contur și grăsime păstrate.','Look for a mass; normal muscle keeps its contour and fat planes.'],['Captarea liniară, simetrică apare după efort sau insulină.','Linear, symmetric uptake follows exercise or insulin.']],
 cartilage:[['Cartilaj costal','Costal cartilage'],['Aproape fără captare.','Almost none.'],['Verifică joncțiunea costocondrală.','Check the costochondral junction.'],['Inflamația locală poate capta.','Local inflammation can take up FDG.']],
 cord:[['Canal medular','Spinal canal'],['Măduva spinării captează ușor, mai ales la nivel cervical inferior și toracal inferior.','The cord takes up FDG slightly, mostly lower cervical and lower thoracic.'],['CT-ul arată slab măduva; caută extensie din os.','CT shows the cord poorly; look for extension from bone.'],['Un focar clar cere IRM.','A clear focus needs MRI.']],
 bladder:[['Vezică urinară','Urinary bladder'],['Urina este intens activă.','Urine is very active.'],['Caută îngroșare de perete sau o masă.','Look for wall thickening or a mass.'],['Urina activă ascunde tumorile vezicale mici.','Active urine hides small bladder tumours.']],
 prostate:[['Prostată','Prostate'],['Captare mică.','Low uptake.'],['Caută asimetrie și raportul cu vezica.','Look for asymmetry and the relation to the bladder.'],['Un focar incidental cere PSA și examen urologic.','An incidental focus calls for PSA and a urology review.']],
 gallbladder:[['Vezică biliară','Gallbladder'],['Fără captare în perete.','No wall uptake.'],['Caută îngroșare de perete sau masă.','Look for wall thickening or a mass.'],['Colecistita captează.','Cholecystitis takes up FDG.']]
}
// 68Ga-PSMA: only what differs from FDG. Structures without an entry are not in the volume of the PSMA case.
const PSMA={
 lesion:[NOTES.lesion[0],null,['Măsoară axul scurt pe CT și notează poziția față de vase: sub bifurcația iliacă înseamnă ganglion regional, deasupra ei neregional.','Measure the short axis on CT and note the site relative to the vessels: below the iliac bifurcation is regional, above it non-regional.'],
  ['PSMA nu este specific prostatei: captează și alte tumori, inflamația, fracturile și ganglionii nervoși.','PSMA is not specific to the prostate: other tumours, inflammation, fractures and nerve ganglia take it up too.']],
 fat:[NOTES.fat[0],['Grăsimea nu captează PSMA.','Fat does not take up PSMA.'],['Caută un ganglion mic sau un ureter exact sub focar, pe secțiunile vecine.','Look for a small node or the ureter exactly under the focus, on nearby slices.'],['Decalajul de câțiva milimetri între PET și CT poate muta focarul de pe structura reală.','A few millimetres of PET/CT mismatch can move the focus off the real structure.']],
 soft:[NOTES.soft[0],['Mușchiul și vasele captează foarte puțin, deci focarele mici se văd bine.','Muscle and vessels take up very little, so small foci stand out.'],
  ['Ganglion, ureter sau ganglion nervos? Ganglionul este rotund sau oval; ureterul este tubular și se urmărește până la vezică; ganglionul nervos este subțire și alungit.','Node, ureter or nerve ganglion? A node is round or oval; the ureter is tubular and can be followed to the bladder; a nerve ganglion is thin and elongated.'],
  ['Ganglionii nervoși celiaci captează frecvent, de regulă slab. Un ganglion limfatic cu ax scurt normal poate fi metastatic.','Coeliac ganglia often show uptake, usually faint. A node with a normal short axis can be metastatic.']],
 air:NOTES.air,
 vessel:[NOTES.vessel[0],['Sângele este reperul de jos: captare mică la o oră de la injectare.','Blood pool is the lower reference: little uptake one hour after injection.'],['Pe CT nativ un ganglion lipit de vas are aceeași densitate. Urmărește vasul în sus și în jos și vezi ce rămâne în plus.','On unenhanced CT a node against a vessel has the same density. Follow the vessel up and down and see what is left over.'],['Eticheta automată poate acoperi un ganglion lipit de vas.','The automatic label can cover a node that touches the vessel.']],
 liver:[NOTES.liver[0],['Captare moderată; este reperul pentru scorul de expresie PSMA la ⁶⁸Ga-PSMA.','Moderate uptake; it is the reference for the PSMA expression score with ⁶⁸Ga-PSMA.'],NOTES.liver[2],['Metastazele hepatice pot avea captare mică sau absentă.','Liver metastases may show low or no uptake.']],
 spleen:[NOTES.spleen[0],['Captare fiziologică variabilă.','Variable physiologic uptake.'],NOTES.spleen[2],['O splină accesorie captează ca splina și poate imita un ganglion.','An accessory spleen takes up tracer like the spleen and can mimic a node.']],
 kidney:[NOTES.kidney[0],['Captare foarte intensă în corticală, plus urină activă: cel mai intens organ.','Very intense cortical uptake plus active urine: the hottest organ.'],['Caută o masă solidă sau un chist; chistul apare ca defect de captare.','Look for a solid mass or a cyst; a cyst shows as a defect.'],['Ureterul cu urină activă poate imita un ganglion: urmărește-l de la bazinet la vezică.','A ureter with active urine can mimic a node: follow it from pelvis to bladder.']],
 stomach:[NOTES.stomach[0],['De obicei captare mică.','Usually low uptake.'],NOTES.stomach[2],['Separă stomacul de prima parte a duodenului, care captează mai mult.','Tell the stomach from the first part of the duodenum, which takes up more.']],
 bowel:[NOTES.bowel[0],['Duodenul și prima parte a intestinului subțire captează intens, fiziologic; colonul mai puțin.','The duodenum and proximal small bowel show clear physiologic uptake; the colon less.'],['Urmărește ansa pe coronal: captarea are formă tubulară și continuă de-a lungul peretelui.','Follow the loop on the coronal plane: uptake is tubular and runs along the wall.'],['Un ganglion retroperitoneal de lângă duoden se poate pierde în captarea intestinului.','A retroperitoneal node next to the duodenum can be lost in bowel uptake.']],
 pancreas:[NOTES.pancreas[0],['Captare mică.','Low uptake.'],NOTES.pancreas[2],['Captarea duodenului vecin se poate suprapune peste capul pancreasului.','Uptake in the adjacent duodenum can overlie the pancreatic head.']],
 adrenal:[NOTES.adrenal[0],['Captare mică.','Low uptake.'],NOTES.adrenal[2],['Ganglionul celiac stâng se află lângă suprarenală și poate fi confundat cu ea.','The left coeliac ganglion lies next to the adrenal and can be confused with it.']],
 vertebra:[NOTES.vertebra[0],['Captare mică în osul normal.','Low uptake in normal bone.'],['Treci pe fereastra osoasă: metastaza de prostată este de obicei sclerotică.','Switch to the bone window: a prostate metastasis is usually sclerotic.'],['O metastază medulară poate să nu aibă semn pe CT. Artroza, fractura și boala Paget pot capta.','A marrow metastasis may have no CT sign. Degeneration, fracture and Paget disease can take up tracer.']],
 bone:[NOTES.bone[0],['Captare mică.','Low uptake.'],['Fereastra osoasă: scleroză, liză, fractură, articulație vecină.','Bone window: sclerosis, lysis, fracture, adjacent joint.'],['Fracturile, boala Paget și displazia fibroasă pot capta PSMA.','Fractures, Paget disease and fibrous dysplasia can take up PSMA.']],
 rib:[NOTES.rib[0],['Captare mică.','Low uptake.'],NOTES.rib[2],['Focarele costale izolate, slabe, fără semn pe CT, sunt frecvent benigne, mai ales cu trasori marcați cu ¹⁸F.','Isolated faint rib foci with no CT sign are often benign, mostly with ¹⁸F tracers.']],
 muscle:[NOTES.muscle[0],['Captare foarte mică.','Very low uptake.'],NOTES.muscle[2],['Un ganglion sau un ureter lipit de psoas poate părea în mușchi.','A node or ureter against the psoas can seem to lie in the muscle.']],
 cord:[NOTES.cord[0],['Captare foarte mică.','Very low uptake.'],NOTES.cord[2],['Ganglionii rădăcinilor nervoase, în foramene, pot capta slab.','Nerve-root ganglia in the foramina can show faint uptake.']],
 lung:[NOTES.lung[0],['Captare foarte mică.','Very low uptake.'],NOTES.lung[2],['Baza plămânului se mișcă între CT și PET: captarea ficatului sau a rinichiului poate părea în plămân.','The lung base moves between CT and PET: liver or kidney uptake can seem to lie in the lung.']],
 cartilage:[NOTES.cartilage[0],NOTES.cartilage[1],NOTES.cartilage[2],['Un focar slab la joncțiunea costocondrală este adesea benign.','A faint focus at the costochondral junction is often benign.']],
 gallbladder:[NOTES.gallbladder[0],['Puțină activitate la ⁶⁸Ga-PSMA; intensă la trasorii eliminați prin bilă.','Little activity with ⁶⁸Ga-PSMA; intense with tracers cleared through bile.'],NOTES.gallbladder[2],['Verifică dacă activitatea este în lumen sau în perete.','Check whether activity is in the lumen or the wall.']],
 bladder:[['Vezică urinară','Urinary bladder'],['Urina este activă, cu intensitate foarte variabilă.','Urine is active, with widely varying intensity.'],['Caută pe CT conturul peretelui, colul vezical și țesutul din loja prostatică.','On CT look at the wall, the bladder neck and the tissue in the prostate bed.'],['Urina poate ascunde o recidivă locală. Imaginile după micțiune sau tardive și IRM ajută.','Urine can hide a local recurrence. Post-void or late images and MRI help.']],
 prostate:[['Prostată sau loja prostatică','Prostate or prostate bed'],['Țesutul prostatic normal captează slab.','Normal prostate tissue shows faint uptake.'],['CT-ul nativ nu separă tumora de glandă. Caută asimetrie și raportul cu vezica și veziculele seminale.','Unenhanced CT does not separate tumour from gland. Look for asymmetry and the relation to bladder and seminal vesicles.'],['Uretra și colul vezical conțin urină activă, chiar pe linia mediană.','The urethra and bladder neck hold active urine, right in the midline.']]
}
const notes=(tracer,key)=>tracer==='psma'&&PSMA[key]||NOTES[key]
// PET sampled at CT positions. offset: mm from PET voxel 0 to CT voxel 0, along the viewer's axes.
function make(pet,ct,offset){
 const [X,Y,Z]=pet.shape,step=[1,X,X*Y],data=new Float32Array(X*Y*Z)
 for(let z=0,n=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0,i=pet.index([0,y,z]);x<X;x++,i+=pet.step[0])data[n++]=pet.value(i)
 const q=(p,j)=>(p*ct.spacing[j]+offset[j])/pet.spacing[j],back=(i,j)=>(i*pet.spacing[j]-offset[j])/ct.spacing[j]
 const split=(p,j)=>{const x=Math.max(0,Math.min(pet.shape[j]-1,q(p,j))),i=Math.min(pet.shape[j]-2,Math.floor(x));return [i,x-i]}
 function point(p){
  const s=p.map(split);let sum=0
  for(let c=0;c<8;c++){let w=1,n=0;for(let j=0;j<3;j++){const b=c>>j&1;w*=b?s[j][1]:1-s[j][1];n+=(s[j][0]+b)*step[j]}if(w)sum+=w*data[n]}
  return sum
 }
 // One plane on the CT grid; with first < last, the maximum over those CT slices.
 function plane(u,v,k,first,last,out){
  const U=pet.shape[u],V=pet.shape[v],flat=new Float32Array(U*V),jump=Math.max(1,Math.floor(2/ct.spacing[k]))
  for(let c=first;;c=Math.min(last,c+jump)){
   const [i,f]=split(c,k)
   for(let b=0,n=0;b<V;b++)for(let a=0,m=b*step[v]+i*step[k];a<U;a++,m+=step[u],n++){const s=data[m]*(1-f)+data[m+step[k]]*f;if(c===first||s>flat[n])flat[n]=s}
   if(c>=last)break
  }
  const W=ct.shape[u],H=ct.shape[v],xs=Array.from({length:W},(_,x)=>split(x,u))
  for(let y=0,n=0;y<H;y++){
   const [j,g]=split(y,v)
   for(let x=0;x<W;x++){const [i,f]=xs[x],m=j*U+i;out[n++]=(flat[m]*(1-f)+flat[m+1]*f)*(1-g)+(flat[m+U]*(1-f)+flat[m+U+1]*f)*g}
  }
  return out
 }
 // Every PET voxel whose centre lies within r mm of a point in PET voxel units.
 function* around(c,r){
  const s=pet.spacing,lo=c.map((x,j)=>Math.max(0,Math.ceil(x-r/s[j]))),hi=c.map((x,j)=>Math.min(pet.shape[j]-1,Math.floor(x+r/s[j])))
  for(let z=lo[2];z<=hi[2];z++)for(let y=lo[1];y<=hi[1];y++)for(let x=lo[0];x<=hi[0];x++)
   if(((x-c[0])*s[0])**2+((y-c[1])*s[1])**2+((z-c[2])*s[2])**2<=r*r+1e-6)yield [x,y,z,data[x+y*step[1]+z*step[2]]]
 }
 // SUVmax, SUVpeak and the part above 41% of the maximum, inside a sphere.
 function sphere(p,r){
  const list=[...around(p.map(q),r)];if(!list.length)return null
  const top=list.reduce((a,b)=>b[3]>a[3]?b:a),max=top[3],hot=list.filter(v=>v[3]>=.41*max)
  let peak=0
  for(const v of list)if(v[3]>=.5*max){let n=0,sum=0;for(const w of around(v,PEAK)){n++;sum+=w[3]}peak=Math.max(peak,sum/n)}
  return {max,peak,mean:hot.reduce((a,v)=>a+v[3],0)/hot.length,volume:hot.length*pet.spacing[0]*pet.spacing[1]*pet.spacing[2]/1000,at:[0,1,2].map(j=>back(top[j],j))}
 }
 // The hottest voxel along the line of sight of the anterior projection.
 function ray(x,z){
  const i=Math.round(q(x,0)),k=Math.round(q(z,2));if(i<0||k<0||i>=X||k>=Z)return null
  let best=0;for(let y=1;y<Y;y++)if(data[i+y*step[1]+k*step[2]]>data[i+best*step[1]+k*step[2]])best=y
  return [back(i,0),back(best,1),back(k,2)]
 }
 return {point,plane,sphere,ray,nearest:p=>p.map((x,j)=>Math.max(0,Math.min(pet.shape[j]-1,Math.round(q(x,j)))))}
}
const abgr=(r,g,b)=>(0xff000000|b<<16|g<<8|r)>>>0
const heat=t=>[t*3,t*3-1,t*3-2].map(x=>255*Math.max(0,Math.min(1,x)))
// pix already holds the grey CT; PET alone is inverse grey, fusion is a hot scale that fades out at low uptake.
function blend(pix,suv,mode,max){
 for(let n=0;n<pix.length;n++){
  const t=Math.min(1,suv[n]/max)
  if(mode==='pet'){const g=Math.round(255*(1-t));pix[n]=abgr(g,g,g);continue}
  const a=Math.min(.75,t*1.8);if(a<.03)continue
  const g=(pix[n]&255)*(1-a),[r,y,b]=heat(t);pix[n]=abgr(Math.round(g+r*a),Math.round(g+y*a),Math.round(g+b*a))
 }
}
// What lies under a point: outlined lesion, labelled structure, else the CT density.
const firm=['lung','trachea','oesophagus','bowel','stomach','vertebra','rib','sternum','bone']
const under=(lesion,kind,{hu,fat})=>lesion?'lesion':fat>=.5&&!firm.includes(KINDS[kind])?'fat':KINDS[kind]||(hu<-190?'air':'soft')
// Median density and share of fat (−150 to −30 HU) within 4 mm of a CT voxel.
function near(ct,p,r=4){
 const list=[],s=ct.spacing,d=s.map(x=>Math.floor(r/x)),q=p.map(Math.round)
 for(let z=-d[2];z<=d[2];z++)for(let y=-d[1];y<=d[1];y++)for(let x=-d[0];x<=d[0];x++){
  const c=[q[0]+x,q[1]+y,q[2]+z];if((x*s[0])**2+(y*s[1])**2+(z*s[2])**2<=r*r&&c.every((n,j)=>n>=0&&n<ct.shape[j]))list.push(ct.value(ct.index(c)))
 }
 list.sort((a,b)=>a-b)
 return {hu:list[list.length>>1],fat:list.filter(v=>v>=-150&&v<=-30).length/list.length}
}
const level=(s,ref)=>s<=ref.blood?0:s<=ref.liver?1:s<=2*ref.liver?2:3
const core={KINDS,NOTES,PSMA,notes,make,blend,under,near,level}
if(typeof document==='undefined'){module.exports=core;return core}

// --- page ---
const en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a,T=x=>x&&x[+en],L=x=>en?x.en:x.ro
const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e}
const num=x=>(Math.round(x*10)/10).toFixed(1).replace('.',en?'.':',')
const MODES=[['ct','CT','CT'],['fusion','Fuziune','Fusion'],['pet','PET','PET'],['side','Alături','Side by side']]
let now=null,redraw=()=>{},ticket=0
const file=async(url,as)=>{const r=await fetch(url,{credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return r[as]()}
function open(id,ct,labels,render){close();now={id,ct,labels,mode:'ct',max:10,answers:{}};redraw=render}
function close(){now=null;ticket++;vxMPR.pet(null)}
async function load(){
 if(now.pet)return true
 if(now.loading)return now.loading
 const own=++ticket,me=now,base='patho/'+me.id+'/';me.failed=''
 return me.loading=(async()=>{
  try{
   const vol=async n=>vxMPR.parse(await vxMPR.unpack(await file(base+n,'blob')))
   const [info,pet,kinds,mip]=await Promise.all([file(base+'pet.json','json'),vol('pet.nii.gz'),vol('anatomy.nii.gz'),picture(base+'mip.png')])
   if(own!==ticket)return false
   Object.assign(me,{info,kinds,mip,pet:make(pet,me.ct,info.offset)});return true
  }catch(e){if(own===ticket)me.failed=e.message;return false}
  finally{me.loading=null}
 })()
}
async function picture(url){
 const i=new Image();i.src=url;await i.decode()
 const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0)
 return x.getImageData(0,0,c.width,c.height)
}
const send=()=>vxMPR.pet(now?.pet?{mode:now.mode,max:now.max,plane:now.pet.plane,blend,sphere:now.pet.sphere,point:now.pet.point}:null)
async function show(mode){
 const me=now;me.want=mode
 if(!me.pet&&mode!=='ct'){const wait=load();redraw();if(!await wait){if(me===now)redraw();return}}
 if(me!==now)return
 me.mode=me.want;send();redraw()
}
// The switch above the tabs.
function bar(parent){
 const row=el('div',parent,null,'cpVisits');row.setAttribute('role','group');row.setAttribute('aria-label',t('Imagine','Image'))
 for(const [k,ro,enx] of MODES){const b=el('button',row,t(ro,enx));b.setAttribute('aria-pressed',k===now.mode);b.disabled=!!now.loading;b.onclick=()=>show(k).then(()=>{if(b.isConnected===false)document.querySelector('.cpVisits [aria-pressed=true]')?.focus()})}
 if(now.loading)el('p',parent,t('Se încarcă PET-ul…','Loading the PET…'),'cpNote').setAttribute('role','status')
 else if(now.failed)el('p',parent,t('PET-ul nu s-a încărcat · ','The PET did not load · ')+now.failed,'cpNote').setAttribute('role','status')
 if(!now.pet||now.mode==='ct')return
 const l=el('label',parent,null,'cpFine');el('span',l,t('Scală SUV 0–','SUV scale 0–')+now.max);const i=el('input',l);i.type='range';i.min=2;i.max=20;i.step=1;i.value=now.max
 i.oninput=()=>{now.max=+i.value;l.firstChild.textContent=t('Scală SUV 0–','SUV scale 0–')+now.max;send();drawMip()}
}
const go=p=>vxMPR.go(p)
// The anterior projection; a tap goes to the hottest point behind it.
function mip(parent){
 const {info}=now,fig=el('figure',parent,null,'cpMip'),c=el('canvas',fig);c.width=now.mip.width;c.height=now.mip.height;c.style.aspectRatio=c.width*info.mip.pixel[0]+'/'+c.height*info.mip.pixel[1]
 c.setAttribute('role','img');c.setAttribute('aria-label',t('Proiecție PET anterioară (MIP)','Anterior PET projection (MIP)'))
 el('figcaption',fig,t('MIP. Atinge un focar.','MIP. Tap a focus.'))
 c.onclick=e=>{const r=c.getBoundingClientRect(),[x,z]=[(e.clientX-r.left)/r.width*c.width,(e.clientY-r.top)/r.height*c.height],s=now.ct.spacing
  const p=now.pet.ray((x*info.mip.pixel[0]-info.mip.origin[0])/s[0],(z*info.mip.pixel[1]-info.mip.origin[1])/s[2]);if(p&&p.every((n,j)=>n>-.5&&n<now.ct.shape[j]-.5)){if(now.mode==='ct')show('fusion');go(p)}}
 drawMip()
}
function tab(body){
 if(!now.pet){
  el('p',body,t('PET-ul original al acestui pacient, din același examen, suprapus pe CT. Vezi captarea, măsori SUV și afli ce structură se află sub fiecare focar.','This patient’s original PET, from the same study, over the CT. See the uptake, measure SUV and find out which structure lies under each focus.'))
  const b=el('button',body,now.loading?t('Se încarcă…','Loading…'):t('Încarcă PET-ul','Load the PET'));b.className='primary';b.disabled=!!now.loading;b.onclick=()=>show('fusion');return
 }
 const {info}=now
 const grid=el('div',body,null,'cpPet')
 mip(grid)
 // One focus at a time; the outlines stay hidden in this tab, because they give the answer.
 const quiz=el('div',grid,null,'cpFocus');el('h2',quiz,t('Leziune sau capcană?','Lesion or pitfall?'))
 const chips=el('div',quiz,null,'cpChips')
 info.foci.forEach((f,i)=>{
  const b=el('button',chips,String(i+1)),a=now.answers[i];b.setAttribute('aria-pressed',i===now.focus);b.setAttribute('aria-label',t('Focarul ','Focus ')+(i+1)+(a?a===f.is?t(', corect',', correct'):t(', greșit',', wrong'):''))
  if(a)b.classList.add(a===f.is?'right':'wrong')
  b.onclick=()=>{now.focus=i;if(now.mode==='ct')show('fusion');go(f.at);redraw();document.querySelectorAll('.cpChips button')[i]?.focus()}
 })
 const f=info.foci[now.focus],picked=now.answers[now.focus],n=Object.keys(now.answers).length
 if(f){
  el('p',quiz,'SUVmax '+num(f.suv)+t('. Uită-te ce este sub reper pe CT, apoi alege.','. Look at what lies under the crosshair on CT, then choose.'))
  const row=el('div',quiz,null,'cpRow')
  for(const [k,x] of [['lesion',t('Leziune','Lesion')],['trap',t('Fiziologic','Physiologic')]]){
   const o=el('button',row,x);if(picked){o.disabled=true;if(k===f.is)o.className='right';else if(k===picked)o.className='wrong'}
   o.onclick=()=>{now.answers[now.focus]=k;redraw();document.querySelectorAll('.cpChips button')[now.focus]?.focus()}
  }
 }else el('p',quiz,t('Alege un focar. Contururile sunt ascunse aici, ca să nu dea răspunsul.','Pick a focus. Outlines are hidden here so they do not give the answer.'))
 if(n)el('p',quiz,t('Corecte: ','Correct: ')+info.foci.filter((f,i)=>now.answers[i]===f.is).length+' / '+n,'cpScore')
 if(picked){const p=el('p',body,L(f.why),'cpExplain');p.setAttribute('role','status')}
 el('div',body,null,'cpUnder').setAttribute('role','region');body.lastChild.setAttribute('aria-label',t('Sub reper','Under the crosshair'))
 drawMip();view(vxMPR.pos(),true)
 const l=el('label',body,null,'cpLine'),o=el('input',l);o.type='checkbox';o.checked=!!now.outlines;el('span',l,t('Arată conturările leziunilor','Show lesion outlines'));o.onchange=()=>{now.outlines=o.checked;redraw()}
 el('p',body,t('Trasor: ','Tracer: ')+(info.tracer==='psma'?'⁶⁸Ga-PSMA':'¹⁸F-FDG')+t('. Referințe la acest pacient (SUV mediu): ficat ','. References in this patient (mean SUV): liver ')+num(info.liver)+t(', sânge (aortă) ',', blood pool (aorta) ')+num(info.blood)+t('. Imagini la ','. Imaged ')+info.uptake+t(' de minute după injectare. Zona ștearsă din MIP nu este inclusă în caz.',' minutes after injection. The faded part of the MIP is not in the case.'),'cpNote')
 const more=el('details',body),pre=el('div',more,null,'cpReport');more.prepend(el('summary',null,t('Partea PET a raportului, model','PET part of the report, model')))
 for(const line of L(info.report).split('\n'))el('p',pre,line)
 more.open=!!now.report;more.ontoggle=()=>{now.report=more.open}
 el('p',body,t('SUV raportat la greutate, din datele DICOM originale. Etichetele anatomice sunt automate (TotalSegmentator, 3 mm) și pot greși la margini. Doar educațional.','Body-weight SUV from the original DICOM data. The anatomical labels are automatic (TotalSegmentator, 3 mm) and can be wrong at the edges. Teaching only.'),'cpNote')
}
function drawMip(){
 const c=document.querySelector('.cpMip canvas');if(!c||!now?.pet)return
 const x=c.getContext('2d'),im=x.createImageData(c.width,c.height),{mip,info,ct}=now,px=info.mip.pixel,o=info.mip.origin
 const box=[o[0]/px[0],(o[0]+(ct.shape[0]-1)*ct.spacing[0])/px[0],o[1]/px[1],(o[1]+(ct.shape[2]-1)*ct.spacing[2])/px[1]]
 for(let n=0,m=0;n<c.width*c.height;n++,m+=4){
  const i=n%c.width,j=Math.floor(n/c.width),inside=i>=box[0]&&i<=box[1]&&j>=box[2]&&j<=box[3],g=255*(1-Math.min(1,mip.data[m]/10/now.max))
  im.data[m]=im.data[m+1]=im.data[m+2]=inside?g:150+g*.35;im.data[m+3]=255
 }
 x.putImageData(im,0,0)
 const p=vxMPR.pos(),a=(p[0]*ct.spacing[0]+o[0])/px[0],b=(p[2]*ct.spacing[2]+o[1])/px[1]
 x.strokeStyle='#c2410c';x.lineWidth=1;x.beginPath();x.moveTo(a,box[2]);x.lineTo(a,b-6);x.moveTo(a,b+6);x.lineTo(a,box[3]);x.moveTo(box[0],b);x.lineTo(a-6,b);x.moveTo(a+6,b);x.lineTo(box[1],b);x.stroke()
}
let seen=''
function view(pos,force){
 if(!now?.pet||!pos.length)return
 if(!force&&seen===pos.join())return
 seen=pos.join();drawMip()
 const card=document.querySelector('.cpUnder');if(!card)return
 const s=now.pet.point(pos),tissue=near(now.ct,pos),lesion=now.labels.value(now.labels.index(pos)),kind=now.kinds.value(now.kinds.index(now.pet.nearest(pos)))
 const key=under(now.outlines&&lesion>0&&lesion<10,kind,tissue),[name,usual,look,trap]=notes(now.info.tracer,key),words=[t('cel mult cât sângele','no more than blood pool'),t('peste sânge, cel mult cât ficatul','above blood pool, no more than liver'),t('peste ficat','above liver'),t('mult peste ficat','well above liver')]
 card.replaceChildren();el('strong',card,t('Ce e sub reper: ','Under the crosshair: ')+T(name))
 el('small',card,'SUV '+num(s)+' · '+words[level(s,now.info)]+' · '+String(Math.round(tissue.hu)).replace('-','−')+' HU'+(tissue.fat>=.2?' · '+Math.round(tissue.fat*100)+t('% grăsime','% fat'):''))
 const top=now.pet.sphere(pos,15)
 if(top&&top.max>now.info.liver&&top.max>s*1.25){const b=el('button',card,t('Mergi la maximul din apropiere · SUV ','Go to the nearby maximum · SUV ')+num(top.max));b.onclick=()=>go(top.at)}
 const dl=el('dl',card);for(const [k,x] of [[t('Captare obișnuită','Usual uptake'),usual],[t('Pe CT caută','On CT look for'),look],[t('Capcană','Pitfall'),trap]])if(x){el('dt',dl,k);el('dd',dl,T(x))}
}
document.addEventListener('keydown',e=>{
 if(!now||e.key.toLowerCase()!=='p'||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return
 e.preventDefault();const list=MODES.map(m=>m[0]);show(list[(list.indexOf(now.mode)+1)%list.length])
})
return {...core,open,close,show,bar,tab,mip,view,outlines:()=>!!now?.outlines,active:()=>!!now,ready:()=>!!now?.pet,suv:l=>now?.pet&&now.info.lesions[l]}
})()
