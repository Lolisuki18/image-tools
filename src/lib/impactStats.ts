"use client";

import { useSyncExternalStore } from "react";

export type ImpactStats = { imagesProcessed: number; bytesSaved: number };

const STORAGE_KEY = "impact-stats";
const EMPTY_STATS: ImpactStats = { imagesProcessed: 0, bytesSaved: 0 };

let stats: ImpactStats = EMPTY_STATS;
let initialized = false;
const listeners = new Set<() => void>();

function load() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ImpactStats>;
      if (typeof parsed.imagesProcessed === "number" && typeof parsed.bytesSaved === "number") {
        stats = { imagesProcessed: parsed.imagesProcessed, bytesSaved: parsed.bytesSaved };
      }
    }
  } catch {
    // Dữ liệu hỏng hoặc localStorage bị chặn — giữ mặc định 0, không ảnh
    // hưởng chức năng chính của các tool.
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Bỏ qua — thống kê chỉ mất khi tải lại trang.
  }
}

/** Cộng dồn số ảnh đã xử lý + dung lượng tiết kiệm được (byte) vào thống kê cục bộ. */
export function recordImpact(imagesCount: number, bytesSaved = 0) {
  load();
  if (imagesCount <= 0 && bytesSaved <= 0) return;
  stats = {
    imagesProcessed: stats.imagesProcessed + Math.max(0, imagesCount),
    bytesSaved: stats.bytesSaved + Math.max(0, bytesSaved),
  };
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
  return stats;
}

function getServerSnapshot() {
  return EMPTY_STATS;
}

export function useImpactStats() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
