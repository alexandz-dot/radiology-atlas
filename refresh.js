'use strict'
// Pull down to reload, on phones and tablets. The browser does this by itself on a page that scrolls; the atlas and its start page
// fill the screen and never scroll, and an app installed on an iPhone has neither the gesture nor a reload button.
;(()=>{
 const en=new URLSearchParams(location.search).get('lang')==='en',t=(a,b)=>(document.documentElement.lang==='en'||en)?b:a
 const touch=navigator.maxTouchPoints>0,installed=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
 window.vxRefresh=Object.freeze({touch,installed})
 if(!touch||!(document.documentElement.hasAttribute('data-fixed')||navigator.standalone===true))return
 const FAR=84
 let from=null,bar=null
 // Only from the top of what is under the finger, and never from an image, a slider or a field.
 function free(e){
  if(!e.closest||e.closest('canvas,input,textarea,select,[contenteditable],.viewport'))return false
  for(let n=e;n&&n!==document.documentElement;n=n.parentElement){
   const c=getComputedStyle(n);if(c.touchAction==='none')return false
   if(n!==document.body&&n.scrollTop>0&&/auto|scroll/.test(c.overflowY))return false
  }
  return document.querySelector('dialog[open]')||document.scrollingElement.scrollTop<=0
 }
 function show(d){
  if(!bar){
   bar=document.createElement('div');bar.className='vxPull';bar.setAttribute('role','status');document.body.append(bar)
   if(bar.showPopover){bar.popover='manual';bar.showPopover()} // above an open window
  }
  bar.textContent=d>=FAR?t('Eliberează pentru reîncărcare','Release to reload'):t('Trage pentru reîncărcare','Pull to reload')
  bar.classList.toggle('on',d>=FAR);bar.style.transform='translate(-50%,'+Math.min(d,130)*.55+'px)';bar.style.opacity=Math.min(1,d/50)
 }
 function end(){from=null;bar?.remove();bar=null}
 addEventListener('touchstart',e=>{from=e.touches.length===1&&free(e.target)?{x:e.touches[0].clientX,y:e.touches[0].clientY,d:0,on:false}:null},{passive:true})
 addEventListener('touchmove',e=>{
  if(!from)return
  if(e.touches.length>1)return end()
  const x=e.touches[0].clientX-from.x,y=e.touches[0].clientY-from.y
  if(!from.on){if(Math.abs(x)>10&&Math.abs(x)>y||y<-6){from=null;return}if(y<12)return;from.on=true}
  if(e.cancelable)e.preventDefault()
  from.d=Math.max(0,y-12);show(from.d)
 },{passive:false})
 addEventListener('touchend',()=>{
  if(!from?.on)return end()
  const go=from.d>=FAR
  if(!go)return end()
  from=null;bar.textContent=t('Se reîncarcă…','Reloading…');location.reload();setTimeout(end,4000) // still here if the person chose to stay
 })
 addEventListener('touchcancel',end)
})()
