// Voxira · pathology case files: schema and asset presence.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path')
const root=path.join(__dirname,'..','patho'),ids=['lung','lymphoma','psma','liver','kidney','followup']
const both=o=>o&&typeof o.ro==='string'&&o.ro&&typeof o.en==='string'&&o.en
for(const id of ids)test('case '+id,()=>{
 const c=JSON.parse(fs.readFileSync(path.join(root,id,'case.json'),'utf8'))
 for(const k of ['title','subtitle','context','report','about'])assert.ok(both(c[k]),k)
 for(const f of [c.ct,c.labels])assert.ok(fs.statSync(path.join(root,id,f)).size>1000,f)
 assert.equal(c.window.length,2)
 if(c.followup){
  for(const f of [c.followup.ct,c.followup.labels])assert.ok(fs.statSync(path.join(root,id,f)).size>1000,f)
  for(const s of c.structures)assert.ok(s.next.center.length===3&&s.next.measures.long>=s.next.measures.short)
 }
 const labels=new Set()
 for(const s of c.structures){
  assert.ok(both(s.name)&&/^#[0-9a-f]{6}$/i.test(s.color)&&s.center.length===3,'structure '+s.label)
  assert.ok(!labels.has(s.label));labels.add(s.label)
  if(s.kind==='lesion')assert.ok(s.label<10&&(c.measured==='ct'&&!s.measures||s.measures.long>=s.measures.short)&&both(s.location))
  else assert.ok(s.label>10)
 }
 assert.ok(c.questions.length>=5)
 for(const q of c.questions)assert.ok(both(q.q)&&both(q.explain)&&q.options.every(both)&&q.answer>=0&&q.answer<q.options.length)
 assert.ok(c.source.license&&c.source.links.length)
 // the model report must cover its own checklist, in both languages
 const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 assert.ok(c.checklist.length>=5)
 for(const l of ['ro','en'])for(const i of c.checklist){assert.ok(both(i.label));assert.ok(i.any.some(r=>new RegExp(r,'iu').test(norm(c.report[l]))),id+' '+l+' '+i.label.en)}
})
