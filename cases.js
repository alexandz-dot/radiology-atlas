'use strict'
;(()=>{
 const data=[
  [0,'c/c3/Lobus_venae_azygos_CT_LF_ax_016.png','Hellerhoff','by-sa/3.0','Lob azygos|Azygos lobe','Variantă · torace|Variant · chest','Urmărește fisura azygos la nivelul plămânului drept și poziția venei.|Trace the azygos fissure in the right lung and the position of the vein.'],
  [10,'a/a7/Hufeisenniere_08_-_CT_-_axial_-_024.jpg','Hellerhoff','by-sa/3.0','Rinichi în potcoavă|Horseshoe kidney','Variantă · rinichi|Variant · kidneys','Compară orientarea rinichilor și caută puntea de țesut între cei doi rinichi.|Compare renal orientation and look for the tissue bridge between the kidneys.'],
  [0,'8/87/CT_of_a_subpleural_nodule.png','Annemie Snoeckx, Pieter Reyntiens, Damien Desbuquoit, Maarten J. Spinhoven, Paul E. Van Schil, Jan P. van Meerbeeck, Paul M. Parizel','by/4.0','Nodul subpleural|Subpleural nodule','Exemplu · plămân|Example · lung','Lob inferior drept. Identifică haloul în sticlă mată. Cazul publicat descrie imunosupresie, în afara recomandărilor Fleischner pentru noduli incidentali.|Right lower lobe. Identify the ground-glass halo. The published case describes immunosuppression, outside incidental nodule guidance.'],
  [8,'7/71/Zystenleber_80M_-_CT_KM_pv_-_001.jpg','Hellerhoff','by-sa/4.0','Chisturi hepatice multiple|Multiple liver cysts','Exemplu · ficat|Example · liver','Urmărește densitățile diferite pe cele trei planuri ale cazului publicat. Miniatura nu permite măsurători HU.|Review the varying densities in the three published planes. HU measurements are unavailable on a preview.'],
  [1,'6/61/Pulmonary_embolism.jpg','Walter Serra, Giuseppe De Iaco, Claudio Reverberi, Tiziano Gherli','by/2.0','Embolie pulmonară|Pulmonary embolism','Exemplu · artere pulmonare|Example · pulmonary arteries','Caută defectele de umplere în ramurile principale. CT-ul din atlas este un reper anatomic, fără protocol dedicat de angiografie pulmonară.|Look for filling defects in the main branches. The atlas provides anatomy without a dedicated pulmonary angiography study.']
 ]
 const t=s=>s.split('|')[lang]
 let consent=false,which=0
 function mount(page){
  const block=el('div',page,'','wxCases')
  el('h2',block,tr('Anatomie comparată','Compare anatomy'))
  el('p',block,tr('Imagini din cazuri diferite, fără aliniere sau scară comună. CT-urile atlasului pot conține patologie.','Different cases without registration or common scale. Atlas scans may contain pathology.'))
  const list=el('div',block,'','wxChoices'),stage=el('div',block)
  for(const [i,d] of data.entries())button(list,'',t(d[5]),()=>{which=i;render()})
  function render(){
   const [card,file,author,license,title,group,tip]=data[which],source='https://commons.wikimedia.org/wiki/File:'+file.split('/').pop()
   stage.replaceChildren()
   Array.from(list.children).forEach((b,i)=>mark(b,i===which))
   function link(parent,txt,url){
    const a=el('a',parent,txt+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
   }
   const grid=el('div',stage,'','wxPair')
   const left=el('div',grid),right=el('div',grid)
   const image=el('img',left)
   image.src='data:image/webp;base64,'+cards[studyIndex()][card][5]
   image.alt=txt(cards[studyIndex()][card])
   button(left,'target',caseId()+' · '+image.alt,()=>{modal.close();vxRead.leave();jump(card)})
   if(consent){
    const b=el('button',right,'','wxZoom'),img=el('img',b)
    img.referrerPolicy='no-referrer';img.alt=t(group)
    img.onerror=()=>{b.remove();link(right,tr('Vezi imaginea la sursă','View at source'),source)}
    img.src='https://upload.wikimedia.org/wikipedia/commons/'+file
    b.onclick=()=>{const big=grid.classList.toggle('zoomed');b.setAttribute('aria-expanded',big)}
    b.title=tr('Mărește sau restrânge','Expand or collapse')
    const reveal=el('details',right);el('summary',reveal,tr('Arată explicația','Reveal explanation'))
    el('b',reveal,t(title));el('p',reveal,t(tip))
   }else{
    button(right,'eye',tr('Încarcă din Wikimedia Commons','Load from Wikimedia Commons'),()=>{consent=true;render()})
    el('small',right,tr('Browserul va solicita imaginile selectate de la Wikimedia în această filă.','Your browser will request selected images from Wikimedia in this tab.'))
   }
   const credits=el('small',stage,author+' · ')
   link(credits,'Wikimedia Commons',source)
   link(credits,'CC '+license.replace('/',' ').toUpperCase(),'https://creativecommons.org/licenses/'+license+'/')
  }
  render()
 }
 window.vxCases={mount}
})()
