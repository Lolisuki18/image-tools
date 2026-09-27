/** Đăng ký service worker tối giản cho Web Share Target (Phase 14.2). Đây là
 * hạ tầng service worker DUY NHẤT trong dự án — không cache asset, không hỗ
 * trợ offline, chỉ chặn đúng 1 request share-target (xem public/sw.js). */
export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  const register = () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Không nghiêm trọng — Web Share Target chỉ là progressive enhancement,
      // toàn bộ site vẫn hoạt động bình thường nếu SW không đăng ký được.
    });
  };

  // Hàm này được gọi từ 1 useEffect (chạy SAU khi trang đã hydrate) — sự kiện
  // "load" gần như chắc chắn đã bắn ra từ trước đó rồi, đăng ký listener lúc
  // này sẽ không bao giờ được gọi. Chỉ chờ "load" nếu nó thực sự chưa xảy ra.
  if (document.readyState === "complete") {
    register();
  } else {
    window.addEventListener("load", register);
  }
}
