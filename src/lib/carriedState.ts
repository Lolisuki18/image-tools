import { useEffect, useState } from "react";

// Đổi ngôn ngữ là chuyển sang trang khác nên React dựng lại tool từ đầu. Tool ghi trạng thái
// đang đặt vào `live`; khi đổi ngôn ngữ, bản chụp `carried` được trao cho tool vừa dựng lại.
export type CarriedState = Map<string, unknown>;
const live: CarriedState = new Map();
let carried: CarriedState = new Map();
const listeners = new Set<() => void>();

export const snapshotState = (): CarriedState => new Map(live);

/** Trao trạng thái (mặc định: đang đặt) cho tool sắp được dựng lại. */
export function carryState(state = snapshotState()) {
  carried = state;
}

/** Báo mỗi khi tool đổi trạng thái, để lưu bản nháp. */
export function subscribeCarry(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readCarried<T>(key: string, fallback: T): T {
  return (carried.get(key) as T | undefined) ?? fallback;
}

/** Ghi nhận giá trị hiện tại; `undefined` nghĩa là chưa có gì đáng giữ. */
export function useCarry(key: string, value: unknown) {
  useEffect(() => {
    // Chỉ dùng cho lần dựng lại ngay sau khi đổi ngôn ngữ.
    carried.delete(key);
  }, [key]);
  useEffect(() => {
    live.set(key, value);
    listeners.forEach((listener) => listener());
    return () => {
      live.delete(key);
    };
  }, [key, value]);
}

/** useState có giá trị được giữ lại khi đổi ngôn ngữ. */
export function useCarriedState<T>(key: string, initial: T) {
  const state = useState<T>(() => readCarried(key, initial));
  useCarry(key, state[0]);
  return state;
}
