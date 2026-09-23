export type BgRemoveStatus =
  | "idle"
  | "loading-model"
  | "processing"
  | "done"
  | "error";

export type BgRemoveItem = {
  id: string;
  file: File;
  /** Blob URL của ảnh gốc — phải revoke khi reset/unmount */
  originalUrl: string;
  originalSize: number;
  /** Blob URL của ảnh đã xóa nền (PNG với alpha) — phải revoke khi reset/unmount */
  resultUrl?: string;
  resultBlob?: Blob;
  resultSize?: number;
  status: BgRemoveStatus;
  /** 0-100, chỉ có giá trị khi status === "loading-model" */
  modelProgress?: number;
  errorMessage?: string;
};
