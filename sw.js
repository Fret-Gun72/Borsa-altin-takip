const C = 'bp-v2';

const A = [
  './',
  './index.html',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(C)
      .then(cache => cache.addAll(A))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== C)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (
    request.method !== 'GET' ||
    new URL(request.url).origin !== location.origin
  ) {
    return;
  }

  /*
   * HTML dosyalarını ASLA eski cache'den verme.
   * Her açılışta GitHub Pages'deki güncel index.html alınır.
   */
  if (
    request.mode === 'navigate' ||
    request.destination === 'document' ||
    request.url.endsWith('/') ||
    request.url.includes('index.html')
  ) {
    event.respondWith(
      fetch(request, {
        cache: 'no-store'
      })
        .then(response => {
          const copy = response.clone();

          caches.open(C).then(cache => {
            cache.put('./index.html', copy);
          });

          return response;
        })
        .catch(() => caches.match('./index.html'))
    );

    return;
  }

  /*
   * Diğer dosyalarda network-first.
   */
  event.respondWith(
    fetch(request, {
      cache: 'no-store'
    })
      .then(response => {
        const copy = response.clone();

        caches.open(C).then(cache => {
          cache.put(request, copy);
        });

        return response;
      })
      .catch(() => caches.match(request))
  );
});
