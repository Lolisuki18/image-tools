"use client";

import {
  Upload,
  ArrowLeftRight,
  Trash2,
  Download,
  Layers,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";
import { ImagesToPdfTool } from "@/components/img-to-pdf/ImagesToPdfToolClient";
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
    description: "Tải lên một hoặc nhiều ảnh chụp tài liệu, hóa đơn (JPG, PNG, WebP).",
  },
  {
    icon: ArrowLeftRight,
    title: "Sắp xếp & xoay",
    description: "Dùng nút mũi tên để đổi thứ tự, nút xoay nếu ảnh bị lệch hướng.",
  },
  {
    icon: Trash2,
    title: "Xóa ảnh thừa",
    description: "Bấm nút thùng rác để loại bỏ ảnh không cần trước khi xuất.",
  },
  {
    icon: Download,
    title: "Xuất PDF",
    description: 'Nhấn "Xuất PDF" để tải về file kết quả duy nhất.',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your images",
    description: "Upload one or more photos of documents or receipts (JPG, PNG, WebP).",
  },
  {
    icon: ArrowLeftRight,
    title: "Reorder & rotate",
    description:
      "Use the arrow buttons to reorder, and the rotate button if an image is sideways.",
  },
  {
    icon: Trash2,
    title: "Remove extra images",
    description: "Click the trash button to drop images you don't need before exporting.",
  },
  {
    icon: Download,
    title: "Export PDF",
    description: 'Click "Export PDF" to download your single result file.',
  },
];

const featuresVi = [
  {
    icon: Layers,
    title: "Gộp nhiều ảnh, 1 file",
    description:
      "Gộp hàng loạt ảnh chụp rời rạc thành một file PDF duy nhất, dễ gửi email hoặc nộp online.",
  },
  {
    icon: FileCheck2,
    title: "Kích thước vừa khít",
    description:
      "Mỗi trang PDF vừa khít đúng kích thước ảnh gốc, không khổ A4 cố định, không viền trắng thừa.",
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
    icon: Layers,
    title: "Combine many photos into one file",
    description:
      "Merge a batch of separate photos into a single PDF, easy to email or submit online.",
  },
  {
    icon: FileCheck2,
    title: "Snug page sizing",
    description:
      "Each PDF page fits the original image size exactly — no fixed A4 size, no extra white borders.",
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
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình tạo PDF diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Kích thước từng trang PDF được tính như thế nào?",
    answer:
      "Mỗi trang PDF có kích thước vừa khít đúng kích thước ảnh gốc (không phải khổ A4 cố định, không viền trắng), quy đổi theo chuẩn 96 pixel/inch sang đơn vị point của PDF (72 point/inch).",
  },
  {
    question: "Tôi có thể sắp xếp lại thứ tự ảnh không?",
    answer:
      "Có, dùng 2 nút mũi tên trái/phải trên mỗi ảnh để di chuyển tới vị trí mong muốn — giống hệt cách sắp xếp trang trong công cụ Ghép PDF.",
  },
  {
    question: "Ảnh định dạng WebP có dùng được không?",
    answer:
      "Có. Thư viện tạo PDF không hỗ trợ nhúng trực tiếp ảnh WebP, nên công cụ sẽ tự động chuyển đổi nội bộ sang JPEG trước khi nhúng vào trang — bạn không cần làm gì thêm.",
  },
  {
    question: "Ảnh PNG có nền trong suốt thì sao?",
    answer:
      "Nếu giữ nguyên định dạng PNG, nền trong suốt được giữ nguyên trong trang PDF. Trường hợp ảnh buộc phải chuyển sang JPEG (như ảnh WebP), nền trong suốt sẽ được tô trắng để tránh hiện màu đen.",
  },
  {
    question: "Có giới hạn số lượng ảnh hay dung lượng không?",
    answer:
      "Có, để đảm bảo trình duyệt xử lý mượt: tối đa 100 ảnh mỗi lượt và tối đa 30MB mỗi ảnh. Đây là giới hạn an toàn có thể điều chỉnh trong tương lai.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire PDF creation process happens right in your browser (client-side). Your image is never sent to any server, including this site's own.",
  },
  {
    question: "How is each PDF page's size calculated?",
    answer:
      "Each PDF page is sized to exactly match the original image (not a fixed A4 size, no white borders), converted from the 96 pixels/inch standard to PDF's point units (72 points/inch).",
  },
  {
    question: "Can I reorder the images?",
    answer:
      "Yes, use the left/right arrow buttons on each image to move it to the position you want — exactly like reordering pages in the Merge PDF tool.",
  },
  {
    question: "Can I use WebP images?",
    answer:
      "Yes. The PDF library doesn't support embedding WebP directly, so the tool automatically converts it to JPEG internally before embedding — no extra steps needed from you.",
  },
  {
    question: "What about PNG images with transparency?",
    answer:
      "If kept as PNG, transparency is preserved in the PDF page. If the image must be converted to JPEG (like WebP), the transparent areas are filled white to avoid showing black.",
  },
  {
    question: "Is there a limit on image count or size?",
    answer:
      "Yes, to keep the browser running smoothly: up to 100 images per batch and up to 30MB per image. This is a safety limit that may be adjusted in the future.",
  },
];

const T = {
  heroLine1: { vi: "Chuyển ảnh sang PDF —", en: "Convert Images to PDF —" },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Chụp nhiều trang tài liệu, hóa đơn bằng điện thoại và gộp chúng thành một file PDF duy nhất để gửi email. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của bạn.",
    en: "Photograph multiple document or receipt pages with your phone and combine them into a single PDF to email. Processed entirely in your browser — your images never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ chuyển ảnh sang PDF này dùng để làm gì?",
    en: "What is this images-to-PDF tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "images-to-pdf" && tool.available)
  .slice(0, 3);

export default function ImagesToPdfPageContent() {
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
        <ImagesToPdfTool />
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
