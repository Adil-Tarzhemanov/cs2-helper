/*
 * Минимальный service worker: он нужен, чтобы приложение уверенно ставилось
 * на телефон (без установки системное «Поделиться» его не увидит) и чтобы
 * открытые ранее страницы читались без сети.
 *
 * Стратегия намеренно простая:
 *   переходы по страницам — сначала сеть, кэш только как запасной вариант,
 *   статика Next — из кэша, она неизменяемая и лежит по хэшированным путям.
 * Так тактика, открытая перед матчем, читается и в оффлайне, но свежие
 * изменения друзей не подменяются вчерашней копией.
 */
const VERSION = "v1";
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const OFFLINE_URL = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(PAGES).then((cache) => cache.addAll([OFFLINE_URL])).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => !key.endsWith(VERSION)).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Всё, что меняет данные, и любые не-GET запросы идут мимо кэша.
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Приём ссылки из «Поделиться» всегда обрабатывает сервер.
  if (url.pathname === "/share") return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(ASSETS).then((cache) => cache.put(request, copy));
            return response;
          }),
      ),
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(PAGES).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => (await caches.match(request)) ?? (await caches.match(OFFLINE_URL))),
    );
  }
});
