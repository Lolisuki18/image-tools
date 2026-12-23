"use client";

import {
  Crop,
  Palette,
  Download,
  CircleUserRound,
  PaintBucket,
  ShieldCheck,
} from "lucide-react";
import { AvatarCropTool } from "@/components/avatar-crop/AvatarCropToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Crop,
    title: "Chọn vùng vuông",
    description:
      "Tải ảnh lên và kéo khung vuông tới vùng bạn muốn giữ lại (thường là khuôn mặt).",
  },
  {
    icon: Palette,
    title: "Chọn màu nền & viền",
    description: "Chọn màu nền pastel (hoặc để trong suốt) và bật/tắt viền trắng.",
  },
  {
    icon: CircleUserRound,
    title: "Chọn kích thước",
    description: 'Chọn kích thước xuất ra rồi bấm "Tạo ảnh đại diện tròn".',
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Tải ảnh PNG kết quả về máy, dùng ngay làm ảnh đại diện.",
  },
];

const stepsEn = [
  {
    icon: Crop,
    title: "Select a square area",
    description:
      "Upload your image and drag the square frame to the area you want to keep (usually the face).",
  },
  {
    icon: Palette,
    title: "Choose background & border",
    description:
      "Pick a pastel background (or leave it transparent) and toggle the white border.",
  },
  {
    icon: CircleUserRound,
    title: "Choose a size",
    description: 'Pick the output size, then click "Create circle avatar".',
  },
  {
    icon: Download,
    title: "Download the result",
    description: "Download the resulting PNG and use it right away as your avatar.",
  },
];

const featuresVi = [
  {
    icon: CircleUserRound,
    title: "Tự chọn vùng, không đoán mò",
    description:
      "Bạn tự tay kéo khung vuông tới đúng khuôn mặt muốn giữ lại, thay vì để tool tự crop giữa ảnh có thể sai vị trí.",
  },
  {
    icon: PaintBucket,
    title: "Nền pastel & viền tùy chọn",
    description:
      "Bộ màu nền pastel và viền trắng có sẵn — hoặc để nền trong suốt, xuất PNG dùng được trên mọi nền tảng.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Miễn phí, xử lý trên máy bạn",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị, không giới hạn lượt dùng.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: CircleUserRound,
    title: "You pick the area, no guessing",
    description:
      "You drag the square frame to exactly the face you want, instead of letting the tool auto-crop the center, which can miss the mark.",
  },
  {
    icon: PaintBucket,
    title: "Pastel backgrounds & optional border",
    description:
      "A ready-made set of pastel backgrounds and a white border — or leave it transparent, exporting a PNG that works on any platform.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Free & On Your Device",
    description:
      "Everything is processed in your browser — your image never leaves your device, with unlimited use.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình chọn vùng vuông và bo tròn diễn ra ngay trên trình duyệt của bạn (client-side), ảnh không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Vì sao phải chọn vùng vuông trước khi bo tròn?",
    answer:
      "Ảnh đại diện tròn cần phần nội dung có tỷ lệ 1:1 mới không bị méo khi cắt thành hình tròn — bước chọn vùng vuông giúp bạn tự tay chọn đúng phần khuôn mặt/chi tiết muốn giữ lại, thay vì tool tự động crop giữa ảnh có thể sai vị trí.",
  },
  {
    question: "Không chọn màu nền thì ảnh xuất ra sẽ như thế nào?",
    answer:
      "Ảnh sẽ là file PNG có nền trong suốt xung quanh vòng tròn, phù hợp để dùng làm ảnh đại diện trên nền bất kỳ (Facebook, Zalo, Discord...).",
  },
  {
    question: "Tôi có thể chỉnh kích thước hoặc màu viền tùy ý không?",
    answer:
      "Hiện tại công cụ cung cấp một bộ màu nền pastel và bật/tắt viền trắng có sẵn để giữ giao diện đơn giản, chưa hỗ trợ tùy chỉnh độ dày/màu viền chi tiết.",
  },
  {
    question: "Ảnh xuất ra có bị giảm chất lượng không?",
    answer:
      "Không đáng kể — ảnh được mã hóa lại dạng PNG (không nén mất dữ liệu) ở kích thước bạn chọn, và công cụ không bao giờ phóng to ảnh vượt quá kích thước gốc đã cắt.",
  },
  {
    question: "Tôi có thể dùng ảnh JPG hoặc WebP làm ảnh đại diện không?",
    answer:
      "Có, bạn tải lên JPG, PNG hoặc WebP đều được — ảnh kết quả luôn xuất ra dạng PNG để giữ được nền trong suốt của vòng tròn.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire square-selection and rounding process happens right in your browser (client-side); your image is never sent to any server.",
  },
  {
    question: "Why select a square area before rounding?",
    answer:
      "A circle avatar needs a 1:1 content ratio to avoid distortion when cropped into a circle — the square-selection step lets you pick exactly the face/detail you want, instead of the tool auto-cropping the center, which might miss.",
  },
  {
    question: "What if I don't pick a background color?",
    answer:
      "The result will be a PNG with a transparent background around the circle, ready to use as an avatar on any platform (Facebook, Zalo, Discord...).",
  },
  {
    question: "Can I freely customize the border size or color?",
    answer:
      "Currently the tool offers a set of pastel backgrounds and a white border toggle to keep the interface simple — detailed border thickness/color customization isn't supported yet.",
  },
  {
    question: "Does the output lose quality?",
    answer:
      "Not noticeably — the image is re-encoded as PNG (lossless) at your chosen size, and the tool never enlarges beyond the original cropped size.",
  },
  {
    question: "Can I use a JPG or WebP as my avatar source?",
    answer:
      "Yes, you can upload JPG, PNG, or WebP — the result is always exported as PNG to preserve the circle's transparency.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: { vi: "Cắt ảnh đại diện tròn —", en: "Circle Avatar Cropper —" },
  heroLine2: { vi: "có màu nền & viền đẹp", en: "With Background & Border" },
  subtitle: {
    vi: "Chọn vùng vuông rồi bo tròn tự động, thêm màu nền pastel hoặc viền quanh ảnh — làm ảnh đại diện chuyên nghiệp cho CV, mạng xã hội chỉ trong vài giây. Xử lý hoàn toàn trên trình duyệt, không upload lên server.",
    en: "Select a square area and it's auto-rounded, add a pastel background or border — create a professional avatar for your CV or social media in seconds. Processed entirely in your browser, no upload to a server.",
  },
  aboutHeading: {
    vi: "Công cụ cắt ảnh đại diện tròn này dùng để làm gì?",
    en: "What is this circle avatar cropper for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function AvatarCropPageContent() {
  return (
    <ToolPageShell slug="crop-circle-avatar" copy={copy}>
      <AvatarCropTool />
    </ToolPageShell>
  );
}
