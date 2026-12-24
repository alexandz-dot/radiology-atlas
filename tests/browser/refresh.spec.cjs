// Reloading on a phone: the pull gesture, the button, and the same view afterwards.
const {devices}=require('@playwright/test'),{test,expect,atlasReady}=require('./base.cjs')
const {defaultBrowserType,...phone}=devices['Pixel 7'];test.use(phone)
const pull=async(page,x,y,d,sideways=0)=>{
 const c=await page.context().newCDPSession(page),send=(type,p)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1]}]:[]})
 await send('touchStart',[x,y]);for(let i=1;i<=8;i++)await send('touchMove',[x+sideways*i/8,y+d*i/8]);return ()=>send('touchEnd')
}
const mark=page=>page.evaluate(()=>{window.before=1}),reloaded=async page=>{await expect.poll(()=>page.evaluate(()=>!window.before).catch(()=>false),{timeout:15000}).toBe(true);await page.waitForLoadState('load')}
test('start page: pull down reloads and opens it again; a short pull does not',async({page})=>{
 await page.goto('index.html');await atlasReady(page);await expect(page.locator('.vxHome')).toBeVisible();await mark(page)
 let up=await pull(page,200,90,60);await expect(page.locator('.vxPull')).toHaveText('Trage pentru reîncărcare');await up();await expect(page.locator('.vxPull')).toHaveCount(0);expect(await page.evaluate(()=>window.before)).toBe(1)
 up=await pull(page,200,90,200);await expect(page.locator('.vxPull')).toHaveText('Eliberează pentru reîncărcare');expect(await page.locator('.vxPull').evaluate(n=>{const b=n.getBoundingClientRect(),t=document.elementsFromPoint(b.x+b.width/2,b.y+b.height/2);return b.y>0&&n.matches(':popover-open')})).toBe(true)
 await up();await reloaded(page);await atlasReady(page);await expect(page.locator('.vxHome')).toBeVisible()
 await mark(page);await page.getByRole('button',{name:'Reîncarcă pagina'}).click();await reloaded(page);await expect(page.locator('.vxHome')).toBeVisible()
})
test('atlas: the header can be pulled, the CT cannot, and the view stays',async({page})=>{
 await page.goto('index.html?hub=off');await atlasReady(page);await page.locator('#zones button').nth(3).click()
 const view=()=>page.evaluate(()=>[pos.join(),axis,windowId,picked,shown.size,nodal?.code||'',focusMode,!!modal.open].join('|'));await mark(page)
 const b=await page.locator('#primary').boundingBox();await (await pull(page,b.x+b.width/2,b.y+120,200))();await expect(page.locator('.vxPull')).toHaveCount(0);expect(await page.evaluate(()=>window.before)).toBe(1)
 const a=await view()
 await (await pull(page,150,20,200))();await reloaded(page);await atlasReady(page);await expect.poll(view).toBe(a)
 await page.evaluate(()=>goStation(stationByCode('7')));const n=await view();await mark(page);await page.reload();await atlasReady(page);await expect.poll(view).toBe(n)
 // a link opened anew is not replaced by the old view
 await page.goto('index.html?nod=4R');await atlasReady(page);await expect.poll(()=>page.evaluate(()=>nodal?.code)).toBe('4R')
})
test('pages that scroll keep the gesture of the browser',async({page})=>{
 await page.goto('native.html');await expect(page.locator('.caseCard').first()).toBeVisible();const up=await pull(page,200,300,200);await expect(page.locator('.vxPull')).toHaveCount(0);await up()
 await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true})) // installed on an iPhone
 await page.goto('native.html');await expect(page.locator('.caseCard').first()).toBeVisible();await mark(page);await (await pull(page,200,300,200))();await reloaded(page)
})
