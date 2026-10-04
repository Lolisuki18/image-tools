import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ConvertPageContent from "@/components/convert/ConvertPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Đổi định dạng ảnh online — JPG, PNG, WebP",
  description:
    "Chuyển đổi ảnh qua lại giữa JPG, PNG và WebP ngay trên trình duyệt, miễn phí. Ảnh không rời khỏi máy bạn, không cần upload lên server.",
  path: "/convert-image-format",
});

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
