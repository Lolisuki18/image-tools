import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import SignPdfPageContent from "@/components/sign-pdf/SignPdfPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Ký PDF online miễn phí — Vẽ hoặc chèn ảnh chữ ký",
  description:
    "Vẽ chữ ký hoặc tải ảnh chữ ký có sẵn, chèn vào một hay nhiều trang PDF ngay trên trình duyệt, có xem trước. Miễn phí, không upload file lên máy chủ.",
  path: "/sign-pdf",
});

export default function SignPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Ký PDF" categoryName={CATEGORY_DISPLAY_NAME.document} />
      <SignPdfPageContent />
    </div>
  );
}
