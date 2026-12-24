// App icons, the picture shown when a link is shared and the four pictures of the start page.
// Needs Playwright and the site served locally: node tools/brand/build.cjs http://localhost:8123/ WORK
// Leaves the icons in the root (PNG) and the pictures in WORK as PNG; tools/brand/webp.py turns those into home/*.webp.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..'),[base,work]=process.argv.slice(2)
const svg=fs.readFileSync(path.join(root,'voxira.svg'),'utf8')
;(async()=>{
 const b=await chromium.launch(),p=await b.newPage()
 const page=async(w,h,html,file)=>{await p.setViewportSize({width:w,height:h});await p.setContent('<style>*{margin:0;box-sizing:border-box}body{background:#121218;display:grid;place-items:center;height:100vh;font-family:Inter,"Segoe UI",system-ui,sans-serif;color:#f3f1fc}</style>'+html);await p.screenshot({path:file})}
 const mark=(s,y=3)=>`<div style="width:${s}px;height:${s}px;transform:translateY(${y}%)">${svg.replace(/width="40" height="40"/,'width="100%" height="100%"')}</div>`
 for(const n of [192,512])await page(n,n,mark(n*.6),path.join(root,`icon-${n}.png`))
 await page(512,512,mark(250),path.join(root,'icon-maskable.png'))
 const S={viewport:{width:1440,height:900},deviceScaleFactor:2,serviceWorkers:'block'}
 const shot=async(url,ready,act,sel,clip,file)=>{const x=await b.newContext(S),q=await x.newPage();await q.goto(base+url);await ready(q);await act?.(q);await q.waitForTimeout(1200);const r=await q.locator(sel).first().boundingBox();await q.screenshot({path:path.join(work,file),clip:clip(r)});await x.close()}
 const mid=(r,w,h,dx=0,dy=0)=>({x:r.x+(r.width-w)/2+dx,y:r.y+(r.height-h)/2+dy,width:w,height:h})
 await shot('eco.html',q=>q.waitForSelector('body[data-ready=ct]'),async q=>{await q.locator('#ecList button').nth(1).click();await q.waitForTimeout(1200);await q.locator('#ecTools button').first().click()},'#us',r=>mid(r,440,248,0,-14),'eco.png')
 await shot('native.html?case=lung',q=>q.waitForSelector('#planes canvas'),async q=>{await q.waitForTimeout(2500);await q.getByRole('button',{name:'Fuziune'}).click()},'#planes canvas',r=>mid(r,440,248,0,40),'cases.png')
 await shot('native.html?case=followup',q=>q.waitForSelector('#planes canvas'),q=>q.waitForTimeout(2500),'#planes canvas',r=>mid(r,440,248,-40,-70),'report.png')
 const pic=f=>'data:image/'+path.extname(f).slice(1)+';base64,'+fs.readFileSync(f).toString('base64')
 await page(1200,630,`<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#15141b"><img src="${pic(path.join(root,'atlas3d/cover.webp'))}" style="position:absolute;right:-150px;top:0;height:630px"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#15141b 34%,#15141b00 62%)"></div><div style="position:absolute;left:76px;top:150px">${mark(120,0)}<h1 style="font-size:92px;letter-spacing:-4px;margin-top:18px">Voxira</h1><p style="font-size:34px;line-height:1.35;color:#c9c6da;margin-top:6px">Atlas 3D, CT, ecografie<br>și cazuri oncologice</p></div></div>`,path.join(root,'home/share.png'))
 await b.close()
})()
