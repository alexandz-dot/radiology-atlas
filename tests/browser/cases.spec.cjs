const path=require('node:path')
const {test,expect,accessible,openAtlas,atlasReady,openCase,drag}=require('./base.cjs')
const ct=path.join(__dirname,'../../patho/liver/ct.nii.gz')
const tab=(page,n)=>page.locator('.cpTabs button').nth(n).click()
const measure=async(page,dx,name)=>{
 await tab(page,1);await page.locator('#casePanel .primary').first().click()
 await drag(page,page.locator('#planes canvas').first(),dx)
 if(name)await page.locator('.cpField select').first().selectOption(name)
}
test('exam runs to a result',async({page})=>{
 await page.goto('native.html');await page.locator('.learnRow .primary').click()
 for(let i=0;i<10;i++){await page.locator('dialog .cpQ button').first().click();await page.click('dialog .cpRow .primary')}
 await expect(page.locator('dialog')).toContainText('Rezultat')
})
test('a measurement shows thresholds, is saved and goes into the report',async({page})=>{
 await openCase(page,'kidney');await measure(page,60)
 await page.locator('.cpCheck summary').click();await expect(page.locator('.vz select')).toHaveValue('kidney');await expect(page.locator('.vzRule li.on')).toHaveCount(2)
 await accessible(page,'measurement');await page.locator('.cpCheck .primary').click();await expect(page.locator('.cpMark')).toHaveCount(1)
 await page.locator('#casePanel button',{hasText:'Adaugă în raportul'}).click();await expect(page.locator('textarea')).toHaveValue(/MĂSURĂTORI/)
 await page.reload();await page.locator('.cpTabs').waitFor();await tab(page,1);await expect(page.locator('.cpMark')).toHaveCount(1)
})
test('follow-up case compares the sums',async({page})=>{
 await openCase(page,'followup')
 for(const [visit,name,dx] of [[0,'1',100],[0,'2',50],[1,'1',115],[1,'2',95]]){
  await page.locator('.cpVisits button').nth(visit).click();await measure(page,dx,name);await page.locator('.cpCheck .primary').click()
 }
 await expect(page.locator('.cpScore').last()).toContainText('progresie')
})
test('nothing is stored when local saving is off',async({page})=>{
 await page.goto('native.html');await page.evaluate(()=>{localStorage.clear();localStorage.setItem('voxira.local.off','1')})
 await openCase(page,'kidney');await tab(page,3);await page.fill('textarea','text de test')
 expect(await page.evaluate(()=>Object.keys(localStorage))).toEqual(['voxira.local.off'])
})
test('own CT: opens, organs found on this device',async({page})=>{
 test.setTimeout(180000)
 await page.goto('native.html');await page.check('#confirm');await page.setInputFiles('#file',ct)
 await expect(page.locator('#organs')).toBeVisible({timeout:45000})
 await page.click('#organs');await page.locator('#casePanel .primary').click()
 await expect(page.locator('#casePanel')).toContainText('Ficat',{timeout:150000})
})
test('works offline after the first visit',async({page,context,problems})=>{
 await openAtlas(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await atlasReady(page)
 await page.waitForLoadState('networkidle');await context.setOffline(true);await page.reload();await atlasReady(page)
 await expect(page.locator('#scan')).toBeVisible()
 // Files outside the first view are allowed to be missing while offline.
 for(let i=problems.length;i--;)if(/ERR_INTERNET_DISCONNECTED|ERR_FAILED|Failed to load/.test(problems[i]))problems.splice(i,1)
})
test('the case list keeps its place, a case shows its title only, the language link keeps the case',async({page})=>{
 await page.addInitScript(()=>{window.cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.cls+=e.value}).observe({type:'layout-shift',buffered:true})})
 await page.goto('native.html');await expect(page.locator('.caseCard').first()).toBeVisible();await page.waitForTimeout(500);expect(await page.evaluate(()=>window.cls)).toBeLessThan(.1)
 await expect(page.locator('#other')).toHaveText('EN');await page.goto('native.html?case=liver');await expect(page.locator('body')).toHaveClass(/case/,{timeout:45000});await expect(page.locator('#opening')).toBeHidden()
 await expect(page.locator('#state')).not.toContainText('mm');await expect(page.locator('#state')).toHaveAttribute('title',/mm$/);await expect(page).toHaveTitle(/^Voxira · .{6,}/)
})
