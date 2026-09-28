import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PdfToMarkdownPageContent from "@/components/pdf-to-markdown/PdfToMarkdownPageContent";

export const metadata: Metadata = {
  title: "Chuyển PDF sang Markdown online miễn phí — Trích văn bản có cấu trúc",
  description:
    "Trích văn bản từ file PDF và chuyển thành Markdown có cấu trúc (heading, danh sách), ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

export default function PdfToMarkdownPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="PDF sang Markdown" categoryName={CATEGORY_DISPLAY_NAME.document} />
      <PdfToMarkdownPageContent />
    </div>
  );
}
