// Only the public Vite shell belongs in Cache Storage. Authenticated API
// responses and navigations are never written to this cache.
const CACHE_PREFIX = 'apaniao-static-';
const CACHE_NAME = `${CACHE_PREFIX}v1`;
const PUBLIC_FILES = [
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shell = await fetch('/index.html');
    if (!shell.ok || shell.type !== 'basic') throw new Error('Public app shell unavailable');

    // Vite fingerprints JS/CSS names; discover them from the public build HTML
    // so the first offline restart works even before this worker controls a page.
    const html = await shell.clone().text();
    const bundles = [...html.matchAll(/(?:src|href)="(\/assets\/[\w./-]+\.(?:js|css))"/g)]
      .map((match) => match[1]);
    await cache.put('/index.html', shell);
    await cache.addAll([...PUBLIC_FILES, ...new Set(bundles)]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      url.pathname.startsWith('/api/') || url.pathname === '/api') return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const shell = await caches.match('/index.html');
      if (!shell) throw new Error('Offline shell unavailable');
      return shell;
    }));
    return;
  }

  const isPublicFile = PUBLIC_FILES.includes(url.pathname);
  const isBuildAsset = /^\/assets\/[\w./-]+\.(?:js|css|png|svg|jpe?g|webp|woff2?)$/
    .test(url.pathname);
  if (url.search || (!isPublicFile && !isBuildAsset)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;

    const network = await fetch(request);
    if (network.ok && network.type === 'basic') {
      await cache.put(request, network.clone());
    }
    return network;
  })());
});
