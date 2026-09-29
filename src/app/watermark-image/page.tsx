import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import WatermarkPageContent from "@/components/watermark/WatermarkPageContent";

export const metadata: Metadata = {
  title: "Đóng dấu / Watermark ảnh hàng loạt online miễn phí",
  description:
    "Đóng logo hoặc chữ chìm lên nhiều ảnh cùng lúc, chọn độ mờ và vị trí, tải từng ảnh hoặc cả file ZIP. Xử lý ngay trên trình duyệt, không upload lên máy chủ.",
};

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
