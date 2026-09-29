export type BgRemoveStatus = "idle" | "loading-model" | "processing" | "done" | "error";

export type BgRemoveItem = {
  id: string;
  file: File;
  originalUrl: string;
  originalSize: number;
  resultUrl?: string;
  resultBlob?: Blob;
  resultSize?: number;
  status: BgRemoveStatus;
  modelProgress?: number;
  errorMessage?: string;
};
