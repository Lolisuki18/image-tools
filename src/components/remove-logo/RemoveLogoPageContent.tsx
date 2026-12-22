"use client";

import {
  Upload,
  MousePointerClick,
  Wand2,
  Download,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { RemoveLogoTool } from "@/components/remove-logo/RemoveLogoToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải ảnh lên",
    description: "Tải lên ảnh có chứa logo/watermark/vật thể muốn xóa.",
  },
  {
    icon: MousePointerClick,
    title: "Kéo khung chọn vùng",
    description: "Kéo 1 hoặc nhiều khung chữ nhật lên đúng vùng cần xóa.",
  },
  {
    icon: Wand2,
    title: "AI tự vẽ lại nền",
    description: "AI inpainting phân tích và vẽ lại nội dung hòa hợp với nền xung quanh.",
  },
  {
    icon: Download,
    title: "Tải ảnh kết quả",
    description: "Nhấn tải về để lưu ảnh đã xóa sạch logo/vật thể.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description:
      "Upload an image containing the logo/watermark/object you want to remove.",
  },
  {
    icon: MousePointerClick,
    title: "Drag boxes over the area",
    description: "Drag one or more rectangles over the exact area you want removed.",
  },
  {
    icon: Wand2,
    title: "AI regenerates the background",
    description:
      "AI inpainting analyzes and redraws content that blends with the surrounding area.",
  },
  {
    icon: Download,
    title: "Download the result",
    description: "Download to save the image with the logo/object cleanly removed.",
  },
];

const featuresVi = [
  {
    icon: Wand2,
    title: "AI inpainting thật sự",
    description:
      "Không chỉ che mờ — AI tự vẽ lại nội dung hòa hợp với nền xung quanh vùng đã chọn.",
  },
  {
    icon: ShieldCheck,
    title: "Giữ nguyên chất lượng phần còn lại",
    description:
      "Chỉ vùng đã chọn qua xử lý AI, phần ảnh còn lại giữ nguyên độ phân giải gốc.",
    color: "emerald" as const,
  },
  {
    icon: TriangleAlert,
    title: "Chạy hoàn toàn trên trình duyệt",
    description:
      "Model AI (~27MB) tải về và chạy ngay trên máy bạn — ảnh không rời khỏi thiết bị.",
    color: "amber" as const,
  },
];

const featuresEn = [
  {
    icon: Wand2,
    title: "Real AI inpainting",
    description:
      "Not just blurring — AI actually redraws content that blends with the area surrounding your selection.",
  },
  {
    icon: ShieldCheck,
    title: "Preserves quality elsewhere",
    description:
      "Only the selected area goes through AI processing; the rest keeps its original resolution.",
    color: "emerald" as const,
  },
  {
    icon: TriangleAlert,
    title: "Runs entirely in your browser",
    description:
      "The AI model (~27MB) downloads and runs on your device — your image never leaves it.",
    color: "amber" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Model AI được tải về và chạy ngay trên trình duyệt của bạn (WebAssembly) — ảnh không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Vì sao quá trình xóa mất vài giây, chậm hơn các tool khác?",
    answer:
      "Vì đây là AI inpainting thật (vẽ lại nội dung), chạy bằng WebAssembly trên CPU trình duyệt (không có GPU tăng tốc) — chậm hơn hẳn các tool xử lý ảnh thông thường. Vui lòng không đóng tab trong lúc xử lý.",
  },
  {
    question: "Kết quả có hoàn hảo 100% không?",
    answer:
      "Không phải lúc nào cũng vậy — chất lượng phụ thuộc độ phức tạp của nền xung quanh vùng xóa. Nền càng đơn giản (màu phẳng, hoa văn lặp) kết quả càng tốt; nền phức tạp/nhiều chi tiết có thể để lại vết mờ nhẹ.",
  },
  {
    question:
      "Tôi có thể dùng công cụ này để xóa watermark bản quyền của người khác không?",
    answer:
      "Không nên. Công cụ này chỉ dành để chỉnh sửa ảnh bạn có quyền chỉnh sửa (ví dụ ảnh của chính bạn) — không phải công cụ để gỡ bỏ watermark bản quyền khỏi ảnh của người khác.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The AI model is downloaded and runs right in your browser (WebAssembly) — your image is never sent to any server.",
  },
  {
    question: "Why does removal take a few seconds, slower than other tools?",
    answer:
      "Because this is real AI inpainting (regenerating content), running via WebAssembly on your browser's CPU (no GPU acceleration) — noticeably slower than typical image tools. Please don't close the tab while it's processing.",
  },
  {
    question: "Is the result always perfect?",
    answer:
      "Not always — quality depends on how complex the background around the removed area is. A simpler background (flat color, repeating pattern) gives better results; a complex, detailed background may leave a slight blur.",
  },
  {
    question: "Can I use this to remove someone else's copyright watermark?",
    answer:
      "You shouldn't. This tool is meant for editing images you have the right to edit (e.g. your own photos) — not for stripping copyright watermarks from other people's images.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: {
    vi: "Xóa Logo / Vật thể bằng AI online miễn phí —",
    en: "Free Online AI Logo/Object Removal —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải ảnh lên, kéo khung lên logo/vật thể cần xóa, AI inpainting sẽ tự vẽ lại nền hòa hợp xung quanh. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của bạn.",
    en: "Upload your image, drag a box over the logo/object to remove, and AI inpainting redraws the background to blend in. Processed entirely in your browser — your image never leaves your device.",
  },
  aboutHeading: {
    vi: "Công cụ xóa Logo/Vật thể này dùng để làm gì?",
    en: "What is this Logo/Object removal tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function RemoveLogoPageContent() {
  return (
    <ToolPageShell slug="remove-logo" copy={copy}>
      <RemoveLogoTool />
    </ToolPageShell>
  );
}
