import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PipelinePageContent from "@/components/pipeline-builder/PipelinePageContent";

export const metadata: Metadata = buildMetadata({
  title: "Quy trình xử lý ảnh tự động — Kéo thả nhiều bước",
  description:
    "Ghép nhiều bước xử lý ảnh (nén, đổi định dạng, watermark, che mờ...) thành 1 quy trình tự động, kéo thả rồi chạy 1 lần. Chạy trên trình duyệt, không upload.",
  path: "/image-pipeline-builder",
});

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
