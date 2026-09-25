export type WatermarkItemStatus = "pending" | "processing" | "done" | "error";

export type WatermarkItem = {
  id: string;
  file: File;
  previewUrl: string;
  originalSize: number;
  status: WatermarkItemStatus;
  resultBlob?: Blob;
  resultUrl?: string;
  resultSize?: number;
  outputFileName?: string;
  errorMessage?: string;
};
