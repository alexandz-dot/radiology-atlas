const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..')
test('light stylesheets match the dark ones (run: node tools/light.mjs)',async()=>{
 const {build,names}=await import('../tools/light.mjs')
 for(const n of names)assert.ok(fs.readFileSync(path.join(root,n),'utf8')===build(n),n+' is out of date')
})
test('text turns dark, surfaces turn light',async()=>{
 const {flip}=await import('../tools/light.mjs'),lum=h=>h.slice(1,7).match(/../g).reduce((s,x)=>s+parseInt(x,16),0)/3
 for(const c of ['#f4f3fc','#a19fb0','#c4adff'])assert.ok(lum(flip(c,'text'))<130,c)
 for(const c of ['#0b0b0f','#16161d','#332a49'])assert.ok(lum(flip(c,'surface'))>195,c)
})
