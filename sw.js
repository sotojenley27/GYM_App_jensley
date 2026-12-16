/* Caché de la aplicación, no de los registros. Cambiar VERSION en cada publicación.
   Se prepara una versión completa antes de activarla para evitar mezclar archivos. */
const VERSION = '1.3.0';
const PREFIX = 'gym-jensley-shell:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const ASSETS = ['./index.html', './styles.css', './routine.js', './storage.js', './guides.js', './app.js', './timer.js', './editor.js', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
const urls = ASSETS.map(path => new URL(path, self.registration.scope).href);
const entry = urls[0];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(urls.map(url => new Request(url, {cache: 'reload'})))));
});
// La nueva versión se activa al cerrar las ventanas anteriores; los datos locales no se tocan.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  const url = new URL(event.request.url);
  const navigation = event.request.mode === 'navigate';
  if (!navigation && !urls.includes(url.href)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(navigation ? entry : event.request);
    return cached || fetch(event.request);
  }));
});
