// Keep account content on the network; only offer a local offline message.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  if(event.request.mode!=='navigate'||event.request.method!=='GET')return;
  event.respondWith(fetch(event.request).catch(()=>new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A Punto sin conexión</title><body style="font:18px system-ui;background:#faf9f6;padding:32px"><h1>Sin conexión.</h1><p>Vuelve a conectarte para acceder a tu espacio privado.</p><button onclick="location.reload()">Reintentar</button></body></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}})));
});
