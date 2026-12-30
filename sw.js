const CACHE = "wonderland-v63";
const PRECACHE = [
  "./",
  "index.html",
  "css/style.css?v=63",
  "js/app.js?v=63",
  "js/gym.js?v=63",
  "addon.js?v=63",
  "assets/bookshelf.png",
  "assets/broom.png",
  "assets/calendar.png",
  "assets/desk.png",
  "assets/fridge.png",
  "assets/gym.png",
  "assets/gym_tv.png",
  "assets/habits.png",
  "assets/manifest.png",
  "assets/radio.png",
  "assets/safe.png",
  "assets/timer.png",
  "assets/treadmil.png",
  "assets/tree.png",
  "assets/tv.png",
  "manifest.json",
  "icon/icon-180.png?v=18",
  "icon/icon-32.png?v=18",
  "icon/icon-192.png?v=18",
  "icon/icon-512.png?v=18",
  "icon/icon-maskable-512.png?v=18",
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
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.endsWith("/firebase-drive-config.js")
  ) {
    return;
  }

  event.respondWith(
    fetch(request, { cache: "no-cache" })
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
