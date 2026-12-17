export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  // Service worker có cache: ở `next dev` file /_next/static không có hash nên cache sẽ
  // làm trình duyệt hiện code cũ. Chỉ đăng ký ở production, và gỡ bản đã đăng ký từ trước.
  if (process.env.NODE_ENV !== "production") {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => registrations.forEach((r) => r.unregister()))
      .catch(() => {});
    if ("caches" in window) {
      caches
        .keys()
        .then((names) =>
          names.filter((n) => n.startsWith("picsmith-")).forEach((n) => caches.delete(n))
        )
        .catch(() => {});
    }
    return;
  }

  const register = () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  };

  if (document.readyState === "complete") {
    register();
  } else {
    window.addEventListener("load", register);
  }
}
