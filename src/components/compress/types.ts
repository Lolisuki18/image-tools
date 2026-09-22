export type CompressStatus = "pending" | "processing" | "done" | "error";

export type CompressImageItem = {
  id: string;
  file: File;
  previewUrl: string;
  originalSize: number;
  status: CompressStatus;
  compressedBlob?: Blob;
  compressedUrl?: string;
  compressedSize?: number;
  outputFileName?: string;
  errorMessage?: string;
};
