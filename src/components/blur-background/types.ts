/** Tọa độ theo hệ pixel nội bộ của canvas preview (không phải natural px của
 * ảnh gốc) — cùng quy ước RectPx ở censor-blur/remove-logo. */
export type RectPx = { id: string; x: number; y: number; width: number; height: number };

export type BlurBackgroundStatus =
  | "idle"
  | "loading-model"
  | "processing"
  | "compositing"
  | "done"
  | "error";

export type BlurBackgroundItem = {
  id: string;
  file: File;
  originalUrl: string;
  originalSize: number;
  /** Cutout chủ thể (PNG alpha) từ @imgly/background-removal — cache lại để
   * đổi cường độ blur không cần chạy lại AI model, chỉ composite lại. */
  cutoutBlob?: Blob;
  resultUrl?: string;
  resultBlob?: Blob;
  resultSize?: number;
  status: BlurBackgroundStatus;
  modelProgress?: number;
  errorMessage?: string;
};
