"use client";

import { Upload, Settings2, Stamp, Download, ShieldCheck } from "lucide-react";
import { WatermarkPdfTool } from "@/components/watermark-pdf/WatermarkPdfToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải PDF lên",
    description: "Tải lên một file PDF cần đóng dấu.",
  },
  {
    icon: Settings2,
    title: "Tùy chỉnh watermark",
    description: "Chọn chữ hoặc logo, vị trí, độ mờ và kích thước.",
  },
  {
    icon: Download,
    title: "Tải PDF đã đóng dấu",
    description: "Nhấn nút tải xuống để lưu file kết quả.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload one PDF file you want to watermark.",
  },
  {
    icon: Settings2,
    title: "Customize the watermark",
    description: "Choose text or a logo, position, opacity, and size.",
  },
  {
    icon: Download,
    title: "Download the watermarked PDF",
    description: "Click the download button to save the result file.",
  },
];

const featuresVi = [
  {
    icon: Stamp,
    title: "Chữ hoặc logo ảnh",
    description: "Đóng dấu bản quyền dạng văn bản, hoặc logo PNG/JPEG của riêng bạn.",
  },
  {
    icon: Settings2,
    title: "Tùy chỉnh vị trí & độ mờ",
    description: "9 vị trí đặt watermark, chỉnh độ mờ và kích thước theo ý muốn.",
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
    icon: Stamp,
    title: "Text or logo image",
    description: "Add a text copyright stamp, or your own PNG/JPEG logo.",
  },
  {
    icon: Settings2,
    title: "Customize position & opacity",
    description: "9 watermark positions, with adjustable opacity and size.",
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
      "Không. Toàn bộ quá trình đóng dấu diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Watermark có được áp dụng cho mọi trang không?",
    answer:
      "Có, watermark được đóng lên tất cả các trang trong file, ở cùng vị trí tương đối.",
  },
  {
    question: "Tôi có thể dùng logo định dạng WebP không?",
    answer:
      "Chưa hỗ trợ — vui lòng dùng ảnh PNG (khuyến nghị nếu cần nền trong suốt) hoặc JPEG.",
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
      "No. The entire watermarking process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "Is the watermark applied to every page?",
    answer:
      "Yes, the watermark is stamped on every page in the file, at the same relative position.",
  },
  {
    question: "Can I use a WebP logo?",
    answer:
      "Not yet — please use a PNG image (recommended if you need a transparent background) or JPEG.",
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: {
    vi: "Đóng dấu watermark PDF online miễn phí —",
    en: "Free Online PDF Watermark —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF, đóng dấu chữ hoặc logo mờ lên mọi trang, rồi tải về file kết quả. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one PDF file, stamp text or a logo watermark on every page, then download the result. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ đóng dấu watermark PDF này dùng để làm gì?",
    en: "What is this PDF watermark tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function WatermarkPdfPageContent() {
  return (
    <ToolPageShell slug="watermark-pdf" copy={copy}>
      <WatermarkPdfTool />
    </ToolPageShell>
  );
}
