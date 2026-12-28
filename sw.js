'use strict';
const CACHE = 'ruang-tenang-4.18.1-web-ai-4';
const ASSETS = ["./","./index.html","./styles.css","./app.js","./ai.js","./assets/update_nafas.webp","./assets/update_tidur.webp","./assets/update_kalendar.webp","./assets/update_ubat.webp","./manifest.webmanifest","./assets/avatar_bloom.png","./assets/journal_angry_6.png","./assets/journal_happy_6.png","./assets/journal_neutral_6.png","./assets/journal_sad_4.png","./assets/journal_sad_6.png","./assets/journal_super_6.png","./assets/lagu_pernafasan_tenang.mp3","./assets/lagu_tidur_tenang.mp3","./assets/logo_baru.png","./assets/scene_better_sleep.png","./assets/scene_calm_mind_meditation.png","./assets/scene_gentle_suggestion.png","./assets/scene_journal_reflection.png","./assets/scene_onboarding_safe_space.png","./assets/scene_release_tension.png","./assets/scene_self_compassion.png","./assets/update_ground.webp","./assets/update_kotak.webp","./assets/Urbanist.ttf","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png"];
const base = new URL('./', self.location.href);
const shell = new URL('./index.html', base).href;
const urls = new Set(ASSETS.map(p=>new URL(p,base).href));
self.addEventListener('install', e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate', e=>e.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(n=>n.startsWith('ruang-tenang-')&&n!==CACHE).map(n=>caches.delete(n)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  if(r.mode==='navigate'){
    e.respondWith(caches.open(CACHE).then(async c=>(await c.match(shell))||fetch(r)));
    return;
  }
  if(!urls.has(u.href))return;
  e.respondWith((async()=>{
    const cached=await (await caches.open(CACHE)).match(u.href);
    if(!cached)return fetch(r);
    const range=r.headers.get('range');
    if(!range)return cached;
    if(!u.pathname.endsWith('.mp3'))return fetch(r);
    const m=/^bytes=(\d*)-(\d*)$/i.exec(range), body=await cached.arrayBuffer(), total=body.byteLength;
    const start=m?.[1]?Number(m[1]):Math.max(0,total-Number(m?.[2]||0));
    const end=m?.[1]&&m[2]?Math.min(total-1,Number(m[2])):total-1;
    if(!m||start>=total||start>end)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${total}`}});
    return new Response(body.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${total}`,'Content-Length':String(end-start+1)}});
  })());
});
