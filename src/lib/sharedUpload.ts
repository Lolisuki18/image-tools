import { idbGet, idbDelete, STORE_SHARED_UPLOADS } from "@/lib/idb";

const SHARED_UPLOAD_KEY = "latest";

/** Đọc-và-xóa (one-shot) file được service worker (public/sw.js) ghi vào
 * IndexedDB khi người dùng chia sẻ ảnh vào app qua Web Share Target (Phase
 * 14.2) — cùng triết lý "1 lần" với pendingHandoff.ts, nhưng qua IndexedDB nên
 * sống sót qua 1 lượt tải trang hoàn toàn mới (khác pendingHandoff, vốn chỉ
 * sống trong module state của 1 phiên JS). */
export async function consumeSharedUpload(): Promise<File | null> {
  const record = await idbGet<{ file: File }>(STORE_SHARED_UPLOADS, SHARED_UPLOAD_KEY).catch(
    () => undefined
  );
  if (!record?.file) return null;
  await idbDelete(STORE_SHARED_UPLOADS, SHARED_UPLOAD_KEY).catch(() => undefined);
  return record.file;
}
