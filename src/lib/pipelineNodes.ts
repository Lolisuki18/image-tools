// Registry các "node" dùng được trong Quy trình ảnh (Phase 15.2 — MVP).
// File này CHỈ bọc lại các hàm pure (File, config) => Promise<Blob> đã có sẵn
// trong src/lib/ — không viết lại logic xử lý ảnh nào ở đây. Giữ file thuần
// framework-free (không React) giống các file src/lib/*.ts khác, để tách biệt
// khỏi phần form cấu hình UI (xem pipelineNodeConfigs.tsx).
//
// Chỉ những tool có thể cấu hình bằng form đơn giản (không cần thao tác UI
// trực tiếp như kéo crop/vẽ rect) mới được đưa vào đây — xem phần "Loại trừ
// khỏi 15.2" trong plan để biết lý do crop-resize/grid-splitter/avatar-crop/
// OCR/pdf-* không có mặt.

import type { LucideIcon } from "lucide-react";
import { ImageDown, FileImage, ShieldOff, Stamp, EyeOff, AppWindowMac, Eraser } from "lucide-react";
import { convertImageToFormat, FORMAT_EXTENSION, type ImageFormat } from "./imageConversion";
import { resolveImageFormat, compositeWatermarkToBlob, type GridPosition } from "./imageCanvas";
import { compositeCensorToBlob, type CensorEffect, type CensorRectPx } from "./imageEffects";
import { compositeScreenshotFrameToBlob, type FrameBackground, type FrameStyle } from "./imageFrame";
import { loadDrawable, getDrawableSize, closeDrawable } from "./imageLoader";
import type { Locale } from "@/hooks/useLocale";

const REENCODE_QUALITY = 92;

// ─── Config type cho từng node ────────────────────────────────────────────
export type CompressNodeConfig = { quality: number };
export type ConvertNodeConfig = { format: ImageFormat; quality: number };
export type StripMetadataNodeConfig = Record<string, never>;
// WatermarkConfig gốc không mang File (component gốc giữ File riêng ở state,
// tự resolve thành Drawable trước khi gọi compositeWatermarkToBlob) — node
// trong pipeline cần tự mang theo logoFile vì config là dữ liệu duy nhất
// được lưu trên mỗi node instance.
export type WatermarkNodeConfig =
  | { mode: "logo"; position: GridPosition; opacity: number; scalePercent: number; logoFile: File | null }
  | { mode: "text"; position: GridPosition; opacity: number; text: string; color: string; fontSizePercent: number };
export type CensorAreaPreset = "full" | "center" | "top-strip" | "bottom-strip";
export type CensorBlurNodeConfig = { preset: CensorAreaPreset; effect: CensorEffect };
export type ScreenshotFrameNodeConfig = { background: FrameBackground; frameStyle: FrameStyle };
export type BgRemoveNodeConfig = Record<string, never>;

export type PipelineNodeConfigMap = {
  compress: CompressNodeConfig;
  convert: ConvertNodeConfig;
  "strip-metadata": StripMetadataNodeConfig;
  watermark: WatermarkNodeConfig;
  "censor-blur": CensorBlurNodeConfig;
  "screenshot-frame": ScreenshotFrameNodeConfig;
  "bg-remove": BgRemoveNodeConfig;
};

export type PipelineNodeId = keyof PipelineNodeConfigMap;

export type PipelineNodeDef<Id extends PipelineNodeId = PipelineNodeId> = {
  id: Id;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  icon: LucideIcon;
  defaultConfig: PipelineNodeConfigMap[Id];
  run: (file: File, config: PipelineNodeConfigMap[Id], locale?: Locale) => Promise<Blob>;
};

type AnyPipelineNodeDef = { [Id in PipelineNodeId]: PipelineNodeDef<Id> }[PipelineNodeId];

function computeCensorRect(preset: CensorAreaPreset, width: number, height: number): CensorRectPx {
  switch (preset) {
    case "center":
      return { x: width * 0.25, y: height * 0.25, width: width * 0.5, height: height * 0.5 };
    case "top-strip":
      return { x: 0, y: 0, width, height: height * 0.25 };
    case "bottom-strip":
      return { x: 0, y: height * 0.75, width, height: height * 0.25 };
    case "full":
    default:
      return { x: 0, y: 0, width, height };
  }
}

