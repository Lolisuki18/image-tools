"use client";

import { useEffect } from "react";

type ShortcutOptions = {
  allowInInputs?: boolean;

  ctrlOrCmd?: boolean;
};

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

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
