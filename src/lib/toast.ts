"use client";

export type ToastVariant = "success" | "error" | "warning" | "info";
export type ToastItem = { id: string; variant: ToastVariant; message: string };

type Listener = (toasts: ToastItem[]) => void;

let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();
const EMPTY_TOASTS: ToastItem[] = [];

function emit() {
  listeners.forEach((listener) => listener(toasts));
}

export function subscribeToasts(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getToasts() {
  return toasts;
}

export function getServerToasts() {
  return EMPTY_TOASTS;
}

export function dismissToast(id: string) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export function showToast(variant: ToastVariant, message: string, durationMs = 3500) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  toasts = [...toasts, { id, variant, message }];
  emit();
  setTimeout(() => dismissToast(id), durationMs);
  return id;
}
