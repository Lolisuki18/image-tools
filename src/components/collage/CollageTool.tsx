"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useCallback, useEffect, useRef, useState } from "react";
import StickyActions from "@/components/ui/StickyActions";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Loader2,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import {
  COLLAGE_MAX_IMAGES,
  renderCollage,
  type CollageOptions,
  type DrawableSource,
} from "@/lib/collage";
import {
  closeDrawable,
  getDrawableSize,
  loadDrawable,
  type Drawable,
} from "@/lib/imageLoader";
import { saveBlob } from "@/lib/saveBlob";
import { createId } from "@/lib/async";
import { useLocale } from "@/hooks/useLocale";

type Item = { id: string; name: string; drawable: Drawable };

const PREVIEW_WIDTH = 900;
const EXPORT_WIDTH = 2400;

const ASPECTS = [
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:4", value: 3 / 4 },
  { label: "16:9", value: 16 / 9 },
];

const DEFAULT_OPTIONS: CollageOptions = {
  columns: 2,
  gapPercent: 2,
  cellAspect: 1,
  radiusPercent: 0,
  background: "#ffffff",
};

function toSources(items: Item[]): DrawableSource[] {
  return items.map((item) => {
    const { width, height } = getDrawableSize(item.drawable);
    return { source: item.drawable, width, height };
  });
}

