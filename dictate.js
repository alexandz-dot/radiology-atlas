'use strict'
// Voxira · optional dictation into a text field, with the browser's own speech recognition.
// Some browsers send the audio to their maker's servers, so it is off until the user agrees.
window.vxDictate=(()=>{
 const Engine=window.SpeechRecognition||window.webkitSpeechRecognition
 let agreed=false,active=null
 function stop(){active?.stop()}
 function attach(button,area,en){
  if(!Engine){button.hidden=true;return}
  const t=(a,b)=>en?b:a,idle=t('Dictează','Dictate')
  button.textContent=idle;button.setAttribute('aria-pressed',false)
  button.onclick=()=>{
   if(active){stop();return}
   if(!agreed&&!confirm(t('Dictarea folosește recunoașterea vocală a browserului. Unele browsere (de exemplu Chrome) trimit sunetul la serverele producătorului. Nu dicta date care identifică pacientul. Continui?','Dictation uses the speech recognition of your browser. Some browsers (for example Chrome) send the audio to their maker’s servers. Do not dictate anything that identifies a patient. Continue?')))return
   agreed=true
   const r=new Engine();r.lang=en?'en-US':'ro-RO';r.continuous=true;r.interimResults=false
   r.onresult=e=>{
    for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){
     const text=e.results[i][0].transcript.trim(),at=area.selectionStart??area.value.length
     const gap=at&&!/\s$/.test(area.value.slice(0,at))?' ':''
     area.setRangeText(gap+text,at,area.selectionEnd??at,'end');area.dispatchEvent(new Event('input',{bubbles:true}))
    }
   }
   r.onerror=e=>{button.title=e.error==='not-allowed'?t('Accesul la microfon a fost refuzat.','Microphone access was refused.'):t('Dictarea s-a oprit: ','Dictation stopped: ')+e.error}
   r.onend=()=>{active=null;button.textContent=idle;button.setAttribute('aria-pressed',false)}
   active=r;button.textContent=t('Oprește dictarea','Stop dictation');button.setAttribute('aria-pressed',true);r.start()
  }
 }
 return {attach,stop,supported:!!Engine}
})()
