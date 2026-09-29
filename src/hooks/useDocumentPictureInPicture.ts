"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

function checkSupport(): boolean {
  return typeof window !== "undefined" && "documentPictureInPicture" in window;
}

function subscribeNoop() {
  return () => {};
}

function getServerSnapshot(): boolean {
  return false;
}

export function useDocumentPictureInPicture() {
  const isSupported = useSyncExternalStore(
    subscribeNoop,
    checkSupport,
    getServerSnapshot
  );
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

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
      return;
    }

    Array.from(document.styleSheets).forEach((sheet) => {
      try {
        const cssText = Array.from(sheet.cssRules)
          .map((rule) => rule.cssText)
          .join("\n");
        const style = pipWin.document.createElement("style");
        style.textContent = cssText;
        pipWin.document.head.appendChild(style);
      } catch {
        if (sheet.href) {
          const link = pipWin.document.createElement("link");
          link.rel = "stylesheet";
          link.href = sheet.href;
          pipWin.document.head.appendChild(link);
        }
      }
    });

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
