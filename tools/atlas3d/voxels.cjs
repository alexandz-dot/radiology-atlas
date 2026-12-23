// The model as a volume: which part lies in every voxel. node voxels.cjs <atlas3d dir> <out file> <mm> x0 x1 y0 y1 z0 z1 (mm, model axes)
// Voxira's own additions to the neck and the nodal territories stay out, because neck.py and nodes.py make them from this volume.
// Output: uint16, part index + 1, slices from head to feet, rows from front to back, columns to the patient's left.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),cut=require('../../cut3d.js')
const [dir,out,...n]=process.argv.slice(2),[mm,x0,x1,y0,y1,z0,z1]=n.map(Number),B=JSON.parse(fs.readFileSync(path.join(dir,'body.json')))
const parts=Object.keys(B.files).flatMap(s=>{const b=zlib.gunzipSync(fs.readFileSync(path.join(dir,s+'.bin')));return cut.split(cut.unpack(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),B.files[s][0],B.files[s][1]),B.parts.map((p,i)=>[i,p[4],p[5]]).filter(m=>B.parts[m[0]][2]===s))}).filter(p=>{const m=B.parts[p.id];return m[2]!=='node'&&!/thyroid gland$|\(upper part\)$/.test(m[1])})
const W=Math.round((x1-x0)/mm),H=Math.round((y1-y0)/mm),D=Math.round((z1-z0)/mm),k=mm*B.grid,o=B.origin,a=new Uint16Array(W*H*D)
for(let i=0;i<D;i++)cut.section(parts,2,Math.round((z1-(i+.5)*mm)*B.grid-o[2])+.5,{W,H,x0:x0*B.grid-o[0],y0:y0*B.grid-o[1],k},a.subarray(i*W*H,(i+1)*W*H))
fs.writeFileSync(out,Buffer.from(a.buffer));console.log(D,H,W)
