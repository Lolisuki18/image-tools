"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "@/hooks/useLocale";
import { autosaveDraft, deleteDraft } from "@/lib/draft";
import { stripLocale } from "@/lib/localePath";

export const WORK_STARTED_EVENT = "picsmith:work-started";
const currentSlug = () => stripLocale(window.location.pathname).slice(1);

/**
 * Hỏi lại trước khi đóng/tải lại tab hoặc bấm link sang trang khác khi còn việc chưa tải về.
 * Trong lúc đó tự lưu bản nháp, để đóng tab, bấm Back hay sập trình duyệt vẫn mở lại được.
 * shortcut: nút Back không hiện hộp thoại hỏi, làm khi Next.js hỗ trợ chặn điều hướng.
 */
export function useUnsavedWarning(active: boolean) {
  const locale = useLocale();

  const wasActive = useRef(false);
  useEffect(() => {
    if (active) {
      wasActive.current = true;
      window.dispatchEvent(new Event(WORK_STARTED_EVENT));
      return autosaveDraft(currentSlug());
    }
    // Chỉ xoá khi việc đã xong (tải về, bỏ file), không xoá khi rời trang giữa chừng.
    if (wasActive.current) deleteDraft(currentSlug());
    wasActive.current = false;
  }, [active]);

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
