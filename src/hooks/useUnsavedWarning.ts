"use client";

import { useEffect } from "react";
import { useLocale } from "@/hooks/useLocale";

/**
 * Hỏi lại trước khi đóng/tải lại tab hoặc bấm link sang trang khác khi còn việc chưa tải về.
 * shortcut: nút Back của trình duyệt chưa được chặn, làm khi Next.js hỗ trợ chặn điều hướng.
 */
export function useUnsavedWarning(active: boolean) {
  const locale = useLocale();
  useEffect(() => {
    if (!active) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element && e.target.closest("a");
      if (
        !link ||
        !link.href ||
        link.target === "_blank" ||
        link.hasAttribute("download")
      )
        return;
      const url = new URL(link.href);
      // Trang ngoài đã có hộp thoại beforeunload; link trong cùng trang thì không mất gì.
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      const message =
        locale === "en"
          ? "Your changes haven't been downloaded yet. Leave this page?"
          : "Phần bạn đang làm chưa được tải về. Rời trang này?";
      if (!window.confirm(message)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [active, locale]);
}
