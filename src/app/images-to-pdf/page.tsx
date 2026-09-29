import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ImagesToPdfPageContent from "@/components/img-to-pdf/ImagesToPdfPageContent";

export const metadata: Metadata = {
  title: "Chuyển ảnh sang PDF online miễn phí — Gộp nhiều ảnh thành 1 file",
  description:
    "Gộp nhiều ảnh chụp tài liệu, hóa đơn thành một file PDF duy nhất ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

export default function AnhSangPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Ảnh sang PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <ImagesToPdfPageContent />
    </div>
  );
}
