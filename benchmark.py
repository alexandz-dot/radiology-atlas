from playwright.sync_api import sync_playwright
import time,sys,json
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-precise-memory-info'])
 mobile=len(sys.argv)==1
 c=b.new_context(viewport={'width':390,'height':844} if mobile else {'width':1440,'height':900},is_mobile=mobile,has_touch=mobile,device_scale_factor=2 if mobile else 1)
 p=c.new_page();p.on('pageerror',lambda e: print('ERROR',e,flush=True));e=p.evaluate
 session=c.new_cdp_session(p)
 if mobile:session.send('Emulation.setCPUThrottlingRate',{'rate':4})
 t=time.time();p.goto('http://127.0.0.1:8242/',wait_until='domcontentloaded')
 def wait(s):
  p.wait_for_function(s,timeout=60000)
  print(s,round(time.time()-t,2),session.send('Runtime.getHeapUsage'),flush=True)
 wait('ready.size>0')
 wait('ready.size===36')
 print(e('[x,y,z,readout.textContent,document.body.scrollWidth,marks.children.length]'))
 assert e("ready.size===36 && V[pos(98,149,75)]===-890 && document.body.scrollWidth===innerWidth")
 e("mix.open=true;mix.querySelectorAll('input')[1].click();chapter(2);chapter(0)")
 assert e("pinned.has(1) && enabled(15)")
 e("mix.querySelector('select').selectedIndex=1;mix.querySelector('select').dispatchEvent(new Event('change'))")
 assert e("marks.querySelectorAll('button').length===1")
 e("mix.open=false;start()")
 p.screenshot(path='mobile.png' if mobile else 'desktop.png')
 e('pinGroup(1,true);pinGroup(5,true);chapter(1);lines.click()')
 for view in ['ax','co','sa']:
  if mobile:e('setPane("'+view+'")')
  print(view,e('''async()=>{let a=[];for(let i=0;i<24;i++){await new Promise(requestAnimationFrame);const t=performance.now();if(mobilePane==='co')y++;else if(mobilePane==='sa')x++;else z++;navigate();a.push(performance.now()-t)}return a.sort((a,b)=>a-b).filter((_,i)=>i===12||i===22)}'''),flush=True)
 print("Buffers",e("V.byteLength+base.byteLength+extra.byteLength+air.byteLength"));p.wait_for_timeout(400);print("refined",e("[ax.width,co.width,sa.width]"))
 for i in [2,3,4,0]:e(f'chapter({i})')
 if mobile:e('setPane("vol")')
 wait('pointsReady')
 p.wait_for_timeout(700)
 print(e('points.reduce((s,p)=>s+p.byteLength,0)'))
 e('setPane("ax");lang.value="en";ui();start()')
 p.wait_for_function('navigator.serviceWorker.controller!==null')
 c.set_offline(True);p.reload();wait('ready.size===36')
 b.close()
