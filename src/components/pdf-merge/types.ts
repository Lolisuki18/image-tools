import type { PdfRotation } from "@/lib/pdf/thumbnail";

export type { PdfRotation };

export type PdfSourceFile = {
  sourceId: string;
  file: File;
  /** Thứ tự file lúc tải lên. */
  fileIndex: number;
  fileBytes: ArrayBuffer;
  pageCount: number;
};

export type PdfPageStatus = "loading" | "ready" | "error";

export type PdfPageItem = {
  id: string;
  sourceId: string;
  sourceFileName: string;
  sourcePageIndex: number;
  originalRotation: PdfRotation;
  rotation: PdfRotation;
  status: PdfPageStatus;
  thumbnailUrl?: string;
  errorMessage?: string;
};
