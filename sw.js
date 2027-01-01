const prefix = 'sermon-outlines-';
// Bump the version whenever the library changes.
const version = prefix + '5';
const assets = ['index.html', 'launch-out-into-the-deep.html', 'learn-to-preach-in-practice.html', 'the-life-of-shammah.html', 'sermon.html', 'blueprint-for-spiritual-success.html',
  'when-god-asks-us-to-let-go.pdf', 'blueprint-for-spiritual-success.pdf'];
const urls = assets.map(file => new URL(file, self.registration.scope).href);
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version);
  await cache.addAll(urls.map(url => new Request(url, {cache: 'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = url.hash = '';
  const key = url.href === self.registration.scope ? urls[0] : url.href;
  if (!urls.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    const saved = await cache.match(key);
    if (saved) return saved;
    const response = await fetch(key);
    if (response.ok) await cache.put(key, response.clone());
    return response;
  })());
});