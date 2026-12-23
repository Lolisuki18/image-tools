import { snapshotState, subscribeCarry, type CarriedState } from "./carriedState";
import { idbDelete, idbGet, idbKeys, idbSet, STORE_SHARED_UPLOADS } from "./idb";
import { getUpload } from "./pendingHandoff";

// Bản nháp nằm chung store có sẵn: thêm store phải nâng phiên bản DB ở cả public/sw.js.
const STORE = STORE_SHARED_UPLOADS;
const DRAFT = "draft:";
const FILES = "draft-files:";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const MAX_TOTAL_BYTES = 100 * 1024 * 1024;
const SAVE_DELAY_MS = 800;

type StoredDraft = { filesKey: string; state: CarriedState };
export type Draft = { files: File[]; state: CarriedState };

/** Bản nháp hết hạn 24 giờ sau khi mở file; thời điểm nằm trong khoá "draft-files:<ms>-<id>". */
export function isDraftExpired(filesKey: string, now: number) {
  return !(now - Number(filesKey.slice(FILES.length).split("-")[0]) < MAX_AGE_MS);
}

// Chạy lần lượt để thao tác xoá không bị một lần lưu đang dở ghi đè.
let queue: Promise<unknown> = Promise.resolve();
function enqueue(task: () => Promise<void>) {
  // Hết dung lượng hoặc chế độ ẩn danh: chỉ là không có bản nháp, không làm phiền người dùng.
  queue = queue.then(task).catch(() => {});
}

export function deleteDraft(slug: string) {
  enqueue(async () => {
    const stored = await idbGet<StoredDraft>(STORE, DRAFT + slug);
    if (!stored) return;
    await idbDelete(STORE, DRAFT + slug);
    await idbDelete(STORE, stored.filesKey);
  });
}

export async function findDraft(slug: string): Promise<Draft | null> {
  try {
    const stored = await idbGet<StoredDraft>(STORE, DRAFT + slug);
    if (!stored || isDraftExpired(stored.filesKey, Date.now())) return null;
    const files = await idbGet<File[]>(STORE, stored.filesKey);
    return files ? { files, state: stored.state } : null;
  } catch {
    return null;
  }
}

export function deleteExpiredDrafts() {
  enqueue(async () => {
    for (const key of await idbKeys(STORE)) {
      const filesKey = key.startsWith(FILES)
        ? key
        : key.startsWith(DRAFT) && (await idbGet<StoredDraft>(STORE, key))?.filesKey;
      if (filesKey && isDraftExpired(filesKey, Date.now())) await idbDelete(STORE, key);
    }
  });
}

/** Lưu file đang mở và mọi tuỳ chỉnh sau mỗi thay đổi, tới khi gọi hàm trả về. */
export function autosaveDraft(slug: string) {
  let savedFiles: File[] | null = null;
  let filesKey = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const save = () => {
    const files = getUpload(slug);
    const state = snapshotState();
    if (!files || files.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_BYTES)
      return;
    enqueue(async () => {
      if (files !== savedFiles) {
        const previous = await idbGet<StoredDraft>(STORE, DRAFT + slug);
        filesKey = `${FILES}${Date.now()}-${crypto.randomUUID()}`;
        await idbSet(STORE, filesKey, files);
        savedFiles = files;
        await idbSet(STORE, DRAFT + slug, { filesKey, state });
        if (previous) await idbDelete(STORE, previous.filesKey);
      } else await idbSet(STORE, DRAFT + slug, { filesKey, state });
    });
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(save, SAVE_DELAY_MS);
  };
  schedule();
  const unsubscribe = subscribeCarry(schedule);
  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}
