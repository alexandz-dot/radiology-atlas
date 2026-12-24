'use strict'
// Voxira · About: limits, where the outlines come from, image sources and licences, criteria editions, privacy.
// The lists are written out here so the page opens at once; tests/about.test.cjs compares them with patho/*/case.json and sizes.js.
const vxAbout=(()=>{
 const TS='https://github.com/wasserth/TotalSegmentator',REPO='https://github.com/alexandz-dot/radiology-atlas'
 const LICENSES={'CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/','CC BY 3.0':'https://creativecommons.org/licenses/by/3.0/'}
 const reading='Citire fără indicii|Blind reading'
 const cropped='Decupate, reeșantionate și comprimate; aerul din afara corpului este setat la −1024 HU.|Cropped, resampled and compressed; air outside the body is set to −1024 HU.'
 // name, licence, used in, citation, what was changed, links
 const datasets=[
  ['TotalSegmentator-CT-Lite','CC BY 4.0',['CT-urile de referință s1380 și s1397|Reference CTs s1380 and s1397','modulul s0050|s0050 module'],
   'Yao Y. TotalSegmentator-CT-Lite, derivat din: Wasserthal J et al. TotalSegmentator, Universitätsspital Basel.|Yao Y. TotalSegmentator-CT-Lite, derived from: Wasserthal J et al. TotalSegmentator, University Hospital Basel.',
   'Axe reorientate și fișiere comprimate; s0050 este și decupat. Modelele 3D sunt extrase din măști, simplificate și netezite.|Axes reoriented and files compressed; s0050 is also cropped. The 3D models are extracted from the masks, simplified and smoothed.',
   [['Set de date|Dataset','https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite'],['Set original|Original dataset','https://doi.org/10.5281/zenodo.10047292']]],
  ['FDG-PET-CT-Lesions','CC BY 4.0',['Cancer pulmonar|Lung cancer','Limfom|Lymphoma',reading],
   'Gatidis S, Kuestner T. A whole-body FDG-PET/CT dataset with manually annotated tumor lesions. The Cancer Imaging Archive, 2022.',cropped,[['TCIA','https://doi.org/10.7937/gkr0-xv29']]],
  ['PSMA-PET-CT-Lesions','CC BY 4.0',['Cancer de prostată|Prostate cancer'],
   'Jeblick K et al. A whole-body PSMA-PET/CT dataset with manually annotated tumor lesions. The Cancer Imaging Archive, 2024.',cropped,[['TCIA','https://doi.org/10.7937/r7ep-3x37']]],
  ['Colorectal-Liver-Metastases','CC BY 4.0',['Metastaze hepatice|Liver metastases',reading],
   'Simpson AL et al. Preoperative CT and survival data for patients undergoing resection of colorectal liver metastases. Scientific Data, 2024.',cropped,[['TCIA','https://doi.org/10.7937/QXK2-QG03']]],
  ['C4KC-KiTS','CC BY 3.0',['Masă renală|Renal mass'],
   'Heller N et al. The KiTS19 challenge data. arXiv:1904.00445, 2019. The Cancer Imaging Archive.',cropped,[['TCIA','https://doi.org/10.7937/TCIA.2019.IX49E8NX']]],
  ['EAY131 (NCI-MATCH)','CC BY 4.0',['Control oncologic RECIST|RECIST follow-up'],
   'EAY131 și EAY131-Tumor-Annotations. The Cancer Imaging Archive.|EAY131 and EAY131-Tumor-Annotations. The Cancer Imaging Archive.',cropped,
   [['TCIA','https://doi.org/10.7937/C5KE-YX42'],['Contururi|Outlines','https://doi.org/10.7937/Q9RN-M510']]],
  ['LIDC-IDRI','CC BY 3.0',[reading],
   'Armato SG III et al. Data From LIDC-IDRI. The Cancer Imaging Archive, 2015. Fedorov A et al. Medical Physics, 2020.',cropped,
   [['TCIA','https://doi.org/10.7937/K9/TCIA.2015.LO9QL9SX'],['Contururi|Outlines','https://doi.org/10.7937/TCIA.2018.h7umfurq']]],
  ['CPTAC-PDA','CC BY 4.0',[reading],
   'National Cancer Institute, CPTAC. CPTAC-PDA. The Cancer Imaging Archive, 2018. Rozenfeld M, Jordan P. CPTAC-PDA-Tumor-Annotations, 2023.',cropped,
   [['TCIA','https://doi.org/10.7937/K9/TCIA.2018.SC20FO18'],['Contururi|Outlines','https://doi.org/10.7937/BW9V-BX61']]],
  ['CT Lymph Nodes','CC BY 3.0',[reading,'Ecografie de abdomen și pelvis|Abdominal and pelvic ultrasound'],
   'Roth HR et al. A new 2.5D representation for lymph node detection in CT. The Cancer Imaging Archive, 2015; MICCAI 2014. Seff A et al. MICCAI 2015.',cropped.replace('|',' La pelvisul bărbatului, organele genitale externe sunt scoase.|')+' In the male pelvis the external genitals are removed.',[['TCIA','https://doi.org/10.7937/K9/TCIA.2015.AQIIDCNM']]],
  ['VAREPOP-APOLLO','CC BY 4.0',['Ecografie de gât|Neck ultrasound','Atlas 3D: tiroida și vasele gâtului|3D atlas: thyroid and neck vessels'],
   'Research for Precision Oncology Program și/and APOLLO Research Network. VA Research Precision Oncology Program – APOLLO (VAREPOP-APOLLO). The Cancer Imaging Archive, 2024.',cropped,[['TCIA','https://doi.org/10.7937/GHKN-MD15']]],
  ['BodyParts3D','CC BY 4.0',['Atlas 3D|3D atlas'],
   'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Mitsuhashi N et al. Nucleic Acids Research, 2009.',
   'Versiunea 4.0, completată cu 81 de structuri din versiunea 3.0 (lobii pulmonari, mușchi ai feței și ai abdomenului), aliniate automat după oase. Modelele sunt simplificate. Numele românești și culorile sunt adăugate de Voxira. Structurile modelate de două ori apar o singură dată, iar segmentul hepatic VII are numele corectat. Voxira a adăugat măduva spinării, tiroida, partea superioară a carotidelor comune și a jugularelor interne și teritoriile stațiilor ganglionare; fiecare are o notă în cardul ei.|Release 4.0, completed with 81 structures from release 3.0 (lung lobes, muscles of the face and abdomen), aligned automatically by the bones. The models are simplified. Romanian names and colours were added by Voxira. Structures modelled twice appear once, and the name of liver segment VII is corrected. Voxira added the spinal cord, the thyroid, the upper part of the common carotids and internal jugular veins, and the nodal station territories; each has a note in its card.',
   [['Set de date|Dataset','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html'],['Articol|Article','https://pmc.ncbi.nlm.nih.gov/articles/PMC2686534']]]
 ]
 const other=[
  ['Exemple de înaltă rezoluție|High-resolution examples','CT_Electrodes (Seg3DData, University of Utah, MIT) și CT_Philips (Philips Medical), prin NiiVue. Se descarcă de pe GitHub doar când le alegi.|CT_Electrodes (Seg3DData, University of Utah, MIT) and CT_Philips (Philips Medical), through NiiVue. Downloaded from GitHub only when you choose them.','https://github.com/neurolabusc/niivue-images/tree/87579783591ae33603452ba48f1e20cc80a860f6#licenses'],
  ['three.js','Desenează corpul 3D din Atlas 3D și din Ecografie. Licență MIT, copie în aplicație.|Draws the 3D body in the 3D atlas and in Ultrasound. MIT licence, copy included in the app.','https://github.com/mrdoob/three.js/tree/r170'],
  ['Ilustrații din Wikimedia Commons|Wikimedia Commons illustrations','Folosite la comparații și la exemplele PET. Autorul și licența sunt scrise lângă fiecare imagine.|Used in the comparisons and the PET examples. Author and licence are shown next to each image.','https://commons.wikimedia.org/']
 ]
 // colour, title, who made them, what they cover
 const outlines=[
  ['hand','Manuale, din setul de date|Manual, from the dataset','Desenate de autorii setului de date.|Drawn by the authors of the dataset.',[
   'Leziunile din cazuri, iar la cazul hepatic și ficatul, venele hepatice și vena portă; la cel renal, rinichii.|The lesions in the cases; in the liver case also the liver, hepatic veins and portal vein; in the renal case, the kidneys.',
   'La cazurile pulmonar și de limfom, conturul desenat pe PET a fost ajustat automat pe CT, după densitate. La prostată a rămas cel de pe PET, deci nu arată marginea ganglionului.|In the lung and lymphoma cases, the outline drawn on PET was adjusted automatically on CT, by density. In the prostate case it stays as drawn on PET, so it does not show the edge of the node.',
   'La cazul RECIST, nodulii pulmonari de la prima examinare nu erau marcați în setul de date; i-am conturat automat.|In the RECIST case, the lung nodules at baseline were not marked in the dataset; we outlined them automatically.']],
  ['auto','Automate, cu un model|Automatic, by a model','Estimate de TotalSegmentator.|Estimated by TotalSegmentator.',[
   'Structurile CT-urilor de referință: 113 la s1380 și 115 la s1397. Vin din setul de date, unde au fost făcute cu modelul și corectate de autori. Pot fi incomplete.|The structures of the reference CTs: 113 in s1380 and 115 in s1397. They come from the dataset, where they were made with the model and corrected by its authors. They may be incomplete.',
   'Segmentele hepatice Couinaud. Segmentul IV nu este împărțit în IVa și IVb.|Couinaud liver segments. Segment IV is not divided into IVa and IVb.',
   'Organele și vasele din jurul leziunilor și reperele anatomice de pe PET.|Organs and vessels around the lesions, and the anatomy labels on PET.',
   'Structurile CT-urilor din Ecografie, la abdomen, gât și pelvis. Vasele mici sunt separate după densitate. Nu sunt încă verificate de un radiolog.|The structures of the CTs used in Ultrasound, abdomen, neck and pelvis. Small vessels are separated by density. Not yet verified by a radiologist.',
   'Cele 20 de structuri estimate pe CT-ul propriu, cu un model mai grosier, de 6 mm.|The 20 structures estimated on your own CT, with a coarser 6 mm model.']],
  ['rule','Făcute pentru Voxira|Made for Voxira','Construite pentru Voxira, după repere publicate sau de mână. Nu sunt încă verificate de un radiolog.|Built for Voxira from published landmarks or by hand. Not yet verified by a radiologist.',[
   'Teritoriile stațiilor ganglionare de pe s1380. Arată unde se caută o stație, nu ganglioni și nu volume de tratament.|Nodal station territories on s1380. They show where to look for a station, not nodes and not treatment volumes.',
   'Stațiile ganglionare din Atlasul 3D, cu aceleași reguli și cu reguli proprii la gât, torace, axilă și inghinal. Mediastinul modelului este comprimat pe verticală, deci stațiile 4L și 5 sunt mici.|Nodal stations of the 3D atlas, with the same rules and with its own for the neck, chest, axilla and groin. The mediastinum of the model is compressed vertically, so stations 4L and 5 are small.',
   'Tiroida din Atlasul 3D: lobii vin dintr-un CT de gât, segmentat automat, iar istmul este desenat după repere. Vasele gâtului completate urmează același CT.|The thyroid of the 3D atlas: the lobes come from a neck CT segmented automatically, and the isthmus is drawn by landmarks. The completed neck vessels follow the same CT.',
   'La Ecografie de pelvis, uterul, endometrul, vaginul, ovarul drept cu foliculul, veziculele seminale și venele femurale sunt conturate de mână pentru Voxira. Ovarul stâng nu se distinge sigur și nu este marcat.|In pelvic ultrasound, the uterus, endometrium, vagina, right ovary with its follicle, seminal vesicles and femoral veins are outlined by hand for Voxira. The left ovary cannot be identified with certainty and is not marked.',
   'Segmentele bronhopulmonare. Scizurile urmează lobii, dar limitele dintre segmente sunt aproximative.|Bronchopulmonary segments. The fissures follow the lobes, but the borders between segments are approximate.',
   'Nivelul la care un caz este pus lângă atlas și focarele numite fiziologice pe PET.|The level at which a case is placed next to the atlas, and the PET foci called physiologic.']]
 ]
 const LR='https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Reporting-and-Data-Systems/'
 const criteria=[
  ['Răspuns la tratament|Treatment response',[
   ['RECIST 1.1','https://recist.eortc.org/'],['iRECIST 2017','https://pmc.ncbi.nlm.nih.gov/articles/PMC5648544/'],['Lugano 2014 · Deauville','https://pmc.ncbi.nlm.nih.gov/articles/PMC4979083/'],['PERCIST','https://pmc.ncbi.nlm.nih.gov/articles/PMC4976461/']]],
  ['Stadializare|Staging',[
   ['TNM 9 · plămân|TNM 9 · lung','https://www.iaslc.org/research-education/publications-resources-guidelines/staging-cards-thoracic-oncology-9th-edition'],['TNM 8 · rinichi|TNM 8 · kidney','https://uroweb.org/guidelines/renal-cell-carcinoma/chapter/staging-and-classification-systems'],['TNM 8 · pancreas','https://pmc.ncbi.nlm.nih.gov/articles/PMC5527751/'],['PROMISE V2 · PSMA','https://doi.org/10.1016/j.eururo.2023.02.002']]],
  ['Noduli și leziuni de organ|Nodules and organ lesions',[
   ['Fleischner 2017','https://pubmed.ncbi.nlm.nih.gov/28240562/'],['Lung-RADS v2022',LR+'Lung-RADS'],['LI-RADS CT/MRI v2018',LR+'LI-RADS'],['Bosniak 2019','https://pmc.ncbi.nlm.nih.gov/articles/PMC6677285/'],['R.E.N.A.L.','https://pmc.ncbi.nlm.nih.gov/articles/PMC3124570/'],['ACR 2015 · tiroidă|ACR 2015 · thyroid','https://pubmed.ncbi.nlm.nih.gov/25456025/']]],
  ['Stații ganglionare|Nodal stations',[
   ['Grégoire 2013 · gât|Grégoire 2013 · neck','https://pubmed.ncbi.nlm.nih.gov/24183870/'],['IASLC · torace|IASLC · chest','https://pmc.ncbi.nlm.nih.gov/articles/PMC4499584/'],['Kumar · abdomen','https://pmc.ncbi.nlm.nih.gov/articles/PMC9200479/'],['Peretele pelvin|Pelvic sidewall','https://pmc.ncbi.nlm.nih.gov/articles/PMC11693842/']]]
 ]
 return {datasets,other,outlines,criteria,LICENSES,TS,REPO}
})()
if(typeof module!=='undefined')module.exports=vxAbout
else{
 const en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a,lang=t('ro','en')
 const L=s=>{const [a,b]=s.split('|');return en&&b!==undefined?b:a}
 const $=id=>document.getElementById(id),box=$('launch')
 const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e}
 const link=(parent,text,href)=>{const a=el('a',parent,text);a.href=href;if(/^https:/.test(href)){a.target='_blank';a.rel='noopener noreferrer';a.textContent+=' ↗'}return a}
 const head=(id,text,desc)=>{const h=el('h2',box,text);h.id=id;if(desc)el('p',box,desc);return h}
 const list=(parent,rows)=>{const u=el('ul',parent);for(const r of rows)el('li',u,L(r));return u}
 document.documentElement.lang=lang
 document.title=t('Voxira · Despre','Voxira · About')
 $('back').href='./?hub=home&lang='+lang
 for(const [ro,enx,href] of [['Anatomie','Anatomy','./?hub=anatomy&lang='],['Ecografie','Ultrasound','eco.html?lang='],['Cazuri','Cases','native.html?lang='],['Raport','Report','./?hub=report&lang=']])el('a',$('site'),t(ro,enx)).href=href+lang
 $('site').setAttribute('aria-label',t('Secțiuni Voxira','Voxira sections'))
 const other=$('other');other.textContent=t('EN','RO');other.title=t('English','Română');other.href='?lang='+t('en','ro');other.lang=t('en','ro')
 const themed=()=>{
  const light=vxTheme.light(),name=light?t('Temă întunecată','Dark theme'):t('Temă deschisă','Light theme')
  $('theme').innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(light?'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z':'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 1 0 0-9M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5')+'"/></svg>'
  $('theme').title=name;$('theme').setAttribute('aria-label',name)
 }
 $('theme').onclick=()=>{vxTheme.toggle();themed()};themed()

 el('h1',box,t('Despre Voxira','About Voxira'))
 el('p',box,t('Voxira este un atlas CT pentru învățarea anatomiei și a citirii oncologice, în română și engleză. Aici găsești pe ce se bazează și unde se oprește.','Voxira is a CT atlas for learning anatomy and oncology reading, in Romanian and English. This page shows what it is built on and where it stops.'),'lead')
 const limits=el('section',box,'','abLimits');el('h2',limits,t('Doar pentru învățare','For learning only')).id='limits'
 list(limits,[
  'Nu este dispozitiv medical și nu are validare clinică. Nu se folosește pentru diagnostic, stadializare, planificare sau tratament.|It is not a medical device and has no clinical validation. Do not use it for diagnosis, staging, planning or treatment.',
  'Nu caută leziuni și nu pune un stadiu. Pragurile arată doar în ce interval cade o mărime aleasă de tine.|It does not look for lesions or assign a stage. The thresholds only show which range a size you chose falls in.',
  'CT-urile de referință nu sunt un etalon de normalitate. s1397 are în metadate o tumoră osoasă.|The reference CTs are not a standard of normality. The metadata of s1397 list a bone tumour.',
  'Imaginile din Ecografie sunt calculate dintr-un CT, nu înregistrate cu un ecograf. CT-urile de abdomen și de pelvis vin dintr-un set cu ganglioni măriți. CT-ul de gât vine dintr-un set oncologic și arată o formațiune la nivelul laringelui. Nu sunt etaloane de normalitate.|The images in Ultrasound are computed from a CT, not recorded with a scanner. The abdominal and pelvic CTs come from a dataset with enlarged lymph nodes. The neck CT comes from an oncology dataset and shows a mass at the level of the larynx. They are not standards of normality.',
  'Atlasul 3D arată un singur bărbat adult, cu anatomie idealizată. Lipsesc glandele parotide, nervii membrelor și anatomia feminină. Tiroida și stațiile ganglionare sunt estimate de Voxira; stațiile arată teritorii, nu ganglioni. Numele românești nu sunt încă verificate de un radiolog.|The 3D atlas shows a single adult man with idealised anatomy. The parotid glands, nerves of the limbs and female anatomy are missing. The thyroid and the nodal stations are estimated by Voxira; the stations show territories, not nodes. The Romanian names are not yet verified by a radiologist.',
  'Întrebările, explicațiile și rapoartele model sunt scrise pentru exercițiu. Nu sunt rapoartele clinice originale.|The questions, explanations and model reports are written as exercises. They are not the original clinical reports.'])

 head('outlines',t('Cine a făcut contururile','Who made the outlines'),t('Nu toate contururile au aceeași greutate. Sunt de trei feluri:','Not all outlines carry the same weight. There are three kinds:'))
 const kinds=el('div',box,'','abKinds')
 for(const [cls,title,who,rows] of vxAbout.outlines){const c=el('section',kinds,'','abKind '+cls);el('h3',c,L(title));el('p',c,L(who));list(c,rows)}

 head('sources',t('Imaginile și licențele lor','The images and their licences'),t('Toate CT-urile și PET-urile sunt publice și dezidentificate de cei care le-au publicat. Apasă pe un set pentru autori, modificări și linkuri.','All CTs and PETs are public and were de-identified by their publishers. Open a dataset for authors, changes and links.'))
 const sets=el('div',box,'','abSets')
 for(const [name,licence,used,cite,changes,links] of vxAbout.datasets){
  const d=el('details',sets),s=el('summary',d),text=el('span',s);el('strong',text,name);el('small',text,used.map(L).join(' · '));el('em',s,licence)
  el('p',d,L(cite));el('p',d,t('Modificări: ','Changes: ')+L(changes))
  const row=el('p',d,'','abLinks');for(const [a,b] of links)link(row,L(a),b);link(row,licence,vxAbout.LICENSES[licence])
 }
 el('p',box,t('La „Citire fără indicii” nu spunem aici ce set corespunde fiecărui caz, ca să nu dezvăluim răspunsul. Sursa apare după ce termini cazul.','For “Blind reading” we do not say here which dataset belongs to which case, so the answer stays hidden. The source appears once you finish the case.'),'fine')
 for(const [name,text,url] of vxAbout.other){const p=el('p',box);el('strong',p,L(name)+'. ');p.append(L(text)+' ');link(p,t('Detalii','Details'),url)}

 head('criteria',t('Criteriile și edițiile lor','Criteria and their editions'),t('Edițiile folosite în praguri, exerciții și fișe. Înainte de a le aplica, verifică ediția în vigoare și condițiile din sursă.','The editions used in the thresholds, exercises and cards. Before applying them, check the current edition and the conditions in the source.'))
 const crit=el('dl',box,'','abCriteria')
 for(const [group,rows] of vxAbout.criteria){const r=el('div',crit);el('dt',r,L(group));const dd=el('dd',r);for(const [a,b] of rows)link(dd,L(a),b)}

 head('privacy',t('Datele tale','Your data'))
 list(box,[
  'Fără cont, fără reclame, fără statistici de utilizare.|No account, no ads, no usage tracking.',
  'CT-ul propriu este citit în browser și nu se încarcă nicăieri. Măsurătorile lui dispar când îl închizi.|Your own CT is read in the browser and is not uploaded anywhere. Its measurements disappear when you close it.',
  'Notele, ciornele și progresul rămân în browserul tău. Le poți șterge sau poți opri salvarea din Acasă → Salvat pe acest dispozitiv. Grupurile salvate în ghid se șterg din ghid.|Notes, drafts and progress stay in your browser. You can clear them or turn saving off in Home → Saved on this device. Sets saved in the guide are deleted in the guide.',
  'Dictarea este opțională și folosește browserul. Unele browsere trimit sunetul producătorului lor.|Dictation is optional and uses the browser. Some browsers send the audio to their maker.',
  'Site-ul este găzduit pe GitHub Pages. Exemplele de înaltă rezoluție vin de pe GitHub, iar ilustrațiile de pe Wikimedia, doar la cerere.|The site is hosted on GitHub Pages. The high-resolution examples come from GitHub and the illustrations from Wikimedia, only on request.',
  'Nu introduce date care identifică un pacient.|Do not enter data that identifies a patient.'])

 head('software',t('Modele și verificări','Models and checks'))
 const soft=el('p',box,t('Segmentarea folosește TotalSegmentator (Apache-2.0; Wasserthal J et al., Radiology: Artificial Intelligence 2023), iar pe CT-ul propriu rulează cu onnxruntime-web (MIT). ','Segmentation uses TotalSegmentator (Apache-2.0; Wasserthal J et al., Radiology: Artificial Intelligence 2023), run on your own CT with onnxruntime-web (MIT). '))
 link(soft,'TotalSegmentator',vxAbout.TS);soft.append(' · ');link(soft,t('Articol','Paper'),'https://doi.org/10.1148/ryai.230024');soft.append(' · ');link(soft,t('Cât de bine merge modelul de 6 mm','How well the 6 mm model does'),vxAbout.REPO+'/blob/main/seg/README.md')
 el('p',box,t('La fiecare modificare rulează automat teste de calcul și în browser. Ele verifică dacă aplicația funcționează, nu dacă informația medicală este corectă.','Every change runs automatic calculation and browser tests. They check that the app works, not that the medical content is right.'))

 head('contact',t('Ai găsit o greșeală?','Found a mistake?'))
 const bug=el('p',box,t('Scrie ce ai văzut, cazul și numărul secțiunii. Pagina este publică: fără date de pacient. ','Say what you saw, the case and the slice number. The page is public: no patient data. '))
 link(bug,t('Semnalează pe GitHub','Report on GitHub'),vxAbout.REPO+'/issues/new')
 el('p',box,t('Actualizat la 23 decembrie 2026','Updated 23 December 2026'),'fine')
}
