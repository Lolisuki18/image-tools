"use client";

import {
  Upload,
  Languages,
  ScanText,
  Copy,
  BookOpenText,
  ShieldCheck,
} from "lucide-react";
import { OcrTool } from "@/components/ocr/OcrToolClient";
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
    description: "Tải lên ảnh chứa chữ cần nhận diện (sách, tài liệu, card visit...).",
  },
  {
    icon: Languages,
    title: "Chọn ngôn ngữ",
    description: "Chọn Tiếng Việt, English, hoặc Cả hai tùy nội dung ảnh.",
  },
  {
    icon: ScanText,
    title: "Quét chữ",
    description: 'Bấm "Quét chữ" và chờ AI nhận diện văn bản trong ảnh.',
  },
  {
    icon: Copy,
    title: "Sao chép kết quả",
    description: 'Bấm "Sao chép" để copy toàn bộ văn bản nhận diện được.',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description:
      "Upload an image containing the text to recognize (book, document, business card...).",
  },
  {
    icon: Languages,
    title: "Choose a language",
    description: "Select Vietnamese, English, or Both depending on the image content.",
  },
  {
    icon: ScanText,
    title: "Scan the text",
    description:
      'Click "Scan text" and wait for the AI to recognize the text in the image.',
  },
  {
    icon: Copy,
    title: "Copy the result",
    description: 'Click "Copy" to copy all the recognized text.',
  },
];

const featuresVi = [
  {
    icon: ScanText,
    title: "OCR chạy hoàn toàn cục bộ",
    description:
      "Nhận diện chữ bằng WebAssembly ngay trên trình duyệt, không cần gửi ảnh lên máy chủ nào.",
  },
  {
    icon: BookOpenText,
    title: "Hỗ trợ tiếng Việt có dấu",
    description:
      "Nhận diện chính xác cả tiếng Việt có dấu lẫn tiếng Anh, phù hợp sách, tài liệu, card visit.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh và kết quả không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: ScanText,
    title: "OCR runs entirely locally",
    description:
      "Text recognition runs via WebAssembly right in your browser — no need to send the image to any server.",
  },
  {
    icon: BookOpenText,
    title: "Supports Vietnamese with diacritics",
    description:
      "Accurately recognizes both accented Vietnamese and English, great for books, documents, and business cards.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser — your image and results never leave your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh và văn bản nhận diện có được gửi lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình nhận diện chữ chạy bằng WebAssembly ngay trên trình duyệt của bạn. Ảnh và kết quả không rời khỏi thiết bị của bạn.",
  },
  {
    question: "Độ chính xác nhận diện phụ thuộc vào điều gì?",
    answer:
      "Ảnh càng rõ nét, chữ càng thẳng hàng (không nghiêng/xoay) và chọn đúng ngôn ngữ sẽ cho kết quả chính xác hơn. Ảnh chụp thiếu sáng hoặc bị mờ có thể làm giảm độ chính xác.",
  },
  {
    question: "Ảnh có cả tiếng Việt lẫn tiếng Anh thì chọn ngôn ngữ nào?",
    answer:
      'Chọn "Cả hai (Việt + Anh)". Lưu ý việc kết hợp 2 ngôn ngữ có thể cho độ chính xác thấp hơn một chút so với chọn đúng 1 ngôn ngữ, vì công cụ phải đối chiếu với 2 bộ từ vựng cùng lúc — chỉ nên dùng khi ảnh thực sự có lẫn cả 2 ngôn ngữ.',
  },
  {
    question: "Chữ viết tay có quét được không?",
    answer:
      "Công cụ được tối ưu cho chữ in (sách, tài liệu in, card visit), độ chính xác với chữ viết tay thường thấp hơn nhiều và không được đảm bảo.",
  },
  {
    question: "Vì sao lần quét đầu tiên chậm hơn các lần sau?",
    answer:
      "Lần quét đầu tiên cần tải dữ liệu ngôn ngữ (vài MB) — trình duyệt sẽ lưu cache lại nên các lần quét sau (cùng ngôn ngữ) sẽ nhanh hơn đáng kể.",
  },
  {
    question: "Công cụ có quét được nhiều ảnh cùng lúc không?",
    answer:
      'Hiện tại công cụ xử lý 1 ảnh mỗi lượt — bấm "Chọn ảnh khác" để quét ảnh tiếp theo.',
  },
];

const faqsEn = [
  {
    question: "Is the image or recognized text sent to any server?",
    answer:
      "No. The entire recognition process runs via WebAssembly right in your browser. Your image and the results never leave your device.",
  },
  {
    question: "What affects recognition accuracy?",
    answer:
      "A sharper image, straighter text (not tilted/rotated), and choosing the correct language all improve accuracy. Poorly lit or blurry photos can reduce accuracy.",
  },
  {
    question: "What if the image has both Vietnamese and English?",
    answer:
      'Choose "Both (Vietnamese + English)". Note that combining two languages can be slightly less accurate than a single language, since the engine checks two vocabularies at once — only use it when the image genuinely mixes both languages.',
  },
  {
    question: "Can it read handwriting?",
    answer:
      "The tool is optimized for printed text (books, printed documents, business cards); accuracy on handwriting is much lower and not guaranteed.",
  },
  {
    question: "Why is the first scan slower than later ones?",
    answer:
      "The first scan needs to download the language data (a few MB) — your browser caches it, so later scans (same language) are significantly faster.",
  },
  {
    question: "Can it scan multiple images at once?",
    answer:
      'Currently the tool processes one image at a time — click "Choose another image" to scan the next one.',
  },
];

const T = {
  heroLine1: {
    vi: "Trích xuất chữ từ ảnh (OCR) —",
    en: "Extract Text from Image (OCR) —",
  },
  heroLine2: { vi: "hỗ trợ tiếng Việt", en: "Vietnamese Supported" },
  subtitle: {
    vi: "Chụp ảnh một đoạn sách, tài liệu hay card visit và quét ra chữ để copy, không cần gõ lại thủ công. Xử lý hoàn toàn trên trình duyệt bằng WebAssembly, không upload lên server.",
    en: "Photograph a page from a book, document, or business card and scan it into text to copy — no manual retyping. Processed entirely in your browser using WebAssembly, no upload to a server.",
  },
  aboutHeading: {
    vi: "Công cụ trích xuất chữ (OCR) này dùng để làm gì?",
    en: "What is this text extraction (OCR) tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "extract-text-ocr" && tool.available)
  .slice(0, 3);

export default function OcrPageContent() {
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
        <OcrTool />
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
