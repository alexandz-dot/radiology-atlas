// Every main page: opens without errors, fits the screen, has no accessibility violations.
const {devices}=require('@playwright/test')
const {test,expect,accessible,fits,atlasReady,openCase}=require('./base.cjs')
const hubs=['off','read','explore','learn','nodes','reference'],cases=['lung','lymphoma','psma','liver','kidney','followup']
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
test('male study opens',async({page})=>{await page.goto('index.html?hub=off&case=s1397');await atlasReady(page)})
test('guide opens',async({page})=>{await page.goto('guide.html');await page.waitForLoadState('networkidle');await expect(page.locator('canvas').first()).toBeVisible()})
