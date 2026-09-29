"use client";

import { useSyncExternalStore } from "react";

export type Locale = "vi" | "en";

type Listener = () => void;
const listeners = new Set<Listener>();

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Locale {
  return localStorage.getItem("locale") === "en" ? "en" : "vi";
}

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
