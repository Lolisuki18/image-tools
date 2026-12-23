import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ScanDocumentPageContent from "@/components/scan-document/ScanDocumentPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Quét giấy tờ bằng điện thoại thành PDF — Miễn phí, không cần cài app",
  description:
    "Chụp giấy tờ bằng camera hoặc chọn ảnh có sẵn, tự tìm mép giấy, nắn thẳng, làm rõ chữ rồi xuất PDF nhiều trang. Miễn phí, xử lý trên trình duyệt.",
  path: "/scan-document",
});

export default function ScanDocumentPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Quét giấy tờ"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <ScanDocumentPageContent />
    </div>
  );
}
