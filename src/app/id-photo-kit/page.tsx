import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import IdPhotoKitPageContent from "@/components/id-photo-kit/IdPhotoKitPageContent";

export const metadata: Metadata = {
  title:
    "Chuẩn bị ảnh hồ sơ / CCCD online miễn phí — Nén, xóa metadata, đóng dấu 1 lần bấm",
  description:
    "Chuẩn bị ảnh CCCD, ảnh chân dung hoặc tài liệu trước khi nộp hồ sơ online: nén giảm dung lượng, xóa sạch GPS/thiết bị ẩn trong ảnh, và tùy chọn đóng dấu ghi chú — chỉ 1 lần bấm, xử lý hoàn toàn trên trình duyệt, không upload lên máy chủ.",
};

export default function IdPhotoKitPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Bộ ảnh hồ sơ / CCCD"
        categoryName={CATEGORY_DISPLAY_NAME.utility}
      />
      <IdPhotoKitPageContent />
    </div>
  );
}
