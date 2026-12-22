"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useCallback, useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import {
  buildHtmlSnippet,
  buildIco,
  buildWebManifest,
  FAVICON_SPECS,
  type FaviconSpec,
} from "@/lib/favicon";
import {
  closeDrawable,
  getDrawableSize,
  loadDrawable,
  type Drawable,
} from "@/lib/imageLoader";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";

export type FaviconFit = "cover" | "contain";

export type FaviconOptions = {
  fit: FaviconFit;
  /** Bo góc, % cạnh (0 = vuông, 50 = tròn). */
  radiusPercent: number;
  /** Màu nền (#rrggbb) hoặc null = trong suốt. */
  background: string | null;
};

export type FaviconItem = { spec: FaviconSpec; blob: Blob; url: string };

const DEFAULT_OPTIONS: FaviconOptions = {
  fit: "cover",
  radiusPercent: 0,
  background: null,
};
const MASTER_SIZE = 512;

function makeCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function roundedRectPath(ctx: CanvasRenderingContext2D, size: number, radius: number) {
  const r = Math.min(radius, size / 2);
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.arcTo(size, 0, size, size, r);
  ctx.arcTo(size, size, 0, size, r);
  ctx.arcTo(0, size, 0, 0, r);
  ctx.arcTo(0, 0, size, 0, r);
  ctx.closePath();
}

function renderMaster(drawable: Drawable, options: FaviconOptions): HTMLCanvasElement {
  const canvas = makeCanvas(MASTER_SIZE);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.imageSmoothingQuality = "high";

  // Cắt theo hình bo góc rồi mới vẽ nền + ảnh, để góc bo luôn trong suốt.
  roundedRectPath(ctx, MASTER_SIZE, (options.radiusPercent / 100) * MASTER_SIZE);
  ctx.clip();
  if (options.background) {
    ctx.fillStyle = options.background;
    ctx.fillRect(0, 0, MASTER_SIZE, MASTER_SIZE);
  }

  const { width, height } = getDrawableSize(drawable);
  const scale =
    options.fit === "cover"
      ? Math.max(MASTER_SIZE / width, MASTER_SIZE / height)
      : Math.min(MASTER_SIZE / width, MASTER_SIZE / height);
  const w = width * scale;
  const h = height * scale;
  ctx.drawImage(drawable, (MASTER_SIZE - w) / 2, (MASTER_SIZE - h) / 2, w, h);
  return canvas;
}

/** Thu nhỏ từng nấc ≤ 2 lần để icon 16–48px không bị răng cưa/mờ như khi thu một lần. */
function downscale(source: HTMLCanvasElement, target: number): HTMLCanvasElement {
  let current = source;
  while (current.width > target * 2) {
    const next = makeCanvas(Math.ceil(current.width / 2));
    const ctx = next.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(current, 0, 0, next.width, next.height);
    current = next;
  }
  if (current.width === target) return current;
  const out = makeCanvas(target);
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(current, 0, 0, target, target);
  return out;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob returned null"))),
      "image/png"
    );
  });
}

export function useFaviconGenerator() {
  const locale = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [options, setOptionsState] = useCarriedState<FaviconOptions>(
    "favicon.options",
    DEFAULT_OPTIONS
  );
  const [items, setItems] = useState<FaviconItem[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const drawableRef = useRef<Drawable | null>(null);
  const itemsRef = useRef<FaviconItem[]>([]);
  const runIdRef = useRef(0);
  // Mỗi lần gọi làm mọi tác vụ render đang chạy dở thành "cũ" và bị bỏ kết quả.
  const invalidateRuns = useCallback(() => {
    runIdRef.current += 1;
  }, []);

  const revokeItems = useCallback((list: FaviconItem[]) => {
    list.forEach((item) => URL.revokeObjectURL(item.url));
  }, []);

  const render = useCallback(
    async (drawable: Drawable, opts: FaviconOptions, runId: number) => {
      try {
        const master = renderMaster(drawable, opts);
        const next: FaviconItem[] = [];
        for (const spec of FAVICON_SPECS) {
          const blob = await canvasToBlob(downscale(master, spec.size));
          next.push({ spec, blob, url: URL.createObjectURL(blob) });
        }
        if (runId !== runIdRef.current) {
          revokeItems(next);
          return;
        }
        revokeItems(itemsRef.current);
        itemsRef.current = next;
        setItems(next);
        setStatus("ready");
      } catch (error) {
        if (runId !== runIdRef.current) return;
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? "Couldn't generate the icons"
              : "Không thể tạo biểu tượng"
        );
      }
    },
    [locale, revokeItems]
  );

  const loadFile = useCallback(
    async (files: File[]) => {
      const picked = files[0];
      if (!picked) return;
      const runId = ++runIdRef.current;
      setStatus("loading");
      setErrorMessage(null);
      try {
        const drawable = await loadDrawable(picked);
        if (runId !== runIdRef.current) {
          closeDrawable(drawable);
          return;
        }
        if (drawableRef.current) closeDrawable(drawableRef.current);
        drawableRef.current = drawable;
        setFile(picked);
        await render(drawable, options, runId);
      } catch (error) {
        if (runId !== runIdRef.current) return;
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? "Couldn't open this image"
              : "Không thể mở ảnh này"
        );
      }
    },
    [locale, options, render]
  );

  const setOptions = useCallback(
    (patch: Partial<FaviconOptions>) => {
      const next = { ...options, ...patch };
      setOptionsState(next);
      if (drawableRef.current) {
        void render(drawableRef.current, next, ++runIdRef.current);
      }
    },
    [options, render, setOptionsState]
  );

  const clearAll = useCallback(() => {
    invalidateRuns();
    if (drawableRef.current) closeDrawable(drawableRef.current);
    drawableRef.current = null;
    revokeItems(itemsRef.current);
    itemsRef.current = [];
    setItems([]);
    setFile(null);
    setStatus("idle");
    setErrorMessage(null);
  }, [invalidateRuns, revokeItems]);

  useEffect(() => {
    return () => {
      invalidateRuns();
      if (drawableRef.current) closeDrawable(drawableRef.current);
      revokeItems(itemsRef.current);
    };
  }, [invalidateRuns, revokeItems]);

  const downloadPackage = useCallback(async () => {
    if (itemsRef.current.length === 0) return;
    const zip = new JSZip();
    const bytesOf = async (item: FaviconItem) =>
      new Uint8Array(await item.blob.arrayBuffer());

    const icoImages: { size: number; png: Uint8Array }[] = [];
    for (const item of itemsRef.current) {
      const png = await bytesOf(item);
      zip.file(item.spec.fileName, png);
      if (item.spec.inIco) icoImages.push({ size: item.spec.size, png });
    }
    zip.file("favicon.ico", buildIco(icoImages));
    zip.file(
      "site.webmanifest",
      buildWebManifest(file?.name.replace(/\.[^.]+$/, "") || "App")
    );
    zip.file("README-html.txt", buildHtmlSnippet() + "\n");

    const blob = await zip.generateAsync({ type: "blob" });
    await saveBlob(blob, "favicons.zip");
  }, [file]);

  return {
    file,
    options,
    setOptions,
    items,
    status,
    errorMessage,
    loadFile,
    clearAll,
    downloadPackage,
  };
}
