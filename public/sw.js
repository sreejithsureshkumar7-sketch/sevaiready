'use strict';
/* SevaiReady service worker — offline shell + service-guide catalogue only.
   NEVER caches auth/account/admin data or any write request. Personal data
   (checklists, trackers, reports, feedback) always needs the network. */
var CACHE = 'sevaiready-v1.3.0';
var SHELL = ['/', '/index.html', '/app.js', '/styles.css',
  '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png'];
var CATALOGUE = [/^\/api\/services$/, /^\/api\/services\/[^/]+$/,
  /^\/api\/categories$/, /^\/api\/stats$/];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return; // writes always go to network
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  var isCatalogue = CATALOGUE.some(function (re) { return re.test(url.pathname); });
  if (isCatalogue) {
    // Network-first: fresh charges when online, last-seen guide offline.
    event.respondWith(
      fetch(request).then(function (response) {
        if (response.ok) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () {
        return caches.match(request).then(function (cached) {
          if (cached) return cached;
          return new Response(JSON.stringify({ error: 'No internet. This guide is not saved offline yet.', code: 'offline' }),
            { status: 503, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
        });
      })
    );
    return;
  }

  if (url.pathname.indexOf('/api/') === 0) return; // personal/auth/admin: network only

  // App shell + static: cache-first, refresh in background.
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response.ok) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () {
        if (cached) return cached;
        if (request.mode === 'navigate') return caches.match('/index.html');
        throw new Error('offline');
      });
      return cached || network;
    })
  );
});
