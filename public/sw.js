// Service worker của Picsmith. Hai việc:
//  1) Chặn POST của Web Share Target ngay trên trình duyệt, lưu file vào IndexedDB,
//     không để request đi qua server Next.js.
//  2) Cache để dùng được khi mất mạng và mở lại nhanh:
//     - tài nguyên nặng (model AI, WASM, pdf.js, tesseract, font): cache-first.
//       Tên file KHÔNG có hash nên khi thay model/WASM phải tăng HEAVY_CACHE (v1 → v2).
//     - /_next/static/* (có hash trong tên, bất biến): cache-first, giới hạn số mục.
//     - trang HTML (điều hướng): network-first, rơi về bản đã cache khi offline.
//     Không bao giờ cache /api/*, request không phải GET, hay response lỗi/Range.

const SHARE_TARGET_PATH = "/api/share-target";

const HEAVY_CACHE = "picsmith-heavy-v1";
const STATIC_CACHE = "picsmith-static-v1";
const PAGES_CACHE = "picsmith-pages-v1";
const CURRENT_CACHES = [HEAVY_CACHE, STATIC_CACHE, PAGES_CACHE];

const HEAVY_PREFIXES = ["/models/", "/onnx/", "/tesseract/", "/pdfjs/", "/fonts/", "/vendor/"];
const STATIC_PREFIX = "/_next/static/";
const MAX_STATIC_ENTRIES = 400;
const MAX_PAGE_ENTRIES = 60;
const NAVIGATION_TIMEOUT_MS = 4000;

// Schema PHẢI khớp với src/lib/idb.ts — file .js thuần này không import được
// module ESM của app nên phải copy tay các hằng số. Sửa 1 bên nhớ sửa bên kia.
const IDB_NAME = "image-tools-db";
const IDB_VERSION = 1;
const STORE_FS_HANDLES = "fs-handles";
const STORE_SHARED_UPLOADS = "shared-uploads";
const SHARED_UPLOAD_KEY = "latest";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Xoá cache của phiên bản SW cũ (vd picsmith-heavy-v0) để không tốn dung lượng.
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith("picsmith-") && !CURRENT_CACHES.includes(name))
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  const { request } = event;

  if (request.method === "POST" && url.pathname === SHARE_TARGET_PATH) {
    event.respondWith(handleShareTarget(request));
    return;
  }

  // Chỉ đụng vào GET cùng origin. Mọi thứ khác (API, CDN ngoài, Range...)
  // không gọi respondWith để trình duyệt xử lý như không có service worker.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || request.headers.has("range")) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request, event));
  } else if (HEAVY_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    event.respondWith(cacheFirst(request, HEAVY_CACHE));
  } else if (url.pathname.startsWith(STATIC_PREFIX)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE, MAX_STATIC_ENTRIES));
  }
});

function isCacheable(response) {
  // 200 và cùng origin (type "basic"); bỏ 206 (Range), 404, 5xx, opaque.
  return response && response.status === 200 && response.type === "basic";
}

async function trimCache(cache, maxEntries) {
  const keys = await cache.keys();
  // keys() trả về theo thứ tự thêm vào → xoá các mục cũ nhất trước.
  for (let i = 0; i < keys.length - maxEntries; i++) await cache.delete(keys[i]);
}

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (isCacheable(response)) {
    // put() có thể lỗi (hết dung lượng) — không để lỗi đó làm hỏng response trả về.
    try {
      await cache.put(request, response.clone());
      if (maxEntries) await trimCache(cache, maxEntries);
    } catch {}
  }
  return response;
}

async function handleNavigation(request, event) {
  const cache = await caches.open(PAGES_CACHE);
  try {
    const response = await fetchWithTimeout(request, NAVIGATION_TIMEOUT_MS);
    if (isCacheable(response)) {
      const copy = response.clone();
      // Ghi cache ở nền, không chặn việc hiển thị trang.
      event.waitUntil(
        cache
          .put(request, copy)
          .then(() => trimCache(cache, MAX_PAGE_ENTRIES))
          .catch(() => {})
      );
    }
    return response;
  } catch {
    // Offline / mạng quá chậm: dùng bản đã cache của đúng trang này.
    const cached =
      (await cache.match(request)) || (await cache.match(new URL(request.url).pathname));
    if (cached) return cached;
    // Chưa có bản cache: có thể chỉ là mạng chậm (không phải offline) → thử lại không giới hạn thời gian.
    try {
      return await fetch(request);
    } catch {}
    // Mất mạng thật: trang chủ đã cache vẫn hữu ích hơn trang báo lỗi.
    const home = await cache.match("/");
    if (home) return home;
    return new Response(
      "<!doctype html><meta charset=utf-8><title>Offline</title><body style=\"font-family:sans-serif;padding:2rem\"><h1>Bạn đang offline · You are offline</h1><p>Hãy kết nối mạng rồi tải lại trang. · Reconnect and reload.</p>",
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}

function fetchWithTimeout(request, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      // Tạo đủ store như idb.ts: nếu SW mở DB trước, trang sẽ không còn dịp tạo thêm.
      if (!db.objectStoreNames.contains(STORE_FS_HANDLES)) {
        db.createObjectStore(STORE_FS_HANDLES);
      }
      if (!db.objectStoreNames.contains(STORE_SHARED_UPLOADS)) {
        db.createObjectStore(STORE_SHARED_UPLOADS);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function putSharedFile(file) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SHARED_UPLOADS, "readwrite");
    tx.objectStore(STORE_SHARED_UPLOADS).put({ file }, SHARED_UPLOAD_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function handleShareTarget(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("images"); // phải khớp params.files[].name trong src/app/manifest.ts
    if (file) await putSharedFile(file);
  } catch {
    // Không có file hợp lệ / lỗi đọc formData — vẫn điều hướng về trang chủ
    // bình thường, không để người dùng kẹt ở màn hình lỗi.
  }
  return Response.redirect("/?shared=1", 303);
}
