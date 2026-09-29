import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PipelinePageContent from "@/components/pipeline-builder/PipelinePageContent";

export const metadata: Metadata = {
  title: "Quy trình xử lý ảnh tự động (Pipeline) — Kéo-thả nhiều bước, chạy 1 lần",
  description:
    "Tính năng hiếm có ở các công cụ ảnh miễn phí: ghép nhiều bước xử lý (nén, đổi định dạng, watermark, che mờ...) thành 1 quy trình tự động, kéo-thả cấu hình rồi chạy 1 lần thay vì lặp lại thủ công qua từng tool riêng lẻ. Chạy trực tiếp trên trình duyệt, không upload, không giới hạn.",
};

export default function QuyTrinhAnhPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Quy trình ảnh"
        categoryName={CATEGORY_DISPLAY_NAME.utility}
      />
      <PipelinePageContent />
    </div>
  );
}
