"use client";

import { useSyncExternalStore } from "react";

// Store dùng chung theo mẫu useInstallPrompt.ts — cho phép nhiều component
// (nút bật/tắt nổi, Header, Footer, các section FAQ/StepGuide/RelatedTools...)
// cùng đọc/ghi một trạng thái Zen Mode toàn cục mà không cần Context/props-drilling.
let zenMode = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function setZenMode(value: boolean) {
  if (zenMode === value) return;
  zenMode = value;
  emit();
}

export function toggleZenMode() {
  setZenMode(!zenMode);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return zenMode;
}

function getServerSnapshot() {
  return false;
}

/** Đọc trạng thái Zen Mode hiện tại — component tự re-render khi trạng thái đổi. */
export function useZenMode() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
