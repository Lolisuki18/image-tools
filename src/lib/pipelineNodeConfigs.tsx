"use client";

// Form cấu hình cho từng loại node trong Quy trình ảnh (Phase 15.2) — tách
// khỏi pipelineNodes.ts (thuần/framework-free) vì đây là phần UI React. Mỗi
// node chỉ nhận cấu hình qua field đơn giản (slider/select/input) — không có
// thao tác kéo-chọn vùng ảnh trực tiếp nào ở đây.

import type { ReactNode } from "react";
import BubbleRangeSlider from "@/components/ui/BubbleRangeSlider";
import type {
  PipelineNodeConfigMap,
  PipelineNodeId,
  CensorAreaPreset,
} from "@/lib/pipelineNodes";
import type { GridPosition } from "@/lib/imageCanvas";

const SELECT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

const LABEL_CLASS = "text-xs font-semibold text-slate-600 dark:text-slate-300";

const POSITION_OPTIONS: { value: GridPosition; label: string }[] = [
  { value: "top-left", label: "Trên-Trái" },
  { value: "top-center", label: "Trên-Giữa" },
  { value: "top-right", label: "Trên-Phải" },
  { value: "middle-left", label: "Giữa-Trái" },
  { value: "center", label: "Chính giữa" },
  { value: "middle-right", label: "Giữa-Phải" },
  { value: "bottom-left", label: "Dưới-Trái" },
  { value: "bottom-center", label: "Dưới-Giữa" },
  { value: "bottom-right", label: "Dưới-Phải" },
];

