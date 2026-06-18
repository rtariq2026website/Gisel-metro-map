// Gisel's Metro Map — minimal service worker.
// Caches the app shell so it installs to the home screen and opens fast.
// (Live routing & maps always need the network — only the UI shell is cached.)

const CACHE = "gmm-shell-v1";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Never cache Google Maps / API traffic — always go to network.
  if (url.hostname.endsWith("googleapis.com") || url.hostname.endsWith("google.com") || url.hostname.endsWith("gstatic.com")) {
    return;
  }
  // App shell: cache-first, fall back to network.
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request))
    );
  }
});
