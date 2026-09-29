import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import CropResizePageContent from "@/components/crop-resize/CropResizePageContent";

export const metadata: Metadata = {
  title: "Cắt & Thu nhỏ ảnh online miễn phí — Crop, Resize theo tỷ lệ 16:9, 1:1, 4:3",
  description:
    "Cắt ảnh theo tỷ lệ 16:9, 1:1, 4:3 hoặc thu nhỏ kích thước (vd 4K xuống 1080p) ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

export default function CatThuNhoAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Crop & Resize ảnh"
        categoryName={CATEGORY_DISPLAY_NAME.image}
      />
      <CropResizePageContent />
    </div>
  );
}
