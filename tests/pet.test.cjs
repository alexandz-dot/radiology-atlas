const test=require('node:test')
const assert=require('node:assert/strict')
const {decrease}=require('../pet.js')

test('SULpeak exercise requires two positive plain decimals',()=>{
 for(const bad of ['','0','0.0','-1','1x','NaN','1.12345','1e3','Infinity']){
  assert.equal(decrease([bad,'5']),null)
  assert.equal(decrease(['5',bad]),null)
 }
})
test('Both decline thresholds are inclusive, tested before display rounding',()=>{
 for(const [a,b,ok] of [['10','7',true],['10','7.0001',false],['2','1.2',true],['2','1.2001',false],['3','3',false],['2','4',false],['10','6.5',true]]){
  assert.equal(decrease([a,b]).meets,ok,a+' to '+b)
 }
})
