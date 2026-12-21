'use strict'
// Voxira · local DICOM reader for CT series, used by native.html.
// De-identification by design: only the geometry and pixel tags listed in WANT are decoded.
// Every other element (names, IDs, dates, institutions, descriptions) is stepped over unread,
// nothing is shown or stored, and the NIfTI export carries voxels and geometry only.
// Supported: uncompressed little-endian (implicit or explicit VR), one frame per file, 16-bit CT.
;(root=>{
const WANT=new Map([
 [0x00020010,'ts'],[0x00080016,'sopClass'],[0x00080060,'modality'],[0x0020000e,'series'],
 [0x00200032,'position'],[0x00200037,'orientation'],[0x00280002,'samples'],[0x00280004,'photometric'],
 [0x00280008,'frames'],[0x00280010,'rows'],[0x00280011,'cols'],[0x00280030,'spacing'],[0x00280100,'bits'],
 [0x00280101,'stored'],[0x00280103,'signed'],[0x00281052,'intercept'],[0x00281053,'slope']
])
const SHORT=new Set(['samples','rows','cols','bits','stored','signed'])
const NUMS=new Set(['position','orientation','spacing','intercept','slope','frames'])
const LONG=new Set(['OB','OD','OF','OL','OV','OW','SQ','UC','UR','UT','UN'])
const SYNTAX={'1.2.840.10008.1.2':false,'1.2.840.10008.1.2.1':true}
const PIXEL=0x7fe00010,ITEM=0xfffee000,ITEM_END=0xfffee00d,SEQ_END=0xfffee0dd,UNDEFINED=0xffffffff
const SECONDARY='1.2.840.10008.5.1.4.1.1.7'

class DicomError extends Error{constructor(code){super(code);this.code=code}}
const fail=code=>{throw new DicomError(code)}

function parse(buffer){
 const d=new DataView(buffer),n=buffer.byteLength
 let off
 if(n>=136&&d.getUint32(128,false)===0x4449434d)off=132
 else if(n>=8&&[0x0002,0x0008].includes(d.getUint16(0,true)))off=0 // raw file without preamble
 else fail('notdicom')
 const out={}
 let explicit=true,inMeta=true
 const text=(at,len)=>{let s='';for(let i=0;i<len;i++){const c=d.getUint8(at+i);if(c)s+=String.fromCharCode(c)}return s.trim()}
 function head(at,exp){
  if(at+8>n)fail('truncated')
  const tag=(d.getUint16(at,true)<<16|d.getUint16(at+2,true))>>>0
  if(tag>>>16===0xfffe)return {tag,vr:'',len:d.getUint32(at+4,true),vo:at+8}
  if(exp){
   const vr=String.fromCharCode(d.getUint8(at+4),d.getUint8(at+5))
   if(LONG.has(vr)){if(at+12>n)fail('truncated');return {tag,vr,len:d.getUint32(at+8,true),vo:at+12}}
   return {tag,vr,len:d.getUint16(at+6,true),vo:at+8}
  }
  return {tag,vr:'',len:d.getUint32(at+4,true),vo:at+8}
 }
 // Sequences of undefined length are walked only to find where they end.
 function skipSequence(at,exp,depth=0){
  if(depth>16)fail('structure')
  while(true){
   const h=head(at,exp)
   if(h.tag===SEQ_END)return h.vo
   if(h.tag!==ITEM)fail('structure')
   if(h.len!==UNDEFINED){at=h.vo+h.len;continue}
   at=h.vo
   while(true){
    const e=head(at,exp)
    if(e.tag===ITEM_END){at=e.vo;break}
    at=e.len===UNDEFINED?skipSequence(e.vo,e.vr==='UN'?false:exp,depth+1):e.vo+e.len
    if(at>n)fail('truncated')
   }
  }
 }
 while(off<n){
  let h=head(off,inMeta||explicit)
  if(inMeta&&h.tag>>>16!==0x0002){
   inMeta=false
   if(out.ts===undefined)out.ts=off===0?'1.2.840.10008.1.2':''
   if(!(out.ts in SYNTAX))fail(/^1\.2\.840\.10008\.1\.2\.(4|5)/.test(out.ts)?'compressed':'syntax')
   explicit=SYNTAX[out.ts]
   h=head(off,explicit)
  }
  if(h.tag===PIXEL){
   if(h.len===UNDEFINED)fail('compressed')
   if(h.vo+h.len>n)fail('truncated')
   out.pixel=[h.vo,h.len];break
  }
  if(h.len===UNDEFINED){off=skipSequence(h.vo,h.vr==='UN'?false:explicit);continue}
  if(h.vo+h.len>n)fail('truncated')
  const name=WANT.get(h.tag)
  if(name){
   if(SHORT.has(name))out[name]=h.len>=2?d.getUint16(h.vo,true):undefined
   else{
    const s=text(h.vo,h.len)
    out[name]=NUMS.has(name)?s.split('\\').map(Number):s
   }
  }
  off=h.vo+h.len
 }
 if(!out.pixel)fail('nopixels')
 return out
}

// Checks one parsed file. Returns a reason code or ''.
function check(h){
 if(h.modality!=='CT')return 'modality'
 if(h.sopClass===SECONDARY)return 'secondary'
 if(h.frames&&h.frames[0]>1)return 'multiframe'
 if(h.samples!==1||h.photometric!=='MONOCHROME2')return 'photometric'
 if(h.bits!==16)return 'bits'
 if(!(h.rows>=16&&h.rows<=4096&&h.cols>=16&&h.cols<=4096))return 'size'
 if(h.pixel[1]<h.rows*h.cols*2)return 'truncated'
 if(h.position?.length!==3||h.orientation?.length!==6||h.spacing?.length!==2)return 'geometry'
 if(![...h.position,...h.orientation,...h.spacing].every(Number.isFinite)||!h.spacing.every(x=>x>0.01&&x<50))return 'geometry'
 return ''
}
// Files of one series that share matrix, spacing and orientation form a group.
function groupKey(h){
 return [h.series,h.rows,h.cols,h.spacing.map(x=>x.toFixed(4)),h.orientation.map(x=>x.toFixed(3))].join('|')
}
function snap(v){
 const k=[0,1,2].reduce((a,b)=>Math.abs(v[b])>Math.abs(v[a])?b:a,0)
 const len=Math.hypot(...v)
 if(!(len>0.99&&len<1.01)||Math.abs(v[k])/len<0.9998)fail('oblique')
 const u=[0,0,0];u[k]=Math.sign(v[k]);return u
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]

// slices: [{header, buffer}] of one group. Builds a volume in display order
// (x toward patient left, y toward posterior, z toward inferior), matching native.js.
function build(slices){
 if(slices.length<3)fail('few')
 const h0=slices[0].header
 const R=snap(h0.orientation.slice(0,3)),C=snap(h0.orientation.slice(3)),N=cross(R,C)
 if(dot(R,C)!==0)fail('oblique')
 const list=slices.map(s=>({...s,at:dot(s.header.position,N)})).sort((a,b)=>a.at-b.at)
 const gaps=list.slice(1).map((s,i)=>s.at-list[i].at)
 const dz=[...gaps].sort((a,b)=>a-b)[gaps.length>>1]
 if(!(dz>0.01))fail('duplicates')
 if(gaps.some(g=>Math.abs(g-dz)>0.1*dz))fail('gaps')
 const [sr,sc]=h0.spacing
 for(const s of list){
  const p=s.header.position,q=list[0].header.position
  if(Math.abs(dot(p,R)-dot(q,R))>sc/2||Math.abs(dot(p,C)-dot(q,C))>sr/2)fail('tilt')
 }
 const cols=h0.cols,rows=h0.rows,count=list.length,plane=cols*rows
 const data=new Int16Array(plane*count)
 let clipped=0
 list.forEach((s,z)=>{
  const h=s.header,[at]=h.pixel
  const bytes=new Uint8Array(s.buffer,at,plane*2).slice()
  const raw=h.signed?new Int16Array(bytes.buffer):new Uint16Array(bytes.buffer)
  const slope=h.slope?.[0]??1,icpt=h.intercept?.[0]??0,stored=h.stored||16
  const mask=(1<<stored)-1,sign=1<<(stored-1)
  for(let i=0,o=z*plane;i<plane;i++){
   let v=raw[i]
   if(stored<16){v&=mask;if(h.signed&&v&sign)v-=mask+1}
   let hu=Math.round(v*slope+icpt)
   if(hu<-32768||hu>32767){hu=hu<0?-32768:32767;clipped++}
   data[o+i]=hu
  }
 })
 const dirs=[R,C,N],dims=[cols,rows,count],pitch=[sc,sr,dz],strides=[1,cols,plane]
 // Display axis j points along LPS axis j: +L, +P, then -S (inferior).
 const want=[1,1,-1],shape=[],spacing=[],step=[]
 for(let j=0;j<3;j++){
  const a=dirs.findIndex(v=>v[j]!==0)
  const flip=dirs[a][j]*want[j]<0
  shape.push(dims[a]);spacing.push(pitch[a]);step.push(flip?-strides[a]:strides[a])
 }
 const base=step.reduce((s,v,j)=>s+(v<0?-v*(shape[j]-1):0),0)
 return {
  shape,spacing,step,data,dims,pitch,dirs,origin:list[0].header.position,clipped,
  index:p=>base+p[0]*step[0]+p[1]*step[1]+p[2]*step[2],
  value:j=>data[j]
 }
}

// NIfTI-1 with an sform only. LPS from DICOM becomes RAS by negating x and y.
function nifti(vol){
 const head=new ArrayBuffer(352),d=new DataView(head)
 d.setInt32(0,348,true)
 const [nx,ny,nz]=vol.dims
 ;[3,nx,ny,nz,1,1,1,1].forEach((v,i)=>d.setInt16(40+i*2,v,true))
 d.setInt16(70,4,true);d.setInt16(72,16,true)
 ;[1,...vol.pitch,0,0,0,0].forEach((v,i)=>d.setFloat32(76+i*4,v,true))
 d.setFloat32(108,352,true);d.setFloat32(112,1,true);d.setFloat32(116,0,true)
 d.setUint8(123,2)
 const note='Voxira CT export: voxels and geometry only'
 for(let i=0;i<note.length;i++)d.setUint8(148+i,note.charCodeAt(i))
 d.setInt16(252,0,true);d.setInt16(254,1,true)
 const ras=[-1,-1,1]
 for(let r=0;r<3;r++){
  for(let a=0;a<3;a++)d.setFloat32(280+r*16+a*4,ras[r]*vol.dirs[a][r]*vol.pitch[a]+0,true)
  d.setFloat32(280+r*16+12,ras[r]*vol.origin[r],true)
 }
 d.setUint32(344,0x6e2b3100,false)
 return new Blob([head,vol.data])
}

root.vxDicom={parse,check,groupKey,build,nifti,DicomError}
})(typeof window==='undefined'?globalThis:window)
