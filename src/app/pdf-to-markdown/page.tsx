import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PdfToMarkdownPageContent from "@/components/pdf-to-markdown/PdfToMarkdownPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Chuyển PDF sang Markdown — Dữ liệu cho AI, LLM",
  description:
    "Trích văn bản từ PDF thành Markdown có cấu trúc (heading, danh sách), lý tưởng để đưa vào ChatGPT, Claude. Xử lý trên trình duyệt, không upload lên máy chủ.",
  path: "/pdf-to-markdown",
});

export default function PdfToMarkdownPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="PDF sang Markdown"
        categoryName={CATEGORY_DISPLAY_NAME.document}
      />
      <PdfToMarkdownPageContent />
    </div>
  );
}
