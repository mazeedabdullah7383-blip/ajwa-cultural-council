const CACHE_NAME = "ajwa-council-v1";
const CORE_ASSETS = [
  "./", "./index.html", "./post.html", "./council.html", "./admin.html",
  "./manifest.json", "./data/seed.json", "./assets/css/style.css",
  "./assets/js/db.js", "./assets/js/app.js", "./assets/js/post.js", "./assets/js/admin.js",
  "./assets/icons/icon-192.svg", "./assets/icons/icon-512.svg"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((cached) =>
      fetch(e.request).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => cached) || cached
    )
  );
});