export const PIPELINE_NODES: AnyPipelineNodeDef[] = [
  {
    id: "compress",
    label: "Nén ảnh",
    labelEn: "Compress image",
    description: "Giảm dung lượng ảnh, giữ nguyên định dạng.",
    descriptionEn: "Reduces image size while keeping the format.",
    icon: ImageDown,
    defaultConfig: { quality: 80 },
    run: async (file, config) => {
      const imageCompression = (await import("browser-image-compression")).default;
      return imageCompression(file, {
        useWebWorker: true,
        initialQuality: config.quality / 100,
        maxSizeMB: 50,
        maxWidthOrHeight: 4096,
      });
    },
  },
  {
    id: "convert",
    label: "Đổi định dạng",
    labelEn: "Convert format",
    description: "Chuyển ảnh sang JPG, PNG hoặc WebP.",
    descriptionEn: "Converts the image to JPG, PNG, or WebP.",
    icon: FileImage,
    defaultConfig: { format: "webp", quality: 90 },
    run: (file, config, locale) => convertImageToFormat(file, config.format, config.quality, undefined, locale),
  },
  {
    id: "strip-metadata",
    label: "Xóa metadata",
    labelEn: "Remove metadata",
    description: "Xóa EXIF/GPS ẩn, giữ nguyên định dạng ảnh.",
    descriptionEn: "Removes hidden EXIF/GPS data while keeping the image format.",
    icon: ShieldOff,
    defaultConfig: {},
    run: (file, _config, locale) =>
      convertImageToFormat(file, resolveImageFormat(file.type), REENCODE_QUALITY, undefined, locale),
  },
  {
    id: "watermark",
    label: "Đóng dấu / Watermark",
    labelEn: "Watermark",
    description: "Thêm chữ hoặc logo mờ lên ảnh.",
    descriptionEn: "Adds semi-transparent text or a logo to the image.",
    icon: Stamp,
    defaultConfig: {
      mode: "text",
      position: "bottom-right",
      opacity: 70,
      text: "Watermark",
      color: "#ffffff",
      fontSizePercent: 5,
    },
    run: async (file, config, locale) => {
      let logoDrawable = null;
      if (config.mode === "logo" && config.logoFile) {
        logoDrawable = await loadDrawable(config.logoFile);
      }
      try {
        return await compositeWatermarkToBlob(
          file,
          config,
          resolveImageFormat(file.type),
          REENCODE_QUALITY,
          logoDrawable,
          undefined,
          locale
        );
      } finally {
        if (logoDrawable) closeDrawable(logoDrawable);
      }
    },
  },
  {
    id: "censor-blur",
    label: "Làm mờ / Che",
    labelEn: "Blur / Censor",
    description: "Che 1 vùng ảnh theo preset vị trí (không kéo-chọn tự do).",
    descriptionEn: "Censors an area of the image using a position preset (no free-form selection).",
    icon: EyeOff,
    defaultConfig: { preset: "center", effect: { kind: "blur", intensity: "medium" } },
    run: async (file, config, locale) => {
      const drawable = await loadDrawable(file);
      const { width, height } = getDrawableSize(drawable);
      closeDrawable(drawable);
      const rect = computeCensorRect(config.preset, width, height);
      return compositeCensorToBlob(
        file,
        [rect],
        config.effect,
        resolveImageFormat(file.type),
        REENCODE_QUALITY,
        undefined,
        locale
      );
    },
  },
  {
    id: "screenshot-frame",
    label: "Khung ảnh chụp màn hình",
    labelEn: "Screenshot frame",
    description: "Thêm khung cửa sổ + nền cho ảnh chụp màn hình.",
    descriptionEn: "Adds a window frame and background to a screenshot.",
    icon: AppWindowMac,
    defaultConfig: {
      background: { type: "gradient", colors: ["#4f46e5", "#9333ea"], angleDeg: 135 },
      frameStyle: "macos",
    },
    run: (file, config, locale) =>
      compositeScreenshotFrameToBlob(file, config.background, { frameStyle: config.frameStyle }, undefined, locale),
  },
  {
    id: "bg-remove",
    label: "Xóa nền ảnh",
    labelEn: "Remove background",
    description: "Tự động xóa phông nền bằng AI — lần đầu chạy cần tải model (~10-30s).",
    descriptionEn: "Automatically removes the background using AI — the first run needs to load the model (~10-30s).",
    icon: Eraser,
    defaultConfig: {},
    run: async (file) => {
      // Dynamic import bắt buộc — nếu để top-level, trang Quy trình ảnh sẽ
      // luôn tải kèm model AI dù người dùng không thêm node này.
      const { removeBackground } = await import("@imgly/background-removal");
      return removeBackground(file, { output: { format: "image/png" } });
    },
  },
];

export function getPipelineNodeDef(id: PipelineNodeId, locale: Locale = "vi"): AnyPipelineNodeDef {
  const def = PIPELINE_NODES.find((node) => node.id === id);
  if (!def)
    throw new Error(locale === "en" ? `Node "${id}" not found` : `Không tìm thấy node "${id}"`);
  return def;
}

export function guessOutputExtension(file: File): string {
  return FORMAT_EXTENSION[resolveImageFormat(file.type)];
}
