import type { ImageFormat } from "@/lib/imageConversion";

export type { ImageFormat };

export type ConvertStatus = "pending" | "processing" | "done" | "error";

export type ConvertImageItem = {
  id: string;
  file: File;
  previewUrl: string;
  originalSize: number;
  status: ConvertStatus;
  convertedBlob?: Blob;
  convertedUrl?: string;
  convertedSize?: number;
  outputFileName?: string;
  errorMessage?: string;
};
