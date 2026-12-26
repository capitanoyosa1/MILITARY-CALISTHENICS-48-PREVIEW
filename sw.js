const CACHE_NAME = "mc48-v67";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./routines-84.js",
  "./app-premium.html",
  "./exercise-guides.js",
  "./data-management.js"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith("mc48-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const approvedPhotoHosts = ["d1ldvf68ux039x.cloudfront.net", "d34w7g4gy10iej.cloudfront.net"];
  if (url.origin !== self.location.origin) {
    if (!approvedPhotoHosts.includes(url.hostname)) return;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === "opaque")) await cache.put(request, response.clone());
        return response;
      } catch (error) {
        return (await cache.match(request)) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Cache each navigated page under its own route. The premium iframe must
    // never replace the main index.html offline fallback.
    if (request.mode === "navigate") {
      const pageKey = url.pathname.endsWith("/app-premium.html") ? "./app-premium.html" : "./index.html";
      try {
        const response = await fetch(request);
        if (response && response.ok) await cache.put(pageKey, response.clone());
        return response;
      } catch (error) {
        return (await cache.match(request)) || (await cache.match(pageKey)) || Response.error();
      }
    }

    // Static same-origin assets remain available offline.
    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      return Response.error();
    }
  })());
});
