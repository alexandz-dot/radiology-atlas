// Voxira service worker.
// Pages, scripts and styles: network first, the last good copy kept for offline use.
// CT data (.bin, .mesh, .nii.gz) and the organ model (.onnx, .wasm): kept in a separate cache that survives app updates.
// A request that names its SHA-256 (?h=…) is immutable and served from the cache first.
const CACHE='atlas-ct-mobile-v122',DATA='atlas-ct-mobile-v09-data'
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())))
// Data of the retired s0050 module leaves the device with the next update.
const retired=()=>caches.open(DATA).then(async c=>{for(const r of await c.keys())if(new URL(r.url).pathname.includes('/detalii/'))await c.delete(r)}).catch(()=>{})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('atlas-ct-mobile-')&&k!==CACHE&&k!==DATA).map(k=>caches.delete(k)))).then(retired).then(()=>self.clients.claim())))
const isData=path=>/\.(bin|mesh|onnx|wasm)$|\.nii\.gz$/.test(path)
function keep(name,request,response){
 if(response.ok&&response.status===200&&response.type==='basic'){const copy=response.clone();caches.open(name).then(c=>c.put(request,copy)).catch(()=>{})}
 return response
}
self.addEventListener('fetch',e=>{
 const r=e.request,url=new URL(r.url)
 if(r.method!=='GET'||url.origin!==self.location.origin||r.headers.has('range'))return
 if(isData(url.pathname)){
  if(url.searchParams.has('h'))e.respondWith(caches.open(DATA).then(c=>c.match(r)).then(hit=>hit||fetch(r).then(res=>keep(DATA,r,res))))
  else e.respondWith(fetch(r).then(res=>keep(DATA,r,res)).catch(()=>caches.open(DATA).then(c=>c.match(r)).then(hit=>hit||Response.error())))
  return
 }
 e.respondWith(fetch(r).then(res=>keep(CACHE,r,res)).catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(hit=>hit||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))))
})
