/* P5A.1 — Service Worker EXCLUSIVO da preview /phaser/.
 * Gerado com assets da build. Não administra o cache do Golzdov clássico.
 */
const PREFIX='golzdov-phaser-offline-';
const CACHE=PREFIX+'05670804bac2';
const PRECACHE=[
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./assets/RexHudScene-LrwyPJxr.js",
  "./assets/index-BcNLqK3c.css",
  "./assets/index-ZqySKgb5.js",
  "./assets/alegreya-latin-400-italic-BXpar-rJ.woff2",
  "./assets/alegreya-latin-400-normal-BLlBRtDv.woff2",
  "./assets/alegreya-latin-700-normal-Vpz_43wJ.woff2",
  "./assets/cinzel-decorative-latin-400-normal-C3uAaiWr.woff2",
  "./assets/noto-serif-jp-102-400-normal-0JGj4y2O.woff2",
  "./assets/noto-serif-jp-107-400-normal-Bg_Zl72z.woff2",
  "./assets/noto-serif-jp-111-400-normal-Bdi2e4X9.woff2",
  "./assets/noto-serif-jp-117-400-normal-DqZSWfaQ.woff2",
  "./assets/pixelify-sans-latin-400-normal-DLrIX9QE.woff2",
  "./font-licenses/alegreya.txt",
  "./font-licenses/cinzel-decorative.txt",
  "./font-licenses/noto-serif-jp.txt",
  "./font-licenses/pixelify-sans.txt",
  "./art/arcanista.json",
  "./art/arcanista.png",
  "./art/architecture.png",
  "./art/bestiary.json",
  "./art/bestiary.png",
  "./art/errante.json",
  "./art/errante.png",
  "./art/heirlooms.png",
  "./art/objects.png",
  "./art/scribe.json",
  "./art/scribe.png",
  "./art/vigia.json",
  "./art/vigia.png",
  "./inkjs-license.txt",
  "./build-info.json"
];

self.addEventListener('install',event=>{
  // Falha na instalação caso um asset obrigatório não seja armazenado.
  // Updates wait until clients of the previous build close; never force activation.
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PRECACHE)));
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(name=>name.startsWith(PREFIX)&&name!==CACHE)
      .map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  const scope=new URL(self.registration.scope);
  // Nem / (jogo legado), nem outros projetos do GitHub Pages.
  if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  if(request.mode==='navigate'){
    const home=scope.pathname;
    const index=new URL('./index.html',scope).pathname;
    if(url.pathname!==home&&url.pathname!==index)return;
    event.respondWith((async()=>{
      // HTML and hashed assets always belong to the active build, online or offline.
      const cache=await caches.open(CACHE);
      const found=await cache.match(new URL('./index.html',scope));
      if(found)return found;
      try{return await fetch(request);}catch(_){return new Response('A prévia ainda precisa ser carregada online.',{status:503});}
    })());
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const found=await cache.match(request,{ignoreSearch:true});
    if(found)return found;
    return fetch(request);
  })());
});
