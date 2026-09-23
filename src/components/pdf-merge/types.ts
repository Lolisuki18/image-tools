import type { PdfRotation } from "@/lib/pdf/thumbnail";

export type { PdfRotation };

export type PdfSourceFile = {
  sourceId: string;
  file: File;
  fileBytes: ArrayBuffer;
  pageCount: number;
};

export type PdfPageStatus = "loading" | "ready" | "error";

export type PdfPageItem = {
  id: string;
  sourceId: string;
  sourceFileName: string;
  sourcePageIndex: number; // 0-based, into the source file — never changes
  /** The page's own intrinsic rotation, captured once at render time. */
  originalRotation: PdfRotation;
  /** User-chosen rotation ADDED on top of originalRotation (0/90/180/270). */
  rotation: PdfRotation;
  status: PdfPageStatus;
  thumbnailUrl?: string;
  errorMessage?: string;
};
