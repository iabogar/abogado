// Service worker mínimo de la Agenda: guarda el shell de /dashboard/agenda y
// los recursos estáticos para poder abrir la agenda en modo sin conexión.
// Los datos se guardan cifrados en el navegador (localStorage AES-GCM), no aquí.
const CACHE = "agenda-shell-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const esShell = url.pathname.startsWith("/dashboard/agenda");
  const esEstatico = url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/logo");
  if (!esShell && !esEstatico) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copia = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copia)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || Response.error()))
  );
});
