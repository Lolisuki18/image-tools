"use client";

import {
  Upload,
  SlidersHorizontal,
  ImageDown,
  Download,
  Gauge,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import CompressionTool from "@/components/compress/CompressionTool";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải ảnh lên",
    description: "Kéo-thả, bấm để chọn ảnh, hoặc nhấn Ctrl+V để dán từ clipboard.",
  },
  {
    icon: SlidersHorizontal,
    title: "Chỉnh chất lượng",
    description: "Điều chỉnh thanh trượt chất lượng nén theo nhu cầu.",
  },
  {
    icon: ImageDown,
    title: "Chọn định dạng",
    description: "Bật tuỳ chọn chuyển sang WebP nếu muốn nén PNG hiệu quả hơn.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: 'Tải về từng ảnh, hoặc bấm "Tải tất cả (.zip)" nếu xử lý nhiều ảnh.',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description: "Drag & drop, click to select, or press Ctrl+V to paste from clipboard.",
  },
  {
    icon: SlidersHorizontal,
    title: "Adjust quality",
    description: "Move the compression quality slider to fit your needs.",
  },
  {
    icon: ImageDown,
    title: "Choose format",
    description: "Enable the WebP option for more efficient PNG compression.",
  },
  {
    icon: Download,
    title: "Download the result",
    description:
      'Download each image individually, or click "Download all (.zip)" for multiple images.',
  },
];

const featuresVi = [
  {
    icon: Gauge,
    title: "Cân bằng dung lượng & chất lượng",
    description:
      "Tùy chỉnh mức nén từ nhẹ đến tối đa, xem trước kết quả trước khi tải về.",
  },
  {
    icon: PackageCheck,
    title: "Nén hàng loạt, tải 1 lần",
    description:
      "Xử lý nhiều ảnh cùng lúc và đóng gói kết quả vào 1 file .zip, tiết kiệm thời gian.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Miễn phí, xử lý trên máy bạn",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: Gauge,
    title: "Balance size & quality",
    description:
      "Adjust compression from light to maximum, preview the result before downloading.",
  },
  {
    icon: PackageCheck,
    title: "Batch compress, one download",
    description:
      "Process multiple images at once and package the results into a single .zip file, saving time.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Free & On Your Device",
    description:
      "Everything is processed in your browser — your images never leave your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình nén ảnh diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Nên chọn mức chất lượng bao nhiêu là hợp lý?",
    answer:
      "Nếu nơi nhận giới hạn dung lượng, hãy chọn “Theo dung lượng” và nhập số KB cho phép. Còn lại, mức 60–80% thường cho kết quả cân bằng giữa dung lượng và chất lượng hình ảnh. Nếu cần dung lượng nhỏ nhất có thể, hãy thử mức dưới 50%.",
  },
  {
    question: "Vì sao ảnh PNG giảm dung lượng ít hơn ảnh JPG?",
    answer:
      "PNG là định dạng nén không mất dữ liệu (lossless) nên mức giảm dung lượng thường thấp hơn JPG/WebP. Nếu muốn giảm dung lượng PNG nhiều hơn, bạn có thể cân nhắc đổi sang định dạng WebP.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire compression process happens right in your browser (client-side). Your image is never sent to any server, including this site's own.",
  },
  {
    question: "What quality level should I choose?",
    answer:
      "If there's a size limit, choose “By file size” and enter the allowed KB. Otherwise, 60–80% usually gives a good balance between file size and image quality. If you need the smallest possible size, try below 50%.",
  },
  {
    question: "Why does PNG lose less size than JPG?",
    answer:
      "PNG is a lossless format, so its size reduction is typically smaller than JPG/WebP. If you want to shrink a PNG further, consider converting it to WebP.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: { vi: "Nén ảnh online miễn phí —", en: "Free Online Image Compression —" },
  heroLine2: { vi: "JPG, PNG, WebP", en: "JPG, PNG, WebP" },
  subtitle: {
    vi: "Kéo-thả hoặc chọn ảnh, tùy chỉnh mức chất lượng và tải về ảnh đã nén ngay lập tức. Xử lý hoàn toàn trên trình duyệt của bạn, không cần upload lên server.",
    en: "Drag & drop or select an image, adjust the quality level, and download the compressed result instantly. Processed entirely in your browser — no upload to a server.",
  },
  aboutHeading: {
    vi: "Công cụ nén ảnh này dùng để làm gì?",
    en: "What is this image compression tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function CompressPageContent() {
  return (
    <ToolPageShell slug="compress-image" copy={copy}>
      <CompressionTool />
    </ToolPageShell>
  );
}
