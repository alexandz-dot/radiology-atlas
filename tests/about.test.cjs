// The About page repeats facts that live elsewhere. These checks keep it from drifting.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),about=require('../about.js')
const cases=fs.readdirSync(path.join(root,'patho')).filter(d=>fs.existsSync(path.join(root,'patho',d,'case.json'))).map(d=>JSON.parse(read('patho/'+d+'/case.json')))
test('every case has its dataset, licence and data links on the About page',()=>{
 for(const c of cases){
  const row=about.datasets.find(d=>d[0]===c.source.collection);assert.ok(row,c.source.collection);assert.equal(row[1],c.source.license)
  assert.equal(row[2].includes('Citire fără indicii|Blind reading')||!c.reading,true,c.title.ro)
  for(const [,url] of c.source.links.filter(l=>/10\.7937/.test(l[1])))assert.ok(row[5].some(l=>l[1].toLowerCase()===url.toLowerCase()),url)
 }
 const used=new Set([...cases.map(c=>c.source.collection),'VAREPOP-APOLLO'/* neck ultrasound */,'BodyParts3D'/* 3D atlas */]);for(const d of about.datasets.slice(1))assert.ok(used.has(d[0]),d[0]+' is not used by any case')
})
test('blind reading answers are not given away',()=>{
 const text=JSON.stringify(about);for(const c of cases.filter(c=>c.reading)){assert.ok(!text.includes(c.source.subject));assert.ok(!text.includes(c.title.ro))}
})
test('every threshold source is listed',()=>{
 const urls=about.criteria.flatMap(g=>g[1].map(r=>r[1]))
 for(const [,u] of read('sizes.js').matchAll(/url:'(https:[^']+)'/g))assert.ok(urls.includes(u),u)
})
test('each licence has a link and every text has both languages',()=>{
 for(const d of about.datasets)assert.ok(about.LICENSES[d[1]])
 for(const [,title,who,rows] of about.outlines)for(const s of [title,who,...rows])assert.equal(s.split('|').length,2,s)
})
