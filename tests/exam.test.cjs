// Voxira · exam draw, case of the day and question metadata.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path')
const exam=require('../exam.js'),root=path.join(__dirname,'..','patho')
const index=['lung','lymphoma','psma','liver','kidney','followup'].map(id=>({...JSON.parse(fs.readFileSync(path.join(root,id,'case.json'),'utf8')),id}))
test('every question has a known skill, every case a level and a duration',()=>{
 for(const c of index){assert.ok([1,2,3].includes(c.level)&&c.minutes>0,c.id);for(const q of c.questions)assert.ok(exam.names[q.skill],c.id)}
})
test('exam draws ten different questions, none that need the CT open',()=>{
 for(let i=0;i<50;i++){const d=exam.draw(index);assert.equal(d.length,10);assert.equal(new Set(d.map(x=>x.key)).size,10);assert.ok(d.every(x=>!x.q.images))}
})
test('case of the day is stable within a day and visits every case',()=>{
 const day=n=>exam.caseOfDay(index,new Date(2026,11,20+n,9)).id
 assert.equal(day(0),exam.caseOfDay(index,new Date(2026,11,20,23)).id)
 assert.equal(new Set([0,1,2,3,4,5].map(day)).size,6)
})
test('RECIST arithmetic: thresholds and the follow-up case',()=>{
 const code=(a,b)=>exam.recist(a,b).code
 assert.deepEqual([code(100,120),code(100,119),code(20,24.5),code(100,70),code(100,71),code(100,0)],['PD','SD','SD','PR','SD','CR'])
 const c=index.find(c=>c.id==='followup'),t=c.structures.filter(s=>s.target),sum=f=>t.reduce((a,s)=>a+f(s).measures.long,0)
 const r=exam.recist(sum(s=>s),sum(s=>s.next));assert.equal(r.code,'PD');assert.equal(Math.round(r.pct),36);assert.equal(r.diff,33.8)
 assert.equal(exam.recist(0,5),null)
})
