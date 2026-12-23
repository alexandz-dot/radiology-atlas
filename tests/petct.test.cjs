// Voxira · PET next to the CT: sampling, SUV measurements, and the PET files of the cases.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib')
const {KINDS,NOTES,PSMA,notes,make,blend,under,near,level}=require('../petct.js')
const root=path.join(__dirname,'..','patho'),close=(a,b,e=1e-3)=>assert.ok(Math.abs(a-b)<=e,a+' is not '+b)
// A volume in the viewer's axes: x to left, y to posterior, z to inferior.
const volume=(shape,spacing,f)=>{
 const step=[1,shape[0],shape[0]*shape[1]],data=new Float32Array(shape[0]*shape[1]*shape[2])
 for(let z=0,n=0;z<shape[2];z++)for(let y=0;y<shape[1];y++)for(let x=0;x<shape[0];x++)data[n++]=f(x,y,z)
 return {shape,spacing,step,index:p=>p[0]+p[1]*step[1]+p[2]*step[2],value:i=>data[i]}
}
function nifti(file){
 const b=zlib.gunzipSync(fs.readFileSync(file)),f=o=>b.readFloatLE(o),dims=[42,44,46].map(o=>b.readInt16LE(o)),A=[0,1,2].map(j=>[f(280+j*16+j*4),f(280+j*16+12)])
 const n=dims[0]*dims[1]*dims[2],at=f(108),data=new Int16Array(b.buffer.slice(b.byteOffset+at,b.byteOffset+at+n*2)),slope=f(112)||1
 const s=[1,dims[0],dims[0]*dims[1]],step=A.map(([d],j)=>d>0?-s[j]:s[j]),base=step.reduce((a,v,j)=>a+(v<0?-v*(dims[j]-1):0),0)
 // RAS position of voxel 0 after the viewer's flips
 const origin=A.map(([d,o],j)=>d>0?o+d*(dims[j]-1):o)
 return {shape:dims,spacing:A.map(([d])=>Math.abs(d)),step,origin,index:p=>base+p[0]*step[0]+p[1]*step[1]+p[2]*step[2],value:i=>data[i]*slope}
}
test('sampling follows the offset and the two grids',()=>{
 const pet=volume([12,10,8],[2,2,3],(x,y,z)=>2*x+20*y+100*z),ct={shape:[14,12,6],spacing:[1,1,2.5]},off=[4,3,5],p=make(pet,ct,off)
 const want=q=>q.reduce((a,v,j)=>a+(v*ct.spacing[j]+off[j])/pet.spacing[j]*[2,20,100][j],0)
 for(const q of [[0,0,0],[3,5,2],[13,11,4]])close(p.point(q),want(q),.01)
 for(const [u,v,k] of [[0,1,2],[0,2,1],[1,2,0]]){
  const out=p.plane(u,v,k,2,2,new Float32Array(ct.shape[u]*ct.shape[v])),q=[0,0,0];q[k]=2;q[u]=4;q[v]=3
  close(out[3*ct.shape[u]+4],p.point(q),.01)
 }
 const slab=p.plane(0,1,2,1,4,new Float32Array(14*12));close(slab[3*14+4],p.point([4,3,4]),.01)
})
test('SUVmax, SUVpeak and volume in a sphere',()=>{
 const c=[15,15,10],pet=volume([31,31,21],[2,2,3],(x,y,z)=>Math.hypot((x-15)*2,(y-15)*2,(z-10)*3)<=9?10:1),p=make(pet,{shape:[31,31,21],spacing:[2,2,3]},[0,0,0])
 const s=p.sphere(c,20);close(s.max,10);close(s.peak,10);close(s.mean,10);assert.ok(Math.abs(s.volume-4/3*Math.PI*.9**3)<.35,s.volume)
 const point=make(volume([31,31,21],[2,2,3],(x,y,z)=>x===15&&y===15&&z===10?50:0),{shape:[31,31,21],spacing:[2,2,3]},[0,0,0]).sphere(c,20)
 close(point.max,50);assert.ok(point.peak<2,'a single hot voxel hardly moves SUVpeak');assert.deepEqual(point.at.map(Math.round),c)
 assert.deepEqual([0,2].map(j=>Math.round(p.ray(15,10)[j])),[15,10]);assert.equal(p.ray(-9,3),null)
})
test('fusion keeps the CT where there is no uptake; PET is inverse grey',()=>{
 const grey=0xff646464,a=new Uint32Array([grey,grey]);blend(a,[0,10],'fusion',10);assert.equal(a[0],grey);assert.notEqual(a[1],grey)
 const b=new Uint32Array(2);blend(b,[0,10],'pet',10);assert.deepEqual([...b],[0xffffffff,0xff000000])
})
test('what lies under a point',()=>{
 const k=n=>KINDS.indexOf(n),fat={hu:-80,fat:.8},soft={hu:40,fat:0},air={hu:-800,fat:0}
 assert.equal(under(true,0,fat),'lesion');assert.equal(under(false,0,fat),'fat');assert.equal(under(false,k('muscle'),fat),'fat')
 assert.equal(under(false,k('rib'),fat),'rib');assert.equal(under(false,0,soft),'soft');assert.equal(under(false,0,air),'air');assert.equal(under(false,k('lung'),air),'lung')
 const ct=volume([9,9,5],[1,1,2.5],x=>x<5?-90:50),t=near(ct,[4,4,2]);assert.equal(t.hu,-90);assert.ok(t.fat>.5&&t.fat<.8)
 assert.deepEqual([1,2.5,5,9].map(s=>level(s,{blood:2,liver:3})),[0,1,2,3])
})
test('every structure has a note in both languages',()=>{
 for(const k of [...KINDS.slice(1),'lesion','fat','soft','air']){const n=NOTES[k];assert.equal(n?.length,4,k);for(const [i,x] of n.entries())if(x||i!==1)assert.ok(x.length===2&&x.every(s=>s.length>1),k)}
})
test('PSMA notes never speak of FDG, and other tracers keep the FDG ones',()=>{
 assert.equal(notes('psma','bowel'),PSMA.bowel);assert.equal(notes(undefined,'bowel'),NOTES.bowel)
 for(const [k,n] of Object.entries(PSMA)){assert.equal(n.length,4,k);assert.ok(k in NOTES,k);assert.ok(!/FDG/.test(JSON.stringify(n)),k);for(const x of n)if(x)assert.equal(x.length,2,k)}
 // every structure labelled inside the PSMA volume has its own note
 const v=nifti(path.join(root,'psma','anatomy.nii.gz')),n=v.shape[0]*v.shape[1]*v.shape[2],seen=new Set();for(let i=0;i<n;i++)seen.add(v.value(i))
 for(const k of seen)if(k)assert.ok(KINDS[k] in PSMA,KINDS[k])
})
for(const id of ['lung','lymphoma','psma'])test('PET files of '+id,()=>{
 const dir=path.join(root,id),info=JSON.parse(fs.readFileSync(dir+'/pet.json','utf8')),[ct,lab,pet,kinds]=['ct','labels','pet','anatomy'].map(n=>nifti(path.join(dir,n+'.nii.gz')))
 assert.equal(JSON.parse(fs.readFileSync(dir+'/case.json','utf8')).pet,true)
 // the stored offset is the one the two file headers give
 pet.origin.forEach((o,j)=>close(o-ct.origin[j],info.offset[j],.01))
 assert.deepEqual(kinds.shape,pet.shape)
 // the PET covers the whole CT
 for(const j of [0,1,2])assert.ok(info.offset[j]>=0&&(ct.shape[j]-1)*ct.spacing[j]+info.offset[j]<=(pet.shape[j]-1)*pet.spacing[j]+.01,'axis '+j)
 const p=make(pet,ct,info.offset),lesion=q=>{const l=lab.value(lab.index(q));return l>0&&l<10?l:0}
 // PET and CT agree: the hottest part of each outlined lesion is far above the liver, the aorta is at blood level
 assert.ok(info.blood<=info.liver&&info.liver>1&&info.liver<(id==='psma'?8:4))
 for(const [l,s] of Object.entries(info.lesions))assert.ok(s>(id==='psma'?1:2)*info.liver,'lesion '+l)
 assert.equal(info.foci.length,6)
 for(const f of info.foci){
  assert.ok(f.at.every((n,j)=>n>=0&&n<ct.shape[j]));assert.ok(f.why.ro&&f.why.en)
  const s=p.sphere(f.at,4);close(s.max,f.suv,.06)
  if(f.is==='lesion'){assert.ok(lesion(f.at),'lesion focus '+f.at);continue}
  // a pitfall is never inside or within 5 mm of an outlined lesion
  for(let z=-2;z<=2;z++)for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++)assert.equal(lesion([f.at[0]+x,f.at[1]+y,f.at[2]+z]),0)
  // where the explanation says fat, most of the tissue is fat
  if(/densitate negativă/.test(f.why.ro))assert.ok(near(ct,f.at).fat>=.5,f.at+' fat '+near(ct,f.at).fat)
 }
 assert.ok(info.foci.some(f=>f.is==='lesion')&&info.foci.some(f=>f.is==='trap'))
 for(const l of ['ro','en'])for(const s of Object.values(info.lesions))assert.ok(info.report[l].includes('SUVmax '+(l==='ro'?String(s).replace('.',','):s)),l+' '+s)
})

