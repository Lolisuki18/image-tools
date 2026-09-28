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
