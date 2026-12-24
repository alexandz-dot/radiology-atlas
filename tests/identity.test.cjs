const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
// Name, icons and share picture: the same on every page, and the files exist with the size that is declared.
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f)),PAGES=['index.html','native.html','eco.html','atlas3d.html','about.html']
const png=f=>{const b=read(f);return b.readUInt32BE(16)+'x'+b.readUInt32BE(20)}
test('manifest: Voxira, real icon sizes, working shortcuts',()=>{
 const m=JSON.parse(read('manifest.webmanifest'));assert.equal(m.short_name,'Voxira');assert.ok(m.icons.some(i=>i.purpose==='maskable'))
 for(const i of m.icons)assert.equal(png(i.src),i.sizes,i.src);for(const s of m.shortcuts)assert.ok(fs.existsSync(path.join(root,s.url)))
})
test('every page: manifest, description, share picture, its own title',()=>{
 const titles=new Set()
 for(const p of PAGES){const s=read(p).toString();assert.match(s,/rel="manifest" href="manifest\.webmanifest"/,p);assert.match(s,/name="description" content=".{50,}"/,p);assert.match(s,/og:image" content="https:[^"]+\/home\/share\.jpg"/,p)
  if(/default-src 'none'/.test(s))assert.match(s,/manifest-src 'self'/,p);titles.add(s.match(/<title>(.*?)<\/title>/)[1])}
 assert.equal(titles.size,PAGES.length);assert.ok(read('home/share.jpg').length<300e3)
})
