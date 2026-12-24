/* Avisos al celular. Lo carga sw.js con importScripts("avisos-sw.js").
   El push llega vacío: aquí se pide el último aviso. Siempre se muestra algo (iOS lo exige). */
self.addEventListener("push",function(e){
 var corte=new AbortController(),reloj=setTimeout(function(){corte.abort()},8000);
 e.waitUntil(fetch("./avisos?nc="+Date.now(),{cache:"no-store",credentials:"same-origin",redirect:"manual",signal:corte.signal})
  .then(function(r){if(!r.ok)throw 0;return r.json()})
  .then(function(d){var a=d.avisos[0];return{t:a.titulo,b:a.texto}})
  .catch(function(){return{t:"Facturas Colanta",b:"Hay una novedad en Facturas Colanta"}})
  .then(function(m){clearTimeout(reloj);return self.registration.showNotification(m.t,{body:m.b,icon:"icon-192.png",tag:"facturas",renotify:true})}))});
self.addEventListener("notificationclick",function(e){e.notification.close();
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(v){
  var abierta=v.filter(function(c){return c.url.indexOf(self.registration.scope)===0})[0];
  return abierta?abierta.focus():self.clients.openWindow(self.registration.scope)}))});
