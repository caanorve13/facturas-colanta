/* Pide siempre la versión nueva; la guardada solo se usa sin conexión. No guarda consultas con nc= ni a api.github.com. */
importScripts("avisos-sw.js");
var K="facturas-copia-2026-12-23s";
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==K}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==self.location.origin)return;
 if(r.url.indexOf("nc=")>-1||r.url.indexOf("api.github.com")>-1||r.url.indexOf("/gh/")>-1)return;
 e.respondWith(fetch(r,{cache:"no-store"}).then(function(res){if(res&&res.ok){var c=res.clone();caches.open(K).then(function(k){k.put(r,c)})}return res}).catch(function(){return caches.match(r)}))});
