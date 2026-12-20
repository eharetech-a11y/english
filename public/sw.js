/* English Path service worker: offline lessons, cached assets and audio.
 *
 * Strategies
 *   - Pages (navigations):        network-first (3 s timeout) -> cache -> /offline
 *   - /_next/static/* (hashed):   cache-first, kept forever for this version
 *   - /audio, /images, /icons:    cache-first
 *   - RSC/data requests, /api/*:  network only (Next.js falls back to a full page load,
 *                                 which is then served from the page cache when offline)
 *
 * Bump VERSION to drop old caches after a big change.
 */
const VERSION = "v1";
const PAGES = `pages-${VERSION}`;
const STATIC = `static-${VERSION}`;
const MEDIA = `media-${VERSION}`;
const PRECACHE = ["/", "/offline", "/levels", "/review", "/plan", "/progress", "/placement", "/manifest.webmanifest", "/icons/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGES);
      // Cache one by one so a single failure does not abort installation.
      await Promise.all(
        PRECACHE.map(async (url) => {
          try {
            const res = await fetch(url, { cache: "reload" });
            if (res.ok) {
              await cache.put(url, res.clone());
              if (res.headers.get("content-type")?.includes("text/html")) await cacheAssetsFromHtml(await res.text());
            }
          } catch {
            /* offline during install: ignore */
          }
        }),
      );
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([PAGES, STATIC, MEDIA]);
      for (const key of await caches.keys()) if (!keep.has(key)) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "SKIP_WAITING") self.skipWaiting();
  if (data.type === "CACHE_URLS" && Array.isArray(data.urls)) {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(PAGES);
        let ok = true;
        for (const url of data.urls) {
          try {
            const res = await fetch(url, { cache: "no-cache" });
            if (!res.ok) throw new Error(String(res.status));
            await cache.put(url, res.clone());
            await cacheAssetsFromHtml(await res.text());
          } catch {
            ok = false;
          }
        }
        event.ports[0]?.postMessage({ ok });
      })(),
    );
  }
});

/** Caches the JS/CSS/font files a page needs, so it can render fully offline. */
async function cacheAssetsFromHtml(html) {
  const urls = new Set();
  for (const m of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) urls.add(m[1]);
  if (!urls.size) return;
  const cache = await caches.open(STATIC);
  await Promise.all(
    [...urls].map(async (u) => {
      if (await cache.match(u)) return;
      try {
        const res = await fetch(u);
        if (res.ok) await cache.put(u, res);
      } catch {
        /* ignore */
      }
    }),
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  // React Server Component payloads for client-side navigation: let them hit the network.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC));
    return;
  }
  if (/^\/(audio|images|icons)\//.test(url.pathname)) {
    event.respondWith(cacheFirst(request, MEDIA));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
  }
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    return Response.error();
  }
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES);
  const key = new URL(request.url).pathname; // ignore #hash and ?query for lookups
  const network = fetch(request).then((res) => {
    if (res.ok && res.headers.get("content-type")?.includes("text/html")) {
      const copy = res.clone();
      cache.put(key, copy.clone());
      copy.text().then(cacheAssetsFromHtml).catch(() => {});
    }
    return res;
  });
  try {
    return await withTimeout(network, 3000);
  } catch {
    const cached = await cache.match(key);
    if (cached) return cached;
    try {
      return await network; // slow network and nothing cached: keep waiting
    } catch {
      return (await cache.match("/offline")) || Response.error();
    }
  }
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}
