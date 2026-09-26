export type MetadataStripStatus = "pending" | "processing" | "done" | "error";

export type MetadataStripItem = {
  id: string;
  file: File;
  previewUrl: string;
  originalSize: number;
  status: MetadataStripStatus;
  resultBlob?: Blob;
  resultUrl?: string;
  resultSize?: number;
  outputFileName?: string;
  errorMessage?: string;
};
