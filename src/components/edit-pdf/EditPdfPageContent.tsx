"use client";

import { Upload, TextCursorInput, Download, Languages, ShieldCheck } from "lucide-react";
import { EditPdfTool } from "@/components/edit-pdf/EditPdfToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const copy: ToolPageCopy = {
  heroLine1: { vi: "Điền form & ghi chữ lên PDF —", en: "Fill Forms & Type on PDFs —" },
  heroLine2: { vi: "không cần in ra giấy", en: "No Printing Needed" },
  subtitle: {
    vi: "Điền thẳng vào các ô của form PDF, hoặc bấm vào chỗ bất kỳ để gõ chữ. Hỗ trợ đầy đủ tiếng Việt, xử lý hoàn toàn trên trình duyệt.",
    en: "Fill in PDF form fields directly, or click anywhere on the page to type. Processed entirely in your browser.",
  },
  aboutHeading: {
    vi: "Công cụ điền PDF này dùng để làm gì?",
    en: "What is this PDF filling tool for?",
  },
  steps: {
    vi: [
      {
        icon: Upload,
        title: "Tải PDF lên",
        description: "Chọn file PDF cần điền, có form sẵn hay chỉ là bản scan đều được.",
      },
      {
        icon: TextCursorInput,
        title: "Điền và gõ chữ",
        description:
          "Điền vào ô màu xanh, hoặc bấm chỗ trống để thêm chữ, chỉnh cỡ và màu.",
      },
      {
        icon: Download,
        title: "Tải về",
        description: "Bấm nút tải để lưu file PDF đã điền.",
      },
    ],
    en: [
      {
        icon: Upload,
        title: "Upload your PDF",
        description: "Pick the PDF to fill in, whether it has a form or is just a scan.",
      },
      {
        icon: TextCursorInput,
        title: "Fill in and type",
        description:
          "Fill the blue fields, or click an empty spot to add text and set its size and color.",
      },
      {
        icon: Download,
        title: "Download",
        description: "Click the download button to save the filled PDF.",
      },
    ],
  },
  features: {
    vi: [
      {
        icon: TextCursorInput,
        title: "Điền form có sẵn",
        description: "Nhận ra ô chữ, ô đánh dấu, danh sách chọn và nút chọn trong file.",
      },
      {
        icon: Languages,
        title: "Gõ được tiếng Việt",
        description: "Chữ có dấu hiển thị đúng trên mọi trình đọc PDF.",
      },
      {
        icon: ShieldCheck,
        title: "Riêng tư",
        description: "Hồ sơ của bạn không rời khỏi thiết bị.",
      },
    ],
    en: [
      {
        icon: TextCursorInput,
        title: "Fill existing forms",
        description: "Recognizes text fields, checkboxes, dropdowns, and radio buttons.",
      },
      {
        icon: Languages,
        title: "Accented text works",
        description:
          "Vietnamese and other accented Latin text displays correctly in any PDF reader.",
      },
      {
        icon: ShieldCheck,
        title: "Private",
        description: "Your documents never leave your device.",
      },
    ],
  },
  faqs: {
    vi: [
      {
        question: "File của tôi có bị tải lên máy chủ không?",
        answer:
          "Không. File chỉ được mở và xử lý trong trình duyệt của bạn, không gửi lên máy chủ nào.",
      },
      {
        question: "File PDF scan không có form thì điền được không?",
        answer:
          "Được. Bấm vào vị trí cần điền trên trang rồi gõ chữ, sau đó kéo tay cầm để chỉnh cho khớp dòng kẻ.",
      },
      {
        question: "Có sửa được chữ có sẵn trong PDF không?",
        answer:
          "Không. Công cụ chỉ thêm chữ mới và điền form, không sửa nội dung gốc của file.",
      },
    ],
    en: [
      {
        question: "Are my files uploaded to a server?",
        answer:
          "No. The file is only opened and processed in your browser; nothing is sent to a server.",
      },
      {
        question: "Can I fill in a scanned PDF without a form?",
        answer:
          "Yes. Click where you want to type, then drag the handle to line the text up.",
      },
      {
        question: "Can I edit text that is already in the PDF?",
        answer:
          "No. The tool adds new text and fills in forms; it doesn't change the original content.",
      },
    ],
  },
};

export default function EditPdfPageContent() {
  return (
    <ToolPageShell slug="edit-pdf" copy={copy}>
      <EditPdfTool />
    </ToolPageShell>
  );
}
