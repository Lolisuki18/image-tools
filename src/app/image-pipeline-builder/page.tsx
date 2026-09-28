import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PipelinePageContent from "@/components/pipeline-builder/PipelinePageContent";

export const metadata: Metadata = {
  title: "Quy trình ảnh — Ghép nhiều bước xử lý ảnh tự động",
  description:
    "Ghép nhiều bước xử lý ảnh (nén, đổi định dạng, watermark, che mờ...) thành 1 quy trình tự động, chạy trực tiếp trên trình duyệt.",
};

export default function QuyTrinhAnhPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Quy trình ảnh" categoryName={CATEGORY_DISPLAY_NAME.utility} />
      <PipelinePageContent />
    </div>
  );
}
