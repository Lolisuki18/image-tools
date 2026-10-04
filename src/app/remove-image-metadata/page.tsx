import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import MetadataStripPageContent from "@/components/metadata-strip/MetadataStripPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Xóa metadata ảnh online — Xóa EXIF, GPS ẩn",
  description:
    "Xóa sạch dữ liệu ẩn EXIF (GPS, model máy, ngày giờ chụp) khỏi ảnh trước khi đăng lên mạng, ngay trên trình duyệt. Miễn phí, không upload ảnh lên server.",
  path: "/remove-image-metadata",
});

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
