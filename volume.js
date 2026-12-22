'use strict'
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), $=id=>document.getElementById(id)
const rawFile=async(url,signal,hash)=>{
 // 5.1: the hash in the query names this exact content, so the service worker may keep it offline.
 const r=await fetch(hash?url+'?h='+hash.slice(0,16):url,{signal})
 if(!r.ok)throw Error('HTTP '+r.status)
 const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(hash&&crypto.subtle){
  const digest=await crypto.subtle.digest('SHA-256',data)
  if(Array.from(new Uint8Array(digest),c=>c.toString(16).padStart(2,'0')).join('')!==hash)throw Error('SHA-256')
 }
 return data
}
class Volume{
 constructor(isMale=false){
  this.male=isMale
  this.size=isMale?maleData.size:[288,224,543];this.pitch=[1.5,1.5,1.5]
  this.step=isMale?maleData.step:16;this.chunkSize=this.size[0]*this.size[1];this.hash=isMale?maleData.hashes:hashes
  this.blocks=[];this.loaded=0;this.full=false;this.want=new Set();this.controller=new AbortController();this.fail=new Set()
  this.liver=5;this.parcels={};this.parcelLoad={};this.useParcels=new Set();this.regions={};this.regionLoad={}
 }
 // Estimated nodal territories: one label box per map, fetched the first time the map opens.
 loadRegions(name){
  const info=nodeRegions[name]
  if(this.male||!info)return null
  return this.regionLoad[name]||=rawFile('regions/s1380-'+name+'.bin',this.controller.signal,info.hash).then(data=>{
   const [,,,w,h,d]=info.box
   if(data.byteLength!==w*h*d)throw Error('Region size')
   this.regions[name]={box:info.box,m:new Uint8Array(data)}
  })
 }
 // A frame with the same layout as slice() whose mask holds region labels (1-based codes).
 regionSlice(name,axis,idx){
  const r=this.regions[name];if(!r)return null
  const [W,,D]=this.size,H=this.size[1],[x0,y0,z0,bw,bh,bd]=r.box
  const w=axis===2?H:W,h=axis?D:H,mask=new Uint8Array(w*h),sizes=new Uint32Array(256)
  for(let y=0,p=0;y<h;y++){
   const z=(axis?y:idx)-z0
   if(z<0||z>=bd){p+=w;continue}
   for(let x=0;x<w;x++,p++){
    const vx=(axis===2?idx:x)-x0,vy=(axis===2?x:axis?idx:y)-y0
    if(vx<0||vy<0||vx>=bw||vy>=bh)continue
    const k=r.m[(z*bh+vy)*bw+vx];mask[p]=k;sizes[k]++
   }
  }
  return {w,h,mask,sizes,missing:new Uint8Array(h),reformat:!!axis}
 }
 // Segments (Couinaud, bronchopulmonary) live in separate label boxes and replace their parent organ while shown.
 // A parcel: {box, m, base, parents}; voxel value k becomes id base+k.
 parcelFor(id){
  for(const k of this.useParcels){const p=this.parcels[k];if(p&&p.parents.includes(id))return p}
  return null
 }
 segment(x,y,z,p){
  if(!p)return 0
  const [x0,y0,z0,w,h,d]=p.box;x-=x0;y-=y0;z-=z0
  if(x<0||y<0||z<0||x>=w||y>=h||z>=d)return 0
  const k=p.m[(z*h+y)*w+x];return k?p.base+k:0
 }
 loadParcel(key,url,info,base,parents){
  return this.parcelLoad[key]||=rawFile(url,this.controller.signal,info.hash).then(data=>{
   const [,,,w,h,d]=info.box
   if(data.byteLength!==w*h*d)throw Error('Segment size')
   this.parcels[key]={box:info.box,m:new Uint8Array(data),base,parents}
  })
 }
 sample(x,y,z){
  const [w,h,d]=this.size
  if(x<0||y<0||z<0||x>=w||y>=h||z>=d)return null
  const b=this.blocks[Math.floor(z/this.step)]
  if(!b)return null
  const p=z%this.step*this.chunkSize+y*w+x
  let id=b.m[p]
  if(this.useParcels.size)id=this.segment(x,y,z,this.parcelFor(id))||id
  return {hu:b.hu[p],padding:false,id}
 }
 async block(i){
  const {size:[w,h,d],step}=this,n=w*h*Math.min(step,d-i*step)
  const data=await rawFile(this.male?'male/'+i+'.bin':'data/s1380-'+i+'.bin',this.controller.signal,this.hash[i])
  if(data.byteLength!==n*3)throw Error('Block size')
  const m=new Uint8Array(data,2*n)
  const hu=new Int16Array(data,0,n)
  this.blocks[i]={hu,m};this.loaded++
 }
 // 5.3: only the blocks around the current slice are downloaded; `full` asks for the whole volume
 // (coronal and sagittal planes, the offline copy); `want` names single blocks (the anatomy quiz).
 near(z){const c=Math.floor(z/this.step),r=Math.ceil(24/this.step);return this.hash.map((_,i)=>i).filter(i=>Math.abs(i-c)<=r)}
 ready(z){return this.full?this.loaded===this.hash.length:[...this.near(z),...this.want].every(i=>this.blocks[i])}
 async run(target,update){
  if(this.busy)return
  this.busy=true;this.fail.clear()
  const pending=this.hash.map((_,i)=>i).filter(i=>!this.blocks[i]),wanted=i=>this.full||this.want.has(i)||this.near(target()).includes(i)
  const worker=async()=>{
   while(pending.length&&!this.controller.signal.aborted){
    const center=Math.floor(target()/this.step)
    pending.sort((a,b)=>Math.abs(a-center)-Math.abs(b-center))
    const at=pending.findIndex(wanted)
    if(at<0)return
    const [i]=pending.splice(at,1)
    try{await this.block(i)}catch(e){
     if(this.controller.signal.aborted)return
     try{await this.block(i)}catch(e){this.fail.add(i)}
    }
    if(!this.controller.signal.aborted)update(i)
   }
  }
  // 5.1: the block under the current slice downloads alone, so the first image does not share bandwidth.
  if(pending.length&&!this.controller.signal.aborted&&!this.blocks[Math.floor(target()/this.step)]){
   const center=Math.floor(target()/this.step)
   pending.sort((a,b)=>Math.abs(a-center)-Math.abs(b-center))
   const i=pending.shift()
   try{await this.block(i)}catch(e){if(!this.controller.signal.aborted)pending.push(i)}
   if(!this.controller.signal.aborted&&this.blocks[i])update(i)
  }
  await Promise.all([worker(),worker(),worker()])
  this.busy=false;if(!this.controller.signal.aborted)update(-1)
 }
 // Planes are given in radiological order. Screen axes follow physical voxel spacing.
 slice(axis,idx,ww,wc){
  const {size:[W,H,D],step,blocks}=this,owner=[]
  for(const k of this.useParcels){const p=this.parcels[k];if(p)p.parents.forEach(i=>owner[i]=p)}
  const w=axis===2?H:W,h=axis?D:H,buf=document.createElement('canvas')
  buf.width=w;buf.height=h
  const ctx=buf.getContext('2d'),im=ctx.createImageData(w,h),pixels=new Uint32Array(im.data.buffer)
  const input=new Int16Array(w*h),mask=new Uint8Array(w*h),sizes=new Uint32Array(256),missing=new Uint8Array(h)
  const factor=255/(ww-1),lo=wc-.5-(ww-1)/2
  for(let y=0,p=0;y<h;y++){
   const z=axis?y:idx,b=blocks[Math.floor(z/step)]
   if(!b){pixels.fill(0xff130f0a,p,p+w);missing[y]=1;p+=w;continue}
   let q=(z%step)*W*H+(axis===2?idx:(axis?idx:y)*W),stride=axis===2?W:1
   const {hu,m}=b
   for(let x=0;x<w;x++,q+=stride,p++){
    input[p]=hu[q]
    const g=Math.max(0,Math.min(255,((hu[q]-lo)*factor+.5)|0))
    pixels[p]=0xff000000|g*65793
    let id=m[q]
    if(owner[id])id=this.segment(axis===2?idx:x,axis===2?x:axis?idx:y,z,owner[id])||id
    mask[p]=id;sizes[id]++
   }
  }
  ctx.putImageData(im,0,0)
  return {w,h,input,buf,mask,sizes,missing}
 }
}
// Follow the exterior of each voxel cell, then smooth the display path only.
// Picking and measurements always refer to the unmodified label and HU buffers.
function contours(frame,enabled){
 const {w,h,mask,missing}=frame
 const edges=new Map(),sw=w+1
 function add(id,u,v){
  let g=edges.get(id)
  if(!g)edges.set(id,g=new Map())
  const prev=g.get(u)
  if(prev!==undefined)g.set(u,[prev,v]);else g.set(u,v)
 }
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p++){
  const id=mask[p];if(!id||!enabled[id])continue
  const k=p+y
  if(!y||mask[p-w]!==id)add(id,k,k+1)
  if(x===w-1||mask[p+1]!==id)add(id,k+1,k+1+sw)
  if(y===h-1||mask[p+w]!==id)add(id,k+1+sw,k+sw)
  if(!x||mask[p-1]!==id)add(id,k+sw,k)
 }
 const paths=new Map()
 for(const [id,g] of edges){
  const path=new Path2D()
  let anchor=null,best=0
  for(const start of g.keys()){
   let u=start,points=[]
   do{
    const v=g.get(u)
    if(v===undefined)break
    points.push([u%sw,Math.floor(u/sw)])
    if(Array.isArray(v)){u=v[0];g.set(points.at(-1)[1]*sw+points.at(-1)[0],v[1])}
    else{g.delete(u);u=v}
   }while(u!==start)
   const n=points.length
   if(n<4)continue
   let smooth=points.map(([x,y],j)=>{
    let a=points[(j+n-1)%n],b=points[(j+1)%n]
    return [.5*x+.25*(a[0]+b[0]),.5*y+.25*(a[1]+b[1])]
   })
   if(n>=25){
    for(let k=0;k<(frame.reformat?6:2);k++){
     smooth=smooth.map(([x,y],j)=>{
      const a=smooth[(j+n-1)%n],b=smooth[(j+1)%n]
      return [.5*x+.25*(a[0]+b[0]),.5*y+.25*(a[1]+b[1])]
     })
    }
   }
   const mid=(j,d)=>(smooth[j][d]+smooth[(j+1)%n][d])*.5
   path.moveTo(mid(n-1,0),mid(n-1,1))
   let cx=0,cy=0
   for(let j=0;j<n;j++){
    const [x,y]=smooth[j];cx+=x;cy+=y;path.quadraticCurveTo(x,y,mid(j,0),mid(j,1))
   }
   path.closePath()
   // Anchor in the largest connected region, biased toward its interior.
   if(n>best){
    cx/=n;cy/=n
    let dist=Infinity
    for(let r=0;r<=Math.min(w,h);r++){
     for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
      if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue
      const x=Math.floor(cx)+dx,y=Math.floor(cy)+dy,p=y*w+x
      if(x<0||y<0||x>=w||y>=h||mask[p]!==id)continue
      let d=dx*dx+dy*dy
      for(const s of [1,3,6,9])if(mask[p+s]!==id||mask[p-s]!==id||mask[p+s*w]!==id||mask[p-s*w]!==id)d+=40
      if(d<dist){dist=d;anchor=[x+.5,y+.5]}
     }
     if(r*r>dist||r>=48)break
    }
    best=n
   }
  }
  paths.set(id,{path,anchor})
 }
 return paths
}
// Separable cubic reconstruction in HU for magnified views. Clamp to local
// sample bounds and window last. Never fabricate missing chunks.
function detail(f,fx,fy,ww,wc){
 const key=fx+'x'+fy
 if(f.detail?.key===key)return f.detail.buf
 const {w,h,input}=f,W=w*fx,H=h*fy
 const buf=document.createElement('canvas');buf.width=W;buf.height=H
 const ctx=buf.getContext('2d'),im=ctx.createImageData(W,H),dst=new Uint32Array(im.data.buffer)
 const tmp=new Float32Array(W*h),factor=255/(ww-1),lo=wc-.5-(ww-1)/2
 function cubic(a,b,c,d,t){
  const v=b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
  return clamp(v,Math.min(b,c),Math.max(b,c))
 }
 for(let x=0;x<W;x++){
  const u=(x+.5)/fx-.5,i=Math.floor(u),t=u-i
  const a=clamp(i-1,0,w-1),b=clamp(i,0,w-1),c=clamp(i+1,0,w-1),d=clamp(i+2,0,w-1)
  for(let j=0,p=0;j<h;j++,p+=w)tmp[j*W+x]=cubic(input[p+a],input[p+b],input[p+c],input[p+d],t)
 }
 for(let y=0,p=0;y<H;y++){
  const v=(y+.5)/fy-.5,i=Math.floor(v),t=v-i
  const a=clamp(i-1,0,h-1)*W,b=clamp(i,0,h-1)*W,c=clamp(i+1,0,h-1)*W,d=clamp(i+2,0,h-1)*W
  for(let x=0;x<W;x++,p++){
   const val=cubic(tmp[x+a],tmp[x+b],tmp[x+c],tmp[x+d],t)
   const g=clamp(((val-lo)*factor+.5)|0,0,255)
   dst[p]=0xff000000|g*65793
  }
 }
 ctx.putImageData(im,0,0);f.detail={key,buf};return buf
}
