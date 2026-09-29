export type RectPx = { id: string; x: number; y: number; width: number; height: number };

export type BlurBackgroundStatus =
  "idle" | "loading-model" | "processing" | "compositing" | "done" | "error";

export type BlurBackgroundItem = {
  id: string;
  file: File;
  originalUrl: string;
  originalSize: number;
  cutoutBlob?: Blob;
  resultUrl?: string;
  resultBlob?: Blob;
  resultSize?: number;
  status: BlurBackgroundStatus;
  modelProgress?: number;
  errorMessage?: string;
};
