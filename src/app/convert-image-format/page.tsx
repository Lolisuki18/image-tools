import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ConvertPageContent from "@/components/convert/ConvertPageContent";

export const metadata: Metadata = {
  title: "Đổi định dạng ảnh online miễn phí — JPG, PNG, WebP",
  description:
    "Chuyển đổi ảnh qua lại giữa JPG, PNG và WebP ngay trên trình duyệt, không cần upload lên server.",
};

export default function DoiDinhDangAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Đổi định dạng ảnh"
        categoryName={CATEGORY_DISPLAY_NAME.image}
      />
      <ConvertPageContent />
    </div>
  );
}
