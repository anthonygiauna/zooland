// Le jeu marche sans internet une fois ouvert une première fois.
// Réseau d'abord (les mises à jour arrivent tout de suite), copie gardée en secours.
const CACHE = 'zooland-__VERSION__';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('zooland-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const secours = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'));
  // Connexion très lente : au bout de 4 secondes, on ouvre la copie
  const reseau = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return r; });
  e.respondWith(Promise.race([reseau, new Promise((_, non) => setTimeout(non, 4000))]).catch(() => secours().then(r => r || reseau)));
});
