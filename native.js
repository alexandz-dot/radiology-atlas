'use strict'
;(()=>{
const $=id=>document.getElementById(id),one=s=>document.querySelector(s),en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a
document.documentElement.lang=en?'en':'ro'
$('back').href='./?lang='+t('ro','en')+'&hub=explore'
const status=$('state'),start=$('launch'),main=one('main'),planes=$('planes')
const langPlanes=t(['Axial','Coronal','Sagital'],['Axial','Coronal','Sagittal'])
const sources=[
 ['CT_Electrodes','0566942708ff451458d0fdb1f61c4611187bb5cc0efa516c8500f1ff3c142e57','1 × 0.898 × 0.898 mm','Seg3DData · SCI Institute, University of Utah · MIT'],
 ['CT_Philips','6b6ebf958bfe2972f27c3f8dc06bd3763eb7646186bd2e5251f37f9aa7a16971','0.961 × 0.964 × 0.963 mm','Philips Medical · NiiVue']
]
const root='https://raw.githubusercontent.com/neurolabusc/niivue-images/87579783591ae33603452ba48f1e20cc80a860f6/'
one('h1').textContent=t('CT de înaltă rezoluție','High-resolution CT')
one('#launch>p').textContent=t('Exemple externe NIfTI · 16 biți. Deschide un volum pentru a explora trei planuri sincronizate. Studiile sunt separate de atlas, fără segmentări transferate.','External 16-bit NIfTI examples. Explore a volume in three linked planes. Separate from the atlas, with no transferred segmentations.')
one('.upload span').textContent=t('Confirm că fișierul local este un CT educațional dezidentificat, fără date de pacient.','I confirm this local file is a de-identified teaching CT with no patient identifiers.')
one('.upload p').textContent=t('Doar local. NIfTI-1 .nii / .nii.gz, 3D, 16 biți, axe ortogonale aliniate, unități mm.','Local only. NIfTI-1 .nii / .nii.gz, 3D, 16 bit, axis-aligned orthogonal data in mm.')
one('summary').textContent=t('Surse și limitări','Sources and limitations')
one('details p').textContent=t('Exemple preluate la cerere de pe GitHub. Pasul este cel al grilei NIfTI și nu stabilește grosimea de achiziție. Se preferă sform, apoi qform. Verifică orientarea și calibrarea în sursă. Fără utilizare clinică.','Examples fetched on demand from GitHub. NIfTI grid spacing does not establish acquisition thickness. Uses sform, then qform. Verify orientation and calibration at source. Not for clinical use.')
$('confirm').onchange=()=>{$('file').disabled=!$('confirm').checked}
$('file').onchange=()=>{const f=$('file').files[0];if(f&&$('confirm').checked)load(f)}
$('ruler').textContent=t('Distanță','Distance');$('reset').textContent=t('Închide','Close');$('center').textContent=t('Centru','Center')
$('width').value=400;$('level').value=50
const presets=[[400,50],[1500,-500],[1800,400],[95,40]]
t(['Abdomen','Plămân','Os','Creier','Manual'],['Soft tissue','Lung','Bone','Brain','Custom']).forEach((x,i)=>$('preset').add(new Option(x,i)))
$('preset').onchange=()=>{const p=presets[+$('preset').value];if(p){$('width').value=p[0];$('level').value=p[1];redraw()}}
for(const id of ['width','level'])$(id).oninput=()=>{$('preset').value=4;redraw()}
let vol=null,pos=[],busy=false,measure=null,ruler=false,order=[0,1,2],frame=0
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
function center(){pos=vol.shape.map(n=>Math.floor(n/2));measure=null;redraw()}
function distance(){ruler=!ruler;$('ruler').setAttribute('aria-pressed',ruler);measure=null;redraw()}
$('slab').onchange=()=>{
 if(ruler)distance()
 $('ruler').disabled=+$('slab').value>0
 redraw()
}
$('ruler').onclick=distance;$('center').onclick=center
$('reset').onclick=()=>{
 if(ruler)distance()
 vol=null;measure=null;pos=[];planes.replaceChildren();main.hidden=true;start.hidden=false;status.textContent=''
 $('file').value='';$('confirm').checked=false;$('file').disabled=true;$('reset').hidden=true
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
  status.textContent=(sample?sample[0]:'NIfTI')+' · '+vol.shape.join(' × ')+' · '+vol.spacing.map(x=>+x.toFixed(4)).join(' × ')+' mm'
  start.hidden=true;main.hidden=false;$('reset').hidden=false
  one('footer').textContent=t('Doar educațional · clic pentru sincronizare · rotiță pentru secțiuni · verifică orientarea și calibrarea.','Teaching only · click to link planes · scroll to browse · verify orientation and calibration.')+(sample?' · '+sample[3]:'')
  $('width').value=400;$('level').value=50;$('preset').value=0;$('slab').value=0;$('ruler').disabled=false
  order=[0,1,2];center();layout()
 }catch(e){status.textContent=t('Nu s-a deschis · ','Could not open · ')+e.message;vol=null}
 finally{busy=false;buttons.forEach(b=>b.disabled=false);$('file').value='';$('file').disabled=!$('confirm').checked}
}
for(const src of sources){
 const b=document.createElement('button');$('examples').append(b)
 for(const [tag,text] of [['strong',src[0].replace('_',' · ')],['span',src[2]],['small',src[3]+' ↗']]){const e=document.createElement(tag);e.textContent=text;b.append(e)}
 b.onclick=()=>load(null,src)
}
function clamp(x,max){return Math.max(0,Math.min(x,max-1))}
function layout(){
 planes.replaceChildren()
 for(const a of order){
  const box=document.createElement('article')
  box.innerHTML='<canvas></canvas><div><button></button><input type="range" min="1"><span></span></div>'
  planes.append(box)
  const [canvas,b,slider]=box.querySelectorAll('canvas,button,input')
  const k=2-a,u=a===2?1:0,v=a?2:1
  b.textContent=langPlanes[a];b.onclick=()=>{order=[a,...order.filter(x=>x!==a)];layout()}
  slider.max=vol.shape[k];slider.setAttribute('aria-label',langPlanes[a])
  function move(n){pos[k]=clamp(n,vol.shape[k]);measure=null;redraw()}
  slider.oninput=()=>move(+slider.value-1)
  canvas.onwheel=e=>{e.preventDefault();move(pos[k]+Math.sign(e.deltaY))}
  function point(e){
   const {x,y,sx,sy}=canvas.map,p=pos.slice()
   p[u]=Math.floor((e.offsetX-x)/sx);p[v]=Math.floor((e.offsetY-y)/sy)
   return p.every((n,i)=>n>=0&&n<vol.shape[i])?p:null
  }
  canvas.onpointerdown=e=>{
   if(!canvas.map)return
   const p=point(e);if(!p)return
   canvas.setPointerCapture(e.pointerId)
   if(ruler)measure={a,p,q:p}
   else{pos=p;measure=null}
   redraw()
  }
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   const p=point(e);if(!p)return
   if(ruler&&measure)measure.q=p
   else if(!ruler)pos=p
   redraw()
  }
  const image=document.createElement('canvas'),W=image.width=vol.shape[u],H=image.height=vol.shape[v],ctx=image.getContext('2d')
  const frame=ctx.createImageData(W,H),pix=new Uint32Array(frame.data.buffer)
  let last=''
  box.paint=(ww,wc)=>{
   const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(2,devicePixelRatio)
   if(!w||!h)return
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
   const slab=+$('slab').value,half=Math.min(vol.shape[k],Math.floor(slab/2/vol.spacing[k]))
   const first=Math.max(-half,-pos[k]),end=Math.min(half,vol.shape[k]-1-pos[k])
   const c=canvas.getContext('2d'),key=[pos[k],ww,wc,slab].join()
   b.title=langPlanes[a]+' · '+(end-first+1)+t(' secțiuni',' slices')
   if(last!==key){
    const j=vol.index(pos)-pos[u]*vol.step[u]-pos[v]*vol.step[v]
    for(let b=0,n=0;b<H;b++)for(let a=0,ix=j+b*vol.step[v];a<W;a++,ix+=vol.step[u]){
     let value=vol.value(ix)
     if(slab)for(let step=first;step<=end;step++)value=Math.max(value,vol.value(ix+step*vol.step[k]))
     const g=Math.round(clamp((value-wc+.5)/(ww-1)*255+127.5,256))
     pix[n++]=0xff000000|g*65793
    }
    ctx.putImageData(frame,0,0);last=key
   }
   slider.value=pos[k]+1;slider.nextElementSibling.textContent=(pos[k]+1)+' / '+vol.shape[k]
   const scale=Math.min(w/W/vol.spacing[u],h/H/vol.spacing[v]),sx=scale*vol.spacing[u],sy=scale*vol.spacing[v],x=(w-W*sx)/2,y=(h-H*sy)/2
   canvas.map={x,y,sx,sy}
   c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);c.imageSmoothingQuality='high';c.drawImage(image,x,y,W*sx,H*sy)
   const X=p=>x+(p[u]+.5)*sx,Y=p=>y+(p[v]+.5)*sy
   c.strokeStyle='#94e5da99';c.beginPath();c.moveTo(X(pos),0);c.lineTo(X(pos),h);c.moveTo(0,Y(pos));c.lineTo(w,Y(pos));c.stroke()
   c.font='bold 12px system-ui';c.fillStyle='#ffde8a'
   if(measure?.a===a){
    const {p,q}=measure;c.strokeStyle='#ffde8a';c.lineWidth=2;c.beginPath();c.moveTo(X(p),Y(p));c.lineTo(X(q),Y(q));c.stroke();c.lineWidth=1
   }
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
  const mm=measure&&Math.hypot(...measure.p.map((x,j)=>(x-measure.q[j])*vol.spacing[j]))
  $('readout').textContent=(+$('slab').value?t('Voxel central · ','Center voxel · '):'')+pos.map(x=>x+1).join(' · ')+t(' · Valoare ',' · Value ')+Number(vol.value(vol.index(pos)).toFixed(2))+(measure?' · '+mm.toFixed(2)+' mm':'')
 })
}
new ResizeObserver(redraw).observe(planes)
})()
