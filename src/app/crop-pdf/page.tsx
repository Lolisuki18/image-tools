import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import CropPdfPageContent from "@/components/crop-pdf/CropPdfPageContent";

export const metadata: Metadata = {
  title: "Cắt trang PDF online miễn phí — Cắt lề, chọn vùng hiển thị",
  description:
    "Kéo khung để chọn vùng muốn giữ lại trên mọi trang PDF, ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

export default function CropPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Cắt trang PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <CropPdfPageContent />
    </div>
  );
}
