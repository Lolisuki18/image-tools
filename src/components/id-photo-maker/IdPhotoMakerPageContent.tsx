"use client";

import { Upload, Crop, Printer, Palette, Ruler, ShieldCheck } from "lucide-react";
import { IdPhotoMakerTool } from "@/components/id-photo-maker/IdPhotoMakerToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const copy: ToolPageCopy = {
  heroLine1: { vi: "Tạo ảnh thẻ 3×4, 4×6 —", en: "Make ID Photos —" },
  heroLine2: { vi: "nền trắng, nền xanh", en: "White or Blue Background" },
  subtitle: {
    vi: "Tải ảnh chụp thường lên, AI tự tách nền và thay bằng nền trắng hoặc xanh, khung ảnh tự căn theo khuôn mặt. Bạn chỉ cần xem lại rồi tải ảnh đúng khổ hoặc tờ in xếp sẵn nhiều ảnh.",
    en: "Upload a regular photo and AI replaces the background with white or blue while the frame lines up with your face. Check it, then download the photo at the exact size or a ready-to-print sheet.",
  },
  aboutHeading: {
    vi: "Công cụ tạo ảnh thẻ này dùng để làm gì?",
    en: "What is this ID photo tool for?",
  },
  steps: {
    vi: [
      {
        icon: Upload,
        title: "Tải ảnh chân dung",
        description: "Nên chọn ảnh chụp thẳng mặt, đủ sáng, thấy rõ hai vai.",
      },
      {
        icon: Crop,
        title: "Căn khung & chọn nền",
        description:
          "Chọn khổ ảnh, màu nền, rồi kéo khung cho khuôn mặt vừa hình bầu dục.",
      },
      {
        icon: Printer,
        title: "Tải về hoặc in",
        description: "Tải một ảnh JPG để nộp online, hoặc tờ in PDF xếp sẵn nhiều ảnh.",
      },
    ],
    en: [
      {
        icon: Upload,
        title: "Upload a portrait",
        description: "Pick a well-lit, front-facing photo that shows both shoulders.",
      },
      {
        icon: Crop,
        title: "Frame it and pick a background",
        description:
          "Choose the size and background color, then fit the face inside the oval.",
      },
      {
        icon: Printer,
        title: "Download or print",
        description: "Get one JPG for online forms, or a PDF sheet with several photos.",
      },
    ],
  },
  features: {
    vi: [
      {
        icon: Palette,
        title: "Tự đổi nền",
        description: "Tách nền bằng AI, chọn trắng, xanh hoặc màu bất kỳ.",
      },
      {
        icon: Ruler,
        title: "Đúng khổ khi in",
        description: "Ảnh 600 dpi và tờ in PDF theo đúng kích thước thật.",
      },
      {
        icon: ShieldCheck,
        title: "Riêng tư",
        description: "Ảnh chân dung không rời khỏi thiết bị của bạn.",
      },
    ],
    en: [
      {
        icon: Palette,
        title: "Automatic background",
        description: "AI removes the background; choose white, blue, or any color.",
      },
      {
        icon: Ruler,
        title: "Exact print size",
        description: "600 dpi photos and PDF sheets at true physical size.",
      },
      {
        icon: ShieldCheck,
        title: "Private",
        description: "Your portrait never leaves your device.",
      },
    ],
  },
  faqs: {
    vi: [
      {
        question: "Ảnh của tôi có bị tải lên máy chủ không?",
        answer: "Không. AI tách nền chạy ngay trong trình duyệt, ảnh không gửi đi đâu.",
      },
      {
        question: "In thế nào để ảnh ra đúng khổ?",
        answer:
          "Tải tờ in PDF, chọn đúng loại giấy và đặt tỉ lệ in 100% (Actual size), không chọn “Fit to page”.",
      },
      {
        question: "Ảnh có chắc được chấp nhận khi làm hộ chiếu, visa không?",
        answer:
          "Công cụ lo khổ ảnh và màu nền. Mỗi nơi có quy định riêng về tỉ lệ khuôn mặt, biểu cảm, trang phục, bạn nên xem lại yêu cầu của nơi nhận.",
      },
    ],
    en: [
      {
        question: "Is my photo uploaded to a server?",
        answer:
          "No. The background-removal AI runs in your browser and the photo isn't sent anywhere.",
      },
      {
        question: "How do I print at the right size?",
        answer:
          "Download the PDF sheet, use the matching paper, and print at 100% (Actual size), not “Fit to page”.",
      },
      {
        question: "Will the photo be accepted for a passport or visa?",
        answer:
          "The tool handles size and background color. Rules on face proportions, expression, and clothing vary, so check the requirements of the office you're applying to.",
      },
    ],
  },
};

export default function IdPhotoMakerPageContent() {
  return (
    <ToolPageShell slug="id-photo-maker" copy={copy}>
      <IdPhotoMakerTool />
    </ToolPageShell>
  );
}
