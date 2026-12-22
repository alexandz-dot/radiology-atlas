'use strict'
// Voxira · timed exam, case of the day and progress by skill for the pathology cases.
// Used by patho.js. Everything is stored only on this device, and only if local saving is on.
globalThis.window??=globalThis
window.vxExam=(()=>{
 const SKILLS='voxira.skills.v1',DAY=864e5,COUNT=10,SECONDS=60
 const names={loc:['Localizare','Localisation'],stage:['Stadializare și scoruri','Staging and scores'],measure:['Măsurare și răspuns','Measurement and response'],char:['Caracterizare și conduită','Characterisation and management'],anat:['Anatomie CT','CT anatomy']}
 const read=()=>{try{return JSON.parse(localStorage.getItem(SKILLS))||{}}catch{return {}}}
 function record(skill,right){
  if(!names[skill]||localStorage.getItem('voxira.local.off'))return
  const all=read(),[a,b]=all[skill]||[0,0]
  all[skill]=[a+(right?1:0),b+1]
  try{localStorage.setItem(SKILLS,JSON.stringify(all))}catch{}
 }
 // 5.1: spaced review. A wrong answer comes back after 1 day; each right answer on review
 // moves it to 3, 7, then 21 days; after that it leaves the list. Stored only on this device.
 // Keys: "<case>:<question>" for pathology cases, "atlas:<region>:<item>" for the regional anatomy quiz.
 const REVIEW='voxira.review.v1',GAPS=[1,3,7,21]
 const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/DAY)
 const reviews=()=>{try{return JSON.parse(localStorage.getItem(REVIEW))||{}}catch{return {}}}
 function schedule(key,right){
  if(localStorage.getItem('voxira.local.off'))return
  const all=reviews(),r=all[key]
  if(!right)all[key]={box:0,due:today()+GAPS[0]}
  else if(r){if(r.due>today())return;if(r.box+1>=GAPS.length)delete all[key];else all[key]={box:r.box+1,due:today()+GAPS[r.box+1]}}
  else return
  try{localStorage.setItem(REVIEW,JSON.stringify(all))}catch{}
 }
 const due=(prefix='')=>Object.entries(reviews()).filter(([k,r])=>k.startsWith(prefix)&&r.due<=today()).map(([k])=>k)
 // Same case for everyone on a given local day.
 const caseOfDay=(list,now=new Date())=>list[Math.floor((now.getTime()-now.getTimezoneOffset()*6e4)/DAY)%list.length]
 // Questions flagged "images" need the open CT, so they stay out of the exam.
 function draw(index,n=COUNT,random=Math.random){
  const pool=index.filter(Boolean).flatMap(c=>c.questions.map((q,i)=>({c,q,i,key:c.id+':'+i}))).filter(x=>!x.q.images)
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  return pool.slice(0,n)
 }
 function skills(box,{el,t}){
  const all=read(),rows=Object.entries(names).filter(([k])=>all[k]?.[1])
  if(!rows.length)return
  const wrap=el('section',box,null,'skills')
  el('h3',wrap,t('Progres pe competențe','Progress by skill'))
  for(const [k,name] of rows){
   const [a,b]=all[k],row=el('div',wrap,null,'skillRow')
   el('span',row,t(...name))
   const m=el('progress',row);m.max=b;m.value=a;m.setAttribute('aria-label',t(...name))
   el('small',row,a+' / '+b)
  }
 }
 function start(index,{el,t,L,schedule,done,open}){
  const items=draw(index),answers=items.map(()=>null),end=Date.now()+items.length*SECONDS*1000
  const dialog=el('dialog',document.body,null,'exam');dialog.setAttribute('aria-label',t('Examen','Exam'))
  let n=0,over=false,timer=0
  const clock=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
  function close(){clearInterval(timer);dialog.close();dialog.remove();done()}
  dialog.oncancel=e=>{e.preventDefault();if(over||confirm(t('Închizi examenul? Răspunsurile nu se păstrează.','Leave the exam? Answers are not kept.')))close()}
  function step(){
   dialog.replaceChildren()
   const {c,q}=items[n],head=el('div',dialog,null,'examHead')
   el('strong',head,t('Întrebarea ','Question ')+(n+1)+' / '+items.length)
   const time=el('span',head,clock(),'examTime');time.setAttribute('role','timer')
   el('button',head,t('Renunță','Leave')).onclick=()=>dialog.oncancel(new Event('cancel'))
   const about=el('div',dialog,null,'examCase'),img=el('img',about);img.alt='';img.src='patho/'+c.id+'/thumb.webp'
   const text=el('div',about);el('b',text,L(c.title));el('p',text,L(c.context))
   const box=el('div',dialog,null,'cpQ');el('strong',box,L(q.q))
   q.options.forEach((o,j)=>{const b=el('button',box,L(o));b.setAttribute('aria-pressed',answers[n]===j);b.onclick=()=>{answers[n]=j;step()}})
   const row=el('div',dialog,null,'cpRow')
   const back=el('button',row,t('Înapoi','Back'));back.disabled=!n;back.onclick=()=>{n--;step()}
   const last=n===items.length-1,next=el('button',row,last?t('Încheie examenul','Finish exam'):t('Următoarea','Next'))
   next.className='primary';next.onclick=()=>{if(!last){n++;step();return}
    const left=answers.filter(a=>a===null).length
    if(!left||confirm(left+t(' fără răspuns. Închei examenul?',' unanswered. Finish the exam?')))finish()}
  }
  function finish(){
   if(over)return
   over=true;clearInterval(timer);dialog.replaceChildren()
   const right=items.filter((x,i)=>answers[i]===x.q.answer).length
   items.forEach((x,i)=>{const ok=answers[i]===x.q.answer;record(x.q.skill,ok);schedule(x.key,ok)})
   const head=el('div',dialog,null,'examHead');el('strong',head,t('Rezultat: ','Result: ')+right+' / '+items.length)
   const shut=el('button',head,t('Închide','Close'));shut.onclick=close
   el('p',dialog,t('Întrebările greșite sau fără răspuns intră la repetare de mâine, dacă salvarea locală este activă.','Missed or unanswered questions come back for review from tomorrow, if local saving is on.'),'cpNote')
   items.forEach((x,i)=>{
    const ok=answers[i]===x.q.answer,d=el('details',dialog,null,'examItem '+(ok?'ok':'miss'))
    el('summary',d,(ok?'✓ ':'✗ ')+L(x.q.q))
    if(!ok)el('p',d,t('Răspunsul tău: ','Your answer: ')+(answers[i]===null?'—':L(x.q.options[answers[i]])))
    el('p',d,t('Corect: ','Correct: ')+L(x.q.options[x.q.answer]));el('p',d,L(x.q.explain))
    el('button',d,t('Deschide cazul','Open case')).onclick=()=>{close();open(x.c.id)}
   })
   shut.focus()
  }
  step();dialog.showModal()
  timer=setInterval(()=>{const time=dialog.querySelector('.examTime');if(time)time.textContent=clock();if(Date.now()>=end)finish()},500)
 }
 // RECIST 1.1 arithmetic for target lesions, two time points (the baseline is the nadir).
 function recist(base,now){
  if(!(base>0)||!(now>=0))return null
  const r=x=>Math.round(x*10)/10,diff=r(now-base),pct=100*(now-base)/base
  return {diff,pct:r(pct),code:pct>=20-1e-9&&diff>=5?'PD':pct<=-30+1e-9?(now===0?'CR':'PR'):'SD'}
 }
 return {schedule,due,size:list=>draw(list).length,recist,record,caseOfDay,draw,skills,start,names,minutes:COUNT*SECONDS/60,count:COUNT}
})()
if(typeof module!=='undefined')module.exports=window.vxExam
