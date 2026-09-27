"use client";

import { useSyncExternalStore } from "react";

// Store dùng chung theo mẫu useZenMode.ts — cho phép Header (nút tìm kiếm
// hiện rõ trên giao diện) và chính CommandPalette (phím tắt Ctrl/Cmd+K) cùng
// điều khiển 1 trạng thái mở/đóng toàn cục, không cần Context/props-drilling.
let open = false;
// Tăng mỗi lần MỞ (không tăng khi đóng) — dùng làm `key` để remount hẳn nội
// dung dialog mỗi lượt mở, nhờ đó state cục bộ (ô tìm kiếm, file đang kéo...)
// tự về mặc định mà không cần setState trong effect (react-hooks/set-state-in-effect
// cấm setState đồng bộ trong effect để tránh cascading render).
let sessionId = 0;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function setCommandPaletteOpen(value: boolean) {
  if (open === value) return;
  open = value;
  if (value) sessionId += 1;
  emit();
}

export function openCommandPalette() {
  setCommandPaletteOpen(true);
}

export function toggleCommandPalette() {
  setCommandPaletteOpen(!open);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getOpenSnapshot() {
  return open;
}

function getSessionSnapshot() {
  return sessionId;
}

function getServerOpenSnapshot() {
  return false;
}

function getServerSessionSnapshot() {
  return 0;
}

/** Đọc trạng thái mở/đóng hiện tại của Command Palette — component tự
 * re-render khi trạng thái đổi. */
export function useCommandPaletteOpen() {
  return useSyncExternalStore(subscribe, getOpenSnapshot, getServerOpenSnapshot);
}

/** Số hiệu của lượt mở hiện tại — dùng làm `key` để remount nội dung dialog. */
export function useCommandPaletteSession() {
  return useSyncExternalStore(subscribe, getSessionSnapshot, getServerSessionSnapshot);
}
