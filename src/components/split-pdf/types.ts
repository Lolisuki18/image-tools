export type SplitPdfPageStatus = "loading" | "ready" | "error";

export type SplitPdfPageItem = {
  id: string;
  pageIndex: number; // 0-based, vào file gốc — không đổi
  status: SplitPdfPageStatus;
  thumbnailUrl?: string;
  errorMessage?: string;
  selected: boolean;
};
