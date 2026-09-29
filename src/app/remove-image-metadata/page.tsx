import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import MetadataStripPageContent from "@/components/metadata-strip/MetadataStripPageContent";

export const metadata: Metadata = {
  title: "Xóa metadata ảnh online miễn phí — Xóa EXIF, GPS ẩn trong ảnh",
  description:
    "Xóa sạch dữ liệu ẩn EXIF (GPS, model máy, ngày giờ chụp) khỏi ảnh trước khi đăng lên mạng, ngay trên trình duyệt. Miễn phí, không upload lên server.",
};

export default function XoaMetadataPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Xóa metadata ảnh"
        categoryName={CATEGORY_DISPLAY_NAME.utility}
      />
      <MetadataStripPageContent />
    </div>
  );
}
