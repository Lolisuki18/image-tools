export type PendingHandoff = {
  files: File[];
  suggestedToolSlug: string;
};

// Biến module-level thuần (không dùng useSyncExternalStore/localStorage) — File
// object không serialize được, và đây chỉ là bàn giao 1 lần trong cùng phiên
// tải trang. Next.js điều hướng client-side (<Link>/router.push) không teardown
// module scope nên state này sống sót qua điều hướng, nhưng F5/reload sẽ xóa
// sạch — đây là hành vi mong muốn, không cần giữ file qua các phiên.
let pending: PendingHandoff | null = null;

export function setPendingHandoff(payload: PendingHandoff) {
  pending = payload;
}

/** Đọc và xóa ngay (one-shot) — chỉ trả về khi slug khớp với trang đang gọi.
 * Trả về `null` là luồng bình thường (vd người dùng vào thẳng trang bằng URL,
 * hoặc đã reload) — nơi gọi phải xử lý êm, không throw/crash. */
export function consumePendingHandoff(expectedSlug: string): PendingHandoff | null {
  if (!pending || pending.suggestedToolSlug !== expectedSlug) return null;
  const result = pending;
  pending = null;
  return result;
}
