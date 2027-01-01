// NOTAM Visualizer 오프라인 저장용 서비스 워커
// 파일을 고쳐서 다시 올릴 때는 VER을 바꾸세요. (notam-config.js는 API 키가 있으므로 저장·처리하지 않음)
const VER='v11.4', CACHE='notam-viz-'+VER, FONTS='notam-viz-fonts';
const PAGE='index.html';
const FILES=[PAGE,'manifest.webmanifest','lib/leaflet.min.css','lib/leaflet.min.js','lib/pdf.min.js','lib/pdf.worker.min.js',
  'lib/polygon-clipping.umd.min.js','lib/basemap-ne.js','lib/icon-180.png','lib/icon-512.png'];
const url=f=>new URL(f,self.registration.scope).href;
// 주소를 바꿔 주는 호스팅(.html 생략 등)에서도 페이지로 쓸 수 있게 redirect 흔적 제거
const clean=async r=>r.redirected?new Response(await r.blob(),{status:200,headers:r.headers}):r;
async function put(c,f){const r=await fetch(url(f),{cache:'no-cache'});if(!r.ok)throw new Error(f+' '+r.status);await c.put(url(f),await clean(r));}

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE); await Promise.all(FILES.map(f=>put(c,f))); await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('notam-viz-')&&k!==CACHE&&k!==FONTS)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{
  if(e.data!=='check')return;
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE); let have=0;
    for(const f of FILES){ if(!await c.match(url(f)))await put(c,f).catch(()=>{}); if(await c.match(url(f)))have++; }
    e.ports[0].postMessage({have,total:FILES.length,ver:VER});
  })());
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url), base=new URL(self.registration.scope);
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ // 글꼴: 저장된 것 먼저
    e.respondWith((async()=>{const c=await caches.open(FONTS),m=await c.match(e.request);if(m)return m;
      const r=await fetch(e.request);if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r;})());
    return;
  }
  if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  const rel=decodeURIComponent(u.pathname.slice(base.pathname.length));
  const isPage=rel===PAGE||rel===PAGE.replace('.html','')||(PAGE==='index.html'&&rel==='');
  if(isPage){ // 페이지: 2.5초 안에 새것을 받으면 새것, 아니면 저장된 것
    e.respondWith((async()=>{
      const c=await caches.open(CACHE);
      const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(!r.ok)throw 0;const k=await clean(r);
        if(/NOTAM_AREA_VISUALIZER|MULTI-NOTAM PLOTTER/.test(await k.clone().text()))await c.put(url(PAGE),k.clone());else throw 0; // 기내 Wi-Fi 로그인 화면 등은 무시
        return k;});
      net.catch(()=>{});
      const old=await c.match(url(PAGE));
      if(!old)return net.catch(()=>Response.error());
      return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),2500))]);
    })());
    return;
  }
  if(FILES.includes(rel))e.respondWith((async()=>(await (await caches.open(CACHE)).match(url(rel)))||fetch(e.request))());
});
