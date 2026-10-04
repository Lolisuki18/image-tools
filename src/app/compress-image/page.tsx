import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import CompressPageContent from "@/components/compress/CompressPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Nén ảnh online miễn phí, giảm dung lượng JPG PNG",
  description:
    "Nén ảnh JPG, PNG, WebP miễn phí ngay trên trình duyệt, giảm dung lượng nhanh mà vẫn giữ chất lượng. Không upload lên server, không giới hạn số lượng ảnh.",
  path: "/compress-image",
});

export default function NenAnhPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Nén ảnh" categoryName={CATEGORY_DISPLAY_NAME.image} />
      <CompressPageContent />
    </div>
  );
}
