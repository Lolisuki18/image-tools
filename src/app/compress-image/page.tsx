import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import CompressPageContent from "@/components/compress/CompressPageContent";

export const metadata: Metadata = {
  title: "Nén ảnh online miễn phí — Giảm dung lượng JPG, PNG, WebP",
  description:
    "Nén ảnh JPG, PNG, WebP miễn phí ngay trên trình duyệt. Giảm dung lượng nhanh, không upload lên server.",
};

export default function NenAnhPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Nén ảnh" categoryName={CATEGORY_DISPLAY_NAME.image} />
      <CompressPageContent />
    </div>
  );
}
