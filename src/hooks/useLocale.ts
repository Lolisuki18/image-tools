"use client";

import { useSyncExternalStore } from "react";

export type Locale = "vi" | "en";

// Store dùng chung cho MỌI instance đọc locale (Header render cả bản desktop
// lẫn mobile cùng lúc) — mirror y hệt cơ chế của ThemeToggle.tsx: bấm 1 nút
// đổi ngôn ngữ phải đồng bộ toàn bộ UI ngay lập tức, không chỉ tự cập nhật
// state cục bộ của riêng nó. Không có URL riêng cho tiếng Anh (xem plan) —
// "ngôn ngữ hiện tại" là 1 preference thuần client-side, lưu localStorage.
type Listener = () => void;
const listeners = new Set<Listener>();

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Locale {
  return localStorage.getItem("locale") === "en" ? "en" : "vi";
}

// Khớp với ThemeToggle: SSR luôn coi như "vi" để tránh hydration mismatch —
// nếu người dùng đã từng chọn "en", có 1 khoảnh khắc flash tiếng Việt trước
// khi React hydrate và tự re-sync đúng giá trị (chấp nhận được, cùng hạn chế
// đã có với dark mode).
function getServerSnapshot(): Locale {
  return "vi";
}

export function setLocale(locale: Locale) {
  localStorage.setItem("locale", locale);
  listeners.forEach((listener) => listener());
}

export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
