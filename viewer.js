'use strict'
const $=id=>document.getElementById(id), W=288,H=224,D=543,S=W*H,planes=['ax','co','sa'],mobile=matchMedia('(max-width:850px)')
const chunks=[],lut=new Map(structures.map(s=>[s[0],s])),colors=['#64dfd3','#ffbd6d','#f69bad','#84c2ff','#bbabfa','#99de80','#ffe47b','#ed8c72']
const color=i=>colors[i%8],lang=$('lang'),t=(ro,en)=>lang.selectedIndex?en:ro,nameOf=i=>lut.get(i)?.[1+lang.selectedIndex]||'',norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const regions=[[0,77,3,90],[102,171,1,17],[192,253,2,51],[294,338,1,5],[435,480,1,21]]
const windows=[[95,40],[400,50],[1500,-500],[1800,400],[850,180]]
let smooth=true;let xyz=[144,108,55],focus=0,mode=1,axis=0,lines=false,whole=false,zoom=1,frame=0,loaded=0
const range=$('slide'),q=$('query'),win=$('windowing'),side=$('side')
const region=()=>regions.filter(r=>r[0]<=xyz[2]).length-1
const axisIndex=()=>2-axis
const active=()=>xyz[axisIndex()]
const dims=[W,H,D],titles=()=>t(['Axial','Coronal','Sagital'],['Axial','Coronal','Sagittal'])
const at=(x,y,z)=>chunks[z>>4]?.labels[(z%16)*S+y*W+x]||0
function button(parent,text,fn){let b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.append(b);return b}
function mark(b,yes){b.classList.toggle('active',yes);b.setAttribute('aria-pressed',!!yes)}
function closeList(){side.classList.remove('open');q.blur();$('viewer').inert=false}
function showList(){side.classList.add('open');$('viewer').inert=mobile.matches;q.focus();q.select()}
function jump(i){
 const s=lut.get(i);xyz=s.slice(3,6);focus=i;mode=1;zoom=1
 win.selectedIndex=(i>=25&&i<=50||i===91||i>=92||i>=69&&i<=78)?3:i===90?0:i>=10&&i<=14?2:1
 q.value='';whole=false;closeList();refresh()
}
function go(i){
 const [,z,w,id]=regions[i];xyz=lut.get(id).slice(3,6);xyz[2]=z
 if(i===0)xyz=[145,113,z]
 if(i===1)xyz=[141,101,z]
 focus=0;mode=1;zoom=1;win.selectedIndex=w;q.value='';whole=false;closeList();refresh()
}
function changePlane(i){axis=i;zoom=1;refresh()}
function step(n){let a=axisIndex();xyz[a]=Math.max(0,Math.min(dims[a]-1,Math.round(n)));refresh()}
function list(){
 const term=norm(q.value.trim()),r=$('results'),z=xyz[2],sizes=new Uint32Array(118),block=chunks[z>>4]
 if(block){for(let j=(z%16)*S,end=j+S;j<end;j++)sizes[block.labels[j]]++}
 const pool=structures.filter(([i,ro,en])=>term?norm(ro+' '+en+' '+(i===90?'encefal brain creier':i===17?'glanda tiroida':i===91?'craniu skull':i>=10&&i<=14?'plamani lung':'')).includes(term):whole||sizes[i])
 pool.sort((a,b)=>term||whole?nameOf(a[0]).localeCompare(nameOf(b[0])):sizes[b[0]]-sizes[a[0]])
 const key=[term,whole,lang.selectedIndex,focus,pool.map(v=>v[0]).join()].join('|')
 if(r.dataset.key===key)return
 r.dataset.key=key;r.replaceChildren()
 for(const [i] of pool){
  const b=button(r,'',()=>jump(i));b.innerHTML='<i style="background:'+color(i)+'"></i>'+nameOf(i)+'<span>›</span>';mark(b,i===focus)
 }
 if(!pool.length)r.textContent=!block&&!term?t('Se încarcă…','Loading…'):t('Nicio structură găsită','No structures found')
 r.scrollTop=0
}
const zoomBox=document.createElement('div');zoomBox.id='zoom'
const minus=button(zoomBox,'−',()=>{zoom=Math.max(.5,zoom-.5);refresh()})
const plus=button(zoomBox,'+',()=>{zoom=Math.min(4,zoom+.5);refresh()})
const smoothButton=button($('ax').parentNode,'',()=>{smooth=!smooth;refresh()});smoothButton.id='smooth'
function refresh(){
 const main=$(planes[axis]).parentNode
 if(zoomBox.parentNode!==main)main.append(zoomBox)
 minus.disabled=zoom<=.5;plus.disabled=zoom>=4
 minus.title=t('Micșorează','Zoom out');plus.title=t('Mărește','Zoom in')
 smoothButton.hidden=axis!==0||win.selectedIndex!==0
 smoothButton.textContent=smooth?t('Medie · 3 secțiuni','Mean · 3 slices'):t('1 secțiune','1 slice')
 mark(smoothButton,smooth)

 let r=region(),a=axisIndex(),z=xyz[2],block=chunks[z>>4]
 range.max=dims[a]-1;range.value=active()
 $('count').textContent=(active()+1)+' / '+dims[a]
 $('prev').disabled=active()===0;$('next').disabled=active()===dims[a]-1
 ;[...$('regions').children].forEach((b,i)=>mark(b,i===r))
 ;[...$('views').children].forEach((b,i)=>mark(b,i===axis))
 planes.forEach((id,i)=>{$(id).parentNode.classList.toggle('big',axis===i)})
 const sel=$('selection'),hit=at(...xyz)
 sel.innerHTML=focus?'<i style="background:'+color(focus)+'"></i>'+nameOf(focus):$('regions').children[r].textContent+' · '+t('Explorare','Explore')
 if(focus&&block&&!block.labels.subarray((z%16)*S,(z%16+1)*S).includes(focus))sel.innerHTML+=' <button id="back">↶</button>'
 if($('back'))$('back').onclick=()=>jump(focus)
 $('isolate').disabled=!focus&&!hit;$('isolate').textContent=mode===2?t('Toate','All'):t('Izolează','Isolate')
 $('mask').textContent=mode?t('Doar CT','CT only'):t('Măști','Masks')
 mark($('mask'),!mode);mark($('isolate'),mode===2);mark($('cross'),lines)
 mark($('all'),whole||!!q.value);mark($('local'),!whole&&!q.value)
 if(!mobile.matches||side.classList.contains('open'))list()
 schedule()
}
function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;planes.forEach((id,i)=>{if(!mobile.matches||i===axis)draw($(id),i)})})}
const scratch=document.createElement('canvas'),sctx=scratch.getContext('2d')
function draw(canvas,i){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
 const dpr=Math.min(2,devicePixelRatio);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr)
 const [x,y,z]=xyz,[ww,wl]=windows[win.selectedIndex],cols=i===2?H:W,rows=i?D:H
 const big=i===axis,reg=region(),span=[162,158,286,288,270][reg],cy=[98,114,118,119,122][reg]
 let scale=i?Math.min(w/cols,h/D):Math.min(w/span,h/(reg<2?150:218))
 if(big)scale*=zoom
 const u=i===2?y:x,v=i?z:y
 const ox=w/2-scale*(big&&(zoom>1||focus&&!i&&reg<2&&Math.abs(u-W/2)>65)?u+.5:i===2?H/2:W/2),oy=h/2-scale*(big&&zoom>1?v+.5:i?D/2:cy)
 canvas.layout={ox,oy,scale,cols,rows}
 scratch.width=cols;scratch.height=rows
 const im=sctx.createImageData(cols,rows),d=im.data
 for(let row=0,k=0;row<rows;row++){
  const zz=i?row:z,part=chunks[zz>>4],base=(zz%16)*S+(i===2?x:(i?y:row)*W)
  for(let col=0;col<cols;col++,k+=4){
   d[k+3]=255
   if(!part){d[k]=7;d[k+1]=15;d[k+2]=25;continue}
   const idx=base+col*(i===2?W:1),m=part.labels[idx]
   let value=part.hu[idx]
   if(!i&&smooth&&!win.selectedIndex&&z>0&&z<D-1){
    const pre=chunks[(z-1)>>4],post=chunks[(z+1)>>4],xy=row*W+col
    if(pre&&post)value=(value+pre.hu[((z-1)%16)*S+xy]+post.hu[((z+1)%16)*S+xy])/3
   }
   const g=Math.max(0,Math.min(255,128+(value-wl)*255/ww))
   d[k]=d[k+1]=d[k+2]=g
   if(!mode||!m||mode===2&&m!==focus)continue
   const c=palette[m],opacity=m===focus?.55:.23
   for(let j=0;j<3;j++)d[k+j]=g*(1-opacity)+c[j]*opacity
  }
 }
 sctx.putImageData(im,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(scratch,ox,oy,cols*scale,rows*scale)
 const X=ox+(u+.5)*scale,Y=oy+(v+.5)*scale
 if(lines||!big){ctx.strokeStyle='#62f5dbbb';ctx.beginPath();ctx.moveTo(X,0);ctx.lineTo(X,h);ctx.moveTo(0,Y);ctx.lineTo(w,Y);ctx.stroke()}
 if(focus&&at(x,y,z)===focus&&mode&&big){
  const label=nameOf(focus);ctx.font='600 13px system-ui';const width=Math.min(w-10,ctx.measureText(label).width+24),left=Math.max(5,Math.min(w-width-5,X-width/2)),top=Y>h/2?49:h-77
  ctx.strokeStyle=color(focus);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(left+width/2,top+15);ctx.stroke()
  ctx.fillStyle=color(focus);ctx.beginPath();ctx.arc(X,Y,4,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#0c1926f5';ctx.beginPath();ctx.roundRect(left,top,width,30,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(label,left+12,top+20,width-24)
 }
 ctx.font='12px system-ui';ctx.fillStyle='white';ctx.shadowColor='black';ctx.shadowBlur=3
 ctx.fillText(i===2?'A':'R',6,h/2);ctx.fillText(i===2?'P':'L',w-15,h/2)
 if(!i&&!chunks[z>>4])ctx.fillText(t('Se încarcă…','Loading…'),w/2-34,h/2)
 const part=chunks[z>>4],hu=part?.hu[(z%16)*S+y*W+x]
 canvas.parentNode.querySelector('small').textContent=big?(hu===undefined?'…':hu+' HU')+'   ·   W '+ww+'   L '+wl+'   ·   '+zoom+'×':(xyz[2-i]+1)+' / '+dims[2-i]
}
const palette=Array.from({length:118},(_,i)=>color(i).slice(1).match(/../g).slice(-3).map(v=>parseInt(v,16)))
for(const [i,id] of planes.entries()){
 const c=$(id);button(c.parentNode,'',()=>changePlane(i));c.parentNode.append(document.createElement('small'))
 let drag
 c.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,last:e.clientY,moved:false};c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{if(!drag)return
  let n=Math.trunc((e.clientY-drag.last)/7)
  if(n){drag.moved=true;drag.last+=n*7;if(axis!==i)changePlane(i);step(active()-n)}
 }
 c.onpointercancel=()=>drag=null
 c.onpointerup=e=>{
  if(!drag||drag.moved||!c.layout){drag=null;return}drag=null
  const {ox,oy,scale,cols,rows}=c.layout,u=Math.floor((e.offsetX-ox)/scale),v=Math.floor((e.offsetY-oy)/scale)
  if(u<0||u>=cols||v<0||v>=rows)return
  xyz[i===2?1:0]=u;xyz[i?2:1]=v
  focus=at(...xyz);if(!focus&&mode===2)mode=1
  refresh()
 }
 c.onwheel=e=>{e.preventDefault();if(e.ctrlKey){zoom=Math.min(4,Math.max(1,zoom-Math.sign(e.deltaY)*.5));refresh();return}
 xyz[2-i]=Math.max(0,Math.min(dims[2-i]-1,xyz[2-i]+Math.sign(e.deltaY)));refresh()}
 new ResizeObserver(schedule).observe(c)
}
function translate(){
 document.documentElement.lang=t('ro','en')
 const old=win.selectedIndex
 win.replaceChildren(...t(['Cerebrală','Țesuturi moi','Pulmonară','Osoasă','Vasculară'],['Brain','Soft tissue','Lung','Bone','Vascular']).map(x=>new Option(x,x)))
 win.selectedIndex=Math.max(0,old);win.setAttribute('aria-label',t('Fereastră CT','CT window'))
 $('regions').replaceChildren();$('views').replaceChildren()
 t(['Cap','Gât','Torace','Abdomen','Pelvis'],['Head','Neck','Chest','Abdomen','Pelvis']).forEach((v,i)=>button($('regions'),v,()=>{axis=0;go(i)}))
 titles().forEach((s,i)=>{button($('views'),s,()=>changePlane(i));$(planes[i]).parentNode.querySelector('button').textContent=s})
 for(const [id,ro,en] of [['classic','3D și module','3D & modules'],['caseInfo','s1380 · 1,5 mm','s1380 · 1.5 mm'],['local','În secțiune','On slice'],['all','Toate · 113','All · 113'],['find','Caută','Search'],['cross','Reper','Crosshair'],['edu','Doar pentru studiu','Study only'],['tip','Alege o structură din listă sau direct din imagine. Glisează vertical pentru a derula.','Select a structure here or on the image. Swipe vertically to scroll.']])$(id).textContent=t(ro,en)
 q.placeholder=t('Caută în toate regiunile…','Search all regions…')
 $('guide').textContent=t('Atinge o structură pentru a o identifica. Glisează vertical sau folosește săgețile pentru secțiuni. Fereastra cerebrală folosește opțional media a trei secțiuni axiale. Valoarea HU este cea a voxelului central. Mărirea este centrată pe punctul selectat. Butonul 3D deschide cazul separat s0050. Imaginile s1380 au fost reorientate și decupate. Etichetele sunt orientative. Fără utilizare diagnostică.','Tap a structure to identify it. Swipe vertically or use arrow keys to browse. The brain window optionally averages three axial slices. HU shows the selected voxel. Zoom is centered on your selection. 3D opens a separate case, s0050. Images from s1380 were reoriented and cropped. Labels are approximate. Not for diagnosis.')
 $('reset').title=t('Resetează regiunea','Reset region');range.setAttribute('aria-label',t('Secțiune','Slice'));progress()
}
$('local').onclick=()=>{whole=false;q.value='';refresh()};$('all').onclick=()=>{whole=true;q.value='';refresh()}
$('find').onclick=()=>{showList();refresh()};$('close').onclick=closeList
q.oninput=refresh;q.onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click()}
$('info').onclick=()=>$('help').showModal()
$('prev').onclick=()=>step(active()-1);$('next').onclick=()=>step(active()+1);range.oninput=()=>step(+range.value)
$('mask').onclick=()=>{mode=mode?0:1;refresh()}
$('isolate').onclick=()=>{focus=focus||at(...xyz);mode=mode===2?1:2;refresh()}
$('cross').onclick=()=>{lines=!lines;refresh()}
$('reset').onclick=()=>{lines=false;axis=0;go(region())}
win.onchange=refresh;lang.onchange=()=>{translate();refresh()}
document.onkeydown=e=>{
 if(e.key==='Escape')closeList()
 if($('help').open||e.target.matches('input,select'))return
 if(e.key==='/'){e.preventDefault();showList();refresh()}
 if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(active()+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1))}
}
mobile.onchange=()=>{closeList();refresh()}
function progress(){$('status').textContent=loaded===34?'s1380 · 16 bit · HU':t('Încărcare ','Loading ')+Math.round(loaded/34*100)+'%'}
async function loadBlock(i){
 const path='data/s1380-'+i+'.bin',res=await fetch(path)
 if(!res.ok)throw Error(res.status)
 const raw=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const n=S*Math.min(16,D-i*16)
 if(raw.byteLength!==n*3)throw Error('Size')
 if(crypto.subtle){
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('')
  if(hash!==hashes[i])throw Error('SHA-256')
 }
 chunks[i]={hu:new Int16Array(raw,0,n),labels:new Uint8Array(raw,n*2,n)};loaded++;progress()
 if((xyz[2]>>4)===i||loaded===34)refresh();else if(!mobile.matches||axis)schedule()
}
async function load(){
 let todo=hashes.map((_,i)=>i).filter(i=>!chunks[i])
 async function worker(){
 while(todo.length){
  const k=xyz[2]>>4;todo.sort((a,b)=>Math.abs(a-k)-Math.abs(b-k));const i=todo.shift()
  try{await loadBlock(i)}catch{try{await loadBlock(i)}catch{console.warn('Missing',i)}}
 }}
 $('retry').hidden=true
 await Promise.all([worker(),worker()])
 if(loaded<34){$('retry').hidden=false;$('status').textContent=t('Date incomplete','Incomplete data')}
}
$('retry').onclick=load
translate();go(0);load()
