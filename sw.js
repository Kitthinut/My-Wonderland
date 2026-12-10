const CACHE = "wonderland-v16";
const PRECACHE = [
  "./",
  "index.html",
  "css/style.css",
  "js/app.js?v=15",
  "js/gym.js?v=15",
  "addon.js?v=15",
  "assets/gym.png",
  "assets/gym_tv.png",
  "assets/treadmil.png",
  "manifest.json",
  "icon/icon-180.png",
  "icon/icon-32.png",
  "icon/icon-192.png",
  "icon/icon-512.png",
  "icon/icon-maskable-512.png",
  "icon/icon.svg",
  "furnitures/calendar.html",
  "furnitures/habits.html",
  "furnitures/bookshelf.html",
  "furnitures/safe.html",
  "furnitures/task.html",
  "furnitures/timer.html",
  "furnitures/radio.html",
  "furnitures/tv.html",
  "furnitures/logs.html",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                (key.startsWith("wonderland-") && key !== CACHE) ||
                key === "hl3",
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin)
    return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch((error) =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          throw error;
        }),
      ),
  );
});
