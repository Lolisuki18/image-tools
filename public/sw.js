// Service worker TỐI GIẢN — chỉ có 1 việc: chặn request POST của Web Share
// Target (Phase 14.2) ngay trên trình duyệt, đọc file được chia sẻ và lưu tạm
// vào IndexedDB, KHÔNG để nó đi qua server Next.js thật. Không cache asset,
// không hỗ trợ offline, không can thiệp bất kỳ request nào khác — mọi request
// không khớp SHARE_TARGET_PATH đều được bỏ qua hoàn toàn (event.respondWith
// không được gọi), trình duyệt tự xử lý như không có service worker.

const SHARE_TARGET_PATH = "/api/share-target";

// Schema PHẢI khớp với src/lib/idb.ts — file .js thuần này không import được
// module ESM của app nên phải copy tay các hằng số. Sửa 1 bên nhớ sửa bên kia.
const IDB_NAME = "image-tools-db";
const IDB_VERSION = 1;
const STORE_SHARED_UPLOADS = "shared-uploads";
const SHARED_UPLOAD_KEY = "latest";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === "POST" && url.pathname === SHARE_TARGET_PATH) {
    event.respondWith(handleShareTarget(event.request));
  }
  // Mọi request khác: không gọi respondWith — để trình duyệt xử lý bình thường.
});

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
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
