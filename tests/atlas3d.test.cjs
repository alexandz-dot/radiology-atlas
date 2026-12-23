// 3D atlas: the packed meshes match their list, the names are usable and the sections are anatomically where they should be.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto')
const dir=path.join(__dirname,'..','atlas3d'),cut=require('../cut3d.js'),B=JSON.parse(fs.readFileSync(path.join(dir,'body.json'),'utf8'))
const raw=Object.fromEntries(Object.keys(B.files).map(s=>[s,zlib.gunzipSync(fs.readFileSync(path.join(dir,s+'.bin')))]))
const load=s=>cut.split(cut.unpack(raw[s].buffer.slice(raw[s].byteOffset,raw[s].byteOffset+raw[s].length),B.files[s][0],B.files[s][1]),B.parts.map((p,i)=>[i,p[4],p[5]]).filter(m=>B.parts[m[0]][2]===s))
const all=Object.keys(B.files).flatMap(load),by=en=>{const i=B.parts.findIndex(p=>p[1]===en);assert.ok(i>=0,en);return all.find(p=>p.id===i)},mm=(p,k)=>[(p.lo[k]+B.origin[k])/B.grid,(p.hi[k]+B.origin[k])/B.grid]
test('browsers fetch new data when it changes: hashes in the list and in atlas3d.js',()=>{
 const sha=b=>crypto.createHash('sha256').update(b).digest('hex');for(const [s,[,,h]] of Object.entries(B.files))assert.equal(sha(raw[s]).slice(0,16),h,s)
 assert.ok(fs.readFileSync(path.join(dir,'../atlas3d.js'),'utf8').includes('body.json?h='+sha(fs.readFileSync(path.join(dir,'body.json'))).slice(0,12)+"'"),'update ?h= of body.json')
})
test('every file has the size, the counts and the parts of the list',()=>{
 for(const [s,[nv,nf]] of Object.entries(B.files)){
  assert.equal(raw[s].length,nv*6+nf*9,s);const own=B.parts.filter(p=>p[2]===s)
  assert.equal(own.reduce((a,p)=>a+p[4],0),nv,s);assert.equal(own.reduce((a,p)=>a+p[5],0),nf,s)
 }
 for(const p of all){let hi=0,lo=1e9;for(let i=p.f0*3;i<(p.f0+p.nf)*3;i++){hi=Math.max(hi,p.idx[i]);lo=Math.min(lo,p.idx[i])}assert.ok(lo>=p.v0&&hi<p.v0+p.nv,B.parts[p.id][1])}
})
test('names: both languages, no doubles, both sides of a pair',()=>{
 for(const k of [0,1]){const n=B.parts.map(p=>p[k]);assert.ok(n.every(x=>x&&x.trim()===x));assert.equal(new Set(n).size,n.length)}
 const en=new Set(B.parts.map(p=>p[1]));for(const n of ['kidney','femur','scapula','subscapularis','psoas major','internal carotid artery'])for(const s of ['Right ','Left '])assert.ok(en.has(s+n),s+n)
 assert.ok(!en.has('Liver segment IX'));for(const n of ['II','III','IV','V','VI','VII','VIII'])assert.ok(en.has('Liver segment '+n),n)
})
test('right and left, up and down, front and back',()=>{
 const mid=(n,k)=>{const [a,b]=mm(by(n),k);return (a+b)/2}
 assert.ok(mid('Right kidney',0)<0&&mid('Left kidney',0)>0);assert.ok(mid('Spleen',0)>0)
 assert.ok(mid('Right femur',2)<mid('Right kidney',2)&&mid('Right kidney',2)<mid('Right scapula',2));assert.ok(mid('Body of sternum',1)<mid('Vertebra T7',1))
 assert.ok(mid('Liver segment VII',2)>mid('Liver segment VI',2)) // VII above VI
})
test('overlapping pieces of one part are filled once, a cavity stays empty',()=>{
 const box=(a,b,flip)=>{const v=[];for(const z of [a[2],b[2]])for(const y of [a[1],b[1]])for(const x of [a[0],b[0]])v.push(x,y,z);const f=[[0,2,1],[1,2,3],[4,5,6],[5,7,6],[0,1,4],[1,5,4],[2,6,3],[3,6,7],[0,4,2],[2,4,6],[1,3,5],[3,7,5]];return [v,flip?f.map(t=>[t[0],t[2],t[1]]):f]}
 const part=list=>{const pos=[],idx=[];for(const [v,f] of list){const o=pos.length/3;pos.push(...v);for(const t of f)idx.push(...t.map(i=>i+o))}return {id:0,pos,idx,f0:0,nf:idx.length/3,lo:[0,0,0],hi:[100,100,100]}},area=l=>Math.round(cut.section([part(l)],2,50,{W:100,H:100,x0:0,y0:0,k:1}).area.get(0))
 assert.equal(area([box([0,0,0],[40,40,100]),box([20,0,0],[60,40,100])]),2400);assert.equal(area([box([0,0,0],[40,40,100]),box([10,10,0],[30,30,100],true)]),1200)
})
test('liver segments cover the liver without overlaps',()=>{
 const seg=all.filter(p=>/^Liver segment|^Caudate lobe/.test(B.parts[p.id][1])&&B.parts[p.id][2]==='digest');assert.equal(seg.length,8)
 const r=cut.section(seg,2,(1105-B.origin[2]/10)*10|0,{W:800,H:400,x0:0,y0:0,k:10});let n=0;for(const id of r.ids)if(id)n++;const sum=[...r.area.values()].reduce((a,b)=>a+b)/100;assert.ok(Math.abs(n/sum-1)<.03,n+' '+sum)
})
test('axial section at the kidneys: areas in a plausible range, nothing outside the skin',()=>{
 const z=Math.round((by('Right kidney').lo[2]+by('Right kidney').hi[2])/2),r=cut.section(all,2,z,{W:700,H:400,x0:0,y0:0,k:10}),cm2=n=>(r.area.get(by(n).id)||0)/1e4
 assert.ok(cm2('Right kidney')>12&&cm2('Right kidney')<45,String(cm2('Right kidney')));assert.ok(cm2('Skin')>450&&cm2('Skin')<1300,String(cm2('Skin')))
 let seen=0;for(const id of r.ids)if(id)seen++;assert.ok(seen/1e2<=cm2('Skin')*1.03)
})
test('thyroid and nodal stations: in place, with the text of the CT stations',()=>{
 const mid=(n,k)=>{const [a,b]=mm(by(n),k);return (a+b)/2},ml=n=>B.parts.find(p=>p[1]===n)[6]
 assert.ok(mid('Right lobe of thyroid gland',0)<mid('Trachea',0)&&mid('Left lobe of thyroid gland',0)>mid('Trachea',0));assert.ok(mid('Isthmus of thyroid gland',1)<mid('Trachea',1))
 const total=ml('Right lobe of thyroid gland')+ml('Left lobe of thyroid gland')+ml('Isthmus of thyroid gland');assert.ok(total>6&&total<25,String(total))
 const text=Object.fromEntries(fs.readFileSync(path.join(dir,'../nodes.js'),'utf8').split('\n').map(l=>l.split('|')).filter(p=>p.length===7&&/^[0-3]$/.test(p[0])).map(p=>[p[1],p])),list=B.parts.filter(p=>p[2]==='node')
 for(const p of list){const s=text[p[8]];assert.ok(s,p[1]);assert.deepEqual(B.stations[p[8]],[s[5],s[6]],p[8]);assert.ok(p[0].toLowerCase().includes(s[2].toLowerCase()),p[0])}
 for(const c of 'Ia Ib IIa IIb III IVa IVb Va Vb Vc VIa VIb 1R 1L 2R 2L 3A 3P 4R 4L 5 6 7 8 10R 10L AxI AxII AxIII IM RC CE PG HP PP HS ME PRE AC PA PC IC IE IInt OB PR MR IN'.split(' '))assert.ok(list.some(p=>p[8]===c),c)
 const z=(c,k=2)=>{const l=list.filter(p=>p[8]===c);return l.reduce((a,p)=>a+mid(p[1],k),0)/l.length}
 for(const chain of [['IIa','III','IVa','IVb'],['2R','4R','7','8','CE','PA','IC','IE','IN'],['AxIII','AxII','AxI']])for(let i=1;i<chain.length;i++)assert.ok(z(chain[i-1])>z(chain[i]),chain[i-1]+' above '+chain[i])
 assert.ok(z('5',0)>0&&z('4R',0)<z('4L',0)&&z('PC',0)<z('AC',0)&&z('AC',0)<z('PA',0));assert.ok(z('IIb',1)>z('IIa',1)&&z('3A',1)<z('2R',1)&&z('2R',1)<z('3P',1))
 for(const p of list)if(/^Right/.test(p[1]))assert.ok(mid(p[1],0)<0,p[1]);else if(/^Left/.test(p[1]))assert.ok(mid(p[1],0)>0,p[1])
})
