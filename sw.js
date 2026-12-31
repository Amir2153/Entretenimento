// Guarda o app no celular para abrir sem internet. Com internet, busca sempre a versão mais nova.
const PRE='entretenimento-',CACHE=PRE+'1.6',FILES=['./','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // capas já baixadas abrem sem internet
  if(e.request.method==='GET'&&/^(upload|thumb)\.wikimedia\.org$|^image\.tmdb\.org$/.test(u.hostname)&&e.request.mode==='no-cors'){e.respondWith(caches.open('capas-1').then(c=>c.match(u.href,{ignoreVary:true})).then(r=>r||fetch(e.request)));return}
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(/\/sw\.js$/.test(u.pathname))return; // a busca de versão nova precisa vir sempre da internet
  if(/\/jogos\.json$/.test(u.pathname)){e.respondWith(caches.open(CACHE).then(async c=>{const m=await c.match('jogos.json');if(m)return m;const r=await fetch(e.request);if(r.ok)c.put('jogos.json',r.clone());return r}));return}
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(CACHE).then(x=>x.put(key,c)))}return r})
    .catch(()=>caches.open(CACHE).then(x=>x.match(key)).then(r=>r||Response.error())));
});
