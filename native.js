'use strict'
;(()=>{
const $=id=>document.getElementById(id),one=s=>document.querySelector(s),en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a
document.documentElement.lang=en?'en':'ro'
$('back').href='./?hub=home&lang='+t('ro','en')
// The same three doors as the start page of the main viewer; this page is the second one.
for(const [page,ro,enx] of [['anatomy','Anatomie','Anatomy'],['eco','Ecografie','Ultrasound'],['cases','Cazuri','Cases'],['report','Raport','Report']]){
 const a=document.createElement('a');a.textContent=t(ro,enx);a.href=page==='cases'?'?lang='+t('ro','en'):page==='eco'?'eco.html?lang='+t('ro','en'):'./?lang='+t('ro','en')+'&hub='+page;if(page==='cases')a.setAttribute('aria-current','page');$('site').append(a)
}
const other=$('other');other.textContent=t('EN','RO');other.title=t('English','Română');other.lang=t('en','ro');other.href='?lang='+t('en','ro')
other.addEventListener('click',()=>{const u=new URL(location);u.searchParams.set('lang',t('en','ro'));other.href=u})
$('about').textContent=t('Despre Voxira: surse, licențe și limite','About Voxira: sources, licences and limits');$('about').href='about.html?lang='+t('ro','en')
$('site').setAttribute('aria-label',t('Secțiuni Voxira','Voxira sections'))
const themed=()=>{
 const light=vxTheme.light(),name=light?t('Temă întunecată','Dark theme'):t('Temă deschisă','Light theme')
 $('theme').innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(light?'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z':'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 1 0 0-9M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5')+'"/></svg>'
 $('theme').title=name;$('theme').setAttribute('aria-label',name)
}
$('theme').onclick=()=>{vxTheme.toggle();themed()};themed()
const status=$('state'),start=$('launch'),main=one('main'),planes=$('planes')
const num=x=>en?String(x):String(x).replace('.',',')
// Shown once the case list is there, so that nothing jumps while the page fills. The timer is only a safety net.
setTimeout(()=>document.body.classList.remove('wait'),6000)
const langPlanes=t(['Axial','Coronal','Sagital'],['Axial','Coronal','Sagittal'])
const sources=[
 ['CT_Electrodes','0566942708ff451458d0fdb1f61c4611187bb5cc0efa516c8500f1ff3c142e57','1 × 0.898 × 0.898 mm','Seg3DData · SCI Institute, University of Utah · MIT'],
 ['CT_Philips','6b6ebf958bfe2972f27c3f8dc06bd3763eb7646186bd2e5251f37f9aa7a16971','0.961 × 0.964 × 0.963 mm','Philips Medical · NiiVue']
]
const root='https://raw.githubusercontent.com/neurolabusc/niivue-images/87579783591ae33603452ba48f1e20cc80a860f6/'
one('h1').textContent=t('Cazuri CT','CT cases')
one('#launch>p').textContent=t('Trei planuri sincronizate, cu ferestre, MIP și măsurare. Deschide un caz cu patologie reală sau propriul CT. Doar educațional, fără utilizare clinică.','Three linked planes with windows, MIP and measurement. Open a real pathology case or your own CT. Teaching only, not for clinical use.')
$('ownTitle').textContent=t('CT propriu, local','Your own CT, locally')
$('exTitle').textContent=t('Sau încearcă un exemplu de înaltă rezoluție','Or try a high-resolution example')
one('.upload span').textContent=t('Am dreptul să folosesc aceste imagini în scop educațional și înțeleg că textul ars în imagine și reconstrucțiile feței nu pot fi anonimizate automat.','I may use these images for teaching, and I understand that text burned into pixels and facial reconstructions cannot be anonymized automatically.')
$('folderLabel').textContent=t('Alege dosarul DICOM','Choose DICOM folder')
$('fileLabel').textContent=t('Alege fișiere (DICOM sau NIfTI)','Choose files (DICOM or NIfTI)')
$('drop').textContent=t('sau trage aici dosarul sau fișierele','or drop the folder or files here')
one('.upload .fine').textContent=t('Totul rulează în browser: nimic nu se încarcă pe server. Din DICOM se citesc doar geometria și pixelii; numele, ID-urile, datele și instituția nu sunt citite, afișate sau salvate. Acceptă CT necomprimat, JPEG lossless sau RLE, o imagine per fișier, sau NIfTI-1 de 16 biți.','Everything runs in the browser: nothing is uploaded. Only geometry and pixels are read from DICOM; names, IDs, dates and institution are never read, shown or saved. Accepts single-frame CT, uncompressed, JPEG lossless or RLE, or 16-bit NIfTI-1.')
one('summary').textContent=t('Surse și limitări','Sources and limitations')
one('details p').textContent=t('Exemple preluate la cerere de pe GitHub. Pasul este cel al grilei NIfTI și nu stabilește grosimea de achiziție. Se preferă sform, apoi qform. Verifică orientarea și calibrarea în sursă. Fără utilizare clinică.','Examples fetched on demand from GitHub. NIfTI grid spacing does not establish acquisition thickness. Uses sform, then qform. Verify orientation and calibration at source. Not for clinical use.')
const upload=one('.upload')
function allow(){
 const ok=$('confirm').checked
 $('file').disabled=$('folder').disabled=!ok;one('.pick').classList.toggle('off',!ok)
}
$('confirm').onchange=allow;allow()
for(const id of ['file','folder'])$(id).onchange=()=>{const list=[...$(id).files];$(id).value='';if(list.length&&$('confirm').checked)open(list)}
upload.ondragover=e=>{e.preventDefault();upload.classList.add('over')}
upload.ondragleave=()=>upload.classList.remove('over')
upload.ondrop=async e=>{
 e.preventDefault();upload.classList.remove('over')
 if(!$('confirm').checked){say(t('Bifează mai întâi confirmarea.','Tick the confirmation first.'),true);return}
 const entries=[...e.dataTransfer.items].map(i=>i.webkitGetAsEntry?.()).filter(Boolean)
 open(entries.length?await walk(entries):[...e.dataTransfer.files])
}
// Folders dropped on the page are read recursively, at most 5000 files.
async function walk(entries){
 const files=[]
 async function visit(entry){
  if(files.length>=5000)return
  if(entry.isFile)files.push(await new Promise((ok,no)=>entry.file(ok,no)))
  else if(entry.isDirectory){
   const reader=entry.createReader()
   while(true){
    const batch=await new Promise((ok,no)=>reader.readEntries(ok,no))
    if(!batch.length)break
    for(const x of batch)await visit(x)
   }
  }
 }
 for(const e of entries)await visit(e)
 return files
}
function say(text,error=false){status.textContent=text;status.classList.toggle('error',error)}
const reasons={
 notdicom:['Nu este DICOM','Not DICOM'],
 compressed:['DICOM comprimat cu pierderi, JPEG 2000 sau JPEG-LS. Exportă necomprimat sau JPEG lossless din PACS, ori convertește cu dcm2niix în NIfTI.','Lossy, JPEG 2000 or JPEG-LS compressed DICOM. Export uncompressed or JPEG lossless from PACS, or convert to NIfTI with dcm2niix.'],
 syntax:['Codare DICOM nesuportată (big endian sau deflate).','Unsupported DICOM encoding (big endian or deflate).'],
 modality:['Nu este CT. Sunt acceptate doar serii CT.','Not CT. Only CT series are accepted.'],
 secondary:['Captură secundară (screenshot). Respinsă: poate conține text ars în imagine.','Secondary capture (screenshot). Rejected: it may hold burned-in text.'],
 multiframe:['DICOM multi-frame (Enhanced CT). Convertește cu dcm2niix în NIfTI.','Multi-frame DICOM (Enhanced CT). Convert to NIfTI with dcm2niix.'],
 photometric:['Imagine color sau MONOCHROME1, nesuportată.','Colour or MONOCHROME1 image, not supported.'],
 bits:['Doar imagini de 16 biți.','16-bit images only.'],
 size:['Dimensiune de imagine neobișnuită.','Unusual image size.'],
 truncated:['Fișier incomplet.','Truncated file.'],
 nopixels:['Fișier fără imagine.','File without image data.'],
 structure:['Structură DICOM invalidă.','Invalid DICOM structure.'],
 geometry:['Lipsesc poziția, orientarea sau spațierea pixelilor.','Missing position, orientation or pixel spacing.'],
 oblique:['Orientare oblică. Convertește cu dcm2niix.','Oblique orientation. Convert with dcm2niix.'],
 tilt:['Înclinare de gantry. Convertește cu dcm2niix, care o corectează.','Gantry tilt. Convert with dcm2niix, which corrects it.'],
 gaps:['Secțiuni lipsă sau spațiere neuniformă. Alege dosarul complet al seriei.','Missing slices or uneven spacing. Choose the complete series folder.'],
 duplicates:['Poziții duplicate: probabil mai multe faze în aceeași serie.','Duplicate positions: probably several phases in one series.'],
 few:['Prea puține secțiuni (minimum 3).','Too few slices (at least 3).']
}
const why=code=>(reasons[code]||[code,code])[en?1:0]
let source=null
async function open(files){
 if(busy)return
 $('series').replaceChildren()
 const nii=files.length===1&&/\.nii(\.gz)?$/i.test(files[0].name)
 if(nii)return load(files[0])
 busy=true;say(t('Citesc fișierele…','Reading files…'))
 try{
  let total=0
  const groups=new Map(),skipped={}
  for(const [i,f] of files.entries()){
   if(/\.nii(\.gz)?$/i.test(f.name)){skipped.nifti=(skipped.nifti||0)+1;continue}
   if(f.size<132||f.size>64*1024*1024){skipped.notdicom=(skipped.notdicom||0)+1;continue}
   const buffer=await f.arrayBuffer()
   let code=''
   try{
    const header=vxDicom.parse(buffer)
    code=vxDicom.check(header)
    if(!code){
     // Decode now (JPEG lossless, RLE or plain) and keep only the 16-bit samples.
     const bytes=vxDicom.pixels(header,buffer)
     total+=bytes.length
     if(total>max)throw Error(t('Seria depășește memoria disponibilă în browser.','The series exceeds the memory available to the browser.'))
     const k=vxDicom.groupKey(header)
     if(!groups.has(k))groups.set(k,[])
     groups.get(k).push({header,bytes})
    }
   }catch(e){if(!e.code)throw e;code=e.code}
   if(code)skipped[code]=(skipped[code]||0)+1
   if(i%20===0){say(t('Citesc fișierele… ','Reading files… ')+(i+1)+' / '+files.length);await new Promise(r=>setTimeout(r))}
  }
  const list=[...groups.values()].sort((a,b)=>b.length-a.length)
  if(!list.length){
   const main=Object.entries(skipped).sort((a,b)=>b[1]-a[1]).find(([k])=>k!=='notdicom')
   throw Error(main?why(main[0]):t('Nu am găsit imagini DICOM CT.','No CT DICOM images found.'))
  }
  const note=Object.entries(skipped).filter(([k])=>k!=='notdicom'&&k!=='nifti').map(([k,n])=>n+' × '+why(k)).join(' · ')
  if(list.length===1)return build(list[0],note)
  say(t('Am găsit ','Found ')+list.length+t(' serii CT. Alege una.',' CT series. Choose one.'))
  list.forEach((g,i)=>{
   const h=g[0].header,b=document.createElement('button')
   const name=document.createElement('strong');name.textContent=t('Seria ','Series ')+(i+1)+' · '+g.length+t(' imagini',' images')
   const info=document.createElement('small');info.textContent=h.cols+' × '+h.rows+' · '+h.spacing.map(x=>num(+x.toFixed(3))).join(' × ')+' mm'
   b.append(name,info);b.onclick=()=>{$('series').replaceChildren();build(g,note)}
   $('series').append(b)
  })
 }catch(e){say(t('Nu s-a deschis · ','Could not open · ')+e.message,true)}
 finally{busy=false}
}
function build(group,note){
 try{
  vol=vxDicom.build(group);source=vol
  say(t('CT local','Local CT')+' · '+vol.shape.join(' × ')+' · '+vol.spacing.map(x=>num(+x.toFixed(3))).join(' × ')+' mm'+(vol.clipped?t(' · valori tăiate: ',' · clipped values: ')+vol.clipped:''))
  show(t('Doar educațional · datele de identificare din DICOM nu au fost citite · clic pentru sincronizare · rotiță pentru secțiuni.','Teaching only · DICOM identifiers were not read · click to link planes · scroll to browse.')+(note?' · '+t('Ignorate: ','Skipped: ')+note:''))
  $('export').hidden=false
 }catch(e){vol=null;say(t('Nu s-a deschis · ','Could not open · ')+why(e.code||e.message),true)}
}
function show(text){
 start.hidden=true;main.hidden=false;$('reset').hidden=false
 one('footer').textContent=text
 $('width').value=400;$('level').value=50;$('preset').value=0;$('slab').value=0;$('ruler').disabled=$('roi').disabled=$('suv').disabled=false
 order=[0,1,2];center();layout()
 document.dispatchEvent(new Event('voxira:volume'))
}
$('export').textContent=t('Exportă NIfTI anonimizat','Export anonymized NIfTI')
$('export').title=t('Doar voxeli și geometrie, fără antet DICOM','Voxels and geometry only, no DICOM header')
$('export').onclick=async()=>{
 if(!source)return
 const blob=new Blob([await new Response(vxDicom.nifti(source).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()])
 const a=document.createElement('a');a.download='voxira-ct-'+new Date().toISOString().slice(0,10)+'.nii.gz'
 a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('ruler').textContent=t('Distanță','Distance');$('roi').textContent=t('Densitate','Density');$('roi').title=t('Media și abaterea standard într-un cerc: trage din centru spre margine','Mean and standard deviation in a circle: drag from the centre outwards');$('suv').title=t('SUVmax și SUVpeak într-o sferă: trage din centru spre margine','SUVmax and SUVpeak in a sphere: drag from the centre outwards');$('zoomOut').title=t('Micșorează','Zoom out');$('zoomIn').title=t('Mărește','Zoom in');for(const id of ['zoomOut','zoomIn'])$(id).setAttribute('aria-label',$(id).title);$('reset').textContent=t('Închide','Close');$('center').textContent=t('Centru','Center')
$('width').value=400;$('level').value=50
// Same names and values as the main viewer (station.js).
const presets=[[400,50],[1500,-500],[1800,400],[95,40],[850,180],[160,60]],CUSTOM=presets.length
t(['Țesuturi moi','Pulmonară','Osoasă','Cerebrală','Vasculară','Hepatică','Manuală'],['Soft tissue','Lung','Bone','Brain','Vascular','Liver','Custom']).forEach((x,i)=>$('preset').add(new Option(x,i)))
$('preset').onchange=()=>{const p=presets[+$('preset').value];if(p){$('width').value=p[0];$('level').value=p[1];redraw()}}
for(const id of ['width','level'])$(id).oninput=()=>{$('preset').value=CUSTOM;redraw()}
let vol=null,pos=[],busy=false,measure=null,tool='',zoom=1,focus=[],order=[0,1,2],frame=0,overlay=null,pet=null,marks=[],onMeasure=null,onView=null
const max=(innerWidth<=930?144:384)*1024*1024
function parse(bytes){
 if(bytes.byteLength<352)throw Error('NIfTI-1')
 const d=new DataView(bytes),le=d.getInt32(0,true)===348
 const i=x=>d.getInt16(x,le),f=x=>d.getFloat32(x,le)
 const require=(ok,msg)=>{if(!ok)throw Error(msg)}
 require(d.getInt32(0,le)===348&&d.getUint32(344,false)===0x6e2b3100&&i(40)===3&&[4,512].includes(i(70))&&i(72)===16,'NIfTI-1 · 3D · int16 / uint16')
 const dims=[i(42),i(44),i(46)],offset=f(108),n=dims.reduce((a,b)=>a*b,1)
 require(dims.every(x=>x>1&&x<=4096)&&Math.max(...dims)*[...dims].sort((a,b)=>b-a)[1]<=4194304&&Number.isInteger(offset)&&offset%2===0&&offset>=352&&offset+n*2<=bytes.byteLength,t('Dimensiuni invalide sau fișier incomplet','Invalid dimensions or truncated file'))
 require((d.getUint8(123)&7)===2,t('Unități mm necesare','Millimetre units required'))
 const pitch=[f(80),f(84),f(88)]
 require(pitch.every(x=>x>=.01&&x<=100),'pixdim')
 const orientation=t('Orientare necunoscută, oblică sau incompatibilă','Unknown, oblique or incompatible orientation')
 function axes(matrix){
  const cols=matrix.map(r=>r.findIndex(x=>Math.abs(x)>1e-4))
  require(new Set(cols).size===3&&cols.every(x=>x>=0)&&matrix.every((row,j)=>row.every((v,k)=>Number.isFinite(v)&&(cols[j]===k?Math.abs(Math.abs(v)-pitch[k])<.001:Math.abs(v)<.0001))),orientation)
  return cols.map((k,j)=>[k,matrix[j][k]>0,Math.abs(matrix[j][k])])
 }
 let map
 if(i(254)>0)map=axes([0,1,2].map(j=>[0,1,2].map(k=>f(280+j*16+k*4))))
 if(i(252)>0){
  const b=f(256),c=f(260),e=f(264),q=1-b*b-c*c-e*e
  require(q>-.00001,orientation)
  const a=Math.sqrt(Math.max(0,q)),fac=f(76)<0?-1:1
  const Q=axes([[1-2*c*c-2*e*e,2*b*c-2*a*e,2*b*e+2*a*c],[2*b*c+2*a*e,1-2*b*b-2*e*e,2*c*e-2*a*b],[2*b*e-2*a*c,2*c*e+2*a*b,1-2*b*b-2*c*c]].map(row=>row.map((v,k)=>v*pitch[k]*(k===2?fac:1))))
  if(map)require(Q.every(([k,flip],j)=>k===map[j][0]&&flip===map[j][1]),orientation)
  else map=Q
 }
 require(map,orientation)
 const slope=f(112)===0?1:f(112),inter=f(112)===0?0:f(116)
 require(Number.isFinite(slope)&&Number.isFinite(inter)&&Math.abs(slope)<1e8&&Math.abs(inter)<1e8,'scl_slope / scl_inter')
 if(!le){const p=new Uint8Array(bytes,offset,n*2);for(let j=0;j<p.length;j+=2){const a=p[j];p[j]=p[j+1];p[j+1]=a}}
 const data=i(70)===4?new Int16Array(bytes,offset,n):new Uint16Array(bytes,offset,n)
 const shape=map.map(([k])=>dims[k]),spacing=map.map(c=>c[2])
 const strides=[1,dims[0],dims[0]*dims[1]]
 const step=map.map(([k,flip])=>flip?-strides[k]:strides[k])
 const base=step.reduce((s,v,j)=>s+(v<0?-v*(shape[j]-1):0),0)
 const index=p=>base+p[0]*step[0]+p[1]*step[1]+p[2]*step[2]
 return {shape,spacing,step,index,value:j=>data[j]*slope+inter}
}
async function unpack(blob){
 if(blob.size>max)throw Error(t('Volum prea mare','Volume too large'))
 const sig=new Uint8Array(await blob.slice(0,2).arrayBuffer())
 if(sig[0]!==31||sig[1]!==139)return blob.arrayBuffer()
 const reader=blob.stream().pipeThrough(new DecompressionStream('gzip')).getReader()
 let total=0,chunks=[]
 while(true){
  const {done,value}=await reader.read()
  if(done)break
  total+=value.byteLength
  if(total>max){await reader.cancel();throw Error(t('Limita de memorie a fost depășită','Memory limit exceeded'))}
  chunks.push(value)
 }
 return new Blob(chunks).arrayBuffer()
}
const length=m=>Math.hypot(...m.p.map((x,j)=>(x-m.q[j])*vol.spacing[j]))
// Mean, population SD and range of the voxels whose centres lie inside a circle in one plane.
function density(m){
 const k=2-m.a,u=m.a===2?1:0,v=m.a?2:1,r=length(m),[du,dv]=[vol.spacing[u],vol.spacing[v]],p=m.p.slice()
 let n=0,sum=0,squares=0,min=Infinity,max=-Infinity
 for(let j=Math.max(0,m.p[v]-Math.floor(r/dv));j<=Math.min(vol.shape[v]-1,m.p[v]+Math.floor(r/dv));j++)for(let i=Math.max(0,m.p[u]-Math.floor(r/du));i<=Math.min(vol.shape[u]-1,m.p[u]+Math.floor(r/du));i++){
  if(((i-m.p[u])*du)**2+((j-m.p[v])*dv)**2>r*r+1e-8)continue
  p[u]=i;p[v]=j;const x=vol.value(vol.index(p));n++;sum+=x;squares+=x*x;if(x<min)min=x;if(x>max)max=x
 }
 const round=x=>Math.round(x*10)/10,avg=sum/n
 return {avg:round(avg),sd:round(Math.sqrt(Math.max(0,squares/n-avg*avg))),min:round(min),max:round(max),n,area:round(Math.PI*r*r/100)}
}
// SUV inside a sphere: the drawn line is its radius.
const uptake=m=>{const s=pet?.sphere(m.p,length(m));return s&&{max:Math.round(s.max*10)/10,peak:Math.round(s.peak*10)/10,mean:Math.round(s.mean*10)/10,volume:Math.round(s.volume*10)/10}}
const info=()=>measure&&{a:measure.a,p:measure.p.slice(),q:measure.q.slice(),mm:Math.round(length(measure)*10)/10,...(measure.suv?{suv:uptake(measure)}:measure.roi?{roi:density(measure)}:{})}
// Zoom is shared; each plane keeps its own view centre (in voxels).
const lock=()=>{focus=[0,1,2].map(()=>pos.slice())}
function setZoom(z){zoom=Math.max(1,Math.min(8,z));if(zoom<1.05)zoom=1;$('zoom').textContent=Math.round(zoom*100)+'%';$('zoomOut').disabled=zoom===1;$('zoomIn').disabled=zoom===8;redraw()}
function center(){pos=vol.shape.map(n=>Math.floor(n/2));measure=null;lock();setZoom(1)}
function setTool(x){
 tool=x;for(const id of ['ruler','roi','suv'])$(id).setAttribute('aria-pressed',tool===id)
 measure=null;redraw();document.dispatchEvent(new CustomEvent('voxira:tool',{detail:tool}))
}
const distance=()=>setTool(tool==='ruler'?'':'ruler')
$('roi').onclick=()=>setTool(tool==='roi'?'':'roi')
$('suv').onclick=()=>setTool(tool==='suv'?'':'suv')
for(const [id,f] of [['zoomIn',1.5],['zoomOut',1/1.5]])$(id).onclick=()=>{lock();setZoom(zoom*f)}
$('slab').onchange=()=>{
 if(tool)setTool('')
 $('ruler').disabled=$('roi').disabled=$('suv').disabled=+$('slab').value>0
 redraw()
}
$('ruler').onclick=distance;$('center').onclick=center
$('reset').onclick=()=>{
 if(tool)setTool('')
 vol=null;overlay=null;pet=null;$('suv').hidden=true;marks=[];measure=null;pos=[];planes.replaceChildren();main.hidden=true;start.hidden=false;status.textContent=''
 $('file').value='';$('confirm').checked=false;allow();$('reset').hidden=true;$('export').hidden=true;source=null;$('series').replaceChildren()
 document.dispatchEvent(new Event('voxira:volume'))
}
async function load(file,sample){
 if(busy)return
 busy=true;status.textContent=t('Încărcare…','Loading…')
 $('file').disabled=true
 const buttons=document.querySelectorAll('#examples button');buttons.forEach(b=>b.disabled=true)
 try{
  if(sample){
   const response=await fetch(root+sample[0]+'.nii.gz',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(45000)})
   if(!response.ok)throw Error('HTTP '+response.status)
   const buf=await response.arrayBuffer()
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('')
   if(hash!==sample[1])throw Error(t('Fișier neverificat','File verification failed'))
   file=new Blob([buf])
  }
  vol=parse(await unpack(file))
  status.textContent=(sample?sample[0]:'NIfTI')+' · '+vol.shape.join(' × ')+' · '+vol.spacing.map(x=>num(+x.toFixed(4))).join(' × ')+' mm'
  source=null;$('export').hidden=true
  show(t('Doar educațional · clic pentru sincronizare · rotiță pentru secțiuni · verifică orientarea și calibrarea.','Teaching only · click to link planes · scroll to browse · verify orientation and calibration.')+(sample?' · '+sample[3]:''))
 }catch(e){status.textContent=t('Nu s-a deschis · ','Could not open · ')+e.message;vol=null}
 finally{busy=false;buttons.forEach(b=>b.disabled=false);$('file').value='';allow()}
}
for(const src of sources){
 const b=document.createElement('button');$('examples').append(b)
 for(const [tag,text] of [['strong',src[0].replace('_',' · ')],['span',src[2]],['small',src[3]+' ↗']]){const e=document.createElement(tag);e.textContent=text;b.append(e)}
 b.onclick=()=>load(null,src)
}
const unit=()=>source||document.body.classList.contains('case')?' HU':''
function clamp(x,max){return Math.max(0,Math.min(x,max-1))}
function layout(){
 planes.replaceChildren()
 // Side by side: the main plane three times, as fusion, CT and PET.
 const side=pet?.mode==='side';planes.classList.toggle('side',side)
 for(const [a,mode] of side?['fusion','ct','pet'].map(m=>[order[0],m]):order.map(a=>[a,pet?.mode||'ct'])){
  const box=document.createElement('article')
  box.innerHTML='<canvas></canvas><div><button></button><input type="range" min="1"><span></span></div>'
  planes.append(box)
  const [canvas,b,slider]=box.querySelectorAll('canvas,button,input')
  const k=2-a,u=a===2?1:0,v=a?2:1
  b.textContent=langPlanes[a]+(side?' · '+{fusion:t('fuziune','fusion'),ct:'CT',pet:'PET'}[mode]:'');b.onclick=()=>{order=side?[order[1],order[2],order[0]]:[a,...order.filter(x=>x!==a)];layout()}
  slider.max=vol.shape[k];slider.setAttribute('aria-label',langPlanes[a])
  function move(n){pos[k]=clamp(n,vol.shape[k]);focus.forEach((f,i)=>{if(i!==a)f[k]=pos[k]});measure=null;redraw()}
  slider.oninput=()=>move(+slider.value-1)
  canvas.onwheel=e=>{
   e.preventDefault()
   if(e.ctrlKey||e.metaKey)zoomAt(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.01),e.offsetX,e.offsetY)
   else move(pos[k]+Math.sign(e.deltaY))
  }
  // Zoom keeps the point under the pointer in place; the other planes centre on the crosshair.
  function zoomAt(f,X,Y){
   if(!canvas.map)return
   const {x,y,sx,sy}=canvas.map,old=zoom,q=[(X-x)/sx-.5,(Y-y)/sy-.5]
   focus.forEach((_,i)=>{if(i!==a)focus[i]=pos.slice()})
   setZoom(zoom*f);const g=zoom/old
   focus[a][u]=q[0]-(X-canvas.clientWidth/2)/(sx*g);focus[a][v]=q[1]-(Y-canvas.clientHeight/2)/(sy*g);redraw()
  }
  function pan(dx,dy){
   const {sx,sy}=canvas.map,hold=(c,d,s,size,n)=>{const half=Math.min(n/2,size/2/s);return Math.max(half-.5,Math.min(n-half-.5,c-d/s))}
   focus[a][u]=hold(focus[a][u],dx,sx,canvas.clientWidth,W);focus[a][v]=hold(focus[a][v],dy,sy,canvas.clientHeight,H);redraw()
  }
  const touches=new Map();let panning=false
  function point(e){
   const {x,y,sx,sy}=canvas.map,p=pos.slice()
   p[u]=Math.floor((e.offsetX-x)/sx);p[v]=Math.floor((e.offsetY-y)/sy)
   return p.every((n,i)=>n>=0&&n<vol.shape[i])?p:null
  }
  canvas.onpointerdown=e=>{
   if(!canvas.map)return
   touches.set(e.pointerId,[e.offsetX,e.offsetY]);canvas.setPointerCapture(e.pointerId)
   if(touches.size===2){measure=null;redraw();return}
   if(e.button||e.shiftKey){panning=true;return}
   const p=point(e);if(!p)return
   if(tool)measure={a,p,q:p,roi:tool!=='ruler',suv:tool==='suv'}
   else{pos=p;measure=null;follow()}
   redraw()
  }
  const follow=()=>focus.forEach((_,i)=>{if(i!==a)focus[i]=pos.slice()})
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointercancel=e=>{touches.delete(e.pointerId);panning=false}
  canvas.onpointerup=e=>{const single=touches.size===1&&!panning;touches.delete(e.pointerId);panning=false;if(single&&tool&&measure&&length(measure)>=1){onMeasure?.(info());document.dispatchEvent(new CustomEvent('voxira:measure',{detail:info()}))}}
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId)||!touches.has(e.pointerId))return
   const from=touches.get(e.pointerId),to=[e.offsetX,e.offsetY]
   if(touches.size===2){
    const other=[...touches].find(([id])=>id!==e.pointerId)[1],gap=x=>Math.hypot(x[0]-other[0],x[1]-other[1])
    touches.set(e.pointerId,to);pan((to[0]-from[0])/2,(to[1]-from[1])/2)
    if(gap(from)>10)zoomAt(gap(to)/gap(from),(to[0]+other[0])/2,(to[1]+other[1])/2)
    return
   }
   touches.set(e.pointerId,to)
   if(panning){pan(to[0]-from[0],to[1]-from[1]);return}
   const p=point(e);if(!p)return
   if(tool&&measure)measure.q=p
   else if(!tool){pos=p;follow()}
   redraw()
  }
  const image=document.createElement('canvas'),W=image.width=vol.shape[u],H=image.height=vol.shape[v],ctx=image.getContext('2d')
  const frame=ctx.createImageData(W,H),pix=new Uint32Array(frame.data.buffer)
  // Optional label overlay (teaching cases): same grid as the CT, drawn as fill plus outline.
  const layer=document.createElement('canvas');layer.width=W;layer.height=H
  const lctx=layer.getContext('2d'),lframe=lctx.createImageData(W,H),lpix=new Uint32Array(lframe.data.buffer),lab=new Int16Array(W*H),suv=mode==='ct'?null:new Float32Array(W*H)
  let last='',lastLayer=''
  box.paint=(ww,wc)=>{
   const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(2,devicePixelRatio)
   if(!w||!h)return
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
   const slab=+$('slab').value,half=Math.min(vol.shape[k],Math.floor(slab/2/vol.spacing[k]))
   const first=Math.max(-half,-pos[k]),end=Math.min(half,vol.shape[k]-1-pos[k])
   const c=canvas.getContext('2d'),key=[pos[k],ww,wc,slab,suv&&pet.max].join()
   b.title=langPlanes[a]+' · '+(end-first+1)+t(' secțiuni',' slices')
   if(last!==key){
    const j=vol.index(pos)-pos[u]*vol.step[u]-pos[v]*vol.step[v]
    for(let b=0,n=0;b<H;b++)for(let a=0,ix=j+b*vol.step[v];a<W;a++,ix+=vol.step[u]){
     let value=vol.value(ix)
     if(slab)for(let step=first;step<=end;step++)value=Math.max(value,vol.value(ix+step*vol.step[k]))
     const g=Math.round(clamp((value-wc+.5)/(ww-1)*255+127.5,256))
     pix[n++]=0xff000000|g*65793
    }
    if(suv)pet.blend(pix,pet.plane(u,v,k,pos[k]+first,pos[k]+end,suv),mode,pet.max)
    ctx.putImageData(frame,0,0);last=key
   }
   slider.value=pos[k]+1;slider.nextElementSibling.textContent=(pos[k]+1)+' / '+vol.shape[k]
   const scale=zoom*Math.min(w/W/vol.spacing[u],h/H/vol.spacing[v]),sx=scale*vol.spacing[u],sy=scale*vol.spacing[v],place=(size,n,s,c)=>n*s<=size?(size-n*s)/2:Math.max(size-n*s,Math.min(0,size/2-(c+.5)*s)),x=place(w,W,sx,focus[a][u]),y=place(h,H,sy,focus[a][v])
   canvas.map={x,y,sx,sy}
   c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);c.imageSmoothingQuality='high';c.drawImage(image,x,y,W*sx,H*sy)
   if(overlay?.show){
    const lkey=[pos[k],overlay.version].join()
    if(lastLayer!==lkey){
     const j=vol.index(pos)-pos[u]*vol.step[u]-pos[v]*vol.step[v]
     if(overlay.plane)overlay.plane(u,v,k,pos[k],lab)
     else for(let b=0,n=0;b<H;b++)for(let a=0,ix=j+b*vol.step[v];a<W;a++,ix+=vol.step[u])lab[n++]=overlay.vol.value(ix)
     for(let b=0,n=0;b<H;b++)for(let a=0;a<W;a++,n++){
      const l=lab[n],rgb=l>0&&overlay.colors[l]
      if(!rgb){lpix[n]=0;continue}
      const edge=a===0||b===0||a===W-1||b===H-1||lab[n-1]!==l||lab[n+1]!==l||lab[n-W]!==l||lab[n+W]!==l
      lpix[n]=(edge?0xff000000:(overlay.fill??0x38)<<24)|rgb
     }
     lctx.putImageData(lframe,0,0);lastLayer=lkey
    }
    c.imageSmoothingEnabled=false;c.drawImage(layer,x,y,W*sx,H*sy);c.imageSmoothingEnabled=true
   }
   const X=p=>x+(p[u]+.5)*sx,Y=p=>y+(p[v]+.5)*sy
   c.strokeStyle=mode==='pet'?'#0b7285':'#94e5da99';c.beginPath()
   // The crosshair leaves its centre free while measuring.
   const gap=tool?22:0;for(const s of [-1,1]){c.moveTo(X(pos),Y(pos)+s*gap);c.lineTo(X(pos),s<0?0:h);c.moveTo(X(pos)+s*gap,Y(pos));c.lineTo(s<0?0:w,Y(pos))}c.stroke()
   c.font='bold 12px system-ui';c.fillStyle='#ffde8a'
   const shape=m=>{c.beginPath();if(m.roi||m.suv)c.arc(X(m.p),Y(m.p),Math.hypot(X(m.q)-X(m.p),Y(m.q)-Y(m.p)),0,7);else{c.moveTo(X(m.p),Y(m.p));c.lineTo(X(m.q),Y(m.q))}c.stroke()}
   if(measure?.a===a){
    c.strokeStyle=mode==='pet'?'#c2410c':'#ffde8a';c.lineWidth=2;shape(measure);c.lineWidth=1
   }
   // Saved measurements, on the slice where they were made.
   marks.forEach((m,i)=>{
    // A pin (blind reading) is a point in space, shown in every plane within 5 mm.
    if(m.pin){
     if(Math.abs(m.p[k]-pos[k])*vol.spacing[k]>5)return
     c.shadowColor='#000';c.shadowBlur=4;c.strokeStyle=c.fillStyle=m.color;c.lineWidth=2.5;c.beginPath();c.arc(X(m.p),Y(m.p),13,0,7);c.stroke();c.lineWidth=1
     c.textAlign='left';c.fillText(m.n,X(m.p)+15,Y(m.p)-9);c.shadowBlur=0;return
    }
    if(m.a!==a||m.p[k]!==pos[k])return
    c.strokeStyle=c.fillStyle='#7fd8ff';c.lineWidth=2;shape(m);c.lineWidth=1
    c.textAlign='left';c.shadowColor='#000';c.shadowBlur=4;c.fillText(i+1+' · '+(m.suv?'SUV '+m.suv.max.toFixed(1):m.roi?m.roi.avg.toFixed(0)+unit():m.mm.toFixed(1)+' mm'),X(m.q)+6,Y(m.q)-4);c.shadowBlur=0
   })
   c.textAlign='center';c.shadowColor='#000';c.shadowBlur=4;c.fillStyle='#fff'
   c.fillText(a===2?'A':'R',10,h/2);c.fillText(a===2?'P':'L',w-10,h/2);c.fillText(a?'S':'A',w/2,16);c.fillText(a?'I':'P',w/2,h-6);c.shadowBlur=0
  }
 }
 redraw()
}
function redraw(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
  frame=0;if(!vol)return
  const ww=+$('width').value,wc=+$('level').value
  if(+$('slab').value&&vol.spacing.some((x,i)=>Math.floor(+$('slab').value/x)*vol.shape[(i+1)%3]*vol.shape[(i+2)%3]>35000000)){
   $('slab').value=0;$('slab').onchange()
   status.textContent=t('MIP prea mare. Se păstrează MPR.','MIP too large. Using MPR.')
  }
  if(ww<2||ww>65536||!$('level').value||Math.abs(wc)>65536){for(const c of planes.querySelectorAll('canvas'))c.hidden=true;$('readout').textContent=t('Fereastră invalidă','Invalid window');return}
  for(const p of planes.children){p.firstChild.hidden=false;p.paint(ww,wc)}
  onView?.(pos.slice(),ww,wc)
  const mm=measure&&length(measure)
  $('readout').title=t('Poziția în volum: ','Position in the volume: ')+pos.map(x=>x+1).join(' · ')
  $('readout').textContent=(+$('slab').value?t('Voxel central · ','Center voxel · '):'')+t('Valoare ','Value ')+num(Number(vol.value(vol.index(pos)).toFixed(2)))+unit()+(pet?' · SUV '+pet.point(pos).toFixed(1):'')+(measure?' · '+(measure.suv?(s=>s?'SUVmax '+s.max.toFixed(1)+' · SUVpeak '+s.peak.toFixed(1):'')(uptake(measure)):measure.roi?(d=>d.avg.toFixed(1)+' ± '+d.sd.toFixed(1)+unit())(density(measure)):mm.toFixed(2)+' mm'):'')
 })
}
new ResizeObserver(redraw).observe(planes)
// Used by patho.js: open a prepared volume, move the cursor, set the overlay and window.
window.vxMPR={
 parse,unpack,
 open(v,text){if(tool)setTool('');vol=v;source=null;overlay=null;pet=null;$('suv').hidden=true;marks=[];$('export').hidden=true;show(text)},
 go(p){pos=p.map((n,i)=>clamp(Math.round(n),vol.shape[i]));measure=null;lock();redraw()},
 // HU for DICOM and the teaching cases; a NIfTI file does not say what its values mean.
 unit:()=>unit().trim(),
 overlay(o){overlay=o;redraw()},
 // PET for the open CT (petct.js): {mode:'ct'|'fusion'|'pet'|'side',max,plane,blend,sphere,point}, or null.
 pet(o){const old=pet?.mode||'ct';pet=o;$('suv').hidden=!o;if(!o&&tool==='suv')setTool('');if(vol&&(o?.mode||'ct')!==old){lock();layout()}else redraw()},
 window(w,l){$('width').value=w;$('level').value=l;$('preset').value=presets.findIndex(p=>p[0]===w&&p[1]===l);if($('preset').value==='')$('preset').value=CUSTOM;redraw()},
 pos:()=>pos.slice(),
 volume:()=>vol,
 marks(list){marks=list;measure=null;redraw()},
 unmeasure(){measure=null;redraw()},
 onMeasure(fn){onMeasure=fn},
 onView(fn){onView=fn},
 refresh:()=>redraw(),
 // Another examination of the same patient: keep window and layout, change the volume.
 swap(v,p){if(tool)setTool('');vol=v;overlay=null;marks=[];measure=null;pos=p.map((n,i)=>clamp(Math.round(n),v.shape[i]));lock();layout()},
 ruler(on){if(on&&+$('slab').value){$('slab').value=0;$('slab').onchange()}if(on!==(tool==='ruler'))distance()},
 idle(){if(tool)setTool('')},
 close(){$('reset').onclick()}
}
// Keyboard: same keys as the main viewer where the action is the same.
const keys=t([['1 · 2 · 3','Plan mare: axial, coronal, sagital'],['↑ ↓ ← →','Secțiunea anterioară / următoare în planul mare'],['D','Distanță'],['H','Densitate într-un cerc'],['P','CT, fuziune, PET, alături (la cazurile cu PET)'],['S','SUV într-o sferă (la cazurile cu PET)'],['M','Marchează o leziune (la citirea fără indicii)'],['+ · −','Mărește / micșorează (sau Ctrl și rotița)'],['Shift','Trage pentru a muta imaginea mărită'],['C','Centru, fără mărire'],['Esc','Oprește măsurarea'],['?','Această listă']],
[['1 · 2 · 3','Main plane: axial, coronal, sagittal'],['↑ ↓ ← →','Previous / next slice in the main plane'],['D','Distance'],['H','Density in a circle'],['P','CT, fusion, PET, side by side (cases with PET)'],['S','SUV in a sphere (cases with PET)'],['M','Mark a lesion (in blind reading)'],['+ · −','Zoom in / out (or Ctrl and wheel)'],['Shift','Drag to move the zoomed image'],['C','Center, no zoom'],['Esc','Stop measuring'],['?','This list']])
function help(){
 const d=document.createElement('dialog'),h=document.createElement('h2'),dl=document.createElement('dl'),b=document.createElement('button')
 d.className='keys';h.textContent=t('Scurtături de tastatură','Keyboard shortcuts')
 for(const [k,x] of keys){const dt=document.createElement('dt'),kbd=document.createElement('kbd'),dd=document.createElement('dd');kbd.textContent=k;dt.append(kbd);dd.textContent=x;dl.append(dt,dd)}
 b.textContent=t('Închide','Close');b.onclick=()=>d.close();d.onclose=()=>d.remove();d.append(h,dl,b);document.body.append(d);d.showModal()
}
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return
 if(e.key==='?'){e.preventDefault();help();return}
 if(!vol)return
 const k=e.key.toLowerCase()
 if(['1','2','3'].includes(k)){const a=+k-1;order=[a,...[0,1,2].filter(x=>x!==a)];layout()}
 else if(k.startsWith('arrow')){const d=2-order[0];pos[d]=clamp(pos[d]+(k==='arrowup'||k==='arrowleft'?-1:1),vol.shape[d]);focus.forEach((f,i)=>{if(i!==order[0])f[d]=pos[d]});measure=null;redraw()}
 else if(k==='d'&&!$('ruler').disabled)distance()
 else if(k==='h'&&!$('roi').disabled)$('roi').onclick()
 else if(k==='s'&&!$('suv').hidden&&!$('suv').disabled)$('suv').onclick()
 else if(k==='+'||k==='=')$('zoomIn').onclick()
 else if(k==='-')$('zoomOut').onclick()
 else if(k==='c')center()
 else if(k==='escape'&&tool)setTool('')
 else return
 e.preventDefault()
})
})()
