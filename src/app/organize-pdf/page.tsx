import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import OrganizePdfPageContent from "@/components/organize-pdf/OrganizePdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Sắp xếp trang PDF online — Xoay, xóa, đổi thứ tự",
  description:
    "Sắp xếp lại thứ tự trang, xoay và xóa trang PDF ngay trên trình duyệt. Miễn phí, không giới hạn số lần dùng, không upload file lên máy chủ.",
  path: "/organize-pdf",
});

export default function OrganizePdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Sắp xếp trang PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <OrganizePdfPageContent />
    </div>
  );
}
