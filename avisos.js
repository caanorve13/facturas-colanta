/* Notificaciones de Facturas Colanta. Solo en Cloud Run (en GitHub Pages no hay servidor).
   Necesita <div id="avisos" hidden></div> y el importScripts("avisos-sw.js") en sw.js. */
(function(){
var caja=document.getElementById("avisos");
if(!caja||!(/\.run\.app$/.test(location.hostname)||window.AVISOS_PRUEBA))return;
var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
var instalada=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
var sirve="serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
var QUITADO="avisos-quitados",llave=null,activo=false,ocupado=false,error="",lista=[],abierta=false;
var guardado={get:function(){try{return localStorage.getItem(QUITADO)}catch(e){}},
 set:function(v){try{v?localStorage.setItem(QUITADO,"1"):localStorage.removeItem(QUITADO)}catch(e){}}};

function pedir(ruta,cuerpo){
 return fetch(ruta+(cuerpo?"":"?nc="+Date.now()),cuerpo?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(cuerpo),redirect:"manual"}:{cache:"no-store",redirect:"manual"})
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function bytes(s){var b=atob(s.replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(b,function(c){return c.charCodeAt(0)})}
function el(tag,clase,texto){var n=document.createElement(tag);if(clase)n.className=clase;if(texto!=null)n.textContent=texto;return n}
function boton(texto,fn){var b=el("button","chip",ocupado?"Un momento…":texto);b.type="button";b.disabled=ocupado;b.onclick=fn;var f=el("div","btns");f.style.paddingBottom="12px";f.appendChild(b);return f}
function nota(texto,clase){var n=el("div","state"+(clase?" "+clase:""),texto);n.setAttribute("role","status");return n}

function pintar(){
 caja.textContent="";caja.hidden=false;
 caja.appendChild(el("div","cap","Notificaciones"));
 var c=el("div","card");caja.appendChild(c);
 if(ios&&!instalada)c.appendChild(nota("Para recibir avisos en iPhone: toca Compartir → Agregar a inicio y ábrela desde ahí"));
 else if(!sirve)c.appendChild(nota("Este navegador no permite recibir avisos"));
 else if(Notification.permission==="denied")c.appendChild(nota(ios?"Las notificaciones están bloqueadas. Ve a Ajustes → Notificaciones → Facturas, actívalas y vuelve a abrir la app.":"Las notificaciones están bloqueadas. Toca el candado junto a la dirección (o Ajustes del sitio) → Notificaciones → Permitir, y recarga."));
 else if(activo){c.appendChild(nota("✓ Notificaciones activadas","ok"));c.appendChild(boton("Quitar notificaciones",desactivar))}
 else c.appendChild(boton("Activar notificaciones",activar));
 if(error)c.appendChild(nota(error,"bad"));
 if(lista.length){
  var d=el("details"),s=el("summary","item");d.open=abierta;d.ontoggle=function(){abierta=d.open};
  s.appendChild(el("span","n","Últimos avisos"));s.style.minHeight="44px";s.style.alignItems="center";s.style.cursor="pointer";d.appendChild(s);
  d.style.borderTop=".5px solid var(--sep)";
  lista.slice(0,5).forEach(function(a){
   var f=el("div","item"),n=el("span","n",a.titulo);
   if(a.tipo==="error")n.style.color="var(--red)";
   n.appendChild(el("em",null,a.texto));
   n.appendChild(el("em",null,(a.tipo==="decision"?"Necesita tu decisión · ":"")+new Date(a.fecha).toLocaleString("es-CO",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})));
   n.style.overflowWrap="anywhere";n.style.minWidth="0";f.appendChild(n);d.appendChild(f)});
  c.appendChild(d)}}

function registro(){return navigator.serviceWorker.ready}
function suscribir(){
 return registro().then(function(sw){return sw.pushManager.getSubscription().then(function(s){
   return s||sw.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(llave)})})})
  .then(function(s){return pedir("avisos/suscribir",{endpoint:s.endpoint})}).then(function(){activo=true})}
function activar(){
 error="";ocupado=true;
 // El permiso se pide aquí, dentro del toque (iOS no lo deja de otra forma).
 var permiso=Notification.requestPermission();pintar();
 permiso.then(function(p){if(p!=="granted")return;guardado.set(false);return suscribir()})
  .catch(function(){error="No se pudieron activar. Recarga la app e inténtalo otra vez."})
  .then(function(){ocupado=false;pintar()})}
function desactivar(){
 error="";ocupado=true;pintar();
 registro().then(function(sw){return sw.pushManager.getSubscription()}).then(function(s){
   if(!s)return;var endpoint=s.endpoint;
   return s.unsubscribe().then(function(){return pedir("avisos/quitar",{endpoint:endpoint}).catch(function(){})})})
  .then(function(){activo=false;guardado.set(true)})
  .catch(function(){error="No se pudieron quitar. Inténtalo otra vez."})
  .then(function(){ocupado=false;pintar()})}
function traer(){return pedir("avisos").then(function(d){lista=d.avisos||[]}).catch(function(){})}

// Si el servidor aún no tiene los avisos configurados (o la sesión venció), no se muestra nada.
pedir("avisos/llave").then(function(d){
 llave=d.llave;pintar();
 traer().then(pintar);
 if(sirve&&Notification.permission==="granted"&&!guardado.get())
  registro().then(function(sw){return sw.pushManager.getSubscription()}).then(function(s){if(s)return suscribir().then(pintar)}).catch(function(){});
 document.addEventListener("visibilitychange",function(){if(!document.hidden&&!ocupado)traer().then(pintar)});
}).catch(function(){});
})();
