export type PdfToImagePageStatus = "loading" | "ready" | "error";

export type PdfToImagePageItem = {
  id: string;
  pageNumber: number;
  status: PdfToImagePageStatus;
  thumbnailUrl?: string;
  errorMessage?: string;
};
