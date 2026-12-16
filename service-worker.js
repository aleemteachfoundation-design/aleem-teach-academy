
const CACHE_NAME = "atf-student-v1";

const APP_FILES = [
  "./student.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(APP_FILES)
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith("atf-student-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET") return;
  if (url.origin !== self.location.origin) return;

  // HTML always tries the network first.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match("./student.html");
        return cached || new Response(
          "You are offline. Please connect to the internet.",
          { headers: { "Content-Type": "text/plain" } }
        );
      })
    );
    return;
  }

  // Cache only the app's own static shell files.
  if (APP_FILES.some(path =>
    new URL(path, self.location.href).pathname === url.pathname
  )) {
    event.respondWith(
      caches.match(request).then(cached =>
        cached || fetch(request)
      )
    );
  }
});
