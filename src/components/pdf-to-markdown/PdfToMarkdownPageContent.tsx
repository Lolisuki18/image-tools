"use client";

import { Upload, ScanText, Copy, ShieldCheck } from "lucide-react";
import { PdfToMarkdownTool } from "@/components/pdf-to-markdown/PdfToMarkdownToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải PDF lên",
    description: "Tải lên một file PDF có chứa văn bản (không phải bản scan ảnh).",
  },
  {
    icon: ScanText,
    title: "Tự động trích xuất",
    description: "Công cụ đọc văn bản, đoán heading và danh sách, chuyển thành Markdown.",
  },
  {
    icon: Copy,
    title: "Sao chép hoặc tải về",
    description: "Sao chép kết quả hoặc tải về file .md để dùng ngay.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload a PDF that contains real text (not a scanned image).",
  },
  {
    icon: ScanText,
    title: "Automatic extraction",
    description:
      "The tool reads the text, infers headings and lists, and converts it to Markdown.",
  },
  {
    icon: Copy,
    title: "Copy or download",
    description: "Copy the result or download it as a .md file to use right away.",
  },
];

const featuresVi = [
  {
    icon: ScanText,
    title: "Trích văn bản chính xác",
    description:
      "Đọc trực tiếp lớp văn bản có sẵn trong PDF, không cần OCR nếu file không phải bản scan.",
  },
  {
    icon: Copy,
    title: "Đoán heading & danh sách",
    description:
      "Tự động nhận diện tiêu đề (dựa cỡ chữ) và gạch đầu dòng để xuất Markdown có cấu trúc.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Miễn phí, xử lý trên máy bạn",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — file không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: ScanText,
    title: "Accurate text extraction",
    description:
      "Reads the text layer already embedded in the PDF — no OCR needed if the file isn't a scan.",
  },
  {
    icon: Copy,
    title: "Infers headings & lists",
    description:
      "Automatically detects headings (by font size) and bullet points to produce structured Markdown.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Free & On Your Device",
    description:
      "Everything is processed in your browser — your files never leave your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "File PDF của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình trích xuất diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Kết quả có chính xác 100% không?",
    answer:
      "Không. Việc đoán heading/danh sách dựa trên heuristic (cỡ chữ, ký tự đầu dòng) — độ chính xác phụ thuộc vào cấu trúc file gốc. Tài liệu văn bản đơn giản cho kết quả tốt; file nhiều cột, bảng biểu hoặc thiết kế đồ họa phức tạp có thể không chính xác.",
  },
  {
    question: "File PDF của tôi là bản scan ảnh, công cụ có đọc được không?",
    answer:
      'Không — công cụ này chỉ đọc lớp văn bản có sẵn trong PDF. Với PDF dạng ảnh scan, hãy dùng công cụ "OCR PDF" để nhận diện chữ trước.',
  },
  {
    question: "Công cụ có hỗ trợ file PDF có mật khẩu không?",
    answer:
      "Chưa hỗ trợ. Nếu file PDF được bảo vệ bằng mật khẩu, công cụ sẽ báo lỗi. Hãy gỡ mật khẩu bằng công cụ Mật khẩu PDF trước khi tải lên.",
  },
];

const faqsEn = [
  {
    question: "Is my PDF file uploaded to any server?",
    answer:
      "No. The entire extraction process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "Is the result 100% accurate?",
    answer:
      "No. Heading/list detection is heuristic-based (font size, leading characters) — accuracy depends on the original file's structure. Simple text documents give good results; multi-column layouts, tables, or complex graphic designs may come out inaccurate.",
  },
  {
    question: "My PDF is a scanned image — can this tool read it?",
    answer:
      'No — this tool only reads the text layer already embedded in the PDF. For scanned-image PDFs, use the "OCR PDF" tool first to recognize the text.',
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: {
    vi: "Chuyển PDF sang Markdown online miễn phí —",
    en: "Free Online PDF to Markdown —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF chứa văn bản, công cụ tự động trích xuất và chuyển thành Markdown có cấu trúc. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one text-based PDF file and the tool automatically extracts and converts it into structured Markdown. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ PDF sang Markdown này dùng để làm gì?",
    en: "What is this PDF to Markdown tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function PdfToMarkdownPageContent() {
  return (
    <ToolPageShell slug="pdf-to-markdown" copy={copy}>
      <PdfToMarkdownTool />
    </ToolPageShell>
  );
}
