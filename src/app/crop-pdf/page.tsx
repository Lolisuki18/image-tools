import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import CropPdfPageContent from "@/components/crop-pdf/CropPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Cắt trang PDF online miễn phí — Cắt lề, chọn vùng",
  description:
    "Kéo khung để chọn vùng muốn giữ lại trên mọi trang PDF, cắt lề ngay trên trình duyệt. Miễn phí, không cần đăng ký, không upload file lên máy chủ.",
  path: "/crop-pdf",
});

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
