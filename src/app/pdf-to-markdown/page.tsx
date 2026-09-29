import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PdfToMarkdownPageContent from "@/components/pdf-to-markdown/PdfToMarkdownPageContent";

export const metadata: Metadata = {
  title: "Chuyển PDF sang Markdown miễn phí — Chuẩn dữ liệu cho AI/LLM",
  description:
    "Trích văn bản từ file PDF và chuyển thành Markdown có cấu trúc (heading, danh sách) — định dạng lý tưởng để đưa vào ChatGPT, Claude hay các công cụ AI khác. Xử lý ngay trên trình duyệt, không upload lên máy chủ, không giới hạn số file.",
};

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
