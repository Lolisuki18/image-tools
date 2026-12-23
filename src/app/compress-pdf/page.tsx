import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import CompressPdfPageContent from "@/components/compress-pdf/CompressPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Nén PDF online — Giảm dung lượng file PDF miễn phí",
  description:
    "Giảm dung lượng file PDF scan/ảnh để gửi email hoặc nộp hồ sơ, chọn 3 mức nén ngay trên trình duyệt. Miễn phí, không upload file lên máy chủ.",
  path: "/compress-pdf",
});

export default function CompressPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Nén PDF" categoryName={CATEGORY_DISPLAY_NAME.document} />
      <CompressPdfPageContent />
    </div>
  );
}
