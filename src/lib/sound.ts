"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "audio-enabled";

// Mặc định TẮT — âm thanh bất ngờ ngay khi vào site sẽ gây khó chịu, người
// dùng tự bật nếu muốn qua nút loa trong Header (tính năng opt-in).
let enabled = false;
let initialized = false;
const listeners = new Set<() => void>();
let audioCtx: AudioContext | null = null;

function load() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    enabled = localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    // localStorage bị chặn — giữ mặc định tắt.
  }
}

export function setAudioEnabled(value: boolean) {
  enabled = value;
  try {
    localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    // Không ghi nhớ được, chỉ áp dụng cho phiên hiện tại.
  }
  listeners.forEach((listener) => listener());
}

export function toggleAudioEnabled() {
  load();
  setAudioEnabled(!enabled);
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  load();
  return enabled;
}

function getServerSnapshot() {
  return false;
}

export function useAudioEnabled() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  return audioCtx;
}

// Tổng hợp âm thanh trực tiếp bằng Web Audio API oscillator — không cần file
// audio nào, nhất quán với triết lý "không thêm dependency mới" của repo
// (giống burstConfetti dùng canvas thuần thay vì thư viện confetti).
function playTone(freq: number, durationMs: number, type: OscillatorType, gainPeak: number) {
  load();
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume().catch(() => {});

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(gainPeak, ctx.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + durationMs / 1000 + 0.02);
}

/** Tiếng "ting" nhẹ (2 nốt đi lên) khi hoàn tất tải batch. */
export function playCompleteSound() {
  playTone(880, 120, "sine", 0.07);
  setTimeout(() => playTone(1318.5, 160, "sine", 0.06), 90);
}

/** Tiếng "click" rất nhẹ khi bắt đầu kéo slider. */
export function playClickSound() {
  playTone(220, 35, "square", 0.03);
}
