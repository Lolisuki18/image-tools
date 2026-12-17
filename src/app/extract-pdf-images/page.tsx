import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ExtractPdfImagesPageContent from "@/components/extract-pdf-images/ExtractPdfImagesPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Trích ảnh từ PDF online — Lấy ảnh JPEG gốc không giảm chất lượng",
  description:
    "Trích các ảnh JPEG nhúng trong file PDF nguyên bản, tải từng ảnh hoặc cả gói .zip ngay trên trình duyệt. Miễn phí, không upload file lên máy chủ.",
  path: "/extract-pdf-images",
});

export default function ExtractPdfImagesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Trích ảnh từ PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <ExtractPdfImagesPageContent />
    </div>
  );
}
