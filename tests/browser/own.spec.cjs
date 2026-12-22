// Tools on the user's own CT, on a small synthetic volume with known values: 100 on the image left half, 40 on the right.
const {devices}=require('@playwright/test')
const {test,expect,accessible,fits,drag}=require('./base.cjs')
function nifti(n=96,mm=1){
 const b=Buffer.alloc(352+n*n*n*2);b.writeInt32LE(348,0);b.writeInt16LE(3,40);for(const [i,x] of [n,n,n].entries())b.writeInt16LE(x,42+2*i)
 b.writeInt16LE(4,70);b.writeInt16LE(16,72);b.writeFloatLE(1,76);for(let i=0;i<3;i++)b.writeFloatLE(mm,80+4*i)
 b.writeFloatLE(352,108);b.writeFloatLE(1,112);b[123]=2;b.writeInt16LE(1,254)
 for(let i=0;i<3;i++)b.writeFloatLE(mm,280+16*i+4*i)
 b.write('n+1\0',344,'latin1')
 for(let i=0;i<n*n*n;i++)b.writeInt16LE(i%n<n/2?40:100,352+2*i)
 return {name:'test.nii',mimeType:'application/octet-stream',buffer:b}
}
async function open(page){
 await page.goto('native.html');await page.check('#confirm');await page.setInputFiles('#file',nifti());await expect(page.locator('#measures')).toBeVisible()
}
const canvas=page=>page.locator('#planes canvas').first()
const settle=page=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
test('density, distance, sum and report',async({page})=>{
 await open(page);await page.click('#roi');await settle(page)
 await drag(page,canvas(page),25,0,.6);const card=page.locator('.cpCheck')
 const a=await card.locator('strong').textContent();expect(a).toMatch(/^(40|100) ± 0 · axial/)
 await expect(card).toContainText('nu spune dacă valorile sunt HU')
 await card.locator('input').fill('Ficat');await card.locator('.primary').click();await expect(page.locator('.cpMark')).toHaveCount(1)
 await drag(page,canvas(page),40,0,.48);expect(await card.locator('strong').textContent()).not.toMatch(/± 0 /);await card.locator('button',{hasText:'Renunță'}).click()
 await page.click('#ruler');await drag(page,canvas(page),60,0,.4,.4);await card.locator('summary').click();await card.locator('.vz select').selectOption('other');await expect(card.locator('li.on')).toHaveCount(1)
 await accessible(page,'own panel');await card.locator('.primary').first().click();await page.locator('.cpMark input').check();await expect(page.locator('.cpScore')).toContainText('mm (1)')
 await page.locator('#casePanel button',{hasText:'Adaugă în raport'}).click();await expect(page.locator('textarea')).toHaveValue(/Ficat: \d+ ± 0 \(cerc.*\n.*Leziune 2: [\d,]+ mm.*\nSuma/s);await accessible(page,'own report')
 expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>/work|report/.test(k)))).toEqual([])
 page.once('dialog',d=>d.dismiss());await page.click('#reset');await expect(page.locator('main')).toBeVisible();await expect(page.locator('#casePanel textarea')).toBeVisible()
 page.once('dialog',d=>d.accept());await page.click('#reset');await expect(page.locator('#launch')).toBeVisible()
 await page.check('#confirm');await page.setInputFiles('#file',nifti());await page.click('#measures');await expect(page.locator('.cpMark')).toHaveCount(0)
})
test('zoom keeps lengths true and the point under the pointer in place',async({page})=>{
 await open(page);await page.click('#ruler');await settle(page)
 const length=async()=>parseFloat((await page.locator('.cpCheck strong').textContent()).replace(',','.'))
 await drag(page,canvas(page),80);const one=await length()
 for(let i=0;i<2;i++)await page.click('#zoomIn');await expect(page.locator('#zoom')).toHaveText('225%')
 await drag(page,canvas(page),80);expect(Math.abs(await length()-one/2.25)).toBeLessThanOrEqual(1.1)
 const at=()=>canvas(page).evaluate(c=>[(c.clientWidth*.3-c.map.x)/c.map.sx,(c.clientHeight*.4-c.map.y)/c.map.sy])
 const r=await canvas(page).boundingBox(),old=await at();await page.mouse.move(r.x+r.width*.3,r.y+r.height*.4);await page.keyboard.down('Control');await page.mouse.wheel(0,-40);await page.keyboard.up('Control');await settle(page)
 const now=await at();for(const i of [0,1])expect(Math.abs(now[i]-old[i])).toBeLessThan(.3)
 await page.keyboard.down('Shift');await drag(page,canvas(page),50,30);await page.keyboard.up('Shift');await settle(page);const moved=await at();expect(moved[0]).toBeLessThan(now[0]-.5)
 await page.click('#center');await expect(page.locator('#zoom')).toHaveText('100%')
})
test('density in a teaching case is in HU',async({page})=>{
 await page.goto('native.html?case=kidney');await page.locator('.cpItem').first().waitFor();await page.click('#roi');await drag(page,canvas(page),12,0,.45,.45)
 await expect(page.locator('.cpCheck strong')).toContainText(' HU · axial');await page.locator('.cpCheck .primary').click();await expect(page.locator('.cpMark small')).toContainText('HU');await expect(page.locator('.cpMark input')).toHaveCount(0)
})
const {defaultBrowserType,...phone}=devices['iPhone 13']
test.describe('phone',()=>{test.use(phone);test('pinch zooms, panel fits',async({page})=>{
 await open(page);const r=await canvas(page).boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2,cdp=await page.context().newCDPSession(page)
 const touch=(type,d)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:d==null?[]:[{x:x-d,y,id:0},{x:x+d,y,id:1}]})
 await touch('touchStart',30);await touch('touchMove',45);await touch('touchMove',75);await touch('touchEnd');await settle(page)
 expect(parseInt(await page.textContent('#zoom'))).toBeGreaterThan(180);await page.click('#measures');await fits(page);await accessible(page,'own on a phone')
})})
