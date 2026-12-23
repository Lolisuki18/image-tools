"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatBytes } from "@/lib/format";
import { analyzePdfPage, isBlankPage, type BlankSensitivity } from "@/lib/pdf/blankPages";
import { loadPdfDocument } from "@/lib/pdf/thumbnail";
import { extractPdfPages } from "@/lib/pdf/split";
import { saveBlob } from "@/lib/saveBlob";
import { readCarried, useCarry } from "@/lib/carriedState";
import { useLocale } from "@/hooks/useLocale";

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;

export type BlankPageItem = {
  /** Chỉ số trang từ 0. */
  index: number;
  ink: number;
  thumbnailUrl: string;
  /** Trang này sẽ bị xóa khi tải về. */
  remove: boolean;
};

export function useRemoveBlankPages() {
  const locale = useLocale();
  const [file, setFile] = useState<{
    name: string;
    size: number;
    bytes: ArrayBuffer;
  } | null>(null);
  const [pages, setPages] = useState<BlankPageItem[]>([]);
  const [sensitivity, setSensitivityState] = useState<BlankSensitivity>("balanced");
  const [status, setStatus] = useState<
    "idle" | "analyzing" | "ready" | "saving" | "error"
  >("idle");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  type Choice = { sensitivity: BlankSensitivity; removed: number[] };
  const carriedChoice = useRef(readCarried<Choice | null>("blank.choice", null));
  const choice = useMemo(
    () => ({
      sensitivity,
      removed: pages.filter((p) => p.remove).map((p) => p.index),
    }),
    [pages, sensitivity]
  );
  useCarry("blank.choice", pages.length > 0 ? choice : undefined);

  const runIdRef = useRef(0);
  const pagesRef = useRef<BlankPageItem[]>([]);

  const revoke = useCallback((list: BlankPageItem[]) => {
    list.forEach((p) => URL.revokeObjectURL(p.thumbnailUrl));
  }, []);

  const invalidateRuns = useCallback(() => {
    runIdRef.current += 1;
  }, []);

  useEffect(() => {
    return () => {
      invalidateRuns();
      revoke(pagesRef.current);
    };
  }, [invalidateRuns, revoke]);

  const reset = useCallback(() => {
    invalidateRuns();
    revoke(pagesRef.current);
    pagesRef.current = [];
    setPages([]);
    setFile(null);
    setProgress(null);
    setErrorMessage(null);
    setStatus("idle");
  }, [invalidateRuns, revoke]);

  const loadFile = useCallback(
    async (files: File[]) => {
      const picked = files[0];
      if (!picked) return;
      const runId = ++runIdRef.current;
      revoke(pagesRef.current);
      pagesRef.current = [];
      setPages([]);
      setErrorMessage(null);
      setProgress(null);

      if (picked.size > MAX_FILE_SIZE_BYTES) {
        setFile(null);
        setStatus("error");
        setErrorMessage(
          locale === "en"
            ? `File exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES)} limit.`
            : `File vượt quá giới hạn ${formatBytes(MAX_FILE_SIZE_BYTES)}.`
        );
        return;
      }

      setStatus("analyzing");
      let loaded: Awaited<ReturnType<typeof loadPdfDocument>> | null = null;
      try {
        const bytes = await picked.arrayBuffer();
        setFile({ name: picked.name, size: picked.size, bytes });
        loaded = await loadPdfDocument(bytes, picked.name, locale);
        const total = loaded.doc.numPages;
        setProgress({ done: 0, total });

        const items: BlankPageItem[] = [];
        for (let n = 1; n <= total; n++) {
          if (runId !== runIdRef.current) return;
          const analyzed = await analyzePdfPage(loaded.doc, n);
          items.push({
            index: analyzed.index,
            ink: analyzed.ink,
            thumbnailUrl: URL.createObjectURL(analyzed.thumbnail),
            remove: false, // gán theo độ nhạy sau khi phân tích xong
          });
          setProgress({ done: n, total });
          await new Promise<void>((resolve) => setTimeout(resolve, 0));
        }
        if (runId !== runIdRef.current) {
          revoke(items);
          return;
        }
        const restore = carriedChoice.current;
        carriedChoice.current = null;
        const marked = items.map((p) => ({
          ...p,
          remove: restore
            ? restore.removed.includes(p.index)
            : isBlankPage(p.ink, "balanced"),
        }));
        pagesRef.current = marked;
        setSensitivityState(restore?.sensitivity ?? "balanced");
        setPages(marked);
        setStatus("ready");
      } catch (error) {
        if (runId !== runIdRef.current) return;
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? "Couldn't read this PDF"
              : "Không thể đọc file PDF này"
        );
      } finally {
        await loaded?.destroy();
      }
    },
    [locale, revoke]
  );

  const setSensitivity = useCallback((next: BlankSensitivity) => {
    setSensitivityState(next);
    const updated = pagesRef.current.map((p) => ({
      ...p,
      remove: isBlankPage(p.ink, next),
    }));
    pagesRef.current = updated;
    setPages(updated);
  }, []);

  const toggle = useCallback((index: number) => {
    const updated = pagesRef.current.map((p) =>
      p.index === index ? { ...p, remove: !p.remove } : p
    );
    pagesRef.current = updated;
    setPages(updated);
  }, []);

  const removeCount = pages.filter((p) => p.remove).length;
  const keepCount = pages.length - removeCount;

  const download = useCallback(async () => {
    if (!file || keepCount === 0) return;
    setStatus("saving");
    try {
      const keep = pagesRef.current.filter((p) => !p.remove).map((p) => p.index);
      const blob = await extractPdfPages(file.bytes, keep);
      await saveBlob(blob, `${file.name.replace(/\.pdf$/i, "")}-cleaned.pdf`);
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Couldn't save the PDF"
            : "Không thể lưu file PDF"
      );
    }
  }, [file, keepCount, locale]);

  return {
    file,
    pages,
    sensitivity,
    setSensitivity,
    status,
    progress,
    errorMessage,
    loadFile,
    reset,
    toggle,
    removeCount,
    keepCount,
    download,
  };
}
