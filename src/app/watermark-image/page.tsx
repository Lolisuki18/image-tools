import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import WatermarkPageContent from "@/components/watermark/WatermarkPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Đóng dấu watermark ảnh hàng loạt — Logo, chữ chìm",
  description:
    "Đóng logo hoặc chữ chìm lên nhiều ảnh cùng lúc, chọn độ mờ và vị trí, tải từng ảnh hoặc cả file ZIP. Xử lý ngay trên trình duyệt, không upload lên máy chủ.",
  path: "/watermark-image",
});

export default function DongDauAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Đóng dấu ảnh"
        categoryName={CATEGORY_DISPLAY_NAME.image}
      />
      <WatermarkPageContent />
    </div>
  );
}
