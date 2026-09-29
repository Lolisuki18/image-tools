"use client";

import {
  Upload,
  Stamp,
  SlidersHorizontal,
  Download,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { WatermarkTool } from "@/components/watermark/WatermarkToolClient";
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
    description: "Tải lên một hoặc nhiều ảnh (JPG, PNG, WebP).",
  },
  {
    icon: Stamp,
    title: "Chọn logo hoặc chữ",
    description: "Chọn chế độ Logo ảnh hoặc Văn bản để làm watermark.",
  },
  {
    icon: SlidersHorizontal,
    title: "Chỉnh vị trí & độ mờ",
    description: "Cấu hình độ mờ, kích thước và vị trí (lưới 9 ô), xem trước trực tiếp.",
  },
  {
    icon: Download,
    title: "Áp dụng & tải về",
    description: 'Nhấn "Áp dụng cho tất cả" rồi tải từng ảnh hoặc cả file ZIP.',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your images",
    description: "Upload one or more images (JPG, PNG, WebP).",
  },
  {
    icon: Stamp,
    title: "Choose logo or text",
    description: "Pick Image Logo or Text mode for your watermark.",
  },
  {
    icon: SlidersHorizontal,
    title: "Adjust position & opacity",
    description:
      "Configure opacity, size, and position (9-grid layout), with a live preview.",
  },
  {
    icon: Download,
    title: "Apply & download",
    description: 'Click "Apply to all" then download each image or the whole ZIP.',
  },
];

const featuresVi = [
  {
    icon: Layers,
    title: "Đóng dấu hàng loạt",
    description:
      "Cấu hình một lần, áp dụng đồng loạt cho cả danh sách ảnh — không cần chỉnh tay từng ảnh.",
  },
  {
    icon: Stamp,
    title: "Logo ảnh hoặc chữ chìm",
    description:
      'Dùng logo PNG nền trong suốt hoặc nhập văn bản tùy chỉnh (ví dụ "DRAFT", tên thương hiệu).',
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị, không giới hạn lượt dùng.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: Layers,
    title: "Batch watermarking",
    description:
      "Configure once, apply to your whole image list at once — no need to edit each image by hand.",
  },
  {
    icon: Stamp,
    title: "Image logo or text watermark",
    description:
      'Use a transparent PNG logo or type custom text (e.g. "DRAFT", your brand name).',
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser — your images never leave your device, with unlimited use.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình đóng watermark diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Công cụ xử lý được bao nhiêu ảnh cùng lúc?",
    answer:
      "Không giới hạn số lượng ảnh tải lên. Ảnh được xử lý song song (tối đa 3 ảnh một lúc) để tận dụng tốc độ máy bạn mà không làm trình duyệt bị treo.",
  },
  {
    question: "Logo nên dùng định dạng ảnh gì?",
    answer:
      "Nên dùng PNG có nền trong suốt để logo hòa vào ảnh nền tự nhiên, không bị khung nền trắng/đen bao quanh. JPG và WebP cũng được hỗ trợ nếu logo của bạn không cần nền trong suốt.",
  },
  {
    question: "Vị trí đóng dấu có tùy chỉnh tự do được không?",
    answer:
      "Ở phiên bản này, vị trí được chọn theo lưới 9 ô cố định (góc, cạnh, chính giữa) thay vì kéo-thả tự do, để đảm bảo watermark luôn thẳng hàng và dễ căn chỉnh nhất quán trên nhiều ảnh.",
  },
  {
    question:
      "Cấu hình (vị trí, độ mờ, kích thước) áp dụng riêng hay chung cho tất cả ảnh?",
    answer:
      "Áp dụng chung một cấu hình cho toàn bộ ảnh trong danh sách — đúng với nhu cầu đóng dấu hàng loạt nhanh, không cần chỉnh tay từng ảnh một.",
  },
  {
    question: 'Nếu tôi thêm ảnh mới sau khi đã bấm "Áp dụng" thì sao?',
    answer:
      'Ảnh mới sẽ ở trạng thái "Chờ áp dụng" và không tự động xử lý — chúng sẽ được đóng watermark ở lần bấm "Áp dụng cho tất cả" tiếp theo, cùng với toàn bộ danh sách hiện tại.',
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire watermarking process happens right in your browser (client-side). Your image is never sent to any server, including this site's own.",
  },
  {
    question: "How many images can it process at once?",
    answer:
      "There's no limit on how many images you can upload. Images are processed in parallel (up to 3 at a time) to use your device's speed without freezing the browser.",
  },
  {
    question: "What image format should my logo be?",
    answer:
      "Use a PNG with a transparent background so the logo blends naturally, without a white/black box around it. JPG and WebP are also supported if your logo doesn't need transparency.",
  },
  {
    question: "Can I freely position the watermark?",
    answer:
      "In this version, position is chosen from a fixed 9-cell grid (corners, edges, center) instead of free drag-and-drop, to keep the watermark aligned and consistent across multiple images.",
  },
  {
    question: "Does the configuration apply per image or to all?",
    answer:
      "One configuration applies to the entire list — exactly what you need for fast batch watermarking without editing each image by hand.",
  },
  {
    question: 'What happens if I add new images after clicking "Apply"?',
    answer:
      'New images will be marked "Pending" and won\'t be processed automatically — they\'ll get watermarked the next time you click "Apply to all", along with the current list.',
  },
];

const T = {
  heroLine1: {
    vi: "Đóng dấu / Watermark ảnh hàng loạt —",
    en: "Free Batch Image Watermarking —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Đóng logo hoặc chữ chìm lên nhiều ảnh cùng lúc, chọn độ mờ và vị trí, rồi tải từng ảnh hoặc cả file ZIP. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của bạn.",
    en: "Stamp a logo or text watermark on multiple images at once, choose opacity and position, then download individually or as a ZIP. Processed entirely in your browser — your images never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ đóng dấu ảnh này dùng để làm gì?",
    en: "What is this watermarking tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "watermark-image" && tool.available)
  .slice(0, 3);

export default function WatermarkPageContent() {
  const locale = useLocale();
  const steps = locale === "en" ? stepsEn : stepsVi;
  const features = locale === "en" ? featuresEn : featuresVi;
  const faqs = locale === "en" ? faqsEn : faqsVi;

  return (
    <>
      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        {T.heroLine1[locale]}{" "}
        <span className="text-gradient bg-linear-to-r from-primary to-sky-400">
          {T.heroLine2[locale]}
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{T.subtitle[locale]}</p>

      <div className="mt-8">
        <WatermarkTool />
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
