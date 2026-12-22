const test=require('node:test'),assert=require('node:assert/strict')
const {quizNotes,quizRegions,quizFacts}=require('../quiz.js')
test('anatomy quiz: every structure has plausible wrong answers and both explanations',()=>{
 assert.equal(quizRegions.length,5)
 for(const ids of quizRegions){assert.ok(ids.length>=2);assert.equal(new Set(ids).size,ids.length)}
 for(const [id,n] of Object.entries(quizNotes)){
  assert.equal(new Set(n.near).size,3,id);assert.ok(!n.near.includes(+id),id)
  assert.ok(n.near.every(x=>x>0&&x<118),id);assert.ok(n.why.length===2&&n.why.every(t=>t.length>40),id)
 }
})
test('anatomy quiz: reasoning questions have unique keys and four different options',()=>{
 for(const [r,list] of quizFacts.entries()){
  assert.equal(new Set(list.map(f=>f.key)).size,list.length)
  for(const f of list){
   assert.match(f.key,/^[a-z]\w*$/) // never a number: numbers are structures in the review list
   for(const l of [0,1])assert.equal(new Set(f.options.map(o=>o[l])).size,4,r+f.key)
   assert.ok(f.q.every(Boolean)&&f.why.every(t=>t.length>40),f.key)
  }
 }
})
test('spaced review: misses return, early right answers do not advance, prefixes separate the lists',()=>{
 const store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v)}
 const exam=require('../exam.js'),read=()=>JSON.parse(store['voxira.review.v1']),day=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)
 exam.schedule('atlas:2:st7',true);assert.equal(store['voxira.review.v1'],undefined)
 exam.schedule('atlas:2:st7',false);assert.deepEqual(read()['atlas:2:st7'],{box:0,due:day+1});assert.deepEqual(exam.due(),[])
 exam.schedule('atlas:2:st7',true);assert.equal(read()['atlas:2:st7'].box,0)
 store['voxira.review.v1']=JSON.stringify({'atlas:2:st7':{box:0,due:day},'lung:1':{box:3,due:day}})
 assert.deepEqual(exam.due('atlas:'),['atlas:2:st7']);assert.equal(exam.due().length,2)
 exam.schedule('atlas:2:st7',true);assert.deepEqual(read()['atlas:2:st7'],{box:1,due:day+3})
 exam.schedule('lung:1',true);assert.equal(read()['lung:1'],undefined)
 store['voxira.local.off']='1';exam.schedule('lung:1',false);assert.equal(read()['lung:1'],undefined)
 delete globalThis.localStorage
})
