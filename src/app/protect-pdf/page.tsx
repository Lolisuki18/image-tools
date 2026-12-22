import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ProtectPdfPageContent from "@/components/protect-pdf/ProtectPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Đặt mật khẩu PDF, gỡ mật khẩu PDF online miễn phí",
  description:
    "Đặt mật khẩu mở file PDF với mã hóa AES-256, hoặc gỡ mật khẩu khi bạn đã biết nó. Miễn phí, xử lý trên trình duyệt, không upload file.",
  path: "/protect-pdf",
});

export default function ProtectPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Mật khẩu PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <ProtectPdfPageContent />
    </div>
  );
}
