// Ultrasound page: the probe, the windows, practice and the measuring tool.
const {devices}=require('@playwright/test'),{test,expect,accessible,fits,drag}=require('./base.cjs')
const {defaultBrowserType,...phone}=devices['iPhone 13']
const open=async(page,q='')=>{await page.goto('eco.html'+q);await expect(page.locator('body')).toHaveAttribute('data-ready','ct',{timeout:45000});await expect(page.locator('#ecLoad')).toHaveCount(0,{timeout:45000})}
const sum=(page,id)=>page.evaluate(id=>{const c=document.getElementById(id),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i];return s},id)
for(const [name,o] of [['desktop',{}],['phone',phone]])test.describe(name,()=>{test.use(o);test('opens with an image, a CT slice and a body',async({page})=>{
 await open(page);await fits(page);expect(await sum(page,'us')).toBeGreaterThan(1e6);expect(await sum(page,'ct')).toBeGreaterThan(1e6);await expect(page.locator('#ecList button')).toHaveCount(9);await accessible(page,'ultrasound')
})})
test('light theme in English',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('voxira.view.v1','{"light":true}'));await open(page,'?lang=en');await expect(page.locator('h1')).toHaveText('Abdominal ultrasound');await page.locator('#ecModes button').last().click();await accessible(page,'ultrasound in light')
})
test('windows, sliders, arrow keys and the 3D body move the probe',async({page})=>{
 await open(page);await page.getByRole('button',{name:'Vezică transversal'}).click();await expect(page.locator('#ecSay h2')).toHaveText('Vezică transversal');await page.waitForTimeout(1500)
 let before=await sum(page,'us');await page.locator('#ec-turn').fill('20');await expect(page.locator('#ecList [aria-pressed=true]')).toHaveCount(0);await expect.poll(()=>sum(page,'us')).not.toBe(before)
 before=await sum(page,'us');await page.locator('#ecTitle').click();await page.keyboard.press('ArrowUp');await expect.poll(()=>sum(page,'us')).not.toBe(before)
 await page.waitForTimeout(500);before=await sum(page,'us');await drag(page,page.locator('#ecBody canvas'),30,-40,.5,.4);await expect.poll(()=>sum(page,'us')).not.toBe(before)
})
test('practice: hint, show me, found and kept',async({page})=>{
 await open(page);await page.getByRole('button',{name:'Exercițiu'}).click();await expect(page.locator('#ecSay h2')).toHaveText('Găsește: vezica biliară')
 await page.getByRole('button',{name:'Indiciu'}).click();await expect(page.locator('#ecSay')).toContainText('rebordul costal')
 await page.getByRole('button',{name:'Arată-mi'}).click();await expect(page.locator('#ecSay .ok')).toHaveText('Găsit.',{timeout:15000});await expect(page.locator('#ecSay')).toContainText('0 din 8') // shown, so it does not count
 await page.evaluate(()=>localStorage.setItem('voxira.work.eco.v1','[4,2]'));await page.reload();await expect(page.locator('body')).toHaveAttribute('data-ready','ct',{timeout:45000})
 await page.getByRole('button',{name:'Exercițiu'}).click();await expect(page.locator('#ecList .ok')).toHaveCount(2);await expect(page.locator('#ecSay h2')).toHaveText('Găsește: vezica urinară')
})
test('measuring two points gives millimetres',async({page})=>{
 await open(page);await page.waitForTimeout(800);await page.getByRole('button',{name:'Măsoară'}).click();const b=await page.locator('#us').boundingBox()
 await page.mouse.click(b.x+b.width/2,b.y+b.height*.4);await expect(page.locator('#ecRead')).toHaveText('Alege două puncte');await page.mouse.click(b.x+b.width/2,b.y+b.height*.6);await expect(page.locator('#ecRead')).toHaveText(/^\d+,\d mm$/)
})
test('neck: linear probe, its own settings, practice and the way back to the abdomen',async({page})=>{
 await open(page,'?region=neck');await expect(page.locator('h1')).toHaveText('Ecografie de gât');await expect(page.locator('#ecList button')).toHaveCount(7);await expect(page.locator('#ec-mhz')).toHaveValue('10')
 expect(await sum(page,'us')).toBeGreaterThan(1e6);await accessible(page,'neck ultrasound');await fits(page)
 await page.getByRole('button',{name:'Exercițiu'}).click();await expect(page.locator('#ecSay h2')).toHaveText('Găsește: lobul tiroidian drept')
 await page.getByRole('button',{name:'Arată-mi'}).click();await expect(page.locator('#ecSay .ok')).toHaveText('Găsit.',{timeout:15000})
 await expect(page.locator('#other')).toHaveAttribute('href',/region=neck/);await page.locator('#ecRegions a').first().click();await expect(page.locator('h1')).toHaveText('Ecografie abdominală')
})
test('pelvis: one tab, a man or a woman, each with its own windows and practice',async({page})=>{
 await open(page);await page.locator('#ecRegions a',{hasText:'Pelvis'}).click();await expect(page.locator('h1')).toHaveText('Ecografie de pelvis, bărbat');await expect(page.locator('body')).toHaveAttribute('data-ready','ct',{timeout:45000})
 await expect(page.locator('#ecRegions a')).toHaveCount(3);await expect(page.locator('#ecList button')).toHaveCount(7);expect(await sum(page,'us')).toBeGreaterThan(1e6);await accessible(page,'male pelvis')
 // the bowel covers the pelvic organs, so its layer starts hidden
 await expect(page.locator('#ecLayers button',{hasText:'Intestin'})).toHaveAttribute('aria-pressed','false')
 await page.getByRole('button',{name:'Exercițiu'}).click();await page.locator('#ecList button').nth(1).click();await expect(page.locator('#ecSay h2')).toHaveText('Găsește: prostata')
 await page.getByRole('button',{name:'Arată-mi'}).click();await expect(page.locator('#ecSay .ok')).toHaveText('Găsit.',{timeout:15000})
 // the bladder found in the man does not count for the woman
 await page.evaluate(()=>localStorage.setItem('voxira.work.eco.v1','["pelvism:21"]'))
 await page.locator('#ecPick a',{hasText:'Femeie'}).click();await expect(page.locator('h1')).toHaveText('Ecografie de pelvis, femeie');await expect(page.locator('body')).toHaveAttribute('data-ready','ct',{timeout:45000})
 await page.getByRole('button',{name:'Ovar drept'}).click();await expect(page.locator('#ecSay')).toContainText('Ovarul stâng nu se distinge')
 await page.getByRole('button',{name:'Exercițiu'}).click();await expect(page.locator('#ecSay')).toContainText('0 din 5');await expect(page.locator('#ecSay h2')).toHaveText('Găsește: uterul')
 await page.getByRole('button',{name:'Arată-mi'}).click();await expect(page.locator('#ecSay .ok')).toHaveText('Găsit.',{timeout:15000})
})
for(const [name,o,q,h] of [['on a phone',phone,'?region=pelvisf','Ecografie de pelvis, femeie'],['light and in English',{},'?region=pelvisf&lang=en','Pelvic ultrasound, female']])test.describe(name,()=>{test.use(o);test('pelvis '+name,async({page})=>{
 if(name[0]==='l')await page.addInitScript(()=>localStorage.setItem('voxira.view.v1','{"light":true}'))
 await open(page,q);await expect(page.locator('h1')).toHaveText(h);await expect(page.locator('#ecPick a')).toHaveCount(2);await fits(page);await accessible(page,'pelvis '+name)
})})
test('a window has its own address, kept when the language changes',async({page})=>{
 await open(page,'?region=neck');const last=page.locator('#ecList button').last(),name=await last.textContent();await last.click();await expect(page).toHaveURL(/view=/)
 await page.reload();await expect(page.locator('body')).toHaveAttribute('data-ready','ct',{timeout:45000});await expect(page.locator('#ecSay h2')).toHaveText(name)
 const key=new URL(page.url()).searchParams.get('view');await page.locator('#other').click();await expect(page).toHaveURL(new RegExp('lang=en.*view='+key));await expect(page.locator('#ecList button').last()).toHaveAttribute('aria-pressed','true')
})
