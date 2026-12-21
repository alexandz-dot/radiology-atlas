'use strict'
// Distances are stored as hundredths of a millimetre for exact threshold tests.
// This engine compares recorded measurements. It never assigns an overall response.
const vxOncoCore=(()=>{
 const mm=x=>{
  const raw=String(x??'').trim().replace(',','.')
  return /^\d{1,4}(\.\d{1,2})?$/.test(raw)?Math.round(Number(raw)*100):null
 }
 const quantitative=r=>r.kind==='T'||r.kind==='NLT'
 const isNew=r=>r.kind==='NLT'||r.kind==='NLNT'
 const minimum=r=>r.organ==='nodes'?1500:1000
 function analyze(data){
  const {rows,visits}=data,end=visits.length-1,issues=[],missing=[]
  const targets=rows.filter(r=>r.kind==='T'),fresh=rows.filter(r=>r.kind==='NLT')
  const numbers=new Map(),invalid=new Set()
  for(const list of [targets,fresh]){
   if(list.length>5)issues.push(['limit',list[0].kind])
   for(const organ of new Set(list.map(r=>r.organ))){
    const same=list.filter(r=>r.organ===organ)
    if(same.length>2)issues.push(['organ',same.map(r=>r.id).join(', ')])
   }
  }
  let last=0
  for(let i=1;i<=end;i++){
   const day=visits[i].day
   if(day!==''){
    if(!/^\d{1,5}$/.test(day)||+day<=last)issues.push(['order','T'+i])
    last=+day
   }
   if(!rows.some(r=>isNew(r)&&r.start===i)&&!visits[i].survey)missing.push(['survey','T'+i])
  }
  for(const r of rows){
   const nums=visits.map(()=>null)
   numbers.set(r,nums)
   if(!r.site.trim())missing.push(['site',r.id])
   for(let i=r.start;i<=end;i++){
    const v=r.values[i]??'',label=r.id+' · T'+i
    if(!v&&v!==0){missing.push(['blank',label]);continue}
    if(!quantitative(r))continue
    nums[i]=mm(v)
    if(nums[i]===null){
     invalid.add(label);issues.push(['number',label])
    }else if(i===r.start&&nums[i]<minimum(r)){
     invalid.add(label);issues.push([r.organ==='nodes'?'short':'long',label])
    }
   }
  }
  function sum(list,i){
   const cohort=list.filter(r=>r.start<=i)
   if(!cohort.length||cohort.some(r=>numbers.get(r)[i]===null))return null
   return cohort.reduce((s,r)=>s+numbers.get(r)[i],0)
  }
  const totals=visits.map((_,i)=>sum(targets,i))
  const newTotals=visits.map((_,i)=>sum(fresh,i))
  const base=totals[0],now=totals[end],prior=totals.slice(0,-1)
  const nadir=prior.length&&prior.every(v=>v!==null)?Math.min(...prior):null
  const ref=nadir===null?null:prior.lastIndexOf(nadir)
  const clear=i=>targets.length>0&&targets.every(r=>{
   const n=numbers.get(r)[i]
   return n!==null&&(r.organ==='nodes'?n<1000:n===0)
  })
  let signal='incomplete'
  if(!targets.length)signal='none'
  else if(issues.length)signal='invalid'
  else if(now!==null&&base!==null&&nadir!==null){
   const priorClear=prior.some((_,i)=>clear(i))
   if(clear(end))signal='clear'
   else if(priorClear||nadir===0)signal='manual'
   else if((now-nadir)>=500&&now*100>=120*nadir)signal='growth'
   else if(now*100<=70*base)signal='shrink'
   else signal='between'
  }
  const changes=[]
  if(rows.some(r=>isNew(r)&&r.start===end))changes.push('new')
  if(rows.some(r=>r.kind==='NT'&&r.values[end]==='pd'))changes.push('nt')
  const prev=end-1
  const dayDiff=prev>0&&visits[prev].day&&visits[end].day&&!issues.some(i=>i[0]==='order')?
   Number(visits[end].day)-Number(visits[prev].day):null
  // Compare only the cohort already present at the previous time point.
  const priorNew=fresh.filter(r=>r.start<=prev)
  const compare=list=>{
   const a=sum(list,prev),b=sum(list,end)
   return a===null||b===null?null:b-a
  }
  const targetDiff=compare(targets),newDiff=compare(priorNew)
  const increased=kind=>rows.some(r=>r.kind===kind&&r.start<=prev&&['pd','larger'].includes(r.values[end]))
  return {issues,missing,invalid,totals,newTotals,base,now,nadir,ref,signal,changes,dayDiff,targetDiff,newDiff,
   ntIncreased:increased('NT'),nlntIncreased:increased('NLNT')}
 }
 return Object.freeze({analyze,mm,quantitative,isNew,minimum})
})()
