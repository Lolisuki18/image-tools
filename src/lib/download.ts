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
