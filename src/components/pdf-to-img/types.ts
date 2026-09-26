export type PdfToImagePageStatus = "loading" | "ready" | "error";

export type PdfToImagePageItem = {
  id: string;
  pageNumber: number; // 1-based, khớp pdf.js — tool này không sắp xếp lại thứ tự
  status: PdfToImagePageStatus;
  thumbnailUrl?: string;
  errorMessage?: string;
};
