"use client";

import type { ReactNode } from "react";
import BubbleRangeSlider from "@/components/ui/BubbleRangeSlider";
import { useLocale } from "@/hooks/useLocale";
import type {
  PipelineNodeConfigMap,
  PipelineNodeId,
  CensorAreaPreset,
} from "@/lib/pipelineNodes";
import type { GridPosition } from "@/lib/imageCanvas";

const SELECT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

const LABEL_CLASS = "text-xs font-semibold text-slate-600 dark:text-slate-300";

const POSITION_OPTIONS: { value: GridPosition; labelVi: string; labelEn: string }[] = [
  { value: "top-left", labelVi: "Trên-Trái", labelEn: "Top-Left" },
  { value: "top-center", labelVi: "Trên-Giữa", labelEn: "Top-Center" },
  { value: "top-right", labelVi: "Trên-Phải", labelEn: "Top-Right" },
  { value: "middle-left", labelVi: "Giữa-Trái", labelEn: "Middle-Left" },
  { value: "center", labelVi: "Chính giữa", labelEn: "Center" },
  { value: "middle-right", labelVi: "Giữa-Phải", labelEn: "Middle-Right" },
  { value: "bottom-left", labelVi: "Dưới-Trái", labelEn: "Bottom-Left" },
  { value: "bottom-center", labelVi: "Dưới-Giữa", labelEn: "Bottom-Center" },
  { value: "bottom-right", labelVi: "Dưới-Phải", labelEn: "Bottom-Right" },
];

const CENSOR_PRESET_OPTIONS: {
  value: CensorAreaPreset;
  labelVi: string;
  labelEn: string;
}[] = [
  { value: "full", labelVi: "Toàn bộ ảnh", labelEn: "Entire image" },
  { value: "center", labelVi: "Vùng giữa ảnh", labelEn: "Center area" },
  { value: "top-strip", labelVi: "Dải trên cùng", labelEn: "Top strip" },
  { value: "bottom-strip", labelVi: "Dải dưới cùng", labelEn: "Bottom strip" },
];

type AnyConfig = PipelineNodeConfigMap[PipelineNodeId];

type NodeConfigFormProps = {
  defId: PipelineNodeId;
  config: AnyConfig;
  onChange: (config: AnyConfig) => void;
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className={LABEL_CLASS}>{label}</label>
      {children}
    </div>
  );
}

