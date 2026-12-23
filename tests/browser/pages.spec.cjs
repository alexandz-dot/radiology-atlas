// Every main page: opens without errors, fits the screen, has no accessibility violations.
const {devices}=require('@playwright/test')
const {test,expect,accessible,fits,atlasReady,openCase}=require('./base.cjs')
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
test('start page: three doors, each tool one step away',async({page})=>{
 await page.goto('index.html');await atlasReady(page);const hub=page.locator('.vxHub'),door=k=>page.locator('.vxDoor[data-view='+k+']')
 await expect(hub.locator('.vxDoor strong')).toHaveText(['Anatomie','Cazuri','Raport']);await expect(hub.locator('.vxTabs')).toHaveCount(0)
 await door('anatomy').click();await expect(hub.locator('.vxTabs .active')).toHaveText('Anatomie');await expect(hub.locator('.vxCard')).toHaveCount(6);await expect(hub.locator('.vxQuiz button')).toHaveCount(5)
 await hub.locator('.vxCard[data-zone="3"]').click();await expect(page.locator('#modal')).toBeHidden();await expect(page.locator('#sectionName strong')).toHaveText('Abdomen')
 await page.click('#readTool');await door('anatomy').click();await hub.getByRole('button',{name:'Segmente pulmonare'}).click();await expect(page.locator('#hepatic')).toHaveClass(/active/)
 await page.click('#wordmark');await door('anatomy').click();await hub.getByRole('button',{name:'Stații ganglionare',exact:true}).click();await expect(page.locator('#nodes')).toHaveClass(/active/)
 await page.click('#readTool');await door('report').click();await hub.getByRole('button',{name:'Fișe de referință'}).click();await expect(hub.locator('.vxTabs .active')).toHaveText('Raport');await expect(hub.locator('.vxRefs details').first()).toBeVisible()
 await hub.getByRole('button',{name:'Raport',exact:true}).click();await hub.locator('.vxCard[data-plan=chest]').click();await expect(page.locator('.vxRail')).toBeVisible()
 // A guided reading in progress is offered first; the next visit opens the CT itself.
 await page.click('#readTool');await expect(hub.locator('.vxContinue')).toContainText('CT toracic');await door('cases').click();await expect(page.locator('.caseCard')).toHaveCount(6)
 await expect(page.locator('#site a')).toHaveText(['Anatomie','Cazuri','Raport']);await page.locator('#site a').last().click();await expect(hub.locator('.vxTabs .active')).toHaveText('Raport')
 await page.goto('index.html');await atlasReady(page);await expect(page.locator('#modal')).toBeHidden()
})
test('older start page links still open the right page',async({page})=>{
 for(const [old,title] of [['explore','Anatomie'],['nodes','Anatomie'],['learn','Anatomie'],['reference','Raport']]){await page.goto('index.html?hub='+old);await expect(page.locator('.vxTabs .active')).toHaveText(title)}
 await page.goto('index.html?hub=read');await expect(page.locator('.vxDoor')).toHaveCount(3);await page.goto('index.html?hub=cases');await expect(page.locator('.caseCard')).toHaveCount(6)
})
test('male study opens',async({page})=>{await page.goto('index.html?hub=off&case=s1397');await atlasReady(page)})
test('guide opens',async({page})=>{await page.goto('guide.html');await page.waitForLoadState('networkidle');await expect(page.locator('canvas').first()).toBeVisible()})
