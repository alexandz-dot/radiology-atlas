// Checks that a changed script or stylesheet also gets a new ?v= number, and that sw.js gets a new cache name.
// node tools/versions.mjs [base commit, default origin/main]
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',stdio:['ignore','pipe','ignore']})
let base=process.argv[2]||'origin/main'
if(/^0+$/.test(base))base='origin/main'
base=git('merge-base',base,'HEAD').trim()
const old=f=>{try{return git('show',base+':'+f)}catch{return ''}}
const changed=new Set(git('diff','--name-only',base).split('\n').filter(f=>/^[\w-]+\.(js|css)$/.test(f)))
const problems=[]
for(const page of ['index.html','native.html','guide.html','about.html','eco.html','atlas3d.html']){
 const now=fs.readFileSync(page,'utf8'),before=old(page)
 for(const f of changed){
  const v=s=>s.match(new RegExp('"'+f.replace('.','\\.')+'(\\?v=\\d+)?"'))
  const a=v(before),b=v(now)
  if(a&&b&&a[0]===b[0])problems.push(`${f} changed, but ${page} still loads ${b[0]}`)
 }
}
const cache=s=>s.match(/CACHE='([^']+)'/)?.[1]
if([...changed].some(f=>f!=='sw.js')&&cache(old('sw.js'))===cache(fs.readFileSync('sw.js','utf8')))problems.push('sw.js still has the cache name '+cache(old('sw.js')))
for(const p of problems)console.error('✗ '+p)
if(!problems.length)console.log(`${changed.size} changed files, versions are fine`)
process.exitCode=problems.length?1:0
