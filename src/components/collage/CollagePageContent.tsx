"use client";

import {
  Upload,
  LayoutGrid,
  Download,
  ShieldCheck,
  Palette,
  ArrowLeftRight,
} from "lucide-react";
import { CollageTool } from "@/components/collage/CollageToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const copy: ToolPageCopy = {
  heroLine1: {
    vi: "Ghép ảnh online miễn phí —",
    en: "Free Online Photo Collage Maker —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Ghép nhiều ảnh thành một ảnh dạng lưới, chỉnh số cột, khoảng cách, bo góc và màu nền. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của bạn.",
    en: "Combine several photos into one grid image; set columns, spacing, rounded corners and background. Processed entirely in your browser — your photos never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ ghép ảnh này dùng để làm gì?",
    en: "What is this collage maker for?",
  },
  steps: {
    vi: [
      {
        icon: Upload,
        title: "Tải ảnh lên",
        description: "Chọn từ 2 đến 12 ảnh (JPG, PNG, WebP, HEIC…).",
      },
      {
        icon: LayoutGrid,
        title: "Chọn bố cục",
        description: "Đổi số cột, tỉ lệ ô, khoảng cách, bo góc, màu nền và thứ tự ảnh.",
      },
      {
        icon: Download,
        title: "Tải ảnh ghép",
        description: "Xuất JPG hoặc PNG chiều rộng 2400px.",
      },
    ],
    en: [
      {
        icon: Upload,
        title: "Upload your photos",
        description: "Pick 2 to 12 images (JPG, PNG, WebP, HEIC…).",
      },
      {
        icon: LayoutGrid,
        title: "Pick a layout",
        description:
          "Change columns, cell ratio, spacing, corners, background and the order.",
      },
      {
        icon: Download,
        title: "Download the collage",
        description: "Export a 2400px-wide JPG or PNG.",
      },
    ],
  },
  features: {
    vi: [
      {
        icon: LayoutGrid,
        title: "Lưới linh hoạt",
        description: "1–4 cột, nhiều tỉ lệ ô; hàng cuối thiếu ảnh được căn giữa.",
      },
      {
        icon: Palette,
        title: "Tùy chỉnh giao diện",
        description: "Khoảng cách, bo góc và màu nền theo ý bạn.",
        color: "amber" as const,
      },
      {
        icon: ShieldCheck,
        title: "Miễn phí, xử lý trên máy bạn",
        description: "Ảnh được xử lý trên trình duyệt — không rời khỏi thiết bị.",
        color: "emerald" as const,
      },
    ],
    en: [
      {
        icon: ArrowLeftRight,
        title: "Flexible grid",
        description:
          "1–4 columns and several cell ratios; an incomplete last row is centered.",
      },
      {
        icon: Palette,
        title: "Customizable look",
        description: "Spacing, rounded corners and background color your way.",
        color: "amber" as const,
      },
      {
        icon: ShieldCheck,
        title: "Free & On Your Device",
        description:
          "Photos are processed in your browser — they never leave your device.",
        color: "emerald" as const,
      },
    ],
  },
  faqs: {
    vi: [
      {
        question: "Ảnh của tôi có được tải lên máy chủ không?",
        answer: "Không. Mọi bước ghép đều diễn ra trên trình duyệt của bạn.",
      },
      {
        question: "Ảnh không đúng tỉ lệ ô thì sao?",
        answer:
          "Mỗi ảnh được cắt theo kiểu 'vừa khung' để lấp đầy ô, phần thừa ở mép bị cắt. Hãy đổi tỉ lệ ô (1:1, 4:3, 3:4, 16:9) cho khớp ảnh nhất.",
      },
      {
        question: "Ghép được tối đa bao nhiêu ảnh và xuất cỡ nào?",
        answer:
          "Tối đa 12 ảnh, xuất chiều rộng 2400 px (chiều cao tự tính theo bố cục) ở dạng JPG hoặc PNG.",
      },
    ],
    en: [
      {
        question: "Are my photos uploaded to a server?",
        answer: "No. Everything happens in your browser.",
      },
      {
        question: "What if a photo doesn't match the cell ratio?",
        answer:
          "Each photo is cropped to fill its cell and the overflow is trimmed. Change the cell ratio (1:1, 4:3, 3:4, 16:9) to fit your photos best.",
      },
      {
        question: "How many photos and what output size?",
        answer:
          "Up to 12 photos, exported 2400 px wide (height follows the layout) as JPG or PNG.",
      },
    ],
  },
};

export default function CollagePageContent() {
  return (
    <ToolPageShell slug="photo-collage" copy={copy}>
      <CollageTool />
    </ToolPageShell>
  );
}