// Cases that exist only for blind reading.
for(const id of ['r1','r2','r3','r4','r5','r6'])test('reading-only case '+id,()=>{
 const dir=path.join(root,id),c=JSON.parse(fs.readFileSync(dir+'/case.json','utf8')),[ct,lab]=['ct','labels'].map(n=>nifti(path.join(dir,n+'.nii.gz'))),both=o=>o?.ro&&o.en
 assert.ok(c.reading&&both(c.title)&&both(c.read)&&both(c.about)&&c.window.length===2);assert.ok(!c.questions&&!c.report,'no questions or model report')
 assert.match(c.source.license,/^CC BY [34]\.0$/);assert.ok(both(c.source.segmentation)&&both(c.source.processing)&&both(c.source.citation)&&c.source.links.some(l=>l[1].startsWith('https://doi.org/')))
 assert.deepEqual(ct.shape,lab.shape)
 // every label is described and every described lesion is in the volume, with its centre inside
 const seen=new Set(),n=ct.shape[0]*ct.shape[1]*ct.shape[2];for(let i=0;i<n;i++)seen.add(lab.value(i))
 assert.deepEqual([...seen].filter(Boolean).sort(),c.structures.map(s=>s.label).sort())
 for(const s of c.structures){assert.equal(lab.value(lab.index(s.center)),s.label);assert.ok(both(s.name)&&both(s.location)&&s.kind==='lesion'&&s.measures.long>=s.measures.short)}
 let traps=c.traps||[]
 if(c.pet){
  const info=JSON.parse(fs.readFileSync(dir+'/pet.json','utf8')),[pet,kinds]=['pet','anatomy'].map(n=>nifti(path.join(dir,n+'.nii.gz'))),p=make(pet,ct,info.offset)
  pet.origin.forEach((o,j)=>close(o-ct.origin[j],info.offset[j],.01));assert.deepEqual(kinds.shape,pet.shape)
  for(const j of [0,1,2])assert.ok(info.offset[j]>=0&&(ct.shape[j]-1)*ct.spacing[j]+info.offset[j]<=(pet.shape[j]-1)*pet.spacing[j]+.01,'axis '+j)
  assert.ok(info.blood<=info.liver&&info.liver>1&&info.liver<4);for(const [l,s] of Object.entries(info.lesions))assert.ok(s>2*info.liver,'lesion '+l)
  for(const f of info.foci)close(p.sphere(f.at,4).max,f.suv,.06);traps=[...traps,...info.foci]
 }
 for(const f of traps){
  assert.ok(both(f.why)&&f.at.every((n,j)=>n>=0&&n<ct.shape[j]))
  // an explained pitfall stays away from the outlined lesions
  for(const s of c.structures)assert.ok(Math.hypot(...f.at.map((x,j)=>(x-s.center[j])*ct.spacing[j]))>15,f.at+' near lesion '+s.label)
 }
})
