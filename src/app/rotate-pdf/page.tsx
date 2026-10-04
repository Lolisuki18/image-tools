import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import RotatePdfPageContent from "@/components/rotate-pdf/RotatePdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Xoay trang PDF online — Xoay 90, 180, 270 độ",
  description:
    "Xoay từng trang PDF bị lệch chiều theo góc 90, 180 hoặc 270 độ ngay trên trình duyệt. Miễn phí, không cần đăng ký, không upload file lên máy chủ.",
  path: "/rotate-pdf",
});

export default function RotatePdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Xoay trang PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <RotatePdfPageContent />
    </div>
  );
}
