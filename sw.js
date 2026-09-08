/*
  sw.js - offline cache for the Texas Peace Officer Field Guide.

  CACHING PHILOSOPHY
  ------------------
  Online, do as much in the background as possible. Offline is the failsafe
  that guarantees access to the CONTENT. Those two goals pull in different
  directions for one specific asset group: the semantic-search model.

  The ONNX model (~22 MB) plus its WASM runtime (~9.5 MB) are ~31 MB — more
  than twice the size of the guide itself. Precaching them atomically with
  everything else meant every first visit spent ~31 MB of the officer's
  mobile data on a feature they might never use, and any one of those files
  failing took the ENTIRE cache down with it (cache.addAll is all-or-nothing).

  So assets are split into two tiers:

    CORE_ASSETS      the guide and its fonts. Cached atomically at install.
                     This is the offline failsafe: once installed, every
                     statute, case, ordinance, doctrine and arrest entry —
                     and keyword search over all of it — works with no signal.

    DEFERRED_ASSETS  the semantic-search model, runtime and tokenizer.
                     Fetched in the background AFTER activation, one at a
                     time, with failures tolerated individually. Never blocks
                     install, never blocks the page, never breaks the core
                     cache if the network dies halfway through.

  Degradation is graceful and bounded: an officer who loads the guide and
  immediately goes offline before the background prefetch finishes keeps the
  full guide and keyword search, and loses only semantic ("by meaning")
  search until they are next online. The app already handles this — see
  ensureSemExtractor() in app-shell.html, which fails soft to keyword-only.

  Strategy for both tiers: cache-first with background refresh
  (stale-while-revalidate).

  TO PUBLISH AN UPDATE: bump CACHE_VERSION below. Old caches are purged on
  the next activate.
*/
const CACHE_VERSION = "fieldguide-v43";

/* Tier 1 — the offline failsafe. Atomic: if any of these 404s the whole
   install fails, which is correct, because a guide missing its own HTML or
   fonts is not a working guide. Keep this list to files that must exist. */
const CORE_ASSETS = [
  "./index.html",
  "./fonts/spectral-500.ttf",
  "./fonts/spectral-600.ttf",
  "./fonts/public-sans-400.ttf",
  "./fonts/public-sans-500.ttf",
  "./fonts/public-sans-600.ttf",
  "./fonts/ibm-plex-mono-400.ttf",
  "./fonts/ibm-plex-mono-500.ttf"
];

/* Tier 2 — semantic search. ~31 MB, fetched in the background, individually
   fault-tolerant. Ordered smallest-first so the cheap pieces land early and
   a connection that dies midway still leaves useful progress behind.

   Only the SIMD wasm build is reachable on a standard (non-cross-origin-
   isolated) Pages deploy: the -threaded variants need SharedArrayBuffer and
   plain non-SIMD is a pre-2021 fallback, so those variants were dropped. */
const DEFERRED_ASSETS = [
  "./models/Xenova/all-MiniLM-L6-v2/config.json",
  "./models/Xenova/all-MiniLM-L6-v2/tokenizer_config.json",
  "./models/Xenova/all-MiniLM-L6-v2/tokenizer.json",
  "./vendor/transformers.min.js",
  "./vendor/ort-wasm-simd.wasm",
  "./models/Xenova/all-MiniLM-L6-v2/onnx/model_quantized.onnx"
];

/* Sequential, not Promise.all: these are large files and firing them in
   parallel would saturate a patrol-car hotspot and starve whatever the
   officer is actually doing in the page. One at a time, skipping anything
   already cached, swallowing individual failures — a miss here costs
   semantic search until the next visit, never the guide itself. */
async function prefetchDeferred() {
  const cache = await caches.open(CACHE_VERSION);
  for (const url of DEFERRED_ASSETS) {
    try {
      if (await cache.match(url)) continue;          // already have it
      const response = await fetch(url, { cache: "no-cache" });
      if (response && response.status === 200) await cache.put(url, response);
    } catch (err) {
      // Deliberately swallowed. The next visit retries, and until then the
      // app falls back to keyword search on its own.
    }
  }
}

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      // Inside waitUntil so the worker isn't terminated mid-download, but it
      // runs after clients.claim(), so the page is already live and being
      // served while this proceeds underneath.
      .then(() => prefetchDeferred())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      const networkFetch = fetch(event.request)
        .then(response => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then(cache => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached); // offline and not cached: nothing more we can do

      // Serve cached immediately if we have it (fast + works offline); still
      // fetch in the background to keep the cache fresh for next time. This
      // also means a deferred asset requested by the app BEFORE the
      // background prefetch reaches it gets fetched and cached on demand.
      return cached || networkFetch;
    })
  );
});
