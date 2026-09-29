"use client";

import { Upload, LayoutGrid, Hash, Download, ShieldCheck } from "lucide-react";
import { PageNumbersPdfTool } from "@/components/page-numbers-pdf/PageNumbersPdfToolClient";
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
    description: "Tải lên một file PDF cần đánh số trang.",
  },
  {
    icon: LayoutGrid,
    title: "Chọn vị trí & định dạng",
    description: "Chọn 1 trong 9 vị trí, định dạng số và số bắt đầu.",
  },
  {
    icon: Download,
    title: "Tải PDF đã đánh số",
    description: "Nhấn nút tải xuống để lưu file kết quả.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload one PDF file you want to number.",
  },
  {
    icon: LayoutGrid,
    title: "Choose position & format",
    description: "Pick 1 of 9 positions, a number format, and a starting number.",
  },
  {
    icon: Download,
    title: "Download the numbered PDF",
    description: "Click the download button to save the result file.",
  },
];

const featuresVi = [
  {
    icon: Hash,
    title: "2 định dạng số trang",
    description: 'Số đơn giản (1, 2, 3…) hoặc dạng "Trang 1 / N".',
  },
  {
    icon: LayoutGrid,
    title: "9 vị trí đặt số",
    description: "Đặt ở góc hoặc giữa mép trên/dưới, tùy ý chỉnh số bắt đầu.",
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
    icon: Hash,
    title: "2 page number formats",
    description: 'Plain numbers (1, 2, 3…) or "Page 1 of N".',
  },
  {
    icon: LayoutGrid,
    title: "9 placement positions",
    description:
      "Place it in a corner or centered on the top/bottom edge, with a custom starting number.",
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
      "Không. Toàn bộ quá trình đánh số trang diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Tôi có thể bắt đầu đánh số từ một số khác 1 không?",
    answer:
      'Có, nhập số bắt đầu bất kỳ ở ô "Bắt đầu đánh số từ" — hữu ích khi tài liệu là phần tiếp theo của 1 file khác.',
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
      "No. The entire numbering process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "Can I start numbering from a number other than 1?",
    answer:
      'Yes, enter any starting number in the "Start numbering at" field — useful when a document continues from another file.',
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const T = {
  heroLine1: {
    vi: "Đánh số trang PDF online miễn phí —",
    en: "Free Online PDF Page Numbering —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF, chọn vị trí và định dạng số trang, rồi tải về file đã đánh số. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one PDF file, pick a position and number format, then download the numbered result. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ đánh số trang PDF này dùng để làm gì?",
    en: "What is this PDF page numbering tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "pdf-page-numbers" && tool.available)
  .slice(0, 3);

export default function PageNumbersPdfPageContent() {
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
        <PageNumbersPdfTool />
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
