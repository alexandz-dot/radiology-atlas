// Every main page: opens without errors, fits the screen, has no accessibility violations.
const {devices}=require('@playwright/test')
const {test,expect,accessible,fits,atlasReady,openAtlas,openCase}=require('./base.cjs')
const hubs=['off','home','anatomy','report','compare','reference'],cases=['lung','lymphoma','psma','liver','kidney','followup']
const {defaultBrowserType,...phone}=devices['iPhone 13']
for(const [screen,options] of [['desktop',{}],['phone',phone]])test.describe(screen,()=>{
 test.use(options)
 for(const hub of hubs)test('atlas · '+hub,async({page})=>{
  await page.goto('index.html?hub='+hub);await atlasReady(page);await fits(page);await accessible(page,hub)
 })
 test('cases list',async({page})=>{
  await page.goto('native.html');await expect(page.locator('.caseCard')).toHaveCount(cases.length);await fits(page);await accessible(page,'cases list')
 })
 for(const id of cases)test('case · '+id,async({page})=>{await openCase(page,id);await fits(page);await accessible(page,id)})
})
test.describe('light theme, English',()=>{
 test.beforeEach(async({page})=>page.addInitScript(()=>localStorage.setItem('voxira.view.v1','{"light":true}')))
 test('atlas',async({page})=>{await page.goto('index.html?hub=off&lang=en');await atlasReady(page);await expect(page.locator('html')).toHaveAttribute('data-theme','light');await accessible(page)})
 test('learn',async({page})=>{await page.goto('index.html?hub=learn&lang=en');await atlasReady(page);await accessible(page)})
 test('case',async({page})=>{await openCase(page,'lung','&lang=en');await accessible(page)})
})
test('start page: four doors, each tool one step away',async({page})=>{
 await page.goto('index.html');await atlasReady(page);const hub=page.locator('.vxHub'),door=k=>page.locator('.vxDoor[data-view='+k+']')
 await expect(hub.locator('.vxDoor strong')).toHaveText(['Anatomie','Ecografie','Cazuri','Raport']);await expect(hub.locator('.vxTabs')).toHaveCount(0)
 await door('anatomy').click();await expect(hub.locator('.vxTabs .active')).toHaveText('Anatomie');await expect(hub.locator('.vxCard')).toHaveCount(6);await expect(hub.locator('.vxQuiz button')).toHaveCount(5)
 await hub.locator('.vxCard[data-zone="3"]').click();await expect(page.locator('#modal')).toBeHidden();await expect(page.locator('#sectionName strong')).toHaveText('Abdomen')
 await page.click('#readTool');await door('anatomy').click();await hub.getByRole('button',{name:'Segmente pulmonare'}).click();await expect(page.locator('#hepatic')).toHaveClass(/active/)
 await page.click('#wordmark');await door('anatomy').click();await hub.getByRole('button',{name:'Stații ganglionare',exact:true}).click();await expect(page.locator('#nodes')).toHaveClass(/active/)
 await page.click('#readTool');await door('report').click();await hub.getByRole('button',{name:'Fișe de referință'}).click();await expect(hub.locator('.vxTabs .active')).toHaveText('Raport');await expect(hub.locator('.vxRefs details').first()).toBeVisible()
 await hub.getByRole('button',{name:'Raport',exact:true}).click();await hub.locator('.vxCard[data-plan=chest]').click();await expect(page.locator('.vxRail')).toBeVisible()
 // A guided reading in progress is offered first; the next visit opens the CT itself.
 await page.click('#readTool');await expect(hub.locator('.vxContinue')).toContainText('CT toracic');await door('cases').click();await expect(page.locator('.caseCard')).toHaveCount(6)
 await expect(page.locator('#site a')).toHaveText(['Anatomie','Ecografie','Cazuri','Raport']);await page.locator('#site a').last().click();await expect(hub.locator('.vxTabs .active')).toHaveText('Raport')
 await page.goto('index.html');await atlasReady(page);await expect(page.locator('#modal')).toBeHidden()
})
test('older start page links still open the right page',async({page})=>{
 for(const [old,title] of [['explore','Anatomie'],['nodes','Anatomie'],['learn','Anatomie'],['reference','Raport']]){await page.goto('index.html?hub='+old);await expect(page.locator('.vxTabs .active')).toHaveText(title)}
 await page.goto('index.html?hub=read');await expect(page.locator('.vxDoor')).toHaveCount(4);await page.goto('index.html?hub=cases');await expect(page.locator('.caseCard')).toHaveCount(6)
})
test('male study opens',async({page})=>{await page.goto('index.html?hub=off&case=s1397');await atlasReady(page)})
test('addresses of the retired pages lead to the current ones',async({page})=>{
 for(const [old,title] of [['guide.html#report','Raport'],['guide.html#lymph','Anatomie'],['guide.html?lang=en','Anatomy'],['detalii/','Anatomie']]){await page.goto(old);await expect(page.locator('.vxTabs .active')).toHaveText(title)}
 await page.goto('index.html?compare=brain');await expect(page.locator('.vxHub')).toHaveAttribute('data-view','compare')
 await page.goto('index.html?pet=criteria');await expect(page.locator('.ptNav .active')).toHaveText('Criterii FDG')
})
test('a device with the old s0050 module installed lets go of it',async({page})=>{
 await page.goto('about.html')
 const left=await page.evaluate(async()=>{
  await caches.open('atlas-ct-mobile-v091');const r=await navigator.serviceWorker.register('detalii/sw.js')
  for(let i=0;i<50&&(await navigator.serviceWorker.getRegistrations()).some(x=>x.scope.endsWith('/detalii/'));i++)await new Promise(f=>setTimeout(f,100))
  return [(await navigator.serviceWorker.getRegistrations()).filter(x=>x.scope.endsWith('/detalii/')).length,await caches.has('atlas-ct-mobile-v091')]
 })
 expect(left).toEqual([0,false])
})
test('normal and abnormal: a case opens next to the atlas, or fused with its PET',async({page})=>{
 await page.goto('index.html?hub=compare');await expect(page.locator('.vxHub a.vxCard')).toHaveCount(6)
 await page.locator('a.vxCard[data-case=liver]').click();await expect(page.locator('.cpCompare')).toHaveAttribute('aria-expanded','true',{timeout:45000});await expect(page.locator('.cpOther canvas')).toBeVisible()
 await page.goto('index.html?hub=compare&lang=en');await page.locator('a.vxCard[data-case=psma]').click();await expect(page.locator('.cpVisits [aria-pressed=true]')).toHaveText('Fusion',{timeout:45000})
})
test('phone: the case and the atlas are on one screen',async({browser})=>{
 const context=await browser.newContext(phone),page=await context.newPage()
 await page.goto('native.html?case=liver&atlas=1');await expect(page.locator('.cpOther canvas')).toBeInViewport({ratio:.8,timeout:45000});await expect(page.locator('#planes article').first().locator('canvas')).toBeInViewport({ratio:.9})
 await page.locator('.cpCompare').click();await expect(page.locator('#planes article').nth(1)).toBeVisible();await context.close()
})
test('lymphatic drainage: each stop opens on the CT',async({page})=>{
 await page.goto('index.html?hub=anatomy');await atlasReady(page);await page.getByRole('button',{name:'Drenaj limfatic'}).click()
 await expect(page.locator('.drain')).toHaveCount(5);await accessible(page,'drainage');await fits(page)
 await page.locator('.drain').nth(3).getByRole('button',{name:/^1L/}).click();await expect(page.locator('#modal')).toBeHidden();await expect(page.locator('#nodes')).toHaveClass(/active/)
 expect(await page.evaluate(()=>nodal.code)).toBe('1L')
})

