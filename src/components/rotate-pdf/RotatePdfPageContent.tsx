"use client";

import { Upload, RotateCw, Download, RefreshCw, ShieldCheck } from "lucide-react";
import { PdfMergeTool } from "@/components/pdf-merge/PdfMergeToolClient";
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
    description: "Tải lên một file PDF, mỗi trang hiện thành ảnh thu nhỏ.",
  },
  {
    icon: RotateCw,
    title: "Xoay trang bị lệch",
    description: "Nhấn nút xoay trên trang cần chỉnh, mỗi lần bấm xoay thêm 90 độ.",
  },
  {
    icon: Download,
    title: "Tải PDF đã xoay",
    description: "Nhấn nút tải xuống để lưu file kết quả.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload one PDF file; each page shows as a thumbnail.",
  },
  {
    icon: RotateCw,
    title: "Rotate misaligned pages",
    description:
      "Click the rotate button on the page you want to fix — each click rotates it 90 degrees further.",
  },
  {
    icon: Download,
    title: "Download the rotated PDF",
    description: "Click the download button to save the result file.",
  },
];

const featuresVi = [
  {
    icon: RotateCw,
    title: "Xoay từng trang riêng lẻ",
    description:
      "Mỗi trang xoay độc lập theo góc riêng — phù hợp file quét bị lẫn trang ngang/dọc.",
  },
  {
    icon: RefreshCw,
    title: "Xoay 90 / 180 / 270 độ",
    description: "Bấm nhiều lần để đạt đúng góc mong muốn.",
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
    icon: RotateCw,
    title: "Rotate pages individually",
    description:
      "Each page rotates independently — great for scans with mixed portrait/landscape pages.",
  },
  {
    icon: RefreshCw,
    title: "Rotate 90 / 180 / 270 degrees",
    description: "Click multiple times to reach the angle you need.",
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
      "Không. Toàn bộ quá trình xoay trang diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Tôi có thể xoay chỉ 1 trang thay vì cả file không?",
    answer:
      "Có, nút xoay áp dụng riêng cho từng trang — bạn có thể xoay bất kỳ trang nào mà không ảnh hưởng các trang khác.",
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
      "No. The entire rotation process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "Can I rotate just one page instead of the whole file?",
    answer:
      "Yes, the rotate button applies per page — you can rotate any page without affecting the others.",
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const T = {
  heroLine1: { vi: "Xoay trang PDF online miễn phí —", en: "Free Online PDF Rotator —" },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF, xoay các trang bị lệch chiều theo từng góc 90 độ, rồi tải về file kết quả. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one PDF file, rotate misaligned pages in 90-degree steps, then download the result. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ xoay trang PDF này dùng để làm gì?",
    en: "What is this PDF rotator tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "rotate-pdf" && tool.available)
  .slice(0, 3);

export default function RotatePdfPageContent() {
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
        <PdfMergeTool />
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
