import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import AvatarCropPageContent from "@/components/avatar-crop/AvatarCropPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Cắt ảnh đại diện tròn online, thêm màu nền, viền",
  description:
    "Cắt ảnh đại diện hình tròn, thêm màu nền pastel hoặc viền quanh ảnh, xuất PNG nền trong suốt. Xử lý hoàn toàn trên trình duyệt, không upload lên server.",
  path: "/crop-circle-avatar",
});

export default function BoGocAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Cắt ảnh đại diện tròn"
        categoryName={CATEGORY_DISPLAY_NAME.image}
      />
      <AvatarCropPageContent />
    </div>
  );
}
