/* Service worker do Trivela: deixa o jogo funcionar offline depois da primeira visita.
 * - Navegação: tenta a rede (para pegar versões novas) e cai no cache se estiver offline.
 * - Arquivos do jogo (JS, CSS, ícones): cache primeiro, atualizando em segundo plano.
 * Os caminhos são relativos ao próprio sw.js: o jogo funciona na raiz do site ou numa
 * subpasta (como no GitHub Pages, em /trivela-app/). */
const PREFIX = 'trivela-';
const CACHE = `${PREFIX}v2`;
const INDEX = './index.html';
const SHELL = ['./', INDEX, './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

/**
 * JS e CSS do build: nome, hash de 8 caracteres (que pode ter "-" e "_") e
 * extensão. As bandeiras ficam de fora: a versão quadrada e a retangular têm o
 * mesmo nome e uma apagaria a outra.
 */
const HASHED = /\/assets\/(.+)-[A-Za-z0-9_-]{8}\.(js|css)$/;

/**
 * Cada versão do jogo tem arquivos com hash novo no nome (index-AbC123xY.js).
 * Ao guardar um, apaga as versões anteriores do mesmo arquivo; senão o cache
 * cresce alguns MB a cada atualização.
 */
async function dropOldVersions(cache, url) {
  const m = HASHED.exec(new URL(url).pathname);
  if (!m) return;
  for (const key of await cache.keys()) {
    const k = HASHED.exec(new URL(key.url).pathname);
    if (k && k[1] === m[1] && k[2] === m[2] && key.url !== url) await cache.delete(key);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    // Só os caches do Trivela: o mesmo endereço (github.io) pode ter outros sites.
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(INDEX, copy));
          return res;
        })
        .catch(() => caches.match(INDEX)),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy).then(() => dropOldVersions(c, req.url)));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
