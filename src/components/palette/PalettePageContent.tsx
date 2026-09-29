"use client";

import { Upload, Layers, Copy, Palette, Pipette, ShieldCheck } from "lucide-react";
import { PaletteTool } from "@/components/palette/PaletteToolClient";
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
    description: "Tải lên một tấm ảnh bất kỳ có màu sắc bạn muốn phân tích.",
  },
  {
    icon: Layers,
    title: "Tự động phân tích",
    description: "Công cụ tự động phân tích và hiển thị 5 màu chủ đạo.",
  },
  {
    icon: Copy,
    title: "Sao chép mã màu",
    description: "Bấm vào ô HEX hoặc RGB của từng màu để sao chép ngay.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description: "Upload any image with colors you'd like to analyze.",
  },
  {
    icon: Layers,
    title: "Automatic analysis",
    description: "The tool automatically analyzes and shows the 5 dominant colors.",
  },
  {
    icon: Copy,
    title: "Copy the color codes",
    description: "Click a color's HEX or RGB box to copy it instantly.",
  },
];

const featuresVi = [
  {
    icon: Pipette,
    title: "Color quantization thông minh",
    description:
      "Nhóm điểm ảnh có màu gần giống nhau thành từng cụm rồi chọn màu đại diện của cụm lớn nhất, chính xác hơn đếm màu đơn lẻ.",
  },
  {
    icon: Palette,
    title: "Xuất cả HEX lẫn RGB",
    description:
      "Mỗi màu kèm sẵn mã HEX (cho CSS/web) và RGB (cho phần mềm đồ họa), bấm 1 lần là copy xong.",
    color: "amber" as const,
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
    icon: Pipette,
    title: "Smart color quantization",
    description:
      "Groups similar-colored pixels into clusters and picks the representative color of the largest clusters — more accurate than counting individual pixels.",
  },
  {
    icon: Palette,
    title: "Both HEX and RGB",
    description:
      "Each color comes with a HEX code (for CSS/web) and an RGB value (for design software) — one click to copy.",
    color: "amber" as const,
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
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình phân tích màu diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: 'Thuật toán chọn 5 màu "chủ đạo" hoạt động như thế nào?',
    answer:
      "Công cụ nhóm các điểm ảnh có màu gần giống nhau lại thành từng cụm (color quantization), rồi chọn ra màu đại diện của những cụm lớn nhất — khác với việc chỉ đếm màu xuất hiện nhiều nhất theo từng điểm ảnh đơn lẻ.",
  },
  {
    question: "Ảnh PNG có nền trong suốt thì sao?",
    answer:
      "Vùng trong suốt không được tính là một màu trong bảng màu — công cụ chỉ phân tích các điểm ảnh có màu thực sự hiển thị.",
  },
  {
    question: "Vì sao cố định 5 màu, có đổi được số lượng không?",
    answer:
      "5 màu là mức phù hợp cho hầu hết nhu cầu thiết kế (màu chủ đạo + các màu phụ). Hiện tại số lượng đang cố định để giữ giao diện đơn giản.",
  },
  {
    question: "Khi nào nên dùng HEX, khi nào dùng RGB?",
    answer:
      "HEX (vd. #3B82F6) thường dùng trong CSS/thiết kế web. RGB (vd. rgb(59, 130, 246)) tiện hơn khi làm việc với một số phần mềm đồ họa hoặc code xử lý màu theo từng kênh.",
  },
  {
    question: "Công cụ có xử lý được nhiều ảnh cùng lúc không?",
    answer:
      'Hiện tại công cụ xử lý 1 ảnh mỗi lượt — bấm "Chọn ảnh khác" để phân tích ảnh tiếp theo.',
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire color analysis happens right in your browser (client-side). Your image is never sent to any server, including this site's own.",
  },
  {
    question: 'How does the "dominant" 5-color algorithm work?',
    answer:
      "The tool groups similarly-colored pixels into clusters (color quantization), then picks the representative color of the largest clusters — different from simply counting the most frequent individual pixel colors.",
  },
  {
    question: "What about a PNG with transparency?",
    answer:
      "Transparent areas aren't counted as a color in the palette — the tool only analyzes pixels that are actually visible.",
  },
  {
    question: "Why is it fixed at 5 colors — can I change the count?",
    answer:
      "5 colors suits most design needs (a dominant color plus supporting ones). The count is currently fixed to keep the interface simple.",
  },
  {
    question: "When should I use HEX vs RGB?",
    answer:
      "HEX (e.g. #3B82F6) is commonly used in CSS/web design. RGB (e.g. rgb(59, 130, 246)) is more convenient when working with some graphics software or code that handles color per channel.",
  },
  {
    question: "Can it process multiple images at once?",
    answer:
      'Currently the tool processes one image at a time — click "Choose another image" to analyze the next one.',
  },
];

const T = {
  heroLine1: {
    vi: "Trích xuất bảng màu từ ảnh —",
    en: "Extract Color Palette from Image —",
  },
  heroLine2: { vi: "lấy mã HEX, RGB tức thì", en: "Instant HEX & RGB Codes" },
  subtitle: {
    vi: "Thấy một tấm ảnh có màu sắc đẹp và muốn lấy mã màu để dùng cho thiết kế? Tải ảnh lên, nhận ngay 5 màu chủ đạo kèm mã HEX/RGB để copy. Xử lý hoàn toàn trên trình duyệt.",
    en: "Found an image with beautiful colors and want the codes for your design? Upload it and instantly get the 5 dominant colors with HEX/RGB codes to copy. Processed entirely in your browser.",
  },
  aboutHeading: {
    vi: "Công cụ trích xuất bảng màu này dùng để làm gì?",
    en: "What is this color palette extraction tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "extract-color-palette" && tool.available)
  .slice(0, 3);

export default function PalettePageContent() {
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
        <PaletteTool />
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
