const test=require('node:test')
const assert=require('node:assert/strict')
const rules=require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../criteria.js'),'utf8')+';vxCriteria')
test('Strict positive mm',()=>{
 for(const bad of ['0','-1','1e2','0.01',''])assert.equal(rules.numeric(bad),null)
 assert.equal(rules.numeric('7,9'),79)
})
test('Baseline solid size bins and incidental bins stay separate',()=>{
 assert.deepEqual([5.9,6,7.9,8,14.9,15].map(rules.baseline),['2','3','3','4A','4A','4B'])
 assert.deepEqual([5,6,8,9].map(n=>rules.solid(n,false)),['tiny','medium','medium','large'])
 assert.equal(rules.solid(8,true),'mediumHigh')
})
test('Station group precedence',()=>{
 assert.equal(rules.lymph(false,0,false),'N0')
 assert.equal(rules.lymph(true,0,false),'N1')
 assert.equal(rules.lymph(true,1,false),'N2a')
 assert.equal(rules.lymph(false,2,false),'N2b')
 assert.equal(rules.lymph(true,2,true),'N3')
})
test('Spleen OIS 2018 isolated laceration depth in mm',()=>{
 assert.deepEqual([9.9,10,30,30.1].map(rules.depth),['I','II','II','III'])
})
test('Renal morphology exercise does not infer a class I from insufficient data',()=>{
 assert.equal(rules.renal('thin','none'),null)
 assert.equal(rules.renal('thin','many'),'IIF')
 assert.equal(rules.renal('minimal','few'),'IIF')
 assert.equal(rules.renal('thick','many'),'III')
 assert.equal(rules.renal('nodule','none'),'IV')
})
