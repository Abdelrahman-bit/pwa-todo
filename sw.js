const CACHE_NAME = "todo-pwa-v1";
const ASSETS = [
	"/",
	"/index.html",
	"/styles.css",
	"/app.js",
	"/manifest.json",
	"/offline.html",
	"/icons/icon-192.png",
	"/icons/icon-512.png",
];

self.addEventListener("install", (e) => {
	e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
	self.skipWaiting();
});

self.addEventListener("activate", (e) => {
	e.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((key) => key !== CACHE_NAME && caches.delete(key)))));
	self.clients.claim();
});

self.addEventListener("fetch", (e) => {
	if (e.request.method !== "GET") return;

	e.respondWith(
		fetch(e.request)
			.then((res) => {
				const clone = res.clone();
				caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
				return res;
			})
			.catch(() => caches.match(e.request).then((r) => r || caches.match("/offline.html")))
	);
});
