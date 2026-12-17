"use client";

import {
  Upload,
  SlidersHorizontal,
  Download,
  ShieldCheck,
  Minimize2,
} from "lucide-react";
import { CompressPdfTool } from "@/components/compress-pdf/CompressPdfToolClient";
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
    description: "Tải lên file PDF cần giảm dung lượng (tối đa 50 MB).",
  },
  {
    icon: SlidersHorizontal,
    title: "Chọn mức nén",
    description: "Nhẹ, Cân bằng hoặc Mạnh — mức mạnh cho file nhỏ nhất nhưng ảnh mờ hơn.",
  },
  {
    icon: Download,
    title: "Nén & tải về",
    description: "Xem dung lượng trước/sau rồi tải file đã nén.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload the PDF you want to shrink (up to 50 MB).",
  },
  {
    icon: SlidersHorizontal,
    title: "Pick a level",
    description:
      "Light, Balanced, or Strong — Strong gives the smallest file but softer images.",
  },
  {
    icon: Download,
    title: "Compress & download",
    description: "Check the before/after size, then download the compressed file.",
  },
];

const featuresVi = [
  {
    icon: Minimize2,
    title: "Giảm mạnh PDF scan",
    description: "Hiệu quả nhất với PDF chụp/scan nhiều ảnh nặng.",
  },
  {
    icon: SlidersHorizontal,
    title: "3 mức nén",
    description: "Cân bằng giữa độ nét và dung lượng theo nhu cầu.",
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
    icon: Minimize2,
    title: "Shrinks scanned PDFs",
    description: "Works best on scanned/photographed PDFs full of heavy images.",
  },
  {
    icon: SlidersHorizontal,
    title: "3 compression levels",
    description: "Balance sharpness and file size to fit your needs.",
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
      "Không. Toàn bộ quá trình nén diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Nén PDF ở đây hoạt động như thế nào?",
    answer:
      "Công cụ vẽ từng trang thành ảnh JPEG với độ phân giải và chất lượng theo mức bạn chọn, rồi ghép lại thành PDF cùng kích thước trang. Vì vậy chữ trong file đầu ra trở thành ảnh: không còn chọn, sao chép hay tìm kiếm được, và liên kết/biểu mẫu bị mất.",
  },
  {
    question: "Vì sao file sau khi nén lại không nhỏ hơn, thậm chí lớn hơn?",
    answer:
      "PDF chủ yếu là chữ và hình vector vốn đã rất gọn; chuyển sang ảnh có thể làm tăng dung lượng. Công cụ sẽ cảnh báo khi kết quả không nhỏ hơn — khi đó hãy giữ bản gốc hoặc thử mức nén mạnh hơn.",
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
      "No. The entire compression process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "How does the compression work?",
    answer:
      "Each page is rendered as a JPEG image at a resolution and quality matching the level you pick, then reassembled into a PDF with the same page sizes. As a result, text in the output becomes an image: it can no longer be selected, copied, or searched, and links/forms are lost.",
  },
  {
    question: "Why is the compressed file not smaller, or even larger?",
    answer:
      "PDFs that are mostly text and vector graphics are already very compact; converting them to images can increase the size. The tool warns you when the result isn't smaller — keep the original or try a stronger level.",
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const T = {
  heroLine1: {
    vi: "Nén PDF online miễn phí —",
    en: "Free Online PDF Compressor —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Giảm dung lượng file PDF scan/ảnh để gửi email hoặc nộp hồ sơ online. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Shrink scanned/photo PDFs to email them or submit applications online. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ nén PDF này dùng để làm gì?",
    en: "What is this PDF compressor for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "compress-pdf" && tool.available)
  .slice(0, 3);

export default function CompressPdfPageContent() {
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
        <CompressPdfTool />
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
