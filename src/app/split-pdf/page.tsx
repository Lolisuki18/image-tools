import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import SplitPdfPageContent from "@/components/split-pdf/SplitPdfPageContent";

export const metadata: Metadata = {
  title: "Tách trang PDF online miễn phí — Chọn trang, tải file riêng",
  description:
    "Chọn trang cần giữ lại trong file PDF, gộp thành 1 file mới hoặc tách mỗi trang thành file riêng, ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

export default function SplitPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Tách trang PDF"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <SplitPdfPageContent />
    </div>
  );
}