for(const lang of ['ro','en'])test('about page '+lang,async({page})=>{
 await page.goto('about.html?lang='+lang);await expect(page.locator('h1')).toHaveText(lang==='en'?'About Voxira':'Despre Voxira')
 await expect(page.locator('.abSets details')).toHaveCount(11);await fits(page);await accessible(page,'about')
 for(const s of await page.locator('.abSets summary').all())await s.click()
 await expect(page.locator('.abLinks').last()).toContainText('CC BY 4.0');await page.locator('#theme').click();await fits(page);await accessible(page,'about in light')
})
test('about page is one step from the start page, help and cases',async({page})=>{
 await page.goto('index.html?hub=home');await page.locator('.vxHub').getByRole('button',{name:'Despre Voxira'}).click();await expect(page.locator('h1')).toHaveText('Despre Voxira')
 await page.locator('#site a').first().click();await expect(page.locator('.vxTabs .active')).toHaveText('Anatomie')
 await openAtlas(page);await page.locator('#info').click();await expect(page.locator('#modal a[href^="about.html"]')).toBeVisible()
 await page.goto('native.html?lang=en');await page.locator('#about').click();await expect(page.locator('h1')).toHaveText('About Voxira')
})
test('clear all also removes blind reading results',async({page})=>{
 await page.goto('index.html?hub=home');await page.evaluate(()=>{localStorage.setItem('voxira.read.v1','{"r1":{}}');localStorage.setItem('voxira.seen','1')})
 page.on('dialog',d=>d.accept());await page.locator('.localBox summary').click();await page.locator('.localBox').getByRole('button',{name:'Șterge tot'}).click()
 expect(await page.evaluate(()=>localStorage.getItem('voxira.read.v1'))).toBeNull()
})
test('about page header fits a phone',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('about.html');await accessible(page,'about on a phone')
 // A wide font, as on some phones.
 await page.evaluate(()=>{for(const e of document.querySelectorAll('header *'))e.style.fontFamily='"DejaVu Sans",Verdana,sans-serif'})
 expect(await page.locator('#site').evaluate(n=>n.scrollWidth-n.clientWidth),'hidden part of the menu').toBeLessThanOrEqual(0)
})
for(const file of ['eco.html','atlas3d.html','native.html'])test(file+' menu fits a small phone',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto(file);await expect(page.locator('#site a')).toHaveCount(4)
 if(file!=='native.html')await page.evaluate(()=>{for(const e of document.querySelectorAll('header *'))e.style.fontFamily='Verdana,"DejaVu Sans",sans-serif'}) // a wide font, as on some phones
 expect(await page.locator('#site').evaluate(n=>n.scrollWidth-n.clientWidth),'hidden part of the menu').toBeLessThanOrEqual(0)
})
test('ultrasound opens from the start page and leads back',async({page})=>{
 await page.goto('index.html?hub=home');await atlasReady(page);await page.locator('.vxDoor[data-view=eco]').click();await expect(page.locator('h1')).toHaveText('Ecografie abdominală');await expect(page.locator('#ecLoad')).toHaveCount(0,{timeout:45000})
 await page.locator('#site a').first().click();await expect(page.locator('.vxTabs .active')).toHaveText('Anatomie')
})
