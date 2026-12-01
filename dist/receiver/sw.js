/* Scan Bridge offline receiver shell. MIT License. */
'use strict';
const CACHE='scan-bridge-receiver-1.6.0-2a20bed6254a8c6c';
const ASSETS=['./','index.html','receiver.js','receiver-store.js','decoder-worker.js','text-qr.js','text-decoder-worker.js','jsQR.js','sha256.js','protocol.js','cimbar_js.js','cimbar_js.2026-08-21T2336.wasm'];
// A new shell must fetch the matching resources instead of reusing an older
// HTTP-cache entry with the same unversioned filename.
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(asset=>new Request(new URL(asset,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('scan-bridge-receiver-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{
  if(event.data?.type==='scan-bridge-version')event.ports[0]?.postMessage({version:'1.6.0',build:'2a20bed6254a8c6c'});
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url),base=new URL(self.registration.scope);
  if(url.origin!==base.origin||!ASSETS.some(asset=>new URL(asset,base).pathname===url.pathname))return;
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(event.request,{ignoreSearch:true}))||fetch(event.request)));
});
