'use strict'
// Voxira · the s1380 reference atlas next to a teaching case, at the matching level.
// The level comes from anchors in case.json (tools/levels): landmarks of the organ under study, linear in between.
const vxBeside=(()=>{
// The part of each slice that holds the patient: x, y, width, height.
const CROP=[14,34,260,182]
const SIZE=[288,224,543],STEP=16,PITCH=1.5,PLANE=SIZE[0]*SIZE[1]
const level=(anchors,z,mm)=>{
 const a=anchors,n=a.length,k=mm/PITCH
 if(z<=a[0][0])return a[0][1]+(z-a[0][0])*k
 if(z>=a[n-1][0])return a[n-1][1]+(z-a[n-1][0])*k
 const i=a.findIndex(p=>p[0]>=z),[x0,y0]=a[i-1],[x1,y1]=a[i]
 return y0+(z-x0)*(y1-y0)/(x1-x0)
}
const slice=(anchors,z,mm,fine=0)=>Math.max(0,Math.min(SIZE[2]-1,Math.round(level(anchors,z,mm))+fine))
if(typeof document==='undefined')return {level,slice,SIZE}
const en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>en?b:a
const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e}
// Names, block hashes and liver segments are the ones the main atlas uses.
const script=src=>new Promise((ok,no)=>{const s=el('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Error(src))};document.head.append(s)})
let base=null
const need=()=>base||=Promise.all([typeof structures==='undefined'&&script('data.js'),typeof couinaud==='undefined'&&script('liver.js?v=35')]).catch(e=>{base=null;throw e})
async function raw(url,hash,bytes){
 const r=await fetch(url+'?h='+hash.slice(0,16));if(!r.ok)throw Error('HTTP '+r.status)
 const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),c=>c.toString(16).padStart(2,'0')).join('')
 if(data.byteLength!==bytes||sum!==hash)throw Error('SHA-256')
 return data
}
const blocks=new Map()
function block(i){
 if(!blocks.has(i)){
  const n=PLANE*Math.min(STEP,SIZE[2]-i*STEP),b={}
  b.wait=need().then(()=>raw('data/s1380-'+i+'.bin',hashes[i],n*3)).then(d=>{b.hu=new Int16Array(d,0,n);b.id=new Uint8Array(d,2*n)}).catch(e=>{blocks.delete(i);throw e})
  blocks.set(i,b)
  if(blocks.size>8)blocks.delete(blocks.keys().next().value)
 }
 return blocks.get(i)
}
let segs=null
const segments=()=>segs||=need().then(()=>{const c=couinaud.s1380,[,,,w,h,d]=c.box;return raw('couinaud/s1380.bin',c.hash,w*h*d).then(b=>{segs.box=c.box;segs.m=new Uint8Array(b)})}).catch(e=>{segs=null;throw e})
let view=null,last=null
const name=id=>id>=120?couinaud.names[id-120][+en]:structures.find(s=>s[0]===id)?.[en?2:1]||''
// parent: panel; c: the case; state: {fine, show} kept by the case viewer.
function mount(parent,c,state,redraw){
 const fig=el('figure',parent,null,'cpOther cpAtlas'),canvas=el('canvas',fig),cap=el('figcaption',fig),where=el('strong',cap),say=el('span',cap)
 canvas.width=CROP[2];canvas.height=CROP[3];canvas.setAttribute('role','img');canvas.setAttribute('aria-label',t('Atlasul de referință la nivelul corespunzător','The reference atlas at the matching level'))
 const label=el('label',fig,null,'cpFine');el('span',label,t('Ajustează nivelul','Adjust level'))
 const range=el('input',label);range.type='range';range.min=-40;range.max=40;range.value=state.fine||0
 const open=el('a',fig,t('Deschide nivelul în atlas ↗','Open this level in the atlas ↗'));open.target='_blank';open.rel='noopener'
 el('small',fig,t('Alt pacient (femeie), CT nativ: compară forma și poziția, nu densitatea sau captarea. Reper de anatomie, nu etalon de normalitate. Nivel aliniat după: ','Another patient (female), unenhanced CT: compare shape and position, not density or enhancement. An anatomy reference, not a standard of normality. Level aligned on: ')+(en?c.atlas.basis.en:c.atlas.basis.ro)+'.')
 view={canvas,where,say,open,c,state,key:'',ids:null};last=null
 const hint=t('Indică o structură ca să-i vezi numele.','Point at a structure to see its name.');say.textContent=hint
 range.oninput=()=>{state.fine=+range.value;redraw()}
 const point=e=>{if(!view?.ids)return;const x=CROP[0]+Math.floor(e.offsetX*CROP[2]/canvas.clientWidth),y=CROP[1]+Math.floor(e.offsetY*CROP[3]/canvas.clientHeight);say.textContent=name(view.ids[y*SIZE[0]+x])||hint}
 canvas.onpointermove=point;canvas.onpointerdown=point;canvas.onpointerleave=e=>{if(e.pointerType==='mouse')say.textContent=hint}
 if(last)draw(...last)
}
function draw(pos,ww,wc,mm,colors){
 last=[pos,ww,wc,mm,colors];const v=view
 if(!v?.canvas.isConnected)return
 const z=slice(v.c.atlas.anchors,pos[2],mm,v.state.fine||0),key=[z,ww,wc,v.state.show].join()
 if(key===v.key)return
 v.key=key
 const at='Atlas s1380 · axial '+(z+1),b=block(Math.floor(z/STEP)),extra=v.c.atlas.couinaud?segments():null
 v.open.href='./?lang='+t('ro','en')+'&case=s1380&at=144,112,'+z
 const paint=()=>{
  if(view!==v||v.key!==key)return
  const [W,H]=SIZE,o=z%STEP*PLANE,ids=v.ids=new Uint8Array(b.id.subarray(o,o+PLANE)),ctx=v.canvas.getContext('2d'),im=ctx.createImageData(W,H),px=new Uint32Array(im.data.buffer)
  if(extra&&segs?.m){
   const [x0,y0,z0,w,h,d]=segs.box
   if(z>=z0&&z<z0+d)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=segs.m[((z-z0)*h+y)*w+x],q=(y+y0)*W+x+x0;if(s&&ids[q]===5)ids[q]=119+s}
  }
  for(let n=0;n<PLANE;n++)px[n]=0xff000000|Math.max(0,Math.min(255,Math.round((b.hu[o+n]-wc+.5)/(ww-1)*255+127.5)))*65793
  if(v.state.show)for(let n=W;n<PLANE-W;n++){const k=ids[n];if(colors[k]&&(ids[n-1]!==k||ids[n+1]!==k||ids[n-W]!==k||ids[n+W]!==k))px[n]=0xff000000|colors[k]}
  ctx.putImageData(im,-CROP[0],-CROP[1]);v.where.textContent=at;v.canvas.dataset.z=z
 }
 if(b.hu&&(!extra||segs?.m))return paint()
 v.where.textContent=at+t(' · se încarcă…',' · loading…')
 Promise.all([b.wait,extra]).then(paint,()=>{if(view===v&&v.key===key){v.key='';v.where.textContent=t('Atlasul nu s-a încărcat. Verifică conexiunea și schimbă secțiunea.','The atlas did not load. Check the connection and change the slice.')}})
}
return {mount,draw,level,slice,SIZE}
})()
if(typeof module!=='undefined')module.exports=vxBeside
