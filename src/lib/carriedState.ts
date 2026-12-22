import { useEffect, useState } from "react";

// Đổi ngôn ngữ là chuyển sang trang khác nên React dựng lại tool từ đầu. Tool ghi trạng thái
// đang đặt vào `live`; khi đổi ngôn ngữ, bản chụp `carried` được trao cho tool vừa dựng lại.
// shortcut: chưa giữ thứ tự/lựa chọn từng trang ở các tool sắp xếp PDF, thêm useCarry nếu cần.
const live = new Map<string, unknown>();
let carried = new Map<string, unknown>();

export function carryState() {
  carried = new Map(live);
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
