"use client";

import { useEffect } from "react";

type ShortcutOptions = {
  /** Cho phép kích hoạt cả khi đang gõ trong input/textarea/contentEditable
   * (vd. Escape cần hoạt động ngay cả khi ô tìm kiếm đang được focus). Mặc
   * định false để không chặn việc gõ ký tự đó vào ô nhập liệu bình thường. */
  allowInInputs?: boolean;
  /** Chỉ kích hoạt khi giữ Ctrl (Windows/Linux) hoặc Cmd (macOS) — dùng cho
   * các tổ hợp phím như Ctrl+Z/Ctrl+Y, để không đụng tới phím đơn lẻ cùng tên. */
  ctrlOrCmd?: boolean;
};

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

/** Đăng ký một phím tắt toàn cục (trên `window`), tự dọn dẹp listener khi unmount. */
export function useKeyboardShortcut(
  key: string,
  callback: (e: KeyboardEvent) => void,
  { allowInInputs = false, ctrlOrCmd = false }: ShortcutOptions = {}
) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== key) return;
      if (ctrlOrCmd && !(e.ctrlKey || e.metaKey)) return;
      if (!allowInInputs && isTypingTarget(e.target)) return;
      callback(e);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [key, callback, allowInInputs, ctrlOrCmd]);
}
