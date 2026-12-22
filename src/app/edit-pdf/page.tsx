import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import EditPdfPageContent from "@/components/edit-pdf/EditPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Điền form PDF online miễn phí — Gõ chữ lên PDF",
  description:
    "Điền form PDF hoặc gõ chữ tiếng Việt vào bất kỳ vị trí nào trên trang, rồi tải về ngay. Miễn phí, xử lý trên trình duyệt, không upload file.",
  path: "/edit-pdf",
});

export default function EditPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Điền & ghi chữ PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <EditPdfPageContent />
    </div>
  );
}
