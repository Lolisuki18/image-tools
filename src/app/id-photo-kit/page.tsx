import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import IdPhotoKitPageContent from "@/components/id-photo-kit/IdPhotoKitPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Chuẩn bị ảnh hồ sơ, CCCD — Nén, xóa metadata",
  description:
    "Chuẩn bị ảnh CCCD, ảnh chân dung nộp hồ sơ online: nén giảm dung lượng, xóa GPS/thiết bị ẩn trong ảnh, đóng dấu tùy chọn. Chạy trên trình duyệt, không upload.",
  path: "/id-photo-kit",
});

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
