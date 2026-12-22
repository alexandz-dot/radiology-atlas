const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {level,slice,SIZE}=require('../beside.js'),root=path.join(__dirname,'..','patho')
test('atlas level: anchors, between them and beyond them',()=>{
 const a=[[10,100],[20,130]]
 assert.equal(level(a,10,3),100);assert.equal(level(a,15,3),115);assert.equal(level(a,20,3),130)
 assert.equal(level(a,5,3),90);assert.equal(level(a,25,3),140) // 5 slices × 3 mm = 10 atlas slices
 assert.equal(slice(a,15,3,-4),111);assert.equal(slice(a,-900,3),0);assert.equal(slice(a,900,3),SIZE[2]-1)
})
test('atlas data in every single-visit case',()=>{
 for(const id of ['lung','lymphoma','psma','liver','kidney']){
  const c=JSON.parse(fs.readFileSync(path.join(root,id,'case.json'),'utf8')),a=c.atlas,labels=c.structures.map(s=>String(s.label))
  assert.ok(a.anchors.length>=2&&a.basis.ro&&a.basis.en,id)
  a.anchors.slice(1).forEach((p,i)=>assert.ok(p[0]>a.anchors[i][0]&&p[1]>a.anchors[i][1],id))
  for(const [k,v] of Object.entries(a.ids)){assert.ok(labels.includes(k),id+k);assert.ok(v.every(n=>n>0&&n<128))}
 }
})
