"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "tool-favorites";
const EMPTY: readonly string[] = [];

/** Thêm/bỏ slug khỏi danh sách yêu thích; mục mới thêm lên đầu. Thuần, không đụng storage. */
export function toggleFavoriteList(list: readonly string[], slug: string): string[] {
  return list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list];
}

export function parseFavorites(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((v): v is string => typeof v === "string"))];
  } catch {
    return [];
  }
}

let favorites: readonly string[] = EMPTY;
let initialized = false;
const listeners = new Set<() => void>();

function load() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    favorites = parseFavorites(localStorage.getItem(STORAGE_KEY));
  } catch {}
}

export function toggleFavorite(slug: string) {
  load();
  favorites = toggleFavoriteList(favorites, slug);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useFavorites(): readonly string[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return favorites;
    },
    () => EMPTY
  );
}
