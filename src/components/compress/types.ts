export type CompressStatus = "pending" | "processing" | "done" | "error";

export type CompressSettings = {
  quality: number;
  convertToWebP: boolean;
  /** Dung lượng tối đa (KB); null là nén theo `quality`. */
  targetKB: number | null;
};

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
