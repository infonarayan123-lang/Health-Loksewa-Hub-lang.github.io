// Health Loksewa WEBSITE (root): clean-up helper. The website does not use a service worker.
// A copy of the APP's service worker was uploaded here by mistake; this file replaces it and removes itself from visitors' browsers.
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil((async function(){
    try{ await self.registration.unregister(); }catch(x){}
    try{ const cs = await self.clients.matchAll({ type: 'window' }); cs.forEach(function(c){ try{ c.navigate(c.url); }catch(x){} }); }catch(x){}
  })());
});
self.addEventListener('fetch', function(){ /* never answer: every request goes straight to the network */ });
