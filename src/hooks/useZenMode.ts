"use client";

import { useSyncExternalStore } from "react";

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

export function useZenMode() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