export default function CollageTool() {
  const locale = useLocale();
  const t = (vi: string, en: string) => (locale === "en" ? en : vi);
  const [items, setItems] = useState<Item[]>([]);
  const [options, setOptions] = useCarriedState<CollageOptions>(
    "collage.options",
    DEFAULT_OPTIONS
  );
  const [format, setFormat] = useCarriedState<"png" | "jpeg">("collage.format", "jpeg");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const itemsRef = useRef<Item[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => itemsRef.current.forEach((i) => closeDrawable(i.drawable));
  }, []);

  // Vẽ lại bản xem trước mỗi khi ảnh hoặc tuỳ chọn đổi.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || items.length === 0) return;
    try {
      renderCollage(canvas, toSources(items), options, PREVIEW_WIDTH);
    } catch (error) {
      console.error(error);
    }
  }, [items, options]);

  const addFiles = useCallback(
    async (files: File[]) => {
      setErrorMessage(null);
      const room = COLLAGE_MAX_IMAGES - itemsRef.current.length;
      const accepted = files.slice(0, Math.max(0, room));
      const loaded: Item[] = [];
      const failed: string[] = [];
      for (const file of accepted) {
        try {
          loaded.push({
            id: createId(),
            name: file.name,
            drawable: await loadDrawable(file),
          });
        } catch {
          failed.push(file.name);
        }
      }
      setItems((prev) => [...prev, ...loaded]);
      const messages: string[] = [];
      if (files.length > accepted.length) {
        messages.push(
          t(
            `Tối đa ${COLLAGE_MAX_IMAGES} ảnh — đã bỏ ${files.length - accepted.length} ảnh.`,
            `Up to ${COLLAGE_MAX_IMAGES} images — ${files.length - accepted.length} skipped.`
          )
        );
      }
      if (failed.length > 0) {
        messages.push(
          t(`Không đọc được: ${failed.join(", ")}`, `Couldn't read: ${failed.join(", ")}`)
        );
      }
      if (messages.length > 0) setErrorMessage(messages.join(" "));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- t chỉ phụ thuộc locale
    [locale]
  );

  const remove = (id: string) =>
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) closeDrawable(target.drawable);
      return prev.filter((i) => i.id !== id);
    });

  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const moveTo = (from: number, to: number) =>
    setItems((prev) => {
      if (from === to || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });

  const move = (index: number, delta: -1 | 1) =>
    setItems((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const clearAll = () => {
    items.forEach((i) => closeDrawable(i.drawable));
    setItems([]);
    setErrorMessage(null);
  };

  const download = async () => {
    if (items.length === 0) return;
    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      renderCollage(canvas, toSources(items), options, EXPORT_WIDTH);
      const mime = format === "png" ? "image/png" : "image/jpeg";
      const blob: Blob = await new Promise((resolve, reject) =>
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("toBlob returned null"))),
          mime,
          0.92
        )
      );
      await saveBlob(blob, `collage.${format === "png" ? "png" : "jpg"}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : t("Không thể tạo ảnh ghép", "Couldn't build the collage")
      );
    } finally {
      setBusy(false);
    }
  };

  const set = (patch: Partial<CollageOptions>) =>
    setOptions((prev) => ({ ...prev, ...patch }));
  const choiceClass = (active: boolean) =>
    `flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
      active
        ? "bg-primary text-white shadow-sm"
        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
    }`;

  return (
    <div className="space-y-4">
      {items.length < COLLAGE_MAX_IMAGES && <UploadZone onFilesSelected={addFiles} />}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800"
        >
          <TriangleAlert size={15} className="shrink-0" />
          {errorMessage}
        </div>
      )}

      {items.length > 0 && (
        <>
          <ul className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
            {items.map((item, index) => (
              <li
                key={item.id}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null) moveTo(dragIndex, index);
                  setDragIndex(null);
                }}
                onDragEnd={() => setDragIndex(null)}
                className={`flex cursor-grab items-center gap-2 rounded-lg text-sm ${
                  dragIndex === index ? "opacity-50" : ""
                }`}
              >
                <span className="w-6 shrink-0 text-center font-mono text-xs text-slate-500">
                  {index + 1}
                </span>
                <span
                  className="min-w-0 flex-1 truncate text-slate-700 dark:text-slate-200"
                  title={item.name}
                >
                  {item.name}
                </span>
                <button
                  type="button"
                  aria-label={t(
                    `Chuyển ảnh ${index + 1} lên trước`,
                    `Move image ${index + 1} earlier`
                  )}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ArrowLeft size={14} />
                </button>
                <button
                  type="button"
                  aria-label={t(
                    `Chuyển ảnh ${index + 1} ra sau`,
                    `Move image ${index + 1} later`
                  )}
                  disabled={index === items.length - 1}
                  onClick={() => move(index, 1)}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  aria-label={t(`Xóa ảnh ${index + 1}`, `Remove image ${index + 1}`)}
                  onClick={() => remove(item.id)}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                >
                  <X size={14} />
                </button>
              </li>
            ))}
            <li className="flex justify-between pt-1 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {items.length}/{COLLAGE_MAX_IMAGES} {t("ảnh", "images")}
              </span>
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 hover:text-red-600"
              >
                <Trash2 size={12} />
                {t("Xóa tất cả", "Remove all")}
              </button>
            </li>
          </ul>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("Số cột", "Columns")}
              </p>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={options.columns === n}
                    onClick={() => set({ columns: n })}
                    className={choiceClass(options.columns === n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("Tỉ lệ mỗi ô", "Cell ratio")}
              </p>
              <div className="flex gap-2">
                {ASPECTS.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    aria-pressed={options.cellAspect === a.value}
                    onClick={() => set({ cellAspect: a.value })}
                    className={choiceClass(options.cellAspect === a.value)}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <span className="flex justify-between">
                  {t("Khoảng cách", "Spacing")}
                  <span className="font-mono text-xs text-slate-500">
                    {options.gapPercent}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={8}
                  step={0.5}
                  value={options.gapPercent}
                  onChange={(e) => set({ gapPercent: Number(e.target.value) })}
                  className="w-full accent-primary"
                />
              </label>
              <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <span className="flex justify-between">
                  {t("Bo góc", "Corner radius")}
                  <span className="font-mono text-xs text-slate-500">
                    {options.radiusPercent}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={50}
                  value={options.radiusPercent}
                  onChange={(e) => set({ radiusPercent: Number(e.target.value) })}
                  className="w-full accent-primary"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("Màu nền", "Background")}
                <input
                  type="color"
                  value={options.background}
                  onChange={(e) => set({ background: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded-lg border border-slate-300 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("Định dạng", "Format")}
                <div className="flex gap-1">
                  {(["jpeg", "png"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={format === f}
                      onClick={() => setFormat(f)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                        format === f
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {f === "jpeg" ? "JPG" : "PNG"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 dark:border-slate-800 dark:bg-slate-900">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={t("Xem trước ảnh ghép", "Collage preview")}
              className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full rounded-lg shadow-sm"
            />
          </div>

          <StickyActions>
            <Button
              variant="primary"
              size="md"
              onClick={download}
              disabled={busy}
              className="w-full justify-center gap-1.5"
            >
              {busy ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Download size={16} />
              )}
              {t("Tải ảnh ghép", "Download collage")}
            </Button>
          </StickyActions>
        </>
      )}
    </div>
  );
}
