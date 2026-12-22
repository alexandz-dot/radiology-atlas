'use strict'
// Orthographic software rasterizer. Position, lighting and hit testing use the same camera.
class Surface{
 constructor(canvas,select,refresh){
  this.c=canvas;this.select=select;this.refresh=refresh;this.meshes=new Map()
  this.lock=true;this.reset()
  let drag
  canvas.onpointerdown=e=>{
   drag={x:e.clientX,y:e.clientY,a:this.az,b:this.el,moved:false}
   canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
   if(!drag)return
   const x=e.clientX-drag.x,y=e.clientY-drag.y
   if(Math.abs(x)+Math.abs(y)>3)drag.moved=true
   if(drag.moved){this.az=drag.a+x*.012;this.el=clamp(drag.b+y*.012,-1.55,1.55);refresh(true)}
  }
  canvas.onpointerup=e=>{
   if(!drag)return
   if(!drag.moved&&this.pick){
    let id=this.pick[Math.floor(e.offsetY*canvas.height/canvas.clientHeight)*canvas.width+Math.floor(e.offsetX*canvas.width/canvas.clientWidth)]
    const tag=this.boxes?.find(o=>Math.abs(e.offsetX-o.x)<o.tw/2+3&&Math.abs(e.offsetY-o.y)<o.th/2+3)
    const marker=this.markers?.find(p=>Math.hypot(p.x-e.offsetX,p.y-e.offsetY)<10)
    if(marker)goStation(marker.station)
    else if(tag||id)select(tag?.p.id||id)
   }
   drag=null;refresh()
  }
  canvas.onpointercancel=()=>{drag=null;refresh()}
  canvas.onwheel=e=>{e.preventDefault();this.mag=clamp(this.mag*Math.pow(1.13,-Math.sign(e.deltaY)),.5,4);refresh()}
  canvas.ondblclick=()=>{this.reset();refresh()}
 }
 reset(){this.az=-.23;this.el=.17;this.mag=1;this.solo=false}
 async open(vol){
  this.reset();this.meshes.clear();this.cache=null;this.state='loading';this.pick=null;this.vol=vol
  // The first CT block has the bandwidth to itself.
  while(!vol.loaded&&!vol.fail.size&&vol===this.vol&&!vol.controller.signal.aborted)await new Promise(r=>setTimeout(r,60))
  let buf
  try{buf=vol.male?await Promise.all(maleData.mesh.map((hash,i)=>rawFile('male/mesh'+i+'.bin',vol.controller.signal,hash))):[await rawFile('body.mesh',vol.controller.signal)]}
  catch(e){if(vol!==this.vol)return;this.state='error';this.refresh();return}
  if(vol!==this.vol)return
  buf.forEach(data=>this.parse(data))
  this.state='ok';this.refresh()
 }
 // Adds meshes from another file of the same format, such as the Couinaud segments.
 async extra(url,vol){
  const buf=await rawFile(url,vol.controller.signal)
  while(this.state==='loading'&&vol===this.vol)await new Promise(r=>setTimeout(r,100))
  if(vol!==this.vol||this.state!=='ok')return
  this.parse(buf);this.cache=null;this.refresh()
 }
 parse(buf){
  let offset=0
  while(offset<buf.byteLength){
   const [id,n,t]=[0,4,8].map(i=>new DataView(buf).getUint32(offset+i,true));offset+=12
   const pos=new Uint16Array(buf,offset,3*n);offset+=6*n
   const norm=new Int8Array(buf,offset,4*n);offset+=4*n
   const tris=new Uint16Array(buf,offset,3*t);offset+=6*t+(n%2)*2
   const min=[],max=[],vtx=new Float32Array(4*n)
   for(let j=0;j<3;j++){
    let lo=Infinity,hi=-Infinity,s=0
    for(let i=n*j;i<n*(j+1);i++){
     s=(s+pos[i])&65535;pos[i]=s
     let v=(s>64000?s-65536:s)/64
     lo=Math.min(lo,v);hi=Math.max(hi,v)
    }
    min.push(lo);max.push(hi)
   }
   for(let i=1;i<tris.length;i++)tris[i]+=tris[i-1]
   this.meshes.set(id,{pos,norm,tris,min,max,n,vtx})
  }
 }
 render(list,pick,colors,plane,point,fast,msg){
  const c=this.c,ratio=Math.min(fast?.8:2,(fast?540:1280)/Math.max(c.clientWidth,c.clientHeight))
  if(!c.clientWidth||!c.clientHeight)return
  const w=Math.round(c.clientWidth*ratio),h=Math.round(c.clientHeight*ratio)
  if(w!==c.width||h!==c.height){c.width=w;c.height=h}
  const ctx=c.getContext('2d')
  this.project=null;this.markers=[]
  if(!list.length||this.state!=='ok'){
   this.pick=null;this.cache=null;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.scale(ratio,ratio);ctx.font='13px system-ui';ctx.fillStyle='#b8cddd';ctx.textAlign='center';ctx.fillText(msg,c.clientWidth/2,c.clientHeight/2);return
  }
  ctx.setTransform(1,0,0,1,0,0)
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(const id of list){
   let m=this.meshes.get(id);if(!m)continue
   for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],m.min[j]);hi[j]=Math.max(hi[j],m.max[j])}
  }
  // Fit the camera to the selected nodal region without modifying mesh coordinates.
  const region=window.vxWork?.fitRegion()
  if(region){
   for(let j=0;j<3;j++){
    lo[j]=(region[j]-7)*this.vol.pitch[j]
    hi[j]=(region[j]+region[j+3]+7)*this.vol.pitch[j]
   }
  }
  const center=lo.map((x,j)=>(x+hi[j])*.5),span=hi.map((x,j)=>x-lo[j])
  const a=Math.cos(this.az),b=Math.sin(this.az),d=Math.cos(this.el),e=Math.sin(this.el)
  const size=Math.max(...span),k=Math.min(w*.85/Math.max(span[0],span[1],size*.36),(h-80*ratio)*.91/Math.max(span[2],span[1],size*.44))*this.mag
  if(!(k>0))return
  this.project=xyz=>{
   const [x,y,z]=xyz.map((v,i)=>v*this.vol.pitch[i]-center[i])
   return [(w*.5+(x*a+y*b)*k)/ratio,(h*.5+(z*d-(y*a-x*b)*e)*k)/ratio]
  }
  this.ratio=ratio
  const signature=[region?.join(':'),w,h,pick,this.az,this.el,this.mag,...list].join()
  if(this.cache?.key!==signature){
  const image=ctx.createImageData(w,h),pixels=new Uint32Array(image.data.buffer)
  const depth=new Float32Array(w*h).fill(-Infinity),hit=this.pick=new Uint8Array(w*h)
  for(const id of list){
   const m=this.meshes.get(id);if(!m)continue
   const {pos:p,norm:r,n,tris:f,vtx:v}=m
   const color=parseInt(colors[id].slice(1),16),R=color>>16,G=(color>>8)&255,B=color&255
   const dim=pick&&pick!==id?.68:1
   const ramp=new Uint32Array(512)
   for(let i=0;i<512;i++){
    const t=i/300,white=Math.max(0,t-.97)*147
    ramp[i]=0xff000000|Math.min(255,R*t+white)|Math.min(255,G*t+white)<<8|Math.min(255,B*t+white)<<16
   }
   for(let i=0,o=0;i<n;i++,o+=4){
    let x=(p[i]>64000?p[i]-65536:p[i])/64-center[0],y=(p[i+n]>64000?p[i+n]-65536:p[i+n])/64-center[1],z=(p[i+2*n]>64000?p[i+2*n]-65536:p[i+2*n])/64-center[2]
    let back=y*a-x*b
    v[o]=w*.5+(x*a+y*b)*k;v[o+1]=h*.5+(z*d-back*e)*k;v[o+2]=-back*d-z*e
    const u=r[i]/126,j=r[n+i]/126,q=r[n*2+i]/126
    let rx=a*u+b*j,ry=d*q-(a*j-b*u)*e,rz=(b*u-a*j)*d-e*q
    const light=Math.max(0,-rx*.43-ry*.59+rz*.69)
    const spec=Math.max(0,-rx*.24-ry*.31+rz*.92)**23
    const rim=Math.max(0,1-Math.abs(rz))**3
    v[o+3]=dim*300*(.37+.65*light+.32*spec+.29*rim+.09*rx-.00175*r[3*n+i])
   }
   for(let i=0;i<f.length;i+=3){
    const l=4*f[i],m=4*f[i+1],n=4*f[i+2]
    const x=v[l],y=v[l+1],x1=v[m],y1=v[m+1],x2=v[n],y2=v[n+1]
    const a=x1-x,b=y1-y,c=x2-x,d=y2-y,det=a*d-c*b
    if(Math.abs(det)<.001)continue
    const xl=Math.max(0,Math.ceil(Math.min(x,x1,x2))),xr=Math.min(w-1,Math.floor(Math.max(x,x1,x2)))
    const yt=Math.max(0,Math.ceil(Math.min(y,y1,y2))),yb=Math.min(h-1,Math.floor(Math.max(y,y1,y2)))
    const du=d/det,dv=-b/det,z=v[l+2],z1=v[m+2]-z,z2=v[n+2]-z,s=v[l+3],s1=v[m+3]-s,s2=v[n+3]-s
    for(let yy=yt;yy<=yb;yy++){
     let u=((xl-x)*d-(yy-y)*c)/det,vv=((yy-y)*a-(xl-x)*b)/det
     for(let xx=xl,idx=yy*w+xx;xx<=xr;xx++,idx++,u+=du,vv+=dv){
      if(u<-.00001||vv<-.00001||u+vv>1.00001)continue
      const value=z+z1*u+z2*vv
      if(value<=depth[idx])continue
      depth[idx]=value;hit[idx]=id
      pixels[idx]=ramp[clamp((s+s1*u+s2*vv)|0,0,511)]
     }
    }
   }
  }
  if(!fast){
   // Screen-space contact shading only affects the display copy.
   const radius=Math.max(2,Math.floor(Math.min(w,h)*.019))
   const offsets=[radius,-radius,radius*w,-radius*w,radius*(w+1),radius*(w-1),-radius*(w+1),-radius*(w-1)]
   for(let p=radius*w;p<depth.length-radius*w;p++){
    if(!hit[p]||p%w<radius||p%w>=w-radius)continue
    let cover=0
    for(let j=0;j<8;j++){
     let dz=(depth[p+offsets[j]]-depth[p])*k
     if(dz>radius*.35&&dz<radius*12)cover+=Math.min(1,dz/radius-.35)
    }
    const shade=1-cover*.049
    const px=pixels[p]
    pixels[p]=0xff000000|((px&255)*shade)|(((px>>8)&255)*shade)<<8|(((px>>16)&255)*shade)<<16
   }
  }
  this.cache={key:signature,image}
  }
  ctx.putImageData(this.cache.image,0,0)
  // Registered four-corner reference rectangle in the current MPR plane.
  const axis=2-plane,level=point[axis]*this.vol.pitch[axis]
  if(this.lock&&level>=lo[axis]-2&&level<=hi[axis]+2){
   ctx.beginPath()
   for(const [x0,y0] of [[0,0],[1,0],[1,1],[0,1]]){
    const vec=center.map((v,j)=>j===axis?level-v:((j===0||axis===0&&j===1?x0:y0)-.5)*(span[j]+size*.08))
    const [x,y,z]=vec;ctx.lineTo(w*.5+(x*a+y*b)*k,h*.5+(z*d-(y*a-x*b)*e)*k)
   }
   ctx.closePath();ctx.fillStyle='#d3c3ff25';ctx.fill();ctx.lineWidth=ratio;ctx.strokeStyle='#ccbaffdf';ctx.stroke()
  }
 }
}
