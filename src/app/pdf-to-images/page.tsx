import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PdfToImagesPageContent from "@/components/pdf-to-img/PdfToImagesPageContent";

export const metadata: Metadata = {
  title: "Chuyển PDF sang ảnh online miễn phí — Tách trang thành JPG, PNG",
  description:
    "Tách từng trang PDF thành ảnh JPG hoặc PNG riêng lẻ ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

export default function PdfSangAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="PDF sang ảnh"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <PdfToImagesPageContent />
    </div>
  );
}
