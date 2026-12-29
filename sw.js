const CACHE = 'gimnasio-1'
const PROPIOS = ['./', 'style.css', 'js/app.js', 'js/rutina.js', 'js/logica.js', 'js/datos.js', 'manifest.webmanifest', 'icono.svg', 'icono-192.png']

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(PROPIOS))) })
self.addEventListener('activate', e => e.waitUntil(clients.claim()))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return
  const url = new URL(e.request.url)
  if (url.origin === location.origin) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(copia => copia ?? fetch(e.request)))
    if (e.request.mode === 'navigate') e.waitUntil(actualizar().catch(() => {}))
  }
  else if (url.hostname === 'raw.githubusercontent.com') e.respondWith(cachePrimero(e.request))
})

// Se sirve la copia guardada, rápida y sin señal, y al abrir se baja la versión nueva completa.
// Se guarda todo o nada, para no mezclar versiones: el cambio se ve la próxima vez que se abre.
async function actualizar() {
  await new Promise(ok => setTimeout(ok, 4000))
  const nuevos = await Promise.all(PROPIOS.map(p => fetch(p, { cache: 'no-cache' })))
  if (nuevos.some(r => !r.ok)) return
  const c = await caches.open(CACHE)
  await Promise.all(nuevos.map((r, i) => c.put(PROPIOS[i], r)))
}
async function cachePrimero(req) {
  const c = await caches.open(CACHE), copia = await c.match(req)
  if (copia) return copia
  const r = await fetch(req)
  if (r.ok) c.put(req, r.clone())
  return r
}
