"use client";

import {
  Upload,
  SquareDashedMousePointer,
  Download,
  EyeOff,
  Files,
  ShieldCheck,
} from "lucide-react";
import { RedactPdfTool } from "@/components/redact-pdf/RedactPdfToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const copy: ToolPageCopy = {
  heroLine1: { vi: "Che thông tin trong PDF —", en: "Redact PDFs —" },
  heroLine2: { vi: "xóa hẳn, không khôi phục được", en: "Gone for Good" },
  subtitle: {
    vi: "Kéo khung lên số CCCD, số tài khoản hay địa chỉ để bôi đen. Nội dung bên dưới bị xóa hẳn khỏi file mới, không chỉ bị che lên trên.",
    en: "Drag boxes over ID numbers, account numbers, or addresses to black them out. The content underneath is removed from the new file, not just covered.",
  },
  aboutHeading: {
    vi: "Công cụ che thông tin PDF này dùng để làm gì?",
    en: "What is this PDF redaction tool for?",
  },
  steps: {
    vi: [
      {
        icon: Upload,
        title: "Tải PDF lên",
        description: "Chọn file có thông tin cần che trước khi gửi đi.",
      },
      {
        icon: SquareDashedMousePointer,
        title: "Kéo khung che",
        description: "Kéo khung lên từng chỗ cần bôi đen, ở bất kỳ trang nào.",
      },
      {
        icon: Download,
        title: "Tải về",
        description: "Lưu file mới, nội dung bị che không còn trong đó.",
      },
    ],
    en: [
      {
        icon: Upload,
        title: "Upload your PDF",
        description: "Pick the file with details to hide before you share it.",
      },
      {
        icon: SquareDashedMousePointer,
        title: "Draw boxes",
        description: "Drag a box over each area to black out, on any page.",
      },
      {
        icon: Download,
        title: "Download",
        description: "Save the new file; the hidden content is no longer in it.",
      },
    ],
  },
  features: {
    vi: [
      {
        icon: EyeOff,
        title: "Xóa thật, không chỉ che",
        description:
          "File mới được dựng từ ảnh của từng trang nên không còn chữ ẩn, form hay link cũ.",
      },
      {
        icon: Files,
        title: "Mọi trang trong một lần",
        description: "Che ở nhiều trang rồi xuất một lần, có hoàn tác khi kéo nhầm.",
      },
      {
        icon: ShieldCheck,
        title: "Riêng tư",
        description: "File không rời khỏi thiết bị của bạn.",
      },
    ],
    en: [
      {
        icon: EyeOff,
        title: "Truly removed",
        description:
          "The new file is rebuilt from page images, so no hidden text, form data, or links remain.",
      },
      {
        icon: Files,
        title: "All pages at once",
        description: "Redact several pages and export once, with undo for mistakes.",
      },
      {
        icon: ShieldCheck,
        title: "Private",
        description: "Your file never leaves your device.",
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
        question: "Người nhận có xem lại được phần đã che không?",
        answer:
          "Không. Trang được vẽ lại thành ảnh sau khi bôi đen, phần bên dưới không còn trong file. Hãy xem lại file trước khi gửi để chắc rằng khung đã phủ kín chỗ cần che.",
      },
      {
        question: "Vì sao không chọn được chữ trong file mới?",
        answer:
          "Vì cả file đã thành ảnh để bảo đảm không sót dữ liệu ẩn. Bạn có thể dùng OCR PDF để tạo lại lớp chữ cho phần còn nhìn thấy.",
      },
    ],
    en: [
      {
        question: "Are my files uploaded to a server?",
        answer:
          "No. The file is only opened and processed in your browser; nothing is sent to a server.",
      },
      {
        question: "Can the recipient recover what I hid?",
        answer:
          "No. Pages are redrawn as images after the black boxes are applied, so what was underneath isn't in the file. Review the file before sending to make sure each box fully covers its target.",
      },
      {
        question: "Why can't I select text in the new file?",
        answer:
          "The whole file becomes images so no hidden data is left behind. You can run OCR PDF to add a text layer for whatever is still visible.",
      },
    ],
  },
};

export default function RedactPdfPageContent() {
  return (
    <ToolPageShell slug="redact-pdf" copy={copy}>
      <RedactPdfTool />
    </ToolPageShell>
  );
}
