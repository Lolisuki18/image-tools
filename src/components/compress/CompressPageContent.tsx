"use client";

import {
  Upload,
  SlidersHorizontal,
  ImageDown,
  Download,
  Gauge,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import CompressionTool from "@/components/compress/CompressionTool";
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
    description: "Kéo-thả, bấm để chọn ảnh, hoặc nhấn Ctrl+V để dán từ clipboard.",
  },
  {
    icon: SlidersHorizontal,
    title: "Chỉnh chất lượng",
    description: "Điều chỉnh thanh trượt chất lượng nén theo nhu cầu.",
  },
  {
    icon: ImageDown,
    title: "Chọn định dạng",
    description: "Bật tuỳ chọn chuyển sang WebP nếu muốn nén PNG hiệu quả hơn.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: 'Tải về từng ảnh, hoặc bấm "Tải tất cả (.zip)" nếu xử lý nhiều ảnh.',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description: "Drag & drop, click to select, or press Ctrl+V to paste from clipboard.",
  },
  {
    icon: SlidersHorizontal,
    title: "Adjust quality",
    description: "Move the compression quality slider to fit your needs.",
  },
  {
    icon: ImageDown,
    title: "Choose format",
    description: "Enable the WebP option for more efficient PNG compression.",
  },
  {
    icon: Download,
    title: "Download the result",
    description:
      'Download each image individually, or click "Download all (.zip)" for multiple images.',
  },
];

const featuresVi = [
  {
    icon: Gauge,
    title: "Cân bằng dung lượng & chất lượng",
    description:
      "Tùy chỉnh mức nén từ nhẹ đến tối đa, xem trước kết quả trước khi tải về.",
  },
  {
    icon: PackageCheck,
    title: "Nén hàng loạt, tải 1 lần",
    description:
      "Xử lý nhiều ảnh cùng lúc và đóng gói kết quả vào 1 file .zip, tiết kiệm thời gian.",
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
    icon: Gauge,
    title: "Balance size & quality",
    description:
      "Adjust compression from light to maximum, preview the result before downloading.",
  },
  {
    icon: PackageCheck,
    title: "Batch compress, one download",
    description:
      "Process multiple images at once and package the results into a single .zip file, saving time.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser — your images never leave your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình nén ảnh diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Nên chọn mức chất lượng bao nhiêu là hợp lý?",
    answer:
      "Mức 60–80% thường cho kết quả cân bằng giữa dung lượng và chất lượng hình ảnh. Nếu cần dung lượng nhỏ nhất có thể, hãy thử mức dưới 50%.",
  },
  {
    question: "Vì sao ảnh PNG giảm dung lượng ít hơn ảnh JPG?",
    answer:
      "PNG là định dạng nén không mất dữ liệu (lossless) nên mức giảm dung lượng thường thấp hơn JPG/WebP. Nếu muốn giảm dung lượng PNG nhiều hơn, bạn có thể cân nhắc đổi sang định dạng WebP.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire compression process happens right in your browser (client-side). Your image is never sent to any server, including this site's own.",
  },
  {
    question: "What quality level should I choose?",
    answer:
      "60–80% usually gives a good balance between file size and image quality. If you need the smallest possible size, try below 50%.",
  },
  {
    question: "Why does PNG lose less size than JPG?",
    answer:
      "PNG is a lossless format, so its size reduction is typically smaller than JPG/WebP. If you want to shrink a PNG further, consider converting it to WebP.",
  },
];

const T = {
  heroLine1: { vi: "Nén ảnh online miễn phí —", en: "Free Online Image Compression —" },
  heroLine2: { vi: "JPG, PNG, WebP", en: "JPG, PNG, WebP" },
  subtitle: {
    vi: "Kéo-thả hoặc chọn ảnh, tùy chỉnh mức chất lượng và tải về ảnh đã nén ngay lập tức. Xử lý hoàn toàn trên trình duyệt của bạn, không cần upload lên server.",
    en: "Drag & drop or select an image, adjust the quality level, and download the compressed result instantly. Processed entirely in your browser — no upload to a server.",
  },
  aboutHeading: {
    vi: "Công cụ nén ảnh này dùng để làm gì?",
    en: "What is this image compression tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "compress-image" && tool.available)
  .slice(0, 3);

export default function CompressPageContent() {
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
        <CompressionTool />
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
