import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import CollagePageContent from "@/components/collage/CollagePageContent";

export const metadata: Metadata = buildMetadata({
  title: "Ghép ảnh online — Tạo collage dạng lưới miễn phí",
  description:
    "Ghép nhiều ảnh thành một ảnh dạng lưới, chỉnh số cột, khoảng cách, bo góc, màu nền ngay trên trình duyệt. Miễn phí, không upload ảnh lên máy chủ.",
  path: "/photo-collage",
});

export default function PhotoCollagePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Ghép ảnh" categoryName={CATEGORY_DISPLAY_NAME.image} />
      <CollagePageContent />
    </div>
  );
}
