"use client";

import {
  Upload,
  ArrowLeftRight,
  RotateCw,
  Download,
  ListOrdered,
  Trash2,
  ShieldCheck,
} from "lucide-react";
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
    icon: ArrowLeftRight,
    title: "Đổi thứ tự trang",
    description: "Dùng nút mũi tên trái/phải trên mỗi trang để sắp xếp lại.",
  },
  {
    icon: RotateCw,
    title: "Xoay & xóa trang",
    description: "Xoay trang bị lệch hoặc xóa (loại bỏ) trang không cần.",
  },
  {
    icon: Download,
    title: "Tải PDF đã sắp xếp",
    description: 'Nhấn "Tải PDF đã ghép" để tải về file kết quả.',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload one PDF file; each page shows as a thumbnail.",
  },
  {
    icon: ArrowLeftRight,
    title: "Reorder pages",
    description: "Use the left/right arrow buttons on each page to rearrange them.",
  },
  {
    icon: RotateCw,
    title: "Rotate & remove pages",
    description: "Rotate a misaligned page, or remove pages you don't need.",
  },
  {
    icon: Download,
    title: "Download the organized PDF",
    description: "Click the download button to get your result file.",
  },
];

const featuresVi = [
  {
    icon: ListOrdered,
    title: "Sắp xếp lại thứ tự trang",
    description:
      "Kéo trang tới vị trí mong muốn chỉ với 2 nút mũi tên, không cần kéo-thả phức tạp.",
  },
  {
    icon: Trash2,
    title: "Xoay & xóa trang thừa",
    description: "Xoay trang lệch chiều, loại bỏ trang không cần trước khi tải về.",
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
    icon: ListOrdered,
    title: "Reorder pages",
    description:
      "Move a page to the position you want with just two arrow buttons — no complex drag-and-drop.",
  },
  {
    icon: Trash2,
    title: "Rotate & remove extra pages",
    description:
      "Rotate misaligned pages and remove pages you don't need before downloading.",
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
      "Không. Toàn bộ quá trình sắp xếp, xoay, xóa trang diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: 'Công cụ này khác gì với "Ghép PDF"?',
    answer:
      'Đây thực chất là cùng một công cụ, chỉ khác cách dùng: bạn chỉ tải lên 1 file để sắp xếp lại trang của chính nó, thay vì ghép nhiều file với nhau. Nếu bạn muốn ghép nhiều file, dùng công cụ "Ghép PDF".',
  },
  {
    question: "Tôi có thể thay đổi thứ tự các trang không?",
    answer:
      "Có, dùng 2 nút mũi tên trái/phải trên mỗi trang để di chuyển nó tới vị trí mong muốn.",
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
      "No. The entire reordering, rotating, and page-removal process happens right in your browser (client-side). Your file is never sent to any server, including this site's own.",
  },
  {
    question: 'How is this different from "Merge PDF"?',
    answer:
      'It\'s actually the same underlying tool, used differently: here you upload just 1 file to reorder its own pages, instead of merging multiple files together. If you want to merge several files, use the "Merge PDF" tool.',
  },
  {
    question: "Can I reorder the pages?",
    answer:
      "Yes, use the left/right arrow buttons on each page to move it to the position you want.",
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const T = {
  heroLine1: {
    vi: "Sắp xếp trang PDF online miễn phí —",
    en: "Free Online PDF Organizer —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF, sắp xếp lại, xoay và xóa trang không cần, rồi tải về file kết quả. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one PDF file, reorder, rotate, and remove pages you don't need, then download the result. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ sắp xếp trang PDF này dùng để làm gì?",
    en: "What is this PDF organizer tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "organize-pdf" && tool.available)
  .slice(0, 3);

export default function OrganizePdfPageContent() {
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
