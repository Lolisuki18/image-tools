import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PalettePageContent from "@/components/palette/PalettePageContent";

export const metadata: Metadata = buildMetadata({
  title: "Trích xuất bảng màu từ ảnh — Mã HEX, RGB",
  description:
    "Lấy bảng màu chủ đạo dạng mã HEX và RGB từ bất kỳ tấm ảnh nào ngay trên trình duyệt. Miễn phí, không cần đăng ký, không upload ảnh lên server.",
  path: "/extract-color-palette",
});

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
