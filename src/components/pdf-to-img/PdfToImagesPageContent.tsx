"use client";

import {
  Upload,
  Trash2,
  ImageDown,
  Download,
  FileOutput,
  Gauge,
  ShieldCheck,
} from "lucide-react";
import { PdfToImagesTool } from "@/components/pdf-to-img/PdfToImagesToolClient";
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
    description: "Tải lên 1 file PDF, xem trước từng trang dạng ảnh thu nhỏ.",
  },
  {
    icon: Trash2,
    title: "Lọc bớt trang",
    description: "Xóa trang không cần bằng nút thùng rác trước khi xuất.",
  },
  {
    icon: ImageDown,
    title: "Chọn định dạng",
    description: "Chọn định dạng xuất JPG hoặc PNG tùy nhu cầu.",
  },
  {
    icon: Download,
    title: "Xuất ảnh",
    description: 'Nhấn "Xuất ảnh" để tải kết quả về (1 ảnh hoặc file .zip).',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload a PDF file and preview each page as a thumbnail.",
  },
  {
    icon: Trash2,
    title: "Filter out pages",
    description: "Remove pages you don't need with the trash button before exporting.",
  },
  {
    icon: ImageDown,
    title: "Choose a format",
    description: "Select JPG or PNG output depending on your needs.",
  },
  {
    icon: Download,
    title: "Export images",
    description:
      'Click "Export images" to download the result (a single image or a .zip file).',
  },
];

const featuresVi = [
  {
    icon: FileOutput,
    title: "Mỗi trang → 1 ảnh riêng",
    description:
      "Biến từng trang PDF (slide, tài liệu quét) thành ảnh JPG/PNG riêng lẻ, tiện đăng bài hoặc chèn Word.",
  },
  {
    icon: Gauge,
    title: "Độ phân giải in ấn",
    description:
      "Render ở cạnh dài ~2200px (~200 DPI) — đủ nét để in ấn hoặc phóng to trên mạng xã hội.",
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
    icon: FileOutput,
    title: "Each page → one image",
    description:
      "Turn each PDF page (slide, scanned document) into a separate JPG/PNG image, handy for posting or inserting into Word.",
  },
  {
    icon: Gauge,
    title: "Print-ready resolution",
    description:
      "Rendered at a ~2200px long edge (~200 DPI) — sharp enough for printing or zooming in on social media.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser — your file never leaves your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "File PDF của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình tách trang và xuất ảnh diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Ảnh xuất ra có độ phân giải bao nhiêu?",
    answer:
      "Ảnh được render với cạnh dài khoảng 2200px, tương đương 200 DPI trên khổ giấy Letter/A4 — đủ nét để in ấn hoặc đăng lên mạng xã hội, chèn vào tài liệu Word.",
  },
  {
    question: "Nên chọn xuất JPG hay PNG?",
    answer:
      "JPG cho dung lượng file nhẹ hơn, phù hợp đăng mạng xã hội. PNG giữ đường nét/chữ sắc hơn, phù hợp khi trang PDF có nhiều văn bản (như slide thuyết trình) cần chèn lại vào Word.",
  },
  {
    question: "Tôi có thể bỏ bớt trang trước khi xuất không?",
    answer:
      "Có, bấm nút thùng rác trên từng trang thumbnail để loại trang đó khỏi kết quả, chỉ những trang còn lại mới được xuất ra ảnh.",
  },
  {
    question: "Xuất 1 trang khác gì xuất nhiều trang?",
    answer:
      "Nếu chỉ còn 1 trang sau khi lọc, công cụ tải về trực tiếp 1 file ảnh. Từ 2 trang trở lên, các ảnh được đóng gói vào 1 file ZIP để tải về cùng lúc.",
  },
  {
    question: "File PDF có mật khẩu hoặc quá nhiều trang thì sao?",
    answer:
      "File có mật khẩu sẽ bị từ chối kèm thông báo rõ ràng. Để đảm bảo trình duyệt xử lý mượt, công cụ giới hạn tối đa 60 trang mỗi file PDF.",
  },
];

const faqsEn = [
  {
    question: "Is my PDF file uploaded to any server?",
    answer:
      "No. The entire page-splitting and export process happens right in your browser (client-side). Your file is never sent to any server, including this site's own.",
  },
  {
    question: "What resolution are the exported images?",
    answer:
      "Images are rendered with a long edge of about 2200px, equivalent to 200 DPI on Letter/A4 paper — sharp enough for printing, posting on social media, or inserting into a Word document.",
  },
  {
    question: "Should I export JPG or PNG?",
    answer:
      "JPG gives a lighter file size, good for social media. PNG keeps lines/text sharper, better when a PDF page has lots of text (like a slide) that you'll insert back into Word.",
  },
  {
    question: "Can I drop pages before exporting?",
    answer:
      "Yes, click the trash button on any page thumbnail to exclude it from the result — only the remaining pages are exported as images.",
  },
  {
    question: "How is exporting 1 page different from multiple?",
    answer:
      "If only 1 page remains after filtering, the tool downloads a single image file directly. From 2 pages up, the images are packaged into one ZIP file to download at once.",
  },
  {
    question: "What about password-protected PDFs or too many pages?",
    answer:
      "Password-protected files are rejected with a clear message. To keep the browser running smoothly, the tool limits PDFs to a maximum of 60 pages.",
  },
];

const T = {
  heroLine1: { vi: "Chuyển PDF sang ảnh —", en: "Convert PDF to Images —" },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Có một file PDF slide thuyết trình, muốn tách thành ảnh lẻ để đăng mạng xã hội hoặc chèn vào Word? Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Have a PDF slide deck and want to split it into individual images to post on social media or insert into Word? Processed entirely in your browser — your file never leaves your device.",
  },
  aboutHeading: {
    vi: "Công cụ chuyển PDF sang ảnh này dùng để làm gì?",
    en: "What is this PDF-to-images tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "pdf-to-images" && tool.available)
  .slice(0, 3);

export default function PdfToImagesPageContent() {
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
        <PdfToImagesTool />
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
