/* やさしい上海 サービスワーカー
   キャッシュ名の数字を上げると、次回起動時に古いキャッシュを捨てて入れ替えます。 */
const CACHE = "yasashii-shanghai-v4-1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== CACHE;
      }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        return res;
      }).catch(function () {
        if (req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") !== -1) {
          return caches.match("./index.html").then(function (page) {
            return page || caches.match("./");
          });
        }
        return new Response("", { status: 503, statusText: "オフライン" });
      });
    })
  );
});