const CENSOR_PRESET_OPTIONS: { value: CensorAreaPreset; label: string }[] = [
  { value: "full", label: "Toàn bộ ảnh" },
  { value: "center", label: "Vùng giữa ảnh" },
  { value: "top-strip", label: "Dải trên cùng" },
  { value: "bottom-strip", label: "Dải dưới cùng" },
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

/** Dispatcher chính — `config`/`onChange` được khai báo rộng (hợp của mọi
 * hình dạng config) vì TS không giữ được mối liên kết defId↔config qua tham
 * số hàm rời rạc; mỗi nhánh switch tự ép kiểu về đúng config của node đó —
 * an toàn theo thiết kế vì nơi gọi (NodeConfigPanel) luôn truyền đúng cặp
 * defId/config lấy từ cùng 1 node instance. */
export default function NodeConfigForm({ defId, config, onChange }: NodeConfigFormProps) {
  switch (defId) {
    case "compress": {
      const c = config as PipelineNodeConfigMap["compress"];
      const set = onChange as (c: PipelineNodeConfigMap["compress"]) => void;
      return (
        <Field label={`Chất lượng — ${c.quality}%`}>
          <BubbleRangeSlider min={10} max={100} value={c.quality} onChange={(quality) => set({ quality })} />
        </Field>
      );
    }
    case "convert": {
      const c = config as PipelineNodeConfigMap["convert"];
      const set = onChange as (c: PipelineNodeConfigMap["convert"]) => void;
      return (
        <div className="space-y-3">
          <Field label="Định dạng đích">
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
            <Field label={`Chất lượng — ${c.quality}%`}>
              <BubbleRangeSlider min={10} max={100} value={c.quality} onChange={(quality) => set({ ...c, quality })} />
            </Field>
          )}
        </div>
      );
    }
    case "strip-metadata":
      return (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Không có tùy chọn — xóa toàn bộ EXIF/GPS ẩn, giữ nguyên định dạng ảnh.
        </p>
      );
    case "watermark": {
      const c = config as PipelineNodeConfigMap["watermark"];
      const set = onChange as (c: PipelineNodeConfigMap["watermark"]) => void;
      return (
        <div className="space-y-3">
          <Field label="Kiểu đóng dấu">
            <select
              className={SELECT_CLASS}
              value={c.mode}
              onChange={(e) =>
                set(
                  e.target.value === "logo"
                    ? { mode: "logo", position: c.position, opacity: c.opacity, scalePercent: 25, logoFile: null }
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
              <option value="text">Chữ</option>
              <option value="logo">Logo (ảnh)</option>
            </select>
          </Field>
          <Field label="Vị trí">
            <select
              className={SELECT_CLASS}
              value={c.position}
              onChange={(e) => set({ ...c, position: e.target.value as GridPosition })}
            >
              {POSITION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`Độ mờ — ${c.opacity}%`}>
            <BubbleRangeSlider min={10} max={100} value={c.opacity} onChange={(opacity) => set({ ...c, opacity })} />
          </Field>
          {c.mode === "text" ? (
            <>
              <Field label="Nội dung">
                <input
                  type="text"
                  value={c.text}
                  onChange={(e) => set({ ...c, text: e.target.value })}
                  className={SELECT_CLASS}
                />
              </Field>
              <Field label="Màu chữ">
                <input
                  type="color"
                  value={c.color}
                  onChange={(e) => set({ ...c, color: e.target.value })}
                  className="h-9 w-16 rounded-lg border border-slate-200 dark:border-slate-700"
                />
              </Field>
              <Field label={`Cỡ chữ — ${c.fontSizePercent}%`}>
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
              <Field label="File logo">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => set({ ...c, logoFile: e.target.files?.[0] ?? null })}
                  className="w-full text-xs text-slate-600 dark:text-slate-300"
                />
              </Field>
              <Field label={`Kích thước logo — ${c.scalePercent}%`}>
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
          <Field label="Vùng che">
            <select
              className={SELECT_CLASS}
              value={c.preset}
              onChange={(e) => set({ ...c, preset: e.target.value as CensorAreaPreset })}
            >
              {CENSOR_PRESET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Hiệu ứng">
            <select
              className={SELECT_CLASS}
              value={c.effect.kind}
              onChange={(e) =>
                set({ ...c, effect: { ...c.effect, kind: e.target.value as typeof c.effect.kind } })
              }
            >
              <option value="blur">Làm mờ</option>
              <option value="pixelate">Vỡ khối (pixelate)</option>
              <option value="solid">Che kín</option>
            </select>
          </Field>
          {c.effect.kind !== "solid" && (
            <Field label="Cường độ">
              <select
                className={SELECT_CLASS}
                value={c.effect.intensity}
                onChange={(e) =>
                  set({ ...c, effect: { ...c.effect, intensity: e.target.value as typeof c.effect.intensity } })
                }
              >
                <option value="light">Nhẹ</option>
                <option value="medium">Vừa</option>
                <option value="strong">Mạnh</option>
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
          <Field label="Kiểu khung">
            <select
              className={SELECT_CLASS}
              value={c.frameStyle}
              onChange={(e) => set({ ...c, frameStyle: e.target.value as typeof c.frameStyle })}
            >
              <option value="macos">macOS</option>
              <option value="browser">Trình duyệt</option>
              <option value="plain">Không khung</option>
            </select>
          </Field>
          <Field label="Màu nền 1">
            <input
              type="color"
              value={c.background.colors[0] ?? "#4f46e5"}
              onChange={(e) =>
                set({
                  ...c,
                  background: { ...c.background, colors: [e.target.value, c.background.colors[1] ?? e.target.value] },
                })
              }
              className="h-9 w-16 rounded-lg border border-slate-200 dark:border-slate-700"
            />
          </Field>
          <Field label="Màu nền 2 (gradient)">
            <input
              type="color"
              value={c.background.colors[1] ?? "#9333ea"}
              onChange={(e) =>
                set({
                  ...c,
                  background: { ...c.background, type: "gradient", colors: [c.background.colors[0] ?? e.target.value, e.target.value] },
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
          Không có tùy chọn — tự động xóa nền bằng AI. Lần chạy đầu tiên có thể mất 10-30s để tải
          model, các lần sau nhanh hơn nhiều.
        </p>
      );
    default:
      return null;
  }
}
