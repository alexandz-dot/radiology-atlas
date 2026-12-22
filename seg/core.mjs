// Organ segmentation on a 6 mm grid (TotalSegmentator v2 "total", 6 mm model). Pure functions:
// used by the worker in the browser and by tools/seg/evaluate.mjs.
export const MM=6,PATCH=64,NORM={lo:-1002,hi:1584,mean:-50.48495,std:505.8199}
// key, model classes, name, colour. Kidney cyst classes count as kidney.
// Shown: structures with a median Dice of at least 0.80 against full-resolution TotalSegmentator on five CTs
// (seg/README.md). The other classes still compete for a voxel but stay hidden.
export const GROUPS=[
 ['liver',[5],['Ficat','Liver'],'#ef936f'],['spleen',[1],['Splină','Spleen'],'#bb96e7'],
 ['kidneyR',[2,24],['Rinichi drept','Right kidney'],'#5dd4c7'],['kidneyL',[3,23],['Rinichi stâng','Left kidney'],'#71bcfc'],
 ['stomach',[6],['Stomac','Stomach'],'#efa9ae'],['pancreas',[7],['Pancreas','Pancreas'],'#ffcd6c'],
 
 ['lungLU',[10],['Lob superior stâng','Left upper lobe'],'#45dec7'],['lungLL',[11],['Lob inferior stâng','Left lower lobe'],'#9c90ec'],
 ['lungRU',[12],['Lob superior drept','Right upper lobe'],'#63bafa'],['lungRM',[13],['Lob mijlociu','Middle lobe'],'#f6c373'],['lungRL',[14],['Lob inferior drept','Right lower lobe'],'#6ad394'],
 ['heart',[51,61],['Cord','Heart'],'#ee8089'],['aorta',[52],['Aortă','Aorta'],'#ff6974'],['ivc',[63],['Vena cavă inferioară','Inferior vena cava'],'#83a3ff'],['svc',[62],['Vena cavă superioară','Superior vena cava'],'#7ba8fa'],
 ['trachea',[16],['Trahee','Trachea'],'#f6cb90'],
 ['spine',[25,...Array.from({length:25},(_,i)=>26+i)],['Coloană și sacru','Spine and sacrum'],'#dcd4c1'],['cord',[79],['Măduva spinării','Spinal cord'],'#fff3a3'],
 ['hips',[77,78],['Oase coxale','Hip bones'],'#cfd8b0'],['femurs',[75,76],['Femure','Femurs'],'#b8cfa8'],
].map(([key,classes,name,color])=>({key,classes,name,color}))
// CT (display order: x to the patient's left, y to the back, z downwards) → model order (z up, y front, x right).
export function resample(vol){
 const dims=[2,1,0].map(a=>Math.max(1,Math.ceil(vol.shape[a]*vol.spacing[a]/MM))),out=new Float32Array(dims[0]*dims[1]*dims[2])
 const line=a=>{const n=dims[2-a],m=vol.shape[a],r=MM/vol.spacing[a];return Array.from({length:n},(_,i)=>{const p=Math.max(0,Math.min(m-1,(n-1-i+.5)*r-.5)),q=Math.min(Math.floor(p),m-1);return [q,Math.min(q+1,m-1),p-q]})}
 const X=line(0),Y=line(1),Z=line(2),o=vol.index([0,0,0]),[sx,sy,sz]=vol.step;let n=0
 for(const [z0,z1,fz] of Z)for(const [y0,y1,fy] of Y){
  const a=o+z0*sz+y0*sy,b=o+z0*sz+y1*sy,c=o+z1*sz+y0*sy,d=o+z1*sz+y1*sy
  for(const [x0,x1,fx] of X){
   const g=j=>vol.value(j+x0*sx)*(1-fx)+vol.value(j+x1*sx)*fx
   out[n++]=(g(a)*(1-fy)+g(b)*fy)*(1-fz)+(g(c)*(1-fy)+g(d)*fy)*fz
  }
 }
 return {data:out,dims}
}
// Slabs that hold only air (or a thin table) are not worth a pass of the network.
export function bodyBox({data,dims:[D,H,W]}){
 const c=[new Int32Array(D),new Int32Array(H),new Int32Array(W)]
 for(let z=0,n=0;z<D;z++)for(let y=0;y<H;y++)for(let x=0;x<W;x++,n++)if(data[n]>-300){c[0][z]++;c[1][y]++;c[2][x]++}
 const area=[H*W,D*W,D*H]
 return c.map((v,a)=>{const ok=i=>v[i]>area[a]*.02;let lo=0,hi=v.length-1;while(lo<hi&&!ok(lo))lo++;while(hi>lo&&!ok(hi))hi--;return [Math.max(0,lo-1),Math.min(v.length,hi+2)]})
}
// Sideways, up to 24 mm of skin per side may fall outside a single pass (slack).
const starts=([lo,hi],slack=0)=>{const n=hi-lo;if(n<=PATCH+slack)return [lo-Math.round((PATCH-n)/2)];const k=Math.ceil((n-PATCH)/(PATCH*.75));return Array.from({length:k+1},(_,i)=>lo+Math.round(i*(n-PATCH)/k))}
export function plan(grid){const b=bodyBox(grid);return starts(b[0]).flatMap(z=>starts(b[1],8).flatMap(y=>starts(b[2],8).map(x=>[z,y,x])))}
// run(Float32Array) → logits of every class for one 64³ patch.
export async function segment(grid,run,progress=()=>{},groups=GROUPS){
 const {data,dims:[D,H,W]}=grid,P=PATCH,G=groups.length+1,N=D*H*W,jobs=plan(grid)
 const sum=new Float32Array(N*G),weight=new Float32Array(N),owner=new Uint8Array(118)
 groups.forEach((g,i)=>g.classes.forEach(c=>owner[c]=i+1))
 const bell=Float32Array.from({length:P},(_,i)=>Math.exp(-.5*((i-(P-1)/2)/(P/8))**2)),norm=v=>(Math.max(NORM.lo,Math.min(NORM.hi,v))-NORM.mean)/NORM.std
 for(const [k,[z0,y0,x0]] of jobs.entries()){
  progress(k,jobs.length)
  const input=new Float32Array(P**3).fill(norm(-1024))
  const span=(o,n)=>[Math.max(0,-o),Math.min(P,n-o)],[za,zb]=span(z0,D),[ya,yb]=span(y0,H),[xa,xb]=span(x0,W)
  for(let z=za;z<zb;z++)for(let y=ya;y<yb;y++)for(let x=xa;x<xb;x++)input[(z*P+y)*P+x]=norm(data[((z+z0)*H+y+y0)*W+x+x0])
  const out=await run(input),best=new Float32Array(G),V=P**3,C=out.length/V
  for(let z=za;z<zb;z++)for(let y=ya;y<yb;y++)for(let x=xa;x<xb;x++){
   const i=(z*P+y)*P+x,j=((z+z0)*H+y+y0)*W+x+x0,w=Math.max(1e-3,bell[z]*bell[y]*bell[x]);best.fill(-1e9)
   for(let c=0;c<C;c++){const v=out[c*V+i],g=owner[c];if(v>best[g])best[g]=v}
   for(let g=0;g<G;g++)sum[j*G+g]+=best[g]*w
   weight[j]+=w
  }
 }
 for(let j=0;j<N;j++){const w=weight[j];if(w)for(let g=0;g<G;g++)sum[j*G+g]/=w;else sum[j*G]=1}
 tidy(sum,G,[D,H,W])
 return {logits:sum,groups:G,dims:[D,H,W]}
}
const argmax=(a,o,n)=>{let b=0;for(let i=1;i<n;i++)if(a[o+i]>a[o+b])b=i;return b}
// Stray islands (under 10% of the largest piece of the same organ) go back to background.
function tidy(sum,G,[D,H,W]){
 const N=D*H*W,lab=new Uint8Array(N),seen=new Uint8Array(N),parts=[];for(let j=0;j<N;j++)lab[j]=argmax(sum,j*G,G)
 for(let s=0;s<N;s++){
  if(!lab[s]||seen[s])continue
  const q=[s],l=lab[s];seen[s]=1
  for(let i=0;i<q.length;i++){const j=q[i],x=j%W,y=(j/W|0)%H,z=j/(W*H)|0
   for(const [ok,k] of [[x,j-1],[x<W-1,j+1],[y,j-W],[y<H-1,j+W],[z,j-W*H],[z<D-1,j+W*H]])if(ok&&!seen[k]&&lab[k]===l){seen[k]=1;q.push(k)}}
  parts.push([l,q])
 }
 const top={};for(const [l,q] of parts)top[l]=Math.max(top[l]||0,q.length)
 for(const [l,q] of parts)if(q.length<Math.max(3,top[l]*.1))for(const j of q)sum[j*G]=Math.max(sum[j*G],sum[j*G+l]+1)
}
// Labels at CT resolution, computed only for the plane on screen: smooth borders from the 6 mm logits.
export function sampler({logits,groups:G,dims:[D,H,W]},vol){
 const size=[W,H,D],stride=[1,W,W*H],top=new Uint8Array(D*H*W);for(let j=0;j<top.length;j++)top[j]=argmax(logits,j*G,G)
 const pos=(a,i)=>{const n=size[a],p=Math.max(0,Math.min(n-1,n-.5-(i+.5)*vol.spacing[a]/MM)),q=Math.min(Math.floor(p),Math.max(0,n-2));return [q*stride[a],n>1?stride[a]:0,p-q]}
 return {
  top,
  // u, v: screen axes; k: the axis through the plane at index n.
  plane(u,v,k,n,out){
   const U=Array.from({length:vol.shape[u]},(_,i)=>pos(u,i)),V=Array.from({length:vol.shape[v]},(_,i)=>pos(v,i)),[ko,ks,kf]=pos(k,n);let m=0
   for(const [vo,vs,vf] of V)for(const [uo,us,uf] of U){
    const o=ko+vo+uo,c=[o,o+us,o+vs,o+us+vs,o+ks,o+us+ks,o+vs+ks,o+us+vs+ks],l=top[o]
    if(c.every(j=>top[j]===l)){out[m++]=l;continue}
    const w=[(1-uf)*(1-vf)*(1-kf),uf*(1-vf)*(1-kf),(1-uf)*vf*(1-kf),uf*vf*(1-kf),(1-uf)*(1-vf)*kf,uf*(1-vf)*kf,(1-uf)*vf*kf,uf*vf*kf]
    let best=0,high=-1e9
    for(let i=0;i<8;i++){const g=top[c[i]];let s=0;for(let j=0;j<8;j++)s+=w[j]*logits[c[j]*G+g];if(s>high){high=s;best=g}}
    out[m++]=best
   }
   return out
  },
  // Organs found, with the display position of a voxel deep inside each one.
  found(){
   const list=[]
   for(let g=1;g<G;g++){
    let n=0,best=-1,score=-1e9;const mean=[0,0,0]
    for(let j=0;j<top.length;j++)if(top[j]===g){n++;mean[0]+=j%W;mean[1]+=(j/W|0)%H;mean[2]+=j/(W*H)|0}
    if(n<10)continue
    for(let a=0;a<3;a++)mean[a]/=n
    for(let j=0;j<top.length;j++)if(top[j]===g){const s=-Math.hypot(j%W-mean[0],((j/W|0)%H)-mean[1],(j/(W*H)|0)-mean[2]);if(s>score){score=s;best=j}}
    const p=[best%W,(best/W|0)%H,best/(W*H)|0]
    list.push({group:g,center:p.map((q,a)=>Math.max(0,Math.min(vol.shape[a]-1,Math.round((size[a]-q-.5)*MM/vol.spacing[a]-.5))))})
   }
   return list
  }
 }
}
