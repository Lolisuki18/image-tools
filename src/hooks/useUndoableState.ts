"use client";

import { useCallback, useState } from "react";

type HistoryRecord<T> = {
  history: T[];
  index: number;
};

// Toàn bộ lưu trong 1 state object (không dùng ref) — canUndo/canRedo suy ra
// trực tiếp từ state nên không vi phạm react-hooks/refs (đọc ref.current lúc
// render là lỗi lint cứng trong repo này, xem BubbleRangeSlider.tsx).
const MAX_HISTORY = 50;

/** Hook lịch sử undo/redo đơn giản cho 1 giá trị state — dùng cho các tool có
 * thao tác rời rạc (chọn vùng crop, vẽ khung che...), không dùng cho state
 * thay đổi liên tục theo từng pixel (kéo slider...). */
export function useUndoableState<T>(initial: T) {
  const [record, setRecord] = useState<HistoryRecord<T>>({
    history: [initial],
    index: 0,
  });

  const state = record.history[record.index];

  const setState = useCallback((value: T) => {
    setRecord((prev) => {
      const truncated = prev.history.slice(0, prev.index + 1);
      const nextHistory = [...truncated, value].slice(-MAX_HISTORY);
      return { history: nextHistory, index: nextHistory.length - 1 };
    });
  }, []);

  const reset = useCallback((value: T) => {
    setRecord({ history: [value], index: 0 });
  }, []);

  const undo = useCallback(() => {
    setRecord((prev) => (prev.index === 0 ? prev : { ...prev, index: prev.index - 1 }));
  }, []);

  const redo = useCallback(() => {
    setRecord((prev) =>
      prev.index >= prev.history.length - 1 ? prev : { ...prev, index: prev.index + 1 }
    );
  }, []);

  return {
    state,
    setState,
    reset,
    undo,
    redo,
    canUndo: record.index > 0,
    canRedo: record.index < record.history.length - 1,
  };
}
