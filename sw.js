/* Pide siempre la versión nueva; la guardada solo se usa sin conexión. */
var K="facturas-copia";
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;
 e.respondWith(fetch(r,{cache:"no-store"}).then(function(res){var c=res.clone();caches.open(K).then(function(k){k.put(r,c)});return res}).catch(function(){return caches.match(r)}))});
