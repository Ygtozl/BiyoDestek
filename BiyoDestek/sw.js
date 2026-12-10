// JavaScript source code
const CACHE_ADI = "biyodestek-offline-v1";
const ONBELLEK_DOSYALARI = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_ADI).then((cache) => {
            return cache.addAll(ONBELLEK_DOSYALARI);
        })
    );
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((anahtarlar) => {
            return Promise.all(
                anahtarlar
                    .filter((k) => k !== CACHE_ADI)
                    .map((k) => caches.delete(k))
            );
        })
    );
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;

    event.respondWith(
        fetch(event.request)
            .then((agYaniti) => {
                const kopya = agYaniti.clone();
                caches.open(CACHE_ADI).then((cache) => {
                    cache.put(event.request, kopya);
                });
                return agYaniti;
            })
            .catch(() => {
                return caches.match(event.request).then((onbellekYaniti) => {
                    return onbellekYaniti || caches.match("./index.html");
                });
            })
    );
});