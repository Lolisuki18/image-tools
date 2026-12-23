"use client";

import { Camera, Scan, Download, Sparkles, Files, ShieldCheck } from "lucide-react";
import { ScanDocumentTool } from "@/components/scan-document/ScanDocumentToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const copy: ToolPageCopy = {
  heroLine1: { vi: "Quét giấy tờ thành PDF —", en: "Scan Documents to PDF —" },
  heroLine2: { vi: "bằng camera điện thoại", en: "With Your Phone Camera" },
  subtitle: {
    vi: "Chụp hoặc chọn ảnh giấy tờ. Công cụ tự tìm mép giấy, nắn thẳng, khử bóng cho rõ chữ rồi gộp thành một file PDF.",
    en: "Take or choose photos of your documents. The tool finds the paper edges, straightens the page, clears shadows, and combines everything into one PDF.",
  },
  aboutHeading: {
    vi: "Công cụ quét giấy tờ này dùng để làm gì?",
    en: "What is this document scanner for?",
  },
  steps: {
    vi: [
      {
        icon: Camera,
        title: "Chụp giấy tờ",
        description: "Đặt giấy trên mặt bàn tối màu, đủ sáng, chụp thấy cả bốn góc.",
      },
      {
        icon: Scan,
        title: "Chỉnh bốn góc",
        description: "Khung thường tự khớp với tờ giấy. Kéo từng góc nếu cần.",
      },
      {
        icon: Download,
        title: "Tải PDF",
        description: "Sắp xếp các trang, chọn kiểu ảnh rồi tải về một file.",
      },
    ],
    en: [
      {
        icon: Camera,
        title: "Photograph the page",
        description:
          "Lay it on a dark surface in good light, with all four corners visible.",
      },
      {
        icon: Scan,
        title: "Check the corners",
        description: "The outline usually fits on its own. Drag any corner if needed.",
      },
      {
        icon: Download,
        title: "Download the PDF",
        description: "Arrange the pages, pick a look, and save a single file.",
      },
    ],
  },
  features: {
    vi: [
      {
        icon: Sparkles,
        title: "Nắn thẳng, rõ chữ",
        description: "Sửa méo do chụp nghiêng, xóa bóng và nền xám.",
      },
      {
        icon: Files,
        title: "Nhiều trang một file",
        description: "Thêm, xoay, đổi thứ tự hoặc bỏ từng trang trước khi xuất.",
      },
      {
        icon: ShieldCheck,
        title: "Riêng tư",
        description: "Ảnh giấy tờ không rời khỏi thiết bị của bạn.",
      },
    ],
    en: [
      {
        icon: Sparkles,
        title: "Straight and readable",
        description: "Fixes angled shots and clears shadows and gray backgrounds.",
      },
      {
        icon: Files,
        title: "Many pages, one file",
        description: "Add, rotate, reorder, or remove pages before exporting.",
      },
      {
        icon: ShieldCheck,
        title: "Private",
        description: "Your document photos never leave your device.",
      },
    ],
  },
  faqs: {
    vi: [
      {
        question: "Ảnh giấy tờ có bị tải lên máy chủ không?",
        answer:
          "Không. Việc tìm mép giấy, nắn thẳng và tạo PDF đều chạy trong trình duyệt của bạn.",
      },
      {
        question: "Vì sao công cụ không tự nhận ra tờ giấy?",
        answer:
          "Giấy trắng đặt trên nền sáng rất khó phân biệt. Hãy chụp trên nền tối hơn, hoặc kéo bốn góc bằng tay.",
      },
      {
        question: "Có tìm kiếm được chữ trong file PDF không?",
        answer:
          "Có. Hãy bật “Nhận dạng chữ” trước khi tải PDF. Chữ in rõ nét được đọc khá tốt, còn chữ viết tay thường bị đọc sai.",
      },
    ],
    en: [
      {
        question: "Are my photos uploaded to a server?",
        answer:
          "No. Edge detection, straightening, and PDF creation all run in your browser.",
      },
      {
        question: "Why wasn't my page detected?",
        answer:
          "White paper on a light surface is hard to tell apart. Shoot on a darker surface, or drag the four corners yourself.",
      },
      {
        question: "Can I search the text in the PDF?",
        answer:
          "Yes. Turn on “Recognize text” before downloading. Clear printed text, best in Vietnamese or English, is read fairly well; handwriting often isn't.",
      },
    ],
  },
};

export default function ScanDocumentPageContent() {
  return (
    <ToolPageShell slug="scan-document" copy={copy}>
      <ScanDocumentTool />
    </ToolPageShell>
  );
}
