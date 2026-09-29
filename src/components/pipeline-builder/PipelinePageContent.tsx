"use client";

import {
  Upload,
  Workflow,
  Play,
  ShieldCheck,
  Layers,
  MousePointerClick,
} from "lucide-react";
import PipelineBuilderTool from "@/components/pipeline-builder/PipelineBuilderTool";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải 1 ảnh lên",
    description: "Chọn ảnh nguồn duy nhất — quy trình chạy trên 1 ảnh tại 1 thời điểm.",
  },
  {
    icon: MousePointerClick,
    title: "Thêm & sắp xếp các bước",
    description:
      "Bấm để thêm bước (nén, đổi định dạng, watermark...), kéo-thả để đổi thứ tự chạy.",
  },
  {
    icon: Play,
    title: "Chạy quy trình",
    description: "Cả chuỗi chạy tự động 1 lần, kết quả cuối cùng được lưu/tải về.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload 1 image",
    description:
      "Choose a single source image — the pipeline runs on one image at a time.",
  },
  {
    icon: MousePointerClick,
    title: "Add & arrange steps",
    description:
      "Click to add a step (compress, convert format, watermark...), drag to reorder.",
  },
  {
    icon: Play,
    title: "Run the pipeline",
    description:
      "The whole chain runs automatically once, and the final result is saved/downloaded.",
  },
];

const featuresVi = [
  {
    icon: Layers,
    title: "Ghép nhiều bước thành 1 lần chạy",
    description:
      "Thay vì làm từng tool riêng lẻ rồi tải lên lại, ghép chuỗi bước xử lý và chạy 1 lần duy nhất.",
    color: "amber" as const,
  },
  {
    icon: Workflow,
    title: "Kéo-thả sắp xếp thứ tự",
    description:
      "Thứ tự các bước quyết định kết quả cuối — kéo-thả để sắp xếp lại bất cứ lúc nào trước khi chạy.",
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: Layers,
    title: "Chain steps into a single run",
    description:
      "Instead of using each tool separately and re-uploading, chain processing steps together and run them just once.",
    color: "amber" as const,
  },
  {
    icon: Workflow,
    title: "Drag & drop reordering",
    description:
      "Step order determines the final result — drag to rearrange anytime before running.",
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser — your image never leaves your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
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
    question:
      "Vì sao một số tool (Crop, Chia lưới, OCR, Ghép PDF...) không có trong danh sách bước?",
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
      "Nếu bạn đã kết nối thư mục lưu (biểu tượng thư mục trên thanh menu), file được ghi thẳng vào thư mục đó. Nếu chưa, file sẽ tải xuống theo cách thông thường của trình duyệt.",
  },
];

const faqsEn = [
  {
    question: "How is this different from using each tool separately?",
    answer:
      "Instead of processing with one tool then re-uploading the result to another, you chain the steps together and run them once — each step's output automatically becomes the next step's input.",
  },
  {
    question: "Can it process multiple images at once?",
    answer:
      "The current version only supports one source image per pipeline run — this is an intentional MVP limitation to keep the interface simple.",
  },
  {
    question:
      "Why aren't some tools (Crop, Grid Splitter, OCR, Merge PDF...) in the step list?",
    answer:
      "Those tools need direct interaction on the image (dragging a crop frame, drawing a selection) or multiple input images — they can't be configured with a simple form like the current steps, so they aren't part of this automated pipeline yet.",
  },
  {
    question: "Does the image lose quality through multiple steps?",
    answer:
      "It can — steps like compress, convert, and watermark all re-encode the image, so a longer chain accumulates a little quality loss. To keep maximum quality, put the compress step last.",
  },
  {
    question: "Where is the final result saved?",
    answer:
      "If you've connected a save folder (the folder icon in the menu bar), the file is written directly there. Otherwise, it downloads the usual way through your browser.",
  },
];

const T = {
  heroLine1: { vi: "Quy trình ảnh —", en: "Image Pipeline Builder —" },
  heroLine2: { vi: "ghép nhiều bước, chạy 1 lần", en: "Chain Steps, Run Once" },
  subtitle: {
    vi: "Kéo-thả sắp xếp chuỗi bước xử lý (nén, đổi định dạng, watermark, che mờ...) và chạy tự động toàn bộ chỉ với 1 lần bấm — xử lý hoàn toàn trên trình duyệt.",
    en: "Drag and drop to arrange a chain of processing steps (compress, convert format, watermark, blur...) and run the whole thing automatically with one click — processed entirely in your browser.",
  },
  aboutHeading: {
    vi: "Quy trình ảnh dùng để làm gì?",
    en: "What is the Image Pipeline Builder for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "image-pipeline-builder" && tool.available)
  .slice(0, 3);

export default function PipelinePageContent() {
  const locale = useLocale();
  const steps = locale === "en" ? stepsEn : stepsVi;
  const features = locale === "en" ? featuresEn : featuresVi;
  const faqs = locale === "en" ? faqsEn : faqsVi;

  return (
    <>
      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        {T.heroLine1[locale]}{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          {T.heroLine2[locale]}
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{T.subtitle[locale]}</p>

      <div className="mt-8">
        <PipelineBuilderTool />
      </div>

      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {T.aboutHeading[locale]}
        </h2>
        <ToolFeatureGrid features={features} />
      </section>

      <StepGuide steps={steps} title={locale === "en" ? "How to use" : undefined} />
      <ToolFaqSection
        faqs={faqs}
        title={locale === "en" ? "Frequently Asked Questions" : undefined}
        description={
          locale === "en"
            ? "Common questions about features, safety, and how to use this tool"
            : undefined
        }
      />
      <RelatedToolsSection tools={otherTools} />
    </>
  );
}
