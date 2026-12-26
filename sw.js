importScripts("./banks/manifest.js");

const CACHE_NAME = "h2-daily-math-v25";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./vendor/katex/katex.min.css",
  "./vendor/katex/katex.min.js",
  "./vendor/fonts/fonts.css",
  "./vendor/katex/fonts/KaTeX_AMS-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Main-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "./vendor/katex/fonts/KaTeX_Main-Italic.woff2",
  "./vendor/katex/fonts/KaTeX_Main-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "./vendor/katex/fonts/KaTeX_Math-Italic.woff2",
  "./vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "./vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Script-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size1-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size2-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size3-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size4-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2",
  "./vendor/fonts/newsreader-italic-latin-ext.woff2",
  "./vendor/fonts/newsreader-italic-latin.woff2",
  "./vendor/fonts/newsreader-normal-latin-ext.woff2",
  "./vendor/fonts/newsreader-normal-latin.woff2",
  "./vendor/fonts/source-serif-4-italic-greek.woff2",
  "./vendor/fonts/source-serif-4-italic-latin-ext.woff2",
  "./vendor/fonts/source-serif-4-italic-latin.woff2",
  "./vendor/fonts/source-serif-4-normal-greek.woff2",
  "./vendor/fonts/source-serif-4-normal-latin-ext.woff2",
  "./vendor/fonts/source-serif-4-normal-latin.woff2",
  "./favicon.svg",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./manifest.json",
  "./questions.js",
  "./banks/manifest.js",
  "./gc.js",
  "./snapshot.js",
  "./app.js",
  "./labs/shared.js",
  "./labs/integration.js",
  "./labs/vectors.js",
  "./labs/complex.js",
  "./labs/graphs.js",
  "./labs/functions.js",
  "./labs/stats.js"
];
const BANK_ASSETS = (globalThis.H2_BANK_FILES || []).map((f) => "./" + f);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll([...CORE_ASSETS, ...BANK_ASSETS])).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("h2-daily-math-") && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so deployed updates show up immediately, with offline cache fallback.
  const reqPromise = url.pathname.includes("/banks/20")
    ? fetch(event.request)
    : fetch(event.request.url, { cache: "no-cache" });

  event.respondWith(
    reqPromise
      .then((resp) => {
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          const shell = await caches.match("./index.html");
          if (shell) return shell;
        }
        return Response.error();
      })
  );
});
