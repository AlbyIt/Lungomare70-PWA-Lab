'use strict';
const VERSION='1.0.2';
const BASE=new URL('./',self.location.href);
// Storage is shared across this GitHub Pages origin: touch ONLY this prototype's caches.
const PREFIX='l70-pwa-lab:'+BASE.pathname+':';
const CACHE=PREFIX+VERSION;
const FILES=['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./logo.png','./icon-180.png','./icon-192.png','./icon-512.png'];
const urls=FILES.map(path=>new URL(path,BASE).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  if(event.data?.type==='ACTIVATE')self.skipWaiting();
  if(event.data?.type==='VERIFY')event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    const found=await Promise.all(urls.map(url=>cache.match(url)));
    event.ports[0]?.postMessage({ready:found.every(Boolean),version:VERSION});
  })());
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
  // Only public prototype assets; no guest tokens, fragments or arbitrary responses in cache.
  const clean=new URL(url.pathname,url.origin).href;
  if(!urls.includes(clean))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(clean)||fetch(event.request);
  })());
});
