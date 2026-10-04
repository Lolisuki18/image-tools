import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PdfMergePageContent from "@/components/pdf-merge/PdfMergePageContent";

export const metadata: Metadata = buildMetadata({
  title: "Ghép PDF online miễn phí — Gộp, xoay, xóa trang",
  description:
    "Ghép nhiều file PDF thành một, sắp xếp lại, xoay và xóa trang ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
  path: "/merge-pdf",
});

export default function GhepPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Ghép PDF" categoryName={CATEGORY_DISPLAY_NAME.document} />
      <PdfMergePageContent />
    </div>
  );
}
