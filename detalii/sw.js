// The separate s0050 module is gone. This worker replaces the old one, removes what it kept and signs itself off.
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await caches.delete('atlas-ct-mobile-v091')
 await self.registration.unregister()
})()))
