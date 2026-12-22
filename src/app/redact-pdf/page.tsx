import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import RedactPdfPageContent from "@/components/redact-pdf/RedactPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Che thông tin trong PDF online miễn phí — Bôi đen, xóa hẳn chữ",
  description:
    "Bôi đen số CCCD, số tài khoản, địa chỉ trong PDF và xóa hẳn nội dung bên dưới, không thể sao chép lại. Miễn phí, xử lý trên trình duyệt.",
  path: "/redact-pdf",
});

export default function RedactPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Che thông tin PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <RedactPdfPageContent />
    </div>
  );
}
