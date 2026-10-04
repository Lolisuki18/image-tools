import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import OcrPageContent from "@/components/ocr/OcrPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Trích xuất chữ từ ảnh (OCR) — Hỗ trợ tiếng Việt",
  description:
    "Quét chữ từ ảnh chụp sách, tài liệu, card visit thành văn bản để copy, ngay trên trình duyệt. Hỗ trợ tiếng Việt, miễn phí, không upload lên server.",
  path: "/extract-text-ocr",
});

export default function TrichXuatChuPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Trích xuất chữ (OCR)"
        categoryName={CATEGORY_DISPLAY_NAME.ai}
      />
      <OcrPageContent />
    </div>
  );
}
