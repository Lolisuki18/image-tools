"use client";

import { useSyncExternalStore } from "react";
import { getAvailableTools, type Tool } from "@/lib/tools";

const STORAGE_KEY = "tool-usage-counts";
const EMPTY_COUNTS: Record<string, number> = {};

let counts: Record<string, number> = EMPTY_COUNTS;
let initialized = false;
const listeners = new Set<() => void>();

function load() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) counts = JSON.parse(raw) as Record<string, number>;
  } catch {
    // Dữ liệu hỏng hoặc localStorage bị chặn — giữ rỗng.
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // Bỏ qua — chỉ ảnh hưởng gợi ý "Công cụ thường dùng", không phải chức năng chính.
  }
}

/** Ghi nhận 1 lượt dùng công cụ (theo slug) — gọi khi người dùng thực sự mở
 * trang của tool đó (ToolBreadcrumb, hiện diện trên mọi trang tool). */
export function recordToolUse(slug: string) {
  load();
  counts = { ...counts, [slug]: (counts[slug] ?? 0) + 1 };
  persist();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  load();
  return counts;
}

function getServerSnapshot() {
  return EMPTY_COUNTS;
}

export function useToolUsageCounts() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Trả về N tool được dùng nhiều nhất (giảm dần), bỏ qua tool không còn `available`. */
export function getTopUsedTools(counts: Record<string, number>, limit = 3): Tool[] {
  const available = getAvailableTools();
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([slug]) => available.find((tool) => tool.slug === slug))
    .filter((tool): tool is Tool => Boolean(tool))
    .slice(0, limit);
}
