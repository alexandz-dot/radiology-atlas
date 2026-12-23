'use strict'
// Voxira · Atlas 3D: reads the packed meshes and draws the flat section of the body at any level.
// Used by atlas3d.js and by the tests; needs nothing from the page.
;(root=>{
// tools/atlas3d/build.py: differences between vertices, zigzag, x then y then z, low bytes before high bytes; then the triangles.
function unpack(buf,nv,nf){
 const b=new Uint8Array(buf),n=nv*3,pos=new Uint16Array(n),idx=new Uint32Array(nf*3)
 if(b.length!==n*2+nf*9)throw Error('mesh size')
 for(let k=0;k<3;k++){let s=0;for(let i=0;i<nv;i++){const o=k*nv+i,z=b[o]|b[o+n]<<8;s+=z>>>1^-(z&1);pos[i*3+k]=s}}
 const p=n*2,m=nf*3;let s=0;for(let i=0;i<m;i++){const z=b[p+i]|b[p+m+i]<<8|b[p+2*m+i]<<16;s+=z>>>1^-(z&1);idx[i]=s}
 return {pos,idx}
}
// The parts of one system share one pair of arrays. part: {id,pos,idx,v0,f0,nf,lo,hi} with lo and hi the box in grid steps.
function split(raw,metas){
 let v0=0,f0=0
 return metas.map(([id,nv,nf])=>{const {pos,idx}=raw,lo=[65535,65535,65535],hi=[0,0,0]
  for(let i=v0*3;i<(v0+nv)*3;i+=3)for(let k=0;k<3;k++){const a=pos[i+k];if(a<lo[k])lo[k]=a;if(a>hi[k])hi[k]=a}
  for(let i=f0*3;i<(f0+nf)*3;i++)idx[i]+=v0
  const p={id,pos,idx,v0,nv,f0,nf,lo,hi};v0+=nv;f0+=nf;return p})
}
// The triangles face outwards, so the crossings of a row are counted with their direction: two overlapping pieces of one part do not cancel out.
const inside=(r,fn)=>{let w=0;for(let i=0;i+1<r.length;i++){w+=r[i][1];if(w)fn(r[i][0],r[i+1][0])}}
// Section with the plane axis=level. view: {W,H,x0,y0,k}: canvas pixel → grid step = x0+x*k, y0+y*k.
// Image axes: axial x→patient's left, y→back; coronal x→patient's left, y→feet; sagittal x→back, y→feet.
const AXES={2:[0,1,1],1:[0,2,-1],0:[1,2,-1]}
function section(parts,axis,level,{W,H,x0,y0,k},out=new Uint16Array(W*H)){
 out.fill(0);const [a,b,sy]=AXES[axis],layers=[]
 for(const p of parts){
  if(level<=p.lo[axis]||level>=p.hi[axis])continue
  const rows=[],{pos,idx}=p;let n=0
  for(let i=p.f0*3,e=i+p.nf*3;i<e;i+=3){
   const A=idx[i]*3,B=idx[i+1]*3,C=idx[i+2]*3,l=level,u=pos[A+axis]>l,v=pos[B+axis]>l,w=pos[C+axis]>l
   if(u===v&&v===w)continue
   const one=u!==v&&u!==w?A:v!==u&&v!==w?B:C,q=one===A?[B,C]:one===B?[C,A]:[A,B],pt=o=>{const t=(l-pos[one+axis])/(pos[o+axis]-pos[one+axis]);return [((pos[one+a]+(pos[o+a]-pos[one+a])*t)-x0)/k,((pos[one+b]+(pos[o+b]-pos[one+b])*t)*sy-y0)/k]}
   let [x1,y1]=pt(q[0]),[x2,y2]=pt(q[1]),d=pos[one+axis]>l?1:-1;if(y1>y2){[x1,y1,x2,y2]=[x2,y2,x1,y1];d=-d}
   for(let y=Math.max(0,Math.ceil(y1-.5));y<H&&y+.5<y2;y++){(rows[y]||=[]).push([x1+(y+.5-y1)/(y2-y1)*(x2-x1),d]);n++}
  }
  if(!n)continue
  let area=0;rows.forEach(r=>{r.sort((p,q)=>p[0]-q[0]);inside(r,(a,b)=>area+=b-a)});layers.push({p,rows,area})
 }
 layers.sort((p,q)=>q.area-p.area) // the smaller structure lies on top
 for(const {p,rows} of layers)rows.forEach((r,y)=>inside(r,(a,b)=>{const s=Math.max(0,Math.round(a)),e=Math.min(W,Math.max(s+1,Math.round(b)));for(let x=s;x<e;x++)out[y*W+x]=p.id+1}))
 return {ids:out,area:new Map(layers.map(l=>[l.p.id,l.area*k*k]))}
}
root.vxCut={unpack,split,section,AXES}
if(typeof module!=='undefined')module.exports=root.vxCut
})(globalThis)
