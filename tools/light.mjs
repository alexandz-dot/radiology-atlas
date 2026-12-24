// Builds light.css and native-light.css from the dark stylesheets: node tools/light.mjs
// Every colour keeps its hue; its lightness is mirrored. Areas that show images stay dark.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..')
const sets={
 'light.css':{files:['station','atlas','voxira','reference-search','report','read','oncology','work','pet'],
  dark:'.viewport,#projection,#preview,canvas,.rpPrint,.vxBody3',text:'#f4f3fc'},
 'native-light.css':{files:['native','eco','atlas3d'],dark:'#planes article>canvas,.cpOther canvas,#printDoc,.ecView',text:'#e3e1ee',back:'#030406'}
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,gam=c=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055
function toLch(r,g,b){
 [r,g,b]=[r,g,b].map(x=>lin(x/255))
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b)
 const L=.2104542553*l+.793617785*m-.0040720468*s,A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s
 return [L,Math.hypot(A,B),Math.atan2(B,A)]
}
function toRgb(L,C,h){
 for(;;C*=.95){
  const A=C*Math.cos(h),B=C*Math.sin(h),l=(L+.3963377774*A+.2158037573*B)**3,m=(L-.1055613458*A-.0638541728*B)**3,s=(L-.0894841775*A-1.291485548*B)**3
  const c=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]
  if(C<.002||c.every(x=>x>=-.001&&x<=1.001))return c.map(x=>Math.round(255*clamp(gam(clamp(x,0,1)),0,1)))
 }
}
function parse(x){
 if(x==='white')return [255,255,255,1];if(x==='black')return [0,0,0,1]
 if(x[0]==='#'){let h=x.slice(1);if(h.length<5)h=[...h].map(c=>c+c).join('');const n=h.match(/../g).map(y=>parseInt(y,16));return [n[0],n[1],n[2],n.length>3?n[3]/255:1]}
 const n=x.match(/[\d.]+%?/g).map(y=>y.endsWith('%')?parseFloat(y)/100:+y);return [n[0],n[1],n[2],n[3]??1]
}
// role: text must stay dark enough on light panels; surfaces are mirrored on a softer scale.
export function flip(x,role){
 const [r,g,b,a]=parse(x);let [L,C,h]=toLch(r,g,b)
 if(role==='shadow')return `rgba(60,50,90,${+(a*.35).toFixed(3)})`
 if(role==='text')L=L>.6?clamp(.98-L*.72,.24,.45):clamp(1.3-L,.9,.99)
 else if(L<.45){L=clamp(1.045-L*.48,.84,.995);C*=.55}
 else{L=clamp(1.18-L*.85,.42,.72);C*=1.15}
 const c=toRgb(L,C,h),hex='#'+c.map(y=>y.toString(16).padStart(2,'0')).join('')
 return a<1?hex+Math.round(a*255).toString(16).padStart(2,'0'):hex
}
const COLOR=/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black)\b/gi
const isText=p=>/^(color|fill|stroke|caret-color|-webkit-text-fill-color)$/.test(p)
const textVars=/^--(text|muted|a|blue|purple|ink|fg|dim)$/
function blocks(css){
 css=css.replace(/\/\*[\s\S]*?\*\//g,'');const out=[];let i=0
 while(i<css.length){
  const a=css.indexOf('{',i);if(a<0)break
  let d=1,j=a+1;while(d&&j<css.length){if(css[j]==='{')d++;if(css[j]==='}')d--;j++}
  out.push([css.slice(i,a).replace(/^[^@]*;/,'').trim(),css.slice(a+1,j-1)]);i=j
 }
 return out
}
export function split(s,sep){
 const out=[];let d=0,q='',cur=''
 for(const c of s){if(q){if(c===q)q=''}else if(c==='"'||c==="'")q=c;else if('(['.includes(c))d++;else if(')]'.includes(c))d--
  if(c===sep&&!d&&!q){out.push(cur);cur=''}else cur+=c}
 return [...out,cur].map(x=>x.trim()).filter(Boolean)
}
export function build(name){
 const {files,dark,text,back}=sets[name],vars=new Map(),L=':where(html[data-theme=light])',not=`:where(:not(${dark},:is(${dark}) *))`
 function rules(css){
  let out=''
  for(const [sel,body] of blocks(css)){
   if(/^@(media|supports|container|layer)/.test(sel)){if(/print/.test(sel))continue;const inner=rules(body);if(inner)out+=sel+'{'+inner+'}\n';continue}
   if(sel[0]==='@')continue
   const keep=[]
   for(const d of split(body,';')){
    const k=d.indexOf(':'),p=d.slice(0,k).trim(),v=d.slice(k+1).trim()
    if(sel===':root'&&p.startsWith('--')&&COLOR.test(v))vars.set(p,v)
    COLOR.lastIndex=0
    // “none” has no colour, but it must still cancel an earlier coloured rule here as well.
    if(/^(none|transparent|0)( ?!important)?$/.test(v)&&/^(background|border|box-shadow)/.test(p)&&!/radius|size|position|repeat|spacing/.test(p)){keep.push(p+':'+v);continue}
    if(!COLOR.test(v)||/url\(/.test(v)){COLOR.lastIndex=0;continue}
    COLOR.lastIndex=0
    const role=/shadow/.test(p)?'shadow':isText(p)||textVars.test(p)?'text':'surface'
    keep.push(p+':'+v.replace(COLOR,x=>flip(x,role)))
   }
   if(!keep.length)continue
   const list=split(sel,',').map(s=>{
    if(/^(:root|html)$/.test(s))return 'html[data-theme=light]'
    const m=s.match(/(::?(?:before|after|placeholder|marker|backdrop|-webkit-[\w-]+|-moz-[\w-]+))*$/)[0],base=s.slice(0,s.length-m.length)
    return /^html\b/.test(base)?L+base.slice(4)+not+m:L+' '+(base||'*')+not+m
   })
   out+=list.join(',')+'{'+keep.join(';')+'}\n'
  }
  return out
 }
 const css=files.map(f=>rules(fs.readFileSync(path.join(root,f+'.css'),'utf8'))).join('')
 const keep=[...vars].map(([k,v])=>k+':'+v).join(';')
 return '/* Generated by tools/light.mjs. Do not edit: change the dark styles and run it again. */\nhtml[data-theme=light]{color-scheme:light}\n'+css+`html[data-theme=light] :is(${dark}){color-scheme:dark;color:${text}${back?';background:'+back:''}${keep?';'+keep:''}}\n`
}
export const names=Object.keys(sets)
if(process.argv[1]===fileURLToPath(import.meta.url))for(const n of names){const css=build(n);fs.writeFileSync(path.join(root,n),css);console.log(n,css.length)}
