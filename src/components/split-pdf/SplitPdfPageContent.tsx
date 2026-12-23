"use client";

import {
  Upload,
  MousePointerClick,
  Scissors,
  Download,
  FileStack,
  ShieldCheck,
} from "lucide-react";
import { SplitPdfTool } from "@/components/split-pdf/SplitPdfToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải PDF lên",
    description:
      "Tải lên một file PDF, mỗi trang hiện thành ảnh thu nhỏ, mặc định chọn hết.",
  },
  {
    icon: MousePointerClick,
    title: "Chọn trang cần tách",
    description:
      "Bấm vào từng trang để chọn/bỏ chọn, hoặc dùng nút Chọn tất cả / Bỏ chọn hết.",
  },
  {
    icon: Scissors,
    title: "Chọn cách tách",
    description:
      "Gộp các trang đã chọn thành 1 file, hoặc tách mỗi trang thành 1 file riêng.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Nhận về 1 file PDF hoặc file .zip chứa nhiều file PDF.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description:
      "Upload one PDF file; each page shows as a thumbnail, all selected by default.",
  },
  {
    icon: MousePointerClick,
    title: "Choose the pages",
    description:
      "Click each page to select/deselect it, or use Select all / Deselect all.",
  },
  {
    icon: Scissors,
    title: "Pick a split mode",
    description:
      "Merge the selected pages into one file, or split each page into its own file.",
  },
  {
    icon: Download,
    title: "Download the result",
    description: "Get back a single PDF, or a .zip containing multiple PDF files.",
  },
];

const featuresVi = [
  {
    icon: FileStack,
    title: "Gộp trang đã chọn thành 1 file",
    description: "Chọn đúng những trang bạn cần, gộp lại thành 1 PDF mới gọn gàng.",
  },
  {
    icon: Scissors,
    title: "Tách mỗi trang thành 1 file",
    description: "Tách nhanh mọi trang thành các file PDF riêng biệt, tải về dạng .zip.",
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
    icon: FileStack,
    title: "Merge selected pages into one file",
    description: "Pick exactly the pages you need and combine them into a clean new PDF.",
  },
  {
    icon: Scissors,
    title: "Split every page into its own file",
    description:
      "Quickly split every page into separate PDF files, downloaded as a .zip.",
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
      "Không. Toàn bộ quá trình tách trang diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Khác biệt giữa 2 nút tải kết quả là gì?",
    answer:
      '"Gộp các trang đã chọn thành 1 file" tạo ra đúng 1 file PDF chứa các trang bạn chọn, giữ nguyên thứ tự. "Tách mỗi trang thành 1 file" tạo ra N file PDF riêng biệt (mỗi file 1 trang), nén chung vào 1 file .zip nếu bạn chọn từ 2 trang trở lên.',
  },
  {
    question: "Công cụ có hỗ trợ file PDF có mật khẩu không?",
    answer:
      "Chưa hỗ trợ. Nếu file PDF được bảo vệ bằng mật khẩu, công cụ sẽ báo lỗi. Hãy gỡ mật khẩu bằng công cụ Mật khẩu PDF trước khi tải lên.",
  },
  {
    question: "Có giới hạn số trang hay dung lượng file không?",
    answer: "Có, để đảm bảo trình duyệt xử lý mượt: tối đa 50MB và 200 trang mỗi file.",
  },
];

const faqsEn = [
  {
    question: "Is my PDF file uploaded to any server?",
    answer:
      "No. The entire splitting process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "What's the difference between the two download buttons?",
    answer:
      '"Merge selection into 1 PDF" produces exactly one PDF containing the pages you picked, in their original order. "Split into separate files" produces N individual PDF files (1 page each), zipped together if you selected 2 or more pages.',
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
  {
    question: "Is there a limit on page count or file size?",
    answer:
      "Yes, to keep the browser running smoothly: up to 50MB and 200 pages per file.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: { vi: "Tách trang PDF online miễn phí —", en: "Free Online PDF Splitter —" },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF, chọn trang cần giữ lại, rồi gộp thành 1 file mới hoặc tách mỗi trang thành file riêng. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one PDF file, choose the pages you want, then merge them into a new file or split each page into its own file. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ tách trang PDF này dùng để làm gì?",
    en: "What is this PDF splitter tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function SplitPdfPageContent() {
  return (
    <ToolPageShell slug="split-pdf" copy={copy}>
      <SplitPdfTool />
    </ToolPageShell>
  );
}
