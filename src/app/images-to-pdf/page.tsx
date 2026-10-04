import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ImagesToPdfPageContent from "@/components/img-to-pdf/ImagesToPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Chuyển ảnh sang PDF online, gộp nhiều ảnh 1 file",
  description:
    "Gộp nhiều ảnh chụp tài liệu, hóa đơn thành một file PDF duy nhất, sắp xếp thứ tự dễ dàng ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
  path: "/images-to-pdf",
});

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
