"use client";

import {
  Upload,
  MousePointerClick,
  Wand2,
  Download,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { RemoveLogoTool } from "@/components/remove-logo/RemoveLogoToolClient";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải ảnh lên",
    description: "Tải lên ảnh có chứa logo/watermark/vật thể muốn xóa.",
  },
  {
    icon: MousePointerClick,
    title: "Kéo khung chọn vùng",
    description: "Kéo 1 hoặc nhiều khung chữ nhật lên đúng vùng cần xóa.",
  },
  {
    icon: Wand2,
    title: "AI tự vẽ lại nền",
    description: "AI inpainting phân tích và vẽ lại nội dung hòa hợp với nền xung quanh.",
  },
  {
    icon: Download,
    title: "Tải ảnh kết quả",
    description: "Nhấn tải về để lưu ảnh đã xóa sạch logo/vật thể.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description:
      "Upload an image containing the logo/watermark/object you want to remove.",
  },
  {
    icon: MousePointerClick,
    title: "Drag boxes over the area",
    description: "Drag one or more rectangles over the exact area you want removed.",
  },
  {
    icon: Wand2,
    title: "AI regenerates the background",
    description:
      "AI inpainting analyzes and redraws content that blends with the surrounding area.",
  },
  {
    icon: Download,
    title: "Download the result",
    description: "Download to save the image with the logo/object cleanly removed.",
  },
];

const featuresVi = [
  {
    icon: Wand2,
    title: "AI inpainting thật sự",
    description:
      "Không chỉ che mờ — AI tự vẽ lại nội dung hòa hợp với nền xung quanh vùng đã chọn.",
  },
  {
    icon: ShieldCheck,
    title: "Giữ nguyên chất lượng phần còn lại",
    description:
      "Chỉ vùng đã chọn qua xử lý AI, phần ảnh còn lại giữ nguyên độ phân giải gốc.",
    color: "emerald" as const,
  },
  {
    icon: TriangleAlert,
    title: "Chạy hoàn toàn trên trình duyệt",
    description:
      "Model AI (~27MB) tải về và chạy ngay trên máy bạn — ảnh không rời khỏi thiết bị.",
    color: "amber" as const,
  },
];

const featuresEn = [
  {
    icon: Wand2,
    title: "Real AI inpainting",
    description:
      "Not just blurring — AI actually redraws content that blends with the area surrounding your selection.",
  },
  {
    icon: ShieldCheck,
    title: "Preserves quality elsewhere",
    description:
      "Only the selected area goes through AI processing; the rest keeps its original resolution.",
    color: "emerald" as const,
  },
  {
    icon: TriangleAlert,
    title: "Runs entirely in your browser",
    description:
      "The AI model (~27MB) downloads and runs on your device — your image never leaves it.",
    color: "amber" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Model AI được tải về và chạy ngay trên trình duyệt của bạn (WebAssembly) — ảnh không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Vì sao quá trình xóa mất vài giây, chậm hơn các tool khác?",
    answer:
      "Vì đây là AI inpainting thật (vẽ lại nội dung), chạy bằng WebAssembly trên CPU trình duyệt (không có GPU tăng tốc) — chậm hơn hẳn các tool xử lý ảnh thông thường. Vui lòng không đóng tab trong lúc xử lý.",
  },
  {
    question: "Kết quả có hoàn hảo 100% không?",
    answer:
      "Không phải lúc nào cũng vậy — chất lượng phụ thuộc độ phức tạp của nền xung quanh vùng xóa. Nền càng đơn giản (màu phẳng, hoa văn lặp) kết quả càng tốt; nền phức tạp/nhiều chi tiết có thể để lại vết mờ nhẹ.",
  },
  {
    question:
      "Tôi có thể dùng công cụ này để xóa watermark bản quyền của người khác không?",
    answer:
      "Không nên. Công cụ này chỉ dành để chỉnh sửa ảnh bạn có quyền chỉnh sửa (ví dụ ảnh của chính bạn) — không phải công cụ để gỡ bỏ watermark bản quyền khỏi ảnh của người khác.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The AI model is downloaded and runs right in your browser (WebAssembly) — your image is never sent to any server.",
  },
  {
    question: "Why does removal take a few seconds, slower than other tools?",
    answer:
      "Because this is real AI inpainting (regenerating content), running via WebAssembly on your browser's CPU (no GPU acceleration) — noticeably slower than typical image tools. Please don't close the tab while it's processing.",
  },
  {
    question: "Is the result always perfect?",
    answer:
      "Not always — quality depends on how complex the background around the removed area is. A simpler background (flat color, repeating pattern) gives better results; a complex, detailed background may leave a slight blur.",
  },
  {
    question: "Can I use this to remove someone else's copyright watermark?",
    answer:
      "You shouldn't. This tool is meant for editing images you have the right to edit (e.g. your own photos) — not for stripping copyright watermarks from other people's images.",
  },
];

const T = {
  heroLine1: {
    vi: "Xóa Logo / Vật thể bằng AI online miễn phí —",
    en: "Free Online AI Logo/Object Removal —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải ảnh lên, kéo khung lên logo/vật thể cần xóa, AI inpainting sẽ tự vẽ lại nền hòa hợp xung quanh. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của bạn.",
    en: "Upload your image, drag a box over the logo/object to remove, and AI inpainting redraws the background to blend in. Processed entirely in your browser — your image never leaves your device.",
  },
  aboutHeading: {
    vi: "Công cụ xóa Logo/Vật thể này dùng để làm gì?",
    en: "What is this Logo/Object removal tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "remove-logo" && tool.available)
  .slice(0, 3);

export default function RemoveLogoPageContent() {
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
        <RemoveLogoTool />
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