export default function NodeConfigForm({ defId, config, onChange }: NodeConfigFormProps) {
  const locale = useLocale();
  switch (defId) {
    case "compress": {
      const c = config as PipelineNodeConfigMap["compress"];
      const set = onChange as (c: PipelineNodeConfigMap["compress"]) => void;
      return (
        <Field label={`${locale === "en" ? "Quality" : "Chất lượng"} — ${c.quality}%`}>
          <BubbleRangeSlider
            min={10}
            max={100}
            value={c.quality}
            onChange={(quality) => set({ quality })}
          />
        </Field>
      );
    }
    case "convert": {
      const c = config as PipelineNodeConfigMap["convert"];
      const set = onChange as (c: PipelineNodeConfigMap["convert"]) => void;
      return (
        <div className="space-y-3">
          <Field label={locale === "en" ? "Target format" : "Định dạng đích"}>
            <select
              className={SELECT_CLASS}
              value={c.format}
              onChange={(e) => set({ ...c, format: e.target.value as typeof c.format })}
            >
              <option value="jpeg">JPG</option>
              <option value="png">PNG</option>
              <option value="webp">WebP</option>
            </select>
          </Field>
          {c.format !== "png" && (
            <Field
              label={`${locale === "en" ? "Quality" : "Chất lượng"} — ${c.quality}%`}
            >
              <BubbleRangeSlider
                min={10}
                max={100}
                value={c.quality}
                onChange={(quality) => set({ ...c, quality })}
              />
            </Field>
          )}
        </div>
      );
    }
    case "resize": {
      const c = config as PipelineNodeConfigMap["resize"];
      const set = onChange as (c: PipelineNodeConfigMap["resize"]) => void;
      return (
        <Field label={locale === "en" ? "Longest side" : "Cạnh dài nhất"}>
          <select
            aria-label={locale === "en" ? "Longest side" : "Cạnh dài nhất"}
            className={SELECT_CLASS}
            value={c.maxDimension}
            onChange={(e) => set({ maxDimension: Number(e.target.value) })}
          >
            {[800, 1080, 1200, 1600, 1920, 2560].map((px) => (
              <option key={px} value={px}>
                {px} px
              </option>
            ))}
          </select>
        </Field>
      );
    }
    case "strip-metadata":
      return (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {locale === "en"
            ? "No options — removes all hidden EXIF/GPS data while keeping the image format."
            : "Không có tùy chọn — xóa toàn bộ EXIF/GPS ẩn, giữ nguyên định dạng ảnh."}
        </p>
      );
    case "watermark": {
      const c = config as PipelineNodeConfigMap["watermark"];
      const set = onChange as (c: PipelineNodeConfigMap["watermark"]) => void;
      return (
        <div className="space-y-3">
          <Field label={locale === "en" ? "Watermark type" : "Kiểu đóng dấu"}>
            <select
              className={SELECT_CLASS}
              value={c.mode}
              onChange={(e) =>
                set(
                  e.target.value === "logo"
                    ? {
                        mode: "logo",
                        position: c.position,
                        opacity: c.opacity,
                        scalePercent: 25,
                        logoFile: null,
                      }
                    : {
                        mode: "text",
                        position: c.position,
                        opacity: c.opacity,
                        text: "Watermark",
                        color: "#ffffff",
                        fontSizePercent: 5,
                      }
                )
              }
            >
              <option value="text">{locale === "en" ? "Text" : "Chữ"}</option>
              <option value="logo">
                {locale === "en" ? "Logo (image)" : "Logo (ảnh)"}
              </option>
            </select>
          </Field>
          <Field label={locale === "en" ? "Position" : "Vị trí"}>
            <select
              className={SELECT_CLASS}
              value={c.position}
              onChange={(e) => set({ ...c, position: e.target.value as GridPosition })}
            >
              {POSITION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {locale === "en" ? opt.labelEn : opt.labelVi}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`${locale === "en" ? "Opacity" : "Độ mờ"} — ${c.opacity}%`}>
            <BubbleRangeSlider
              min={10}
              max={100}
              value={c.opacity}
              onChange={(opacity) => set({ ...c, opacity })}
            />
          </Field>
          {c.mode === "text" ? (
            <>
              <Field label={locale === "en" ? "Content" : "Nội dung"}>
                <input
                  type="text"
                  value={c.text}
                  onChange={(e) => set({ ...c, text: e.target.value })}
                  className={SELECT_CLASS}
                />
              </Field>
              <Field label={locale === "en" ? "Text color" : "Màu chữ"}>
                <input
                  type="color"
                  value={c.color}
                  onChange={(e) => set({ ...c, color: e.target.value })}
                  className="h-9 w-16 rounded-lg border border-slate-200 dark:border-slate-700"
                />
              </Field>
              <Field
                label={`${locale === "en" ? "Font size" : "Cỡ chữ"} — ${c.fontSizePercent}%`}
              >
                <BubbleRangeSlider
                  min={2}
                  max={15}
                  value={c.fontSizePercent}
                  onChange={(fontSizePercent) => set({ ...c, fontSizePercent })}
                />
              </Field>
            </>
          ) : (
            <>
              <Field label={locale === "en" ? "Logo file" : "File logo"}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => set({ ...c, logoFile: e.target.files?.[0] ?? null })}
                  className="w-full text-xs text-slate-600 dark:text-slate-300"
                />
              </Field>
              <Field
                label={`${locale === "en" ? "Logo size" : "Kích thước logo"} — ${c.scalePercent}%`}
              >
                <BubbleRangeSlider
                  min={5}
                  max={80}
                  value={c.scalePercent}
                  onChange={(scalePercent) => set({ ...c, scalePercent })}
                />
              </Field>
            </>
          )}
        </div>
      );
    }
    case "censor-blur": {
      const c = config as PipelineNodeConfigMap["censor-blur"];
      const set = onChange as (c: PipelineNodeConfigMap["censor-blur"]) => void;
      return (
        <div className="space-y-3">
          <Field label={locale === "en" ? "Censored area" : "Vùng che"}>
            <select
              className={SELECT_CLASS}
              value={c.preset}
              onChange={(e) => set({ ...c, preset: e.target.value as CensorAreaPreset })}
            >
              {CENSOR_PRESET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {locale === "en" ? opt.labelEn : opt.labelVi}
                </option>
              ))}
            </select>
          </Field>
          <Field label={locale === "en" ? "Effect" : "Hiệu ứng"}>
            <select
              className={SELECT_CLASS}
              value={c.effect.kind}
              onChange={(e) =>
                set({
                  ...c,
                  effect: { ...c.effect, kind: e.target.value as typeof c.effect.kind },
                })
              }
            >
              <option value="blur">{locale === "en" ? "Blur" : "Làm mờ"}</option>
              <option value="pixelate">
                {locale === "en" ? "Pixelate" : "Vỡ khối (pixelate)"}
              </option>
              <option value="solid">{locale === "en" ? "Solid fill" : "Che kín"}</option>
            </select>
          </Field>
          {c.effect.kind !== "solid" && (
            <Field label={locale === "en" ? "Intensity" : "Cường độ"}>
              <select
                className={SELECT_CLASS}
                value={c.effect.intensity}
                onChange={(e) =>
                  set({
                    ...c,
                    effect: {
                      ...c.effect,
                      intensity: e.target.value as typeof c.effect.intensity,
                    },
                  })
                }
              >
                <option value="light">{locale === "en" ? "Light" : "Nhẹ"}</option>
                <option value="medium">{locale === "en" ? "Medium" : "Vừa"}</option>
                <option value="strong">{locale === "en" ? "Strong" : "Mạnh"}</option>
              </select>
            </Field>
          )}
        </div>
      );
    }
    case "screenshot-frame": {
      const c = config as PipelineNodeConfigMap["screenshot-frame"];
      const set = onChange as (c: PipelineNodeConfigMap["screenshot-frame"]) => void;
      return (
        <div className="space-y-3">
          <Field label={locale === "en" ? "Frame style" : "Kiểu khung"}>
            <select
              className={SELECT_CLASS}
              value={c.frameStyle}
              onChange={(e) =>
                set({ ...c, frameStyle: e.target.value as typeof c.frameStyle })
              }
            >
              <option value="macos">macOS</option>
              <option value="browser">
                {locale === "en" ? "Browser" : "Trình duyệt"}
              </option>
              <option value="plain">
                {locale === "en" ? "No frame" : "Không khung"}
              </option>
            </select>
          </Field>
          <Field label={locale === "en" ? "Background color 1" : "Màu nền 1"}>
            <input
              type="color"
              value={c.background.colors[0] ?? "#4f46e5"}
              onChange={(e) =>
                set({
                  ...c,
                  background: {
                    ...c.background,
                    colors: [e.target.value, c.background.colors[1] ?? e.target.value],
                  },
                })
              }
              className="h-9 w-16 rounded-lg border border-slate-200 dark:border-slate-700"
            />
          </Field>
          <Field
            label={
              locale === "en" ? "Background color 2 (gradient)" : "Màu nền 2 (gradient)"
            }
          >
            <input
              type="color"
              value={c.background.colors[1] ?? "#9333ea"}
              onChange={(e) =>
                set({
                  ...c,
                  background: {
                    ...c.background,
                    type: "gradient",
                    colors: [c.background.colors[0] ?? e.target.value, e.target.value],
                  },
                })
              }
              className="h-9 w-16 rounded-lg border border-slate-200 dark:border-slate-700"
            />
          </Field>
        </div>
      );
    }
    case "bg-remove":
      return (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {locale === "en"
            ? "No options — automatically removes the background using AI. The first run can take 10-30s to load the model, later runs are much faster."
            : "Không có tùy chọn — tự động xóa nền bằng AI. Lần chạy đầu tiên có thể mất 10-30s để tải model, các lần sau nhanh hơn nhiều."}
        </p>
      );
    default:
      return null;
  }
}
