import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import WatermarkPdfPageContent from "@/components/watermark-pdf/WatermarkPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Đóng dấu watermark PDF — Chữ hoặc logo mờ",
  description:
    "Đóng dấu chữ hoặc logo mờ lên mọi trang PDF, tùy chỉnh vị trí và độ mờ, ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
  path: "/watermark-pdf",
});

export default function WatermarkPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Đóng dấu Watermark PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <WatermarkPdfPageContent />
    </div>
  );
}
