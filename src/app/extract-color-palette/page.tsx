import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PalettePageContent from "@/components/palette/PalettePageContent";

export const metadata: Metadata = {
  title: "Trích xuất bảng màu từ ảnh online miễn phí — Lấy mã màu HEX, RGB",
  description:
    "Lấy bảng màu chủ đạo HEX/RGB từ một tấm ảnh ngay trên trình duyệt. Miễn phí, không upload lên server.",
};

export default function TrichXuatMauPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Trích xuất bảng màu"
        categoryName={CATEGORY_DISPLAY_NAME.utility}
      />
      <PalettePageContent />
    </div>
  );
}
