// Guarda o app no aparelho para abrir sem internet.
// Mudou a lista de arquivos ou algum ícone/fonte? Aumente a versão.
const CACHE='folego-v1';
const ARQUIVOS=['./','rubik.woff2','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE)
  .then(c=>c.addAll(ARQUIVOS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Outros sites do mesmo github.io dividem este espaço: só apaga o que é do Fôlego.
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k.startsWith('folego-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function atualizar(antiga){
  const nova=await fetch('./',{cache:'no-cache'});
  if(!nova.ok||nova.redirected)return;
  const [a,b]=await Promise.all([antiga.text(),nova.clone().text()]);
  if(a===b)return;
  await (await caches.open(CACHE)).put('./',nova);
  for(const c of await self.clients.matchAll({includeUncontrolled:true}))c.postMessage('versao-nova');
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),base=new URL('./',self.location);
  if(e.request.method!=='GET'||u.origin!==base.origin)return;
  if(e.request.mode==='navigate'){
    if(u.pathname!==base.pathname&&u.pathname!==base.pathname+'index.html')return;
    const guardada=caches.open(CACHE).then(c=>c.match('./'));
    e.respondWith(guardada.then(r=>r?r.clone():fetch(e.request)));
    e.waitUntil(guardada.then(r=>r&&atualizar(r.clone())).catch(()=>{}));
  }else e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});
