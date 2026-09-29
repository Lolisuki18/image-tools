import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import OrganizePdfPageContent from "@/components/organize-pdf/OrganizePdfPageContent";

export const metadata: Metadata = {
  title: "Sắp xếp trang PDF online miễn phí — Xoay, xóa, đổi thứ tự trang",
  description:
    "Sắp xếp lại thứ tự trang, xoay và xóa trang PDF ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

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
