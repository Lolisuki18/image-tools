import type { Metadata } from "next";
import { Upload, Workflow, Play, ShieldCheck, Layers, MousePointerClick } from "lucide-react";
import PipelineBuilderTool from "@/components/pipeline-builder/PipelineBuilderTool";
import { tools, CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
  {
    icon: Upload,
    title: "Tải 1 ảnh lên",
    description: "Chọn ảnh nguồn duy nhất — quy trình chạy trên 1 ảnh tại 1 thời điểm.",
  },
  {
    icon: MousePointerClick,
    title: "Thêm & sắp xếp các bước",
    description: "Bấm để thêm bước (nén, đổi định dạng, watermark...), kéo-thả để đổi thứ tự chạy.",
  },
  {
    icon: Play,
    title: "Chạy quy trình",
    description: "Cả chuỗi chạy tự động 1 lần, kết quả cuối cùng được lưu/tải về.",
  },
];

const features = [
  {
    icon: Layers,
    title: "Ghép nhiều bước thành 1 lần chạy",
    description: "Thay vì làm từng tool riêng lẻ rồi tải lên lại, ghép chuỗi bước xử lý và chạy 1 lần duy nhất.",
    color: "amber" as const,
  },
  {
    icon: Workflow,
    title: "Kéo-thả sắp xếp thứ tự",
    description: "Thứ tự các bước quyết định kết quả cuối — kéo-thả để sắp xếp lại bất cứ lúc nào trước khi chạy.",
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description: "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

export const metadata: Metadata = {
  title: "Quy trình ảnh — Ghép nhiều bước xử lý ảnh tự động",
  description:
    "Ghép nhiều bước xử lý ảnh (nén, đổi định dạng, watermark, che mờ...) thành 1 quy trình tự động, chạy trực tiếp trên trình duyệt.",
};

const faqs = [
  {
    question: "Quy trình ảnh khác gì so với dùng từng tool riêng lẻ?",
    answer:
      "Thay vì xử lý xong 1 tool rồi tải kết quả lên lại tool khác, bạn ghép các bước thành 1 chuỗi và chạy 1 lần duy nhất — kết quả của bước trước tự động trở thành đầu vào của bước sau.",
  },
  {
    question: "Có thể xử lý nhiều ảnh cùng lúc qua quy trình không?",
    answer:
      "Phiên bản hiện tại chỉ hỗ trợ 1 ảnh nguồn cho mỗi lần chạy quy trình — đây là giới hạn có chủ đích của bản MVP để giữ giao diện đơn giản.",
  },
  {
    question: "Vì sao một số tool (Crop, Chia lưới, OCR, Ghép PDF...) không có trong danh sách bước?",
    answer:
      "Những tool đó cần thao tác trực tiếp trên ảnh (kéo khung crop, vẽ vùng chọn) hoặc cần nhiều ảnh đầu vào — không thể cấu hình chỉ bằng form đơn giản như các bước hiện có, nên chưa được đưa vào quy trình tự động ở bản này.",
  },
  {
    question: "Ảnh qua nhiều bước liên tiếp có bị giảm chất lượng không?",
    answer:
      "Có thể — mỗi bước như nén, đổi định dạng, watermark đều mã hóa lại ảnh, nên chuỗi càng dài càng cộng dồn hao hụt chất lượng nhẹ. Nếu muốn giữ chất lượng tối đa, hãy sắp xếp bước nén ở cuối cùng.",
  },
  {
    question: "Kết quả cuối cùng được lưu ở đâu?",
    answer:
      'Nếu bạn đã kết nối thư mục lưu (biểu tượng thư mục trên thanh menu), file được ghi thẳng vào thư mục đó. Nếu chưa, file sẽ tải xuống theo cách thông thường của trình duyệt.',
  },
];

const otherTools = tools.filter((tool) => tool.slug !== "image-pipeline-builder" && tool.available).slice(0, 3);

export default function QuyTrinhAnhPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Quy trình ảnh" categoryName={CATEGORY_DISPLAY_NAME.utility} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Quy trình ảnh —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          ghép nhiều bước, chạy 1 lần
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Kéo-thả sắp xếp chuỗi bước xử lý (nén, đổi định dạng, watermark, che mờ...) và chạy tự động
        toàn bộ chỉ với 1 lần bấm — xử lý hoàn toàn trên trình duyệt.
      </p>

      <div className="mt-8">
        <PipelineBuilderTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Quy trình ảnh dùng để làm gì?</h2>
        <ToolFeatureGrid features={features} />
      </section>

      {/* How to use */}
      <StepGuide steps={steps} />

      {/* FAQ */}
      <ToolFaqSection faqs={faqs} />

      {/* Related Tools */}
      <RelatedToolsSection tools={otherTools} />
    </div>
  );
}
