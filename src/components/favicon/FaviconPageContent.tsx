"use client";

import {
  Upload,
  SlidersHorizontal,
  Download,
  ShieldCheck,
  Package,
  Star,
} from "lucide-react";
import { FaviconTool } from "@/components/favicon/FaviconToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải logo lên",
    description: "Chọn logo hoặc ảnh vuông càng lớn càng tốt (khuyên dùng từ 512×512).",
  },
  {
    icon: SlidersHorizontal,
    title: "Tinh chỉnh",
    description: "Cắt vừa khung hoặc giữ nguyên ảnh, bo góc, thêm màu nền nếu cần.",
  },
  {
    icon: Download,
    title: "Tải gói favicon",
    description:
      "Nhận file .zip gồm favicon.ico, các ảnh PNG và đoạn HTML để dán vào website.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your logo",
    description:
      "Pick a logo or square image — the bigger the better (512×512 recommended).",
  },
  {
    icon: SlidersHorizontal,
    title: "Adjust",
    description:
      "Crop to fill or keep the whole image, round the corners, add a background.",
  },
  {
    icon: Download,
    title: "Download the pack",
    description:
      "Get a .zip with favicon.ico, PNG icons, and the HTML snippet to paste into your site.",
  },
];

const featuresVi = [
  {
    icon: Package,
    title: "Đủ bộ trong một lần",
    description:
      "favicon.ico (16/32/48), Apple Touch Icon 180, Android 192 và 512, web manifest.",
  },
  {
    icon: Star,
    title: "Nét ở cỡ nhỏ",
    description: "Thu nhỏ nhiều bước để icon 16px không bị răng cưa.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Miễn phí, xử lý trên máy bạn",
    description:
      "Ảnh được xử lý ngay trên trình duyệt — không rời khỏi thiết bị của bạn.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: Package,
    title: "Complete pack at once",
    description:
      "favicon.ico (16/32/48), Apple Touch Icon 180, Android 192 and 512, plus a web manifest.",
  },
  {
    icon: Star,
    title: "Crisp at small sizes",
    description: "Multi-step downscaling keeps the 16px icon free of jagged edges.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Free & On Your Device",
    description: "Your image is processed in your browser — it never leaves your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ không?",
    answer:
      "Không. Mọi bước tạo icon và đóng gói .zip đều diễn ra trên trình duyệt của bạn, ảnh không được gửi đi đâu cả.",
  },
  {
    question: "Nên dùng ảnh nguồn kích thước bao nhiêu?",
    answer:
      "Ảnh vuông từ 512×512 trở lên cho kết quả đẹp nhất, vì gói có icon 512×512 cho Android. Ảnh nhỏ hơn vẫn dùng được nhưng sẽ bị phóng to và mờ ở các cỡ lớn.",
  },
  {
    question: "Gói tải về gồm những gì và dùng thế nào?",
    answer:
      "Gồm favicon.ico, favicon-16x16/32x32/48x48.png, apple-touch-icon.png, android-chrome-192x192/512x512.png, site.webmanifest và file README-html.txt chứa các thẻ <link>. Chép toàn bộ file vào thư mục gốc website rồi dán các thẻ <link> vào <head>.",
  },
  {
    question: "Ảnh không vuông thì sao?",
    answer:
      "Chọn 'Cắt vừa khung' để lấp đầy ô vuông (phần thừa bị cắt), hoặc 'Giữ nguyên toàn ảnh' để thấy trọn ảnh với phần trống trong suốt (hoặc màu nền bạn chọn).",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to a server?",
    answer:
      "No. Generating the icons and building the .zip all happen in your browser — your image is never sent anywhere.",
  },
  {
    question: "What source image size should I use?",
    answer:
      "A square image of 512×512 or larger gives the best result, since the pack includes a 512×512 icon for Android. Smaller images still work but will look soft at large sizes.",
  },
  {
    question: "What's in the pack and how do I use it?",
    answer:
      "favicon.ico, favicon-16x16/32x32/48x48.png, apple-touch-icon.png, android-chrome-192x192/512x512.png, site.webmanifest, and README-html.txt with the <link> tags. Copy the files to your site's root folder and paste the <link> tags into <head>.",
  },
  {
    question: "What if my image isn't square?",
    answer:
      "Choose 'Crop to fill' to fill the square (extra is cropped), or 'Fit whole image' to see the full image with transparent (or your chosen) padding.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: {
    vi: "Tạo favicon online miễn phí —",
    en: "Free Online Favicon Generator —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tạo bộ favicon (.ico, PNG, Apple Touch Icon, Android) từ logo của bạn chỉ trong vài giây. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị.",
    en: "Create a full favicon set (.ico, PNG, Apple Touch Icon, Android) from your logo in seconds. Processed entirely in your browser — your image never leaves your device.",
  },
  aboutHeading: {
    vi: "Công cụ tạo favicon này dùng để làm gì?",
    en: "What is this favicon generator for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function FaviconPageContent() {
  return (
    <ToolPageShell slug="favicon-generator" copy={copy}>
      <FaviconTool />
    </ToolPageShell>
  );
}
