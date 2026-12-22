// Every test fails on a script error, a console error, a missing file or a request to another site.
const base=require('@playwright/test'),fs=require('node:fs')
const axeSource=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8')
const test=base.test.extend({
 problems:[async({page,baseURL},use)=>{
  const list=[]
  page.on('pageerror',e=>list.push('script error: '+e.message))
  page.on('console',m=>m.type()==='error'&&list.push('console: '+m.text()))
  page.on('response',r=>r.status()>=400&&list.push(r.status()+' '+r.url()))
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(baseURL))list.push('external request: '+r.url())})
  await use(list)
  base.expect(list,'problems on the page').toEqual([])
 },{auto:true}]
})
const {expect}=base
async function accessible(page,what='page'){
 await page.evaluate(axeSource)
 const found=await page.evaluate(async()=>(await axe.run()).violations.map(v=>v.id+' · '+v.nodes.slice(0,3).map(n=>n.target.join(' ')).join(', ')))
 expect(found,'accessibility of '+what).toEqual([])
}
const fits=async page=>expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'horizontal overflow').toBeLessThanOrEqual(0)
const atlasReady=page=>page.waitForFunction(()=>vol&&!vol.busy&&vol.ready(pos[2]),null,{timeout:45000})
async function openAtlas(page,query='hub=off'){await page.goto('index.html?'+query);await atlasReady(page)}
async function openCase(page,id,query=''){await page.goto('native.html?case='+id+query);await page.locator('.cpItem').first().waitFor({timeout:45000})}
// Draw a line from (x,y) to (x+dx,y+dy); x and y are fractions of the canvas.
async function drag(page,canvas,dx,dy=0,x=.4,y=.5){
 const r=await canvas.boundingBox(),a=r.x+r.width*x,b=r.y+r.height*y
 await page.mouse.move(a,b);await page.mouse.down();await page.mouse.move(a+dx/2,b+dy/2);await page.mouse.move(a+dx,b+dy);await page.mouse.up()
}
module.exports={test,expect,accessible,fits,atlasReady,openAtlas,openCase,drag}
