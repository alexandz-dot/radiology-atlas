// 3D atlas: opens, finds a structure, cuts the body, asks questions.
const {devices}=require('@playwright/test'),{test,expect,accessible,fits}=require('./base.cjs')
const {defaultBrowserType,...phone}=devices['iPhone 13']
const open=async(page,q='')=>{await page.goto('atlas3d.html'+q);await expect(page.locator('body')).toHaveAttribute('data-ready','all',{timeout:60000})}
// How many different colours the flat section shows.
const colours=page=>page.evaluate(()=>{const c=document.getElementById('cut'),d=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer);return new Set(d).size})
const sum=page=>page.evaluate(()=>{const c=document.getElementById('cut'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i];return s})
for(const [name,o] of [['desktop',{}],['phone',phone]])test.describe(name,()=>{test.use(o);test('opens, section and quiz fit and are accessible',async({page})=>{
 await open(page);await fits(page);await accessible(page,'3D atlas');expect(await page.evaluate(()=>vxAtlas3d.frames)).toBeGreaterThan(0)
 await page.getByRole('button',{name:'Secțiune',exact:true}).click();await expect.poll(()=>colours(page)).toBeGreaterThan(8);await fits(page);await accessible(page,'section')
 await page.getByRole('button',{name:'Test',exact:true}).click();await expect(page.locator('.a3Opts button')).toHaveCount(4);await fits(page);await accessible(page,'quiz')
})})
test('light theme in English',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('voxira.view.v1','{"light":true}'));await open(page,'?lang=en&s=Right%20kidney');await expect(page.locator('#a3Say h2')).toHaveText('Right kidney');await accessible(page,'3D atlas in light')
})
test('search without diacritics, structure card, hide and section at that place',async({page})=>{
 await open(page);await page.locator('#a3Query').fill('rinichi drept');await page.locator('#a3Hits button').first().click();await expect(page.locator('#a3Say h2')).toHaveText('Rinichi drept')
 await page.getByRole('button',{name:'Izolează'}).click();await expect(page.getByRole('button',{name:'Izolează'})).toHaveAttribute('aria-pressed','true')
 await page.getByRole('button',{name:'Secțiune aici'}).click();await expect(page.locator('#a3CutCap')).toHaveText(/^Axial · nivel (T12|L[1-3])$/)
 const before=await sum(page);await page.locator('#a3Level input').press('ArrowUp');await expect.poll(()=>sum(page)).not.toBe(before)
 await page.getByRole('button',{name:'Ca pe CT'}).click();await page.getByRole('button',{name:'Coronal'}).click();await expect(page.locator('#a3CutCap')).toHaveText('Coronal')
})
test('a whole organ from several parts, then one of them from the section',async({page})=>{
 await open(page);for(const [,name,n] of await page.evaluate(()=>vxAtlas3d.wholes))expect(n,name).toBeGreaterThan(1)
 await page.locator('#a3Query').fill('ficat');await page.locator('#a3Hits button').first().click();await expect(page.locator('#a3Say h2')).toHaveText('Ficat');await expect(page.locator('#a3Say')).toContainText('8 structuri')
 await page.getByRole('button',{name:'Secțiune aici'}).click();await expect.poll(()=>colours(page)).toBeGreaterThan(8)
 const b=await page.locator('#cut').boundingBox();await page.mouse.click(b.x+b.width*.36,b.y+b.height*.45);await expect(page.locator('#a3Say h2')).toHaveText(/^Segment hepatic/)
})
test('quiz: a right answer is kept, a wrong one shows the right one',async({page})=>{
 await open(page,'?mode=quiz');let q=await page.evaluate(()=>vxAtlas3d.quiz);await page.getByRole('button',{name:q.answer,exact:true}).click();await expect(page.locator('#a3Say .ok').last()).toHaveText('Corect.')
 await page.getByRole('button',{name:'Următoarea'}).click();q=await page.evaluate(()=>vxAtlas3d.quiz);await page.getByRole('button',{name:q.options.find(o=>o!==q.answer),exact:true}).click();await expect(page.locator('#a3Say')).toContainText('Răspuns corect: '+q.answer)
 await expect(page.locator('#a3Say')).toContainText('Acum: 1 din 2');expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('voxira.work.atlas3d.v1')).length)).toBe(1)
})
test('from the anatomy page to the atlas and on to the CT',async({page})=>{
 await page.goto('index.html?hub=anatomy');await page.getByRole('button',{name:/Atlas 3D al corpului/}).click();await expect(page).toHaveURL(/atlas3d\.html/);await expect(page.locator('body')).toHaveAttribute('data-ready','all',{timeout:60000})
 await page.goto('atlas3d.html?s=Right%20kidney');await page.getByRole('link',{name:/CT real/}).click({timeout:60000});await expect(page).toHaveURL(/case=s1380/);await page.waitForFunction(()=>typeof vol!=='undefined'&&vol&&!vol.busy,null,{timeout:45000})
})
test('nodal stations: off at first, own view, card with its limits, on to the CT',async({page})=>{
 await open(page);const layer=page.getByRole('button',{name:'Stații ganglionare'});await expect(layer).toHaveAttribute('aria-pressed','false');await expect(page.getByRole('button',{name:'Tot',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.getByRole('button',{name:'Ganglioni',exact:true}).click();await expect(layer).toHaveAttribute('aria-pressed','true')
 await page.locator('#a3Query').fill('4R');await page.locator('#a3Hits button').first().click();await expect(page.locator('#a3Say h2')).toHaveText('Stația 4R · Paratraheali inferiori drepți');await expect(page.locator('#a3Say')).toContainText('neverificat de un radiolog');await accessible(page,'station card')
 await page.getByRole('button',{name:'Secțiune aici'}).click();await expect.poll(()=>colours(page)).toBeGreaterThan(8);const on=await sum(page);await layer.click();await expect.poll(()=>sum(page)).not.toBe(on)
 await page.getByRole('link',{name:/CT real/}).click();await expect(page).toHaveURL(/nod=4R/);await page.waitForFunction(()=>typeof nodal!=='undefined'&&nodal?.code==='4R',null,{timeout:45000})
})
test('quiz about nodal stations shows one territory; the layers come back after it',async({page})=>{
 await open(page,'?mode=quiz');await page.getByRole('button',{name:'Ganglioni',exact:true}).click();const q=await page.evaluate(()=>vxAtlas3d.quiz);expect(q.options.every(o=>/^(Nivel|Stația|Ganglioni)/.test(o))).toBe(true)
 await page.getByRole('button',{name:'Explorează',exact:true}).click();await expect(page.getByRole('button',{name:'Arată tot ce am ascuns'})).toBeHidden();await expect(page.getByRole('button',{name:'Tot',exact:true})).toHaveAttribute('aria-pressed','true')
})
test('the thyroid as one organ says where it comes from',async({page})=>{
 await open(page);await page.locator('#a3Query').fill('tiroida');await page.locator('#a3Hits button').first().click();await expect(page.locator('#a3Say h2')).toHaveText('Glanda tiroidă');await expect(page.locator('#a3Say')).toContainText('3 structuri')
 await page.goto('atlas3d.html?s=Right%20lobe%20of%20thyroid%20gland');await expect(page.locator('#a3Say')).toContainText('dintr-un CT de gât',{timeout:60000})
})
