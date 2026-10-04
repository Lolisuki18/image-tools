import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import GridSplitterPageContent from "@/components/grid-splitter/GridSplitterPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Chia lưới ảnh Instagram, carousel — 1x3, 3x3, ZIP",
  description:
    "Cắt vuông và chia ảnh thành lưới (1x3, 3x1, 2x2, 3x3) để đăng carousel Instagram, Facebook, tải về 1 file .zip. Xử lý hoàn toàn trên trình duyệt.",
  path: "/image-grid-splitter",
});

export default function ChiaLuoiAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Chia lưới ảnh Social"
        categoryName={CATEGORY_DISPLAY_NAME.image}
      />
      <GridSplitterPageContent />
    </div>
  );
}
