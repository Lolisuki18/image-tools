"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

function checkSupport(): boolean {
  return typeof window !== "undefined" && "documentPictureInPicture" in window;
}

// "documentPictureInPicture in window" không đổi trong suốt vòng đời trang —
// dùng useSyncExternalStore (không subscribe sự kiện nào, no-op) chỉ để lấy
// đúng giá trị "false" ổn định lúc server-render, tránh lệch hydration mà
// không cần setState trong effect (getServerSnapshot trả về primitive nên
// không gặp lỗi "should be cached" như object literal).
function subscribeNoop() {
  return () => {};
}

function getServerSnapshot(): boolean {
  return false;
}

/** Mở tiến trình batch trong 1 cửa sổ Picture-in-Picture thật của hệ điều
 * hành (Phase 15.3) — dùng Document PiP API (Chromium-only), KHÔNG phải PiP
 * video cũ. Phạm vi state cục bộ theo từng component gọi hook (dọn dẹp qua
 * unmount) — đơn giản hơn 1 store toàn app, phù hợp vì mỗi tool là 1 luồng
 * trang riêng. */
export function useDocumentPictureInPicture() {
  const isSupported = useSyncExternalStore(subscribeNoop, checkSupport, getServerSnapshot);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  // Mirror của state trên vào ref — cần cho close()/cleanup effect vì closure
  // của các hàm đó không được phép đọc lại `pipWindow` mới nhất qua state.
  const pipWindowRef = useRef<Window | null>(null);

  useEffect(() => {
    return () => {
      pipWindowRef.current?.close();
    };
  }, []);

  const close = useCallback(() => {
    pipWindowRef.current?.close();
  }, []);

  const open = useCallback(async () => {
    const pip = window.documentPictureInPicture;
    if (!pip) return;

    let pipWin: Window;
    try {
      pipWin = await pip.requestWindow({ width: 320, height: 160 });
    } catch {
      // Trình duyệt từ chối (vd thiếu user activation thật, hoặc người dùng
      // đóng quá nhanh) — không phải lỗi nghiêm trọng, bỏ qua giống cách
      // connectSaveFolder() (Phase 14.1) coi việc hủy picker là no-op.
      return;
    }

    // Chụp nhanh 1 lần toàn bộ stylesheet của trang chính sang document của
    // cửa sổ PiP (document PiP mở ra rỗng hoàn toàn). Site chỉ có 1 file CSS
    // biên dịch chung nên không có rủi ro thiếu class theo route.
    Array.from(document.styleSheets).forEach((sheet) => {
      try {
        const cssText = Array.from(sheet.cssRules)
          .map((rule) => rule.cssText)
          .join("\n");
        const style = pipWin.document.createElement("style");
        style.textContent = cssText;
        pipWin.document.head.appendChild(style);
      } catch {
        // Stylesheet cross-origin không đọc được cssRules — copy lại bằng <link>.
        if (sheet.href) {
          const link = pipWin.document.createElement("link");
          link.rel = "stylesheet";
          link.href = sheet.href;
          pipWin.document.head.appendChild(link);
        }
      }
    });

    // Mirror class "dark" để giữ đúng dark mode trong cửa sổ PiP.
    pipWin.document.documentElement.className = document.documentElement.className;

    pipWin.addEventListener("pagehide", () => {
      pipWindowRef.current = null;
      setPipWindow(null);
    });

    pipWindowRef.current = pipWin;
    setPipWindow(pipWin);
  }, []);

  return { isSupported, isOpen: pipWindow !== null, open, close, pipWindow };
}
