'use strict';
// Only this repository's own game files are cached; no Blogger content or ads.
const VERSION='0.6.0',PREFIX='bv-frontline-3d-',CACHE=PREFIX+VERSION,
 BASE=new URL(self.registration.scope);
const PATHS=['index.html','install.html','launch.html','manifest.webmanifest','style.css','engine.js','renderer.js','records.js','audio.js','activity.js','app.js','embed.js','pwa.css','pwa-config.js','pwa-register.js','pwa-game-links.js','install.js','launch.js','blogger-style.css','blogger-bridge.js','thumbnail.png','thumbnail.webp','arenas/ridge.webp','arenas/dune.webp','arenas/metro.webp','arenas/frost.webp','arenas/night.webp','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];
const assets=new Map(PATHS.map(p=>{
 const url=new URL(p,BASE);const canonical=new URL(url);if(/\.(js|css|html)$/.test(p))canonical.searchParams.set('v',VERSION);
 return [url.pathname,canonical.href]
}));
const indexKey=assets.get(new URL('index.html',BASE).pathname);
self.addEventListener('install',e=>{
 e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // addAll is atomic: missing asset prevents installing this release.
  await cache.addAll([...assets.values()].map(url=>new Request(url,{cache:'reload'})));
  // No skipWaiting: a running operation stays on its existing app version.
 })());
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const u=new URL(req.url);
 if(u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
 const key=u.pathname===BASE.pathname?indexKey:assets.get(u.pathname);
 if(!key)return;
 const v=u.searchParams.get('v');
 // Never map a newer/older explicit release to current cached bytes.
 if(v&&v!==VERSION)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(key);if(hit)return hit;
  // Cache was evicted/cleared: use network without storing possibly mixed release data.
  return fetch(req);
 })());
});
