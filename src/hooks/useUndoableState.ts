"use client";

import { useCallback, useState } from "react";

type HistoryRecord<T> = {
  history: T[];
  index: number;
};

const MAX_HISTORY = 50;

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
