export type PendingHandoff = {
  files: File[];
  suggestedToolSlug: string;
};

let pending: PendingHandoff | null = null;

export function setPendingHandoff(payload: PendingHandoff) {
  pending = payload;
}

export function consumePendingHandoff(expectedSlug: string): PendingHandoff | null {
  if (!pending || pending.suggestedToolSlug !== expectedSlug) return null;
  const result = pending;
  pending = null;
  return result;
}

// File đang mở ở tool hiện tại, để đổi ngôn ngữ (chuyển sang trang khác) không mất file.
// shortcut: chỉ giữ file, không giữ tuỳ chỉnh đang đặt; lưu thêm state của tool nếu người dùng cần.
let current: PendingHandoff | null = null;

export function rememberUpload(slug: string, files: File[], append: boolean) {
  current = {
    suggestedToolSlug: slug,
    files: append && current ? [...current.files, ...files] : files,
  };
}

export function forgetUpload() {
  current = null;
}

/** Chuẩn bị để bản ngôn ngữ khác của tool `slug` nhận lại đúng các file đang mở. */
export function carryUploadOver(slug: string) {
  if (current?.suggestedToolSlug === slug) pending = current;
}
