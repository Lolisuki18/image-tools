"use client";

import { useCallback, useState } from "react";

type HistoryRecord<T> = {
  history: T[];
  index: number;
  merge?: { key: string; at: number };
};

const MAX_HISTORY = 50;
const MERGE_WINDOW_MS = 1000;

/**
 * Các lần đổi liên tiếp cùng `mergeKey` (gõ chữ, kéo thả) gộp thành một bước hoàn tác,
 * cho tới khi dừng tay quá 1 giây.
 */
export function pushHistory<T>(
  prev: HistoryRecord<T>,
  update: T | ((current: T) => T),
  mergeKey: string | undefined,
  now: number
): HistoryRecord<T> {
  const current = prev.history[prev.index];
  const next =
    typeof update === "function" ? (update as (current: T) => T)(current) : update;
  const merging =
    mergeKey !== undefined &&
    prev.merge?.key === mergeKey &&
    now - prev.merge.at < MERGE_WINDOW_MS;
  const kept = prev.history.slice(0, merging ? prev.index : prev.index + 1);
  const history = [...kept, next].slice(-MAX_HISTORY);
  return {
    history,
    index: history.length - 1,
    merge: mergeKey === undefined ? undefined : { key: mergeKey, at: now },
  };
}

export function useUndoableState<T>(initial: T) {
  const [record, setRecord] = useState<HistoryRecord<T>>({
    history: [initial],
    index: 0,
  });

  const state = record.history[record.index];

  const setState = useCallback((update: T | ((current: T) => T), mergeKey?: string) => {
    const now = Date.now();
    setRecord((prev) => pushHistory(prev, update, mergeKey, now));
  }, []);

  const reset = useCallback((value: T) => {
    setRecord({ history: [value], index: 0 });
  }, []);

  const undo = useCallback(() => {
    setRecord(({ history, index }) => ({ history, index: Math.max(0, index - 1) }));
  }, []);

  const redo = useCallback(() => {
    setRecord(({ history, index }) => ({
      history,
      index: Math.min(history.length - 1, index + 1),
    }));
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
