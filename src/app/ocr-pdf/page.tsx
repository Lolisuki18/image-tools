import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import OcrPdfPageContent from "@/components/ocr-pdf/OcrPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "OCR PDF online — Biến PDF scan thành tìm kiếm được",
  description:
    "Nhận diện chữ trong PDF dạng bản scan/ảnh và nhúng lớp văn bản ẩn để tìm kiếm, copy được, ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
  path: "/ocr-pdf",
});

export default function OcrPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="OCR PDF" categoryName={CATEGORY_DISPLAY_NAME.document} />
      <OcrPdfPageContent />
    </div>
  );
}
