const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const load=(f,n)=>vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8')+';'+n)
const s=load('sizes.js','vxSizes'),c=load('criteria.js','vxCriteria')
const name=(k,mm)=>s.rules[k].bands[s.judge(k,Math.round(mm*10)).band].split('|')[0]
const check=(k,rows)=>{for(const [mm,want] of rows)assert.equal(name(k,mm),want,k+' '+mm)}
test('Lung T by size: the upper edge belongs to the lower category',()=>check('lungT',[[10,'T1a'],[10.1,'T1b'],[20,'T1b'],[30,'T1c'],[30.1,'T2a'],[40,'T2a'],[50,'T2b'],[50.1,'T3'],[70,'T3'],[70.1,'T4']]))
test('Kidney and pancreas T by size',()=>{
 check('kidneyT',[[40,'T1a'],[40.1,'T1b'],[70,'T1b'],[70.1,'T2a'],[100,'T2a'],[100.1,'T2b']])
 check('renalR',[[40,'1 punct'],[69.9,'2 puncte'],[70,'3 puncte']])
 check('pancreasT',[[20,'T1'],[20.1,'T2'],[40,'T2'],[40.1,'T3']])
})
test('RECIST and Lugano edges differ in which side they include',()=>{
 check('recistNode',[[9.9,'Nepatologic'],[10,'Patologic, non-țintă'],[14.9,'Patologic, non-țintă'],[15,'Poate fi țintă']])
 check('recist',[[9.9,'Nemăsurabilă'],[10,'Măsurabilă']])
 check('luganoNode',[[15,'Nemăsurabil'],[15.1,'Măsurabil']])
 check('luganoExtra',[[10,'Nemăsurabilă'],[10.1,'Măsurabilă']])
 check('luganoBulk',[[99.9,'Sub pragul de mărime'],[100,'Bulky']])
})
test('Nodule and liver bands agree with the interactive exercises',()=>{
 for(let n=10;n<=300;n++){
  assert.equal(name('lungrads',n/10),c.baseline(n/10))
  assert.equal({tiny:'Mic',medium:'Intermediar',large:'Mare'}[c.solid(Math.round(n/10),false)],name('fleischner',n/10),String(n))
 }
 check('lirads',[[9.9,'LR-5 exclus'],[10,'LR-5 posibil'],[20,'LR-5 posibil, contează și capsula']])
})
test('Every rule is reachable, complete and bilingual',()=>{
 const used=new Set(Object.values(s.kinds).flatMap(k=>k[1].split(' ')))
 assert.deepEqual([...used].sort(),Object.keys(s.rules).sort())
 for(const r of Object.values(s.rules)){
  assert.equal(r.bands.length,r.edges.length+1)
  for(const x of [r.name,r.note].filter(Boolean))assert.equal(x.split('|').length,2)
  for(let i=1;i<r.edges.length;i++)assert.ok(r.edges[i][1]>r.edges[i-1][1])
 }
})
test('Ranges and near-threshold warning',()=>{
 assert.equal(s.range(s.rules.renalR,1,0),'> 40 și < 70')
 assert.equal(s.range(s.rules.lungT,6,1),'> 70')
 assert.equal(s.judge('recistNode',141).near,150);assert.equal(s.judge('recistNode',130).near,null)
 assert.equal(s.parse('7,9'),79);assert.equal(s.parse('0'),null);assert.equal(s.parse('1e2'),null)
})
