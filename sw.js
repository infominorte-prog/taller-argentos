const V = "argentos-v6";
const ARCHIVOS = ["./", "index.html", "ficha.html", "manifest.webmanifest", "logo.jpg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "lib/JsBarcode.all.min.js", "lib/qrcode.js", "lib/jsQR.js", "lib/pdf.min.js", "lib/pdf.worker.min.js", "lib/jspdf.umd.min.js", "lib/jspdf.plugin.autotable.min.js", "lib/pako.min.js"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("argentos-") && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    const c = r.clone();
    caches.open(V).then((x) => x.put(e.request, c));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
