"use client";

import {
  Upload,
  RefreshCcw,
  Download,
  FileImage,
  Layers3,
  ShieldCheck,
} from "lucide-react";
import ConvertTool from "@/components/convert/ConvertTool";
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
    description: "Kéo-thả, chọn ảnh, hoặc nhấn Ctrl+V để dán từ clipboard.",
  },
  {
    icon: RefreshCcw,
    title: "Chọn định dạng đích",
    description: "Chọn JPG, PNG hoặc WebP và điều chỉnh chất lượng nếu cần.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: 'Tải từng ảnh, hoặc bấm "Tải tất cả (.zip)" nếu xử lý nhiều ảnh.',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description: "Drag & drop, select an image, or press Ctrl+V to paste from clipboard.",
  },
  {
    icon: RefreshCcw,
    title: "Choose target format",
    description: "Select JPG, PNG, or WebP and adjust quality if needed.",
  },
  {
    icon: Download,
    title: "Download the result",
    description:
      'Download each image, or click "Download all (.zip)" for multiple images.',
  },
];

const featuresVi = [
  {
    icon: FileImage,
    title: "Nhận nhiều, xuất 3 định dạng",
    description:
      "Nhận đầu vào JPG, PNG, WebP, AVIF, HEIC (ảnh iPhone), GIF, BMP — xuất ra đúng 1 trong 3 định dạng phổ biến JPG/PNG/WebP.",
  },
  {
    icon: Layers3,
    title: "Chuyển đổi hàng loạt",
    description:
      "Xử lý nhiều ảnh cùng lúc và tải về gọn trong 1 file .zip, không cần chuyển từng ảnh một.",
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
    icon: FileImage,
    title: "Accepts many, exports 3 formats",
    description:
      "Accepts JPG, PNG, WebP, AVIF, HEIC (ảnh iPhone), GIF, BMP as input — exports to one of the 3 most common formats: JPG/PNG/WebP.",
  },
  {
    icon: Layers3,
    title: "Batch conversion",
    description:
      "Process multiple images at once and download them all in a single .zip file — no need to convert one by one.",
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
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình chuyển đổi định dạng diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Vì sao dung lượng ảnh sau khi đổi định dạng lại tăng lên?",
    answer:
      "PNG là định dạng nén không mất dữ liệu (lossless), nên khi chuyển một ảnh JPG (vốn đã nén mất dữ liệu) sang PNG, dung lượng có thể tăng thay vì giảm. Nếu mục tiêu của bạn là giảm dung lượng, hãy chọn JPG hoặc WebP, hoặc dùng công cụ Nén ảnh sau khi chuyển đổi.",
  },
  {
    question: "Tôi nên chọn JPG, PNG hay WebP?",
    answer:
      "JPG phù hợp với ảnh chụp, cho dung lượng nhỏ nhưng không hỗ trợ nền trong suốt. PNG phù hợp khi cần nền trong suốt hoặc giữ nguyên chất lượng tuyệt đối (ảnh chụp màn hình, logo). WebP là lựa chọn cân bằng hiện đại, vừa nén tốt vừa hỗ trợ trong suốt, phù hợp cho web.",
  },
  {
    question:
      "Vì sao chỉ chuyển đổi được sang JPG, PNG, WebP mà không có định dạng khác?",
    answer:
      "Đây là 3 định dạng duy nhất mà trình duyệt có thể tạo ra trực tiếp mà không cần phần mềm hỗ trợ thêm. Ở chiều ngược lại, bạn vẫn có thể tải lên ảnh AVIF, HEIC (ảnh iPhone), GIF hoặc BMP làm ảnh gốc — công cụ sẽ chuyển chúng thành JPG, PNG hoặc WebP. Lưu ý: nếu ảnh gốc là GIF động, kết quả chuyển đổi chỉ lấy khung hình đầu tiên.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire format conversion happens right in your browser (client-side). Your image is never sent to any server, including this site's own.",
  },
  {
    question: "Why does the file size increase after converting?",
    answer:
      "PNG is a lossless format, so converting a JPG (already lossy-compressed) to PNG can increase file size instead of shrinking it. If your goal is a smaller file, choose JPG or WebP, or use the Compress Image tool after converting.",
  },
  {
    question: "Should I choose JPG, PNG, or WebP?",
    answer:
      "JPG suits photos — small file size but no transparency support. PNG suits cases needing transparency or lossless quality (screenshots, logos). WebP is a modern balanced choice, compressing well while supporting transparency — great for the web.",
  },
  {
    question: "Why can I only convert to JPG, PNG, or WebP and not other formats?",
    answer:
      "These are the only 3 formats a browser can generate directly without extra software. You can still upload AVIF, HEIC (iPhone photos), GIF, or BMP as your source image — the tool will convert them into JPG, PNG, or WebP. Note: if the source is an animated GIF, only the first frame is used in the result.",
  },
];

const T = {
  heroLine1: {
    vi: "Đổi định dạng ảnh online miễn phí —",
    en: "Free Online Image Format Converter —",
  },
  heroLine2: { vi: "JPG, PNG, WebP", en: "JPG, PNG, WebP" },
  subtitle: {
    vi: "Kéo-thả hoặc chọn ảnh, chọn định dạng đích và tải về ngay lập tức. Xử lý hoàn toàn trên trình duyệt của bạn, không cần upload lên server.",
    en: "Drag & drop or select an image, choose the target format, and download instantly. Processed entirely in your browser — no upload to a server.",
  },
  aboutHeading: {
    vi: "Công cụ đổi định dạng ảnh này dùng để làm gì?",
    en: "What is this image format converter for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "convert-image-format" && tool.available)
  .slice(0, 3);

export default function ConvertPageContent() {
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
        <ConvertTool />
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
