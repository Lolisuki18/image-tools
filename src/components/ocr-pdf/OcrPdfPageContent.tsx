"use client";

import { Upload, Languages, ScanText, Download, ShieldCheck } from "lucide-react";
import { OcrPdfTool } from "@/components/ocr-pdf/OcrPdfToolClient";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải PDF lên",
    description: "Tải lên file PDF dạng bản scan/ảnh (chữ không chọn/copy được).",
  },
  {
    icon: Languages,
    title: "Chọn ngôn ngữ",
    description: "Chọn tiếng Việt, tiếng Anh hoặc cả hai để nhận diện chính xác hơn.",
  },
  {
    icon: ScanText,
    title: "Chạy OCR",
    description:
      "Công cụ quét từng trang và nhận diện chữ (có thể mất vài chục giây/trang).",
  },
  {
    icon: Download,
    title: "Tải PDF có thể tìm kiếm",
    description:
      "Nhận về file PDF y hệt bản gốc, nhưng giờ đã chọn/copy/tìm kiếm được chữ.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload a scanned/image-based PDF (text can't be selected or copied).",
  },
  {
    icon: Languages,
    title: "Choose a language",
    description: "Pick Vietnamese, English, or both for more accurate recognition.",
  },
  {
    icon: ScanText,
    title: "Run OCR",
    description:
      "The tool scans each page and recognizes text (can take tens of seconds per page).",
  },
  {
    icon: Download,
    title: "Download the searchable PDF",
    description:
      "Get back a PDF that looks identical to the original, but its text is now selectable/copyable/searchable.",
  },
];

const featuresVi = [
  {
    icon: ScanText,
    title: "Nhúng lớp văn bản ẩn",
    description:
      "Ảnh trang gốc giữ nguyên 100%, chỉ thêm 1 lớp chữ vô hình đúng vị trí để tìm kiếm/copy.",
  },
  {
    icon: Languages,
    title: "Hỗ trợ tiếng Việt có dấu",
    description: "Nhận diện đúng ký tự có dấu tiếng Việt, không chỉ tiếng Anh cơ bản.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — file không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: ScanText,
    title: "Embeds an invisible text layer",
    description:
      "The original page image stays 100% unchanged — only an invisible text layer is added for searching/copying.",
  },
  {
    icon: Languages,
    title: "Supports Vietnamese diacritics",
    description:
      "Correctly recognizes accented Vietnamese characters, not just basic English.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser — your files never leave your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "File PDF của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình raster trang, nhận diện chữ và nhúng văn bản diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Sau khi chạy xong, file PDF có bị thay đổi hình ảnh không?",
    answer:
      "Không. Trang gốc vẫn hiển thị y hệt — công cụ chỉ thêm 1 lớp chữ trong suốt (opacity 0) đúng vị trí từng từ, để trình đọc PDF (ví dụ Ctrl+F) tìm được và bạn copy được.",
  },
  {
    question: "Vị trí lớp chữ ẩn có khớp chính xác 100% với ảnh không?",
    answer:
      "Gần đúng, không tuyệt đối — vị trí và cỡ chữ dựa theo khung nhận diện (bounding box) của công cụ OCR, đủ để bôi đen/tìm kiếm đúng từ, nhưng không khớp glyph-by-glyph với font gốc trong ảnh.",
  },
  {
    question: "Tại sao lại giới hạn ít trang hơn các công cụ PDF khác?",
    answer:
      "Vì mỗi trang phải render ảnh độ phân giải cao rồi chạy nhận diện chữ bằng AI ngay trên trình duyệt — khá nặng, nên giới hạn 30 trang và 30MB/file để đảm bảo trình duyệt không bị treo.",
  },
];

const faqsEn = [
  {
    question: "Is my PDF file uploaded to any server?",
    answer:
      "No. The entire page rasterization, text recognition, and text embedding happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "Does running this change how the PDF looks?",
    answer:
      "No. The original page still displays exactly as before — the tool only adds an invisible (opacity 0) text layer at each word's position, so a PDF reader's search (e.g. Ctrl+F) can find it and you can copy it.",
  },
  {
    question: "Does the invisible text layer match the image 100% precisely?",
    answer:
      "Approximately, not perfectly — position and size follow the OCR engine's bounding box, which is enough to correctly highlight/search a word, but doesn't match the original font glyph-by-glyph.",
  },
  {
    question: "Why does this tool have a lower page limit than other PDF tools?",
    answer:
      "Because each page must be rendered at high resolution and then run through AI text recognition right in the browser — that's heavy, so it's capped at 30 pages and 30MB per file to keep the browser from freezing.",
  },
];

const T = {
  heroLine1: { vi: "OCR PDF online miễn phí —", en: "Free Online OCR PDF —" },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF dạng bản scan/ảnh, công cụ nhận diện chữ và nhúng lớp văn bản ẩn để bạn tìm kiếm và copy được. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one scanned/image-based PDF file and the tool recognizes the text, embedding an invisible text layer so you can search and copy it. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ OCR PDF này dùng để làm gì?",
    en: "What is this OCR PDF tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "ocr-pdf" && tool.available)
  .slice(0, 3);

export default function OcrPdfPageContent() {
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
        <OcrPdfTool />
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
