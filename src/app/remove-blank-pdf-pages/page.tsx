import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import RemoveBlankPagesPageContent from "@/components/remove-blank-pages/RemoveBlankPagesPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Xóa trang trống PDF online — Tự động loại bỏ trang trắng miễn phí",
  description:
    "Tự động phát hiện và xóa các trang trống trong file PDF scan hoặc xuất từ phần mềm, ngay trên trình duyệt. Miễn phí, không upload file lên máy chủ.",
  path: "/remove-blank-pdf-pages",
});

export default function RemoveBlankPdfPagesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Xóa trang trống PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <RemoveBlankPagesPageContent />
    </div>
  );
}
