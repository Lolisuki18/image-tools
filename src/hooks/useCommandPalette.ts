"use client";

import { useSyncExternalStore } from "react";

let open = false;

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

export function useCommandPaletteOpen() {
  return useSyncExternalStore(subscribe, getOpenSnapshot, getServerOpenSnapshot);
}

export function useCommandPaletteSession() {
  return useSyncExternalStore(subscribe, getSessionSnapshot, getServerSessionSnapshot);
}
