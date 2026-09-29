"use client";

import { Upload, ScanText, Copy, ShieldCheck } from "lucide-react";
import { PdfToMarkdownTool } from "@/components/pdf-to-markdown/PdfToMarkdownToolClient";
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
    description: "Tải lên một file PDF có chứa văn bản (không phải bản scan ảnh).",
  },
  {
    icon: ScanText,
    title: "Tự động trích xuất",
    description: "Công cụ đọc văn bản, đoán heading và danh sách, chuyển thành Markdown.",
  },
  {
    icon: Copy,
    title: "Sao chép hoặc tải về",
    description: "Sao chép kết quả hoặc tải về file .md để dùng ngay.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload a PDF that contains real text (not a scanned image).",
  },
  {
    icon: ScanText,
    title: "Automatic extraction",
    description:
      "The tool reads the text, infers headings and lists, and converts it to Markdown.",
  },
  {
    icon: Copy,
    title: "Copy or download",
    description: "Copy the result or download it as a .md file to use right away.",
  },
];

const featuresVi = [
  {
    icon: ScanText,
    title: "Trích văn bản chính xác",
    description:
      "Đọc trực tiếp lớp văn bản có sẵn trong PDF, không cần OCR nếu file không phải bản scan.",
  },
  {
    icon: Copy,
    title: "Đoán heading & danh sách",
    description:
      "Tự động nhận diện tiêu đề (dựa cỡ chữ) và gạch đầu dòng để xuất Markdown có cấu trúc.",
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
    title: "Accurate text extraction",
    description:
      "Reads the text layer already embedded in the PDF — no OCR needed if the file isn't a scan.",
  },
  {
    icon: Copy,
    title: "Infers headings & lists",
    description:
      "Automatically detects headings (by font size) and bullet points to produce structured Markdown.",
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
      "Không. Toàn bộ quá trình trích xuất diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Kết quả có chính xác 100% không?",
    answer:
      "Không. Việc đoán heading/danh sách dựa trên heuristic (cỡ chữ, ký tự đầu dòng) — độ chính xác phụ thuộc vào cấu trúc file gốc. Tài liệu văn bản đơn giản cho kết quả tốt; file nhiều cột, bảng biểu hoặc thiết kế đồ họa phức tạp có thể không chính xác.",
  },
  {
    question: "File PDF của tôi là bản scan ảnh, công cụ có đọc được không?",
    answer:
      'Không — công cụ này chỉ đọc lớp văn bản có sẵn trong PDF. Với PDF dạng ảnh scan, hãy dùng công cụ "OCR PDF" để nhận diện chữ trước.',
  },
  {
    question: "Công cụ có hỗ trợ file PDF có mật khẩu không?",
    answer:
      "Chưa hỗ trợ. Nếu file PDF được bảo vệ bằng mật khẩu, công cụ sẽ báo lỗi. Vui lòng gỡ mật khẩu trước khi tải lên.",
  },
];

const faqsEn = [
  {
    question: "Is my PDF file uploaded to any server?",
    answer:
      "No. The entire extraction process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "Is the result 100% accurate?",
    answer:
      "No. Heading/list detection is heuristic-based (font size, leading characters) — accuracy depends on the original file's structure. Simple text documents give good results; multi-column layouts, tables, or complex graphic designs may come out inaccurate.",
  },
  {
    question: "My PDF is a scanned image — can this tool read it?",
    answer:
      'No — this tool only reads the text layer already embedded in the PDF. For scanned-image PDFs, use the "OCR PDF" tool first to recognize the text.',
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const T = {
  heroLine1: {
    vi: "Chuyển PDF sang Markdown online miễn phí —",
    en: "Free Online PDF to Markdown —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF chứa văn bản, công cụ tự động trích xuất và chuyển thành Markdown có cấu trúc. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one text-based PDF file and the tool automatically extracts and converts it into structured Markdown. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ PDF sang Markdown này dùng để làm gì?",
    en: "What is this PDF to Markdown tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "pdf-to-markdown" && tool.available)
  .slice(0, 3);

export default function PdfToMarkdownPageContent() {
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
        <PdfToMarkdownTool />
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
