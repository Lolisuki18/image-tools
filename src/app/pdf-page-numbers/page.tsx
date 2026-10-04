import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PageNumbersPdfPageContent from "@/components/page-numbers-pdf/PageNumbersPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Đánh số trang PDF online — Tự động thêm số trang",
  description:
    "Thêm số trang tự động vào file PDF, chọn vị trí và định dạng tùy ý, ngay trên trình duyệt. Miễn phí, không upload file lên máy chủ.",
  path: "/pdf-page-numbers",
});

export default function PageNumbersPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Đánh số trang PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <PageNumbersPdfPageContent />
    </div>
  );
}
