/** Kích hoạt tải file từ 1 object URL mà không cần người dùng click trực tiếp
 * vào thẻ <a> — dùng cho hành động "Tải về" trong context menu tùy chỉnh. */
export function triggerDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Tải 1 Blob xuống theo cách "cổ điển" (hộp thoại tải xuống của trình
 * duyệt) — đường fallback của saveBlob() khi chưa kết nối/không hỗ trợ File
 * System Access API. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  URL.revokeObjectURL(url);
}
