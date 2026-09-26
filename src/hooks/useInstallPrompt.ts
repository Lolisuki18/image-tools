"use client";

import { useCallback, useSyncExternalStore } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

// State + listener dùng chung ở module-level (giống ThemeToggle.tsx) — sự
// kiện beforeinstallprompt chỉ bắn ra 1 lần cho cả trang, nhưng cả banner
// InstallPrompt lẫn nút icon trên Header đều cần đọc cùng 1 event đó để gọi
// .prompt() khi người dùng bấm, dù banner đã bị "Để sau" ẩn đi trước đó.
type Listener = () => void;
const listeners = new Set<Listener>();
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installed = false;
let initialized = false;

function notify() {
  listeners.forEach((listener) => listener());
}

function init() {
  if (initialized) return;
  initialized = true;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferredPrompt = null;
    notify();
  });
}

function subscribe(listener: Listener) {
  init();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return deferredPrompt !== null && !installed;
}

function getServerSnapshot() {
  return false;
}

/** Đọc trạng thái "có thể cài đặt PWA hay không" và hàm kích hoạt prompt cài
 * đặt gốc của trình duyệt. Dùng chung cho banner InstallPrompt và nút icon
 * trên Header, để người dùng vẫn có cách cài đặt lại sau khi đã bấm "Để sau". */
export function useInstallPrompt() {
  const canInstall = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    notify();
  }, []);

  return { canInstall, promptInstall };
}
