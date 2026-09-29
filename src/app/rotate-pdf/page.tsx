import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import RotatePdfPageContent from "@/components/rotate-pdf/RotatePdfPageContent";

export const metadata: Metadata = {
  title: "Xoay trang PDF online miễn phí — Xoay 90, 180, 270 độ",
  description:
    "Xoay trang PDF bị lệch chiều ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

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
