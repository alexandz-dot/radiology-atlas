const {test,expect,accessible,fits}=require('./base.cjs')
const start=async(page,n,query='')=>{await page.goto('native.html?read='+n+query);await page.locator('.rdMark').waitFor({timeout:45000})}
const centre=(page,id,label)=>page.evaluate(async([id,l])=>(await (await fetch('patho/'+id+'/case.json')).json()).structures.find(s=>s.label===l).center,[id,label])
const mark=async(page,p)=>{await page.evaluate(p=>vxMPR.go(p),p);await page.keyboard.press('m')}
const finish=async page=>{await page.locator('.rdEnd').click();await page.locator('#casePanel .cpCheck .primary').click();await page.locator('.rdFacts').waitFor()}
test('blind reading gives nothing away, then shows found, missed and extra',async({page})=>{
 await page.goto('native.html');await page.locator('.rdStart').click();await expect(page.locator('.rdList button')).toHaveCount(12)
 await expect(page.locator('.caseGrid')).toBeHidden();await expect(page.locator('#cases')).not.toContainText(/limfom|metastaze|cancer/i,{useInnerText:true});await accessible(page,'case chooser')
 await page.locator('.rdList button').nth(3).click();await page.locator('.rdMark').waitFor({timeout:45000})
 expect(await page.locator('body').innerText()).not.toMatch(/metasta|colorect|leziuni conturate|raport/i);expect(page.url()).not.toMatch(/liver|case=/)
 await expect(page.locator('.cpTabs')).toHaveCount(0);await accessible(page,'reading')
 // Two lesions, one repeat, one mark in the corner of the volume, one deleted.
 const [a,b]=[await centre(page,'liver',1),await centre(page,'liver',2)]
 await mark(page,a);await mark(page,a);await mark(page,b);await mark(page,a.map((x,i)=>i===0?x+2:x));await mark(page,[5,5,5]);await mark(page,[9,9,9])
 await expect(page.locator('.rdRow')).toHaveCount(5);await page.locator('.rdRow').last().getByRole('button',{name:'Șterge'}).click();await expect(page.locator('.rdRow')).toHaveCount(4)
 await finish(page);await expect(page.locator('#casePanel h1')).toHaveText('Rezultat: 2 / 5 leziuni găsite');await expect(page.locator('.rdMiss')).toHaveCount(3);await expect(page.locator('.rdOk')).toHaveCount(2)
 await expect(page.locator('.rdExtra')).toHaveCount(1);await expect(page.locator('.rdExtra')).toContainText('Neconturat în setul de date');await expect(page.locator('#casePanel')).toContainText('Colorectal-Liver-Metastases');await accessible(page,'result')
 await page.keyboard.press('m');await expect(page.locator('.rdExtra')).toHaveCount(1)
 await page.click('#theme');await accessible(page,'result, light theme');await page.click('#theme')
 await page.locator('.rdMiss').first().click();expect(await page.evaluate(()=>vxMPR.pos())).toEqual(await centre(page,'liver',3))
 await page.getByRole('button',{name:'Alt caz'}).click();await expect(page.locator('.rdList button').nth(3)).toContainText('Ultima citire: 2 / 5')
})
test('the result opens the full case, and a reload keeps the reading blind',async({page})=>{
 await start(page,5);await page.reload();await page.locator('.rdMark').waitFor({timeout:45000});await finish(page)
 await expect(page.locator('#casePanel h1')).toContainText('0 / 1');await page.getByRole('button',{name:'Deschide cazul complet'}).click()
 await page.locator('.cpTabs').waitFor({timeout:45000});await expect(page.locator('#casePanel h1')).toHaveText('Masă renală solidă');expect(page.url()).toContain('case=kidney')
 await page.click('#reset');await expect(page.locator('.caseCard').first()).toBeVisible()
})
test('PET/CT reading: the MIP without the exercise, extra marks explained',async({page})=>{
 await start(page,1,'&lang=en');const panel=page.locator('#casePanel')
 await panel.getByRole('button',{name:'Fusion',exact:true}).click();await page.locator('.cpMip canvas').waitFor({timeout:45000});await expect(page.locator('.cpChips')).toHaveCount(0)
 const trap=await page.evaluate(async()=>(await (await fetch('patho/lung/pet.json')).json()).foci.find(f=>f.is==='trap').at)
 await mark(page,trap);await mark(page,await centre(page,'lung',1));await finish(page)
 await expect(page.locator('#casePanel h1')).toContainText('1 / 3');await expect(page.locator('.rdExtra')).toContainText('brown fat');await accessible(page,'PET result')
})
test('a case without lesions: no marks is the right answer, brown fat is explained',async({page})=>{
 await start(page,7);expect(await page.locator('body').innerText()).not.toMatch(/grăsime brună|FDG-PET-CT-Lesions|negativ/i);await finish(page)
 const panel=page.locator('#casePanel');await expect(panel.locator('h1')).toHaveText('Rezultat: corect, nicio leziune');await expect(panel.getByRole('button',{name:'Deschide cazul complet'})).toHaveCount(0)
 await expect(panel).toContainText('Despre caz');await panel.locator('.rdSource summary').click();await expect(panel.locator('.rdSource a').first()).toHaveAttribute('href',/doi\.org/);await accessible(page,'negative result')
 await panel.getByRole('button',{name:'Citește din nou'}).click();await page.locator('.rdMark').waitFor({timeout:45000})
 const trap=await page.evaluate(async()=>(await (await fetch('patho/r1/pet.json')).json()).foci.find(f=>f.at[2]===68).at)
 await mark(page,trap);await finish(page);await expect(panel.locator('h1')).toHaveText('Rezultat: caz fără leziuni conturate');await expect(page.locator('.rdExtra')).toContainText('grăsime brună')
 await panel.getByRole('button',{name:'Alt caz'}).click();await expect(page.locator('.rdList button').nth(6)).toContainText('1 marcaj în plus')
})
for(const [n,id,extra] of [[8,'r2','tiroid'],[9,'r3','calcificat'],[10,'r4'],[11,'r5','biliar'],[12,'r6']])test('reading-only case '+n,async({page})=>{
 await start(page,n);expect(page.url()).not.toContain(id)
 const c=await page.evaluate(async id=>{const c=await (await fetch('patho/'+id+'/case.json')).json();return {...c,traps:c.traps||(c.pet?(await (await fetch('patho/'+id+'/pet.json')).json()).foci:[])}},id),shown=await page.locator('body').innerText()
 expect(shown).not.toContain(c.title.ro);expect(shown).not.toContain(c.source.collection);for(const s of c.structures)expect(shown).not.toContain(s.name.ro)
 for(const s of c.structures)await mark(page,s.center);if(c.traps.length)await mark(page,c.traps[0].at);await finish(page)
 const all=c.structures.length;await expect(page.locator('#casePanel h1')).toHaveText(`Rezultat: ${all} / ${all} leziuni găsite`);await expect(page.locator('.rdMiss')).toHaveCount(0)
 if(extra)await expect(page.locator('.rdExtra')).toContainText(new RegExp(extra,'i'));await expect(page.locator('#casePanel')).toContainText(c.source.collection);await expect(page.getByRole('button',{name:'Deschide cazul complet'})).toHaveCount(0)
})
test('reading-only cases stay out of the cards, the exam and the case address',async({page})=>{
 await page.goto('native.html?case=r4');await expect(page.locator('.caseCard')).toHaveCount(6);await expect(page.locator('#casePanel')).toBeHidden();await expect(page.locator('#cases')).not.toContainText('Trei metastaze')
})
test('local saving off: the result is not kept',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('voxira.local.off','1'));await start(page,5);await finish(page);expect(await page.evaluate(()=>localStorage.getItem('voxira.read.v1'))).toBeNull()
})
test.describe('phone',()=>{
 test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 test('reading fits on a phone, with the mark button always in reach',async({page})=>{
  await start(page,1);await fits(page);await accessible(page,'reading on a phone');await expect(page.locator('.rdMark')).toBeInViewport()
  await page.locator('.rdMark').tap();await expect(page.locator('.rdRow')).toHaveCount(1);await finish(page);await fits(page);await accessible(page,'result on a phone')
 })
})
