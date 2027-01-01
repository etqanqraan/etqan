/* ملف التشغيل الواحد للمنصة: التخزين المؤقت + الإشعارات.
   OneSignal بيستخدم نفس الملف ده عشان أندرويد يوصّل الإشعار للتطبيق وهو مقفول. */
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

/* إتقان — تشغيل من غير نت
   الملف ده بيتحفظ على جهاز الطالب أول ما يفتح الموقع، وبعدها الصفحة بتفتح
   حتى لو النت قطع. بيانات الشيت نفسها محتاجة نت، لكن الشكل والصفحات بتفتح. */
const CACHE = "etqan-v1";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? Promise.resolve() : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  const req = e.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; /* بيانات الشيت والملفات الخارجية زي ما هي */

  const isPage = req.mode === "navigate" ||
                 url.pathname === "/etqan/" ||
                 url.pathname.endsWith("/index.html");

  if (isPage) {
    e.respondWith(
      fetch(req).then(function (res) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match("./index.html") || caches.match("./") || Response.error();
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () { return Response.error(); });
    })
  );
});
