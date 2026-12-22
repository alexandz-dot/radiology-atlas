'use strict'
// Display preferences (theme, automatic window). Same local-saving switch as notes and reports.
window.vxTheme=(()=>{
 const KEY='voxira.view.v1',root=document.documentElement,sheet=document.currentScript.dataset.light
 const off=()=>{try{return localStorage.getItem('voxira.local.off')==='1'}catch{return true}}
 let v={};try{if(!off())v=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
 function apply(){
  const light=v.light===true
  root.dataset.theme=light?'light':'dark'
  let link=document.getElementById('lightCss')
  if(light&&!link){link=document.createElement('link');link.id='lightCss';link.rel='stylesheet';link.href=sheet;document.head.append(link)}
  const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=light?'#f3f2f7':'#121218'
 }
 function set(k,x){v[k]=x;try{if(!off())localStorage.setItem(KEY,JSON.stringify(v))}catch{}if(k==='light')apply()}
 apply()
 // The link has to follow the page's own styles.
 document.addEventListener('DOMContentLoaded',()=>{const l=document.getElementById('lightCss');if(l)document.head.append(l);apply()})
 return Object.freeze({get:k=>v[k],set,light:()=>v.light===true,toggle(){set('light',!v.light);return v.light}})
})()
