"use client";

import { Upload, PenTool, Settings2, Download, ShieldCheck } from "lucide-react";
import { SignPdfTool } from "@/components/sign-pdf/SignPdfToolClient";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  { icon: Upload, title: "Tải PDF lên", description: "Tải lên một file PDF cần ký." },
  {
    icon: PenTool,
    title: "Vẽ hoặc tải ảnh chữ ký",
    description: "Ký trực tiếp bằng chuột/cảm ứng, hoặc tải lên ảnh chữ ký có sẵn.",
  },
  {
    icon: Settings2,
    title: "Chọn vị trí & trang",
    description:
      "Chọn vị trí, kích thước và trang cần chèn chữ ký (mặc định trang cuối).",
  },
  {
    icon: Download,
    title: "Tải PDF đã ký",
    description: "Nhấn nút tải xuống để lưu file kết quả.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload one PDF file you want to sign.",
  },
  {
    icon: PenTool,
    title: "Draw or upload a signature",
    description:
      "Sign directly with your mouse/touch, or upload an existing signature image.",
  },
  {
    icon: Settings2,
    title: "Pick position & page",
    description:
      "Choose the position, size, and page to insert the signature on (defaults to the last page).",
  },
  {
    icon: Download,
    title: "Download the signed PDF",
    description: "Click the download button to save the result file.",
  },
];

const featuresVi = [
  {
    icon: PenTool,
    title: "Ký trực tiếp bằng tay",
    description: "Vẽ chữ ký ngay trên trình duyệt bằng chuột hoặc màn hình cảm ứng.",
  },
  {
    icon: Settings2,
    title: "Tùy chỉnh vị trí & kích thước",
    description: "Đặt chữ ký ở bất kỳ trang nào, chọn vị trí và kích thước phù hợp.",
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
    icon: PenTool,
    title: "Sign by hand",
    description:
      "Draw your signature right in the browser with your mouse or touchscreen.",
  },
  {
    icon: Settings2,
    title: "Customize position & size",
    description:
      "Place the signature on any page, with your choice of position and size.",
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
      "Không. Toàn bộ quá trình ký diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Chữ ký này có giá trị pháp lý như chữ ký số không?",
    answer:
      "Không. Đây là chèn ảnh chữ ký viết tay/tải lên vào file, mang tính hình thức — không phải chữ ký số (digital signature) có xác thực mã hóa theo tiêu chuẩn pháp lý.",
  },
  {
    question: "Tôi có thể ký ở nhiều trang cùng lúc không?",
    answer:
      'Có. Bấm chọn nhiều số trang cùng lúc (ví dụ trang 1 và trang 3), hoặc bấm "Toàn bộ trang" để ký tất cả — các trang không chọn vẫn giữ nguyên, không bị chèn chữ ký.',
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
      "No. The entire signing process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "Does this signature carry the same legal weight as a digital signature?",
    answer:
      "No. This inserts a handwritten/uploaded signature image into the file for visual purposes — it is not a cryptographically verified digital signature with legal certification.",
  },
  {
    question: "Can I sign multiple pages at once?",
    answer:
      'Yes. Select several page numbers at once (e.g. page 1 and page 3), or click "All pages" to sign every page — unselected pages stay untouched.',
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const T = {
  heroLine1: { vi: "Ký PDF online miễn phí —", en: "Free Online PDF Signing —" },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF, vẽ hoặc tải ảnh chữ ký, chọn vị trí và trang cần ký, rồi tải về file kết quả. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one PDF file, draw or upload a signature image, choose the position and page, then download the result. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ ký PDF này dùng để làm gì?",
    en: "What is this PDF signing tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "sign-pdf" && tool.available)
  .slice(0, 3);

export default function SignPdfPageContent() {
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
        <SignPdfTool />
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
