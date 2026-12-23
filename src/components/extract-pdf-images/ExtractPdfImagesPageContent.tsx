"use client";

import { Upload, ListChecks, Download, ShieldCheck, ImageDown, Gem } from "lucide-react";
import { ExtractPdfImagesTool } from "@/components/extract-pdf-images/ExtractPdfImagesToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const copy: ToolPageCopy = {
  heroLine1: { vi: "Trích ảnh từ PDF online —", en: "Extract Images from PDF Online —" },
  heroLine2: { vi: "giữ nguyên chất lượng gốc", en: "Original Quality Preserved" },
  subtitle: {
    vi: "Lấy lại các ảnh JPEG nhúng trong file PDF đúng như bản gốc, không giảm chất lượng. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Pull the JPEG images embedded in a PDF out exactly as they were stored, with no quality loss. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ trích ảnh PDF này dùng để làm gì?",
    en: "What is this PDF image extractor for?",
  },
  steps: {
    vi: [
      {
        icon: Upload,
        title: "Tải PDF lên",
        description: "Chọn file PDF có chứa ảnh (tối đa 100 MB).",
      },
      {
        icon: ListChecks,
        title: "Xem các ảnh tìm thấy",
        description: "Ảnh lớn nhất nằm đầu; ảnh icon nhỏ được ẩn mặc định.",
      },
      { icon: Download, title: "Tải về", description: "Tải từng ảnh hoặc cả gói .zip." },
    ],
    en: [
      {
        icon: Upload,
        title: "Upload your PDF",
        description: "Pick a PDF that contains images (up to 100 MB).",
      },
      {
        icon: ListChecks,
        title: "Review the images found",
        description: "Largest first; tiny icons are hidden by default.",
      },
      {
        icon: Download,
        title: "Download",
        description: "Save images one by one or as a .zip.",
      },
    ],
  },
  features: {
    vi: [
      {
        icon: Gem,
        title: "Không giảm chất lượng",
        description: "Lấy nguyên byte ảnh JPEG gốc, không giải mã lại.",
      },
      {
        icon: ImageDown,
        title: "Tải riêng hoặc cả gói",
        description: "Chọn từng ảnh hoặc tải toàn bộ bằng một file .zip.",
        color: "amber" as const,
      },
      {
        icon: ShieldCheck,
        title: "Miễn phí, xử lý trên máy bạn",
        description: "Mọi bước chạy trên trình duyệt — file không rời khỏi thiết bị.",
        color: "emerald" as const,
      },
    ],
    en: [
      {
        icon: Gem,
        title: "No quality loss",
        description: "Takes the original JPEG bytes without re-encoding.",
      },
      {
        icon: ImageDown,
        title: "One by one or all at once",
        description: "Pick individual images or grab everything as a .zip.",
        color: "amber" as const,
      },
      {
        icon: ShieldCheck,
        title: "Free & On Your Device",
        description: "Everything runs in your browser — files never leave your device.",
        color: "emerald" as const,
      },
    ],
  },
  faqs: {
    vi: [
      {
        question: "File PDF của tôi có được tải lên máy chủ không?",
        answer:
          "Không. Việc đọc PDF và trích ảnh diễn ra hoàn toàn trên trình duyệt của bạn.",
      },
      {
        question: "Vì sao công cụ không thấy ảnh nào dù PDF có hình?",
        answer:
          "Công cụ hiện chỉ trích ảnh JPEG. PDF tạo từ ảnh chụp/scan thường dùng JPEG nên lấy được; còn hình vector (biểu đồ, logo vẽ bằng đường nét), ảnh PNG hoặc scan nén JBIG2/CCITT không phải ảnh JPEG nên chưa trích được — công cụ sẽ cho biết còn bao nhiêu ảnh bị bỏ qua.",
      },
      {
        question: "Ảnh trích ra có giống hệt ảnh gốc trong PDF không?",
        answer:
          "Có. Đây là dữ liệu JPEG gốc được lấy ra nguyên vẹn, không giải mã hay nén lại. Nếu muốn ảnh của cả trang (kể cả chữ), hãy dùng công cụ 'PDF sang ảnh'.",
      },
    ],
    en: [
      {
        question: "Is my PDF uploaded to a server?",
        answer:
          "No. Reading the PDF and extracting images happens entirely in your browser.",
      },
      {
        question: "Why does it find no images even though my PDF has pictures?",
        answer:
          "Only JPEG images are supported for now. PDFs made from photos/scans usually use JPEG, so they work; vector graphics (charts, line-art logos), PNG images, and JBIG2/CCITT scans aren't JPEG and can't be extracted yet — the tool tells you how many images were skipped.",
      },
      {
        question: "Are the extracted images identical to the ones in the PDF?",
        answer:
          "Yes. The original JPEG data is taken out intact, without decoding or recompressing. If you want a picture of the whole page (text included), use the 'PDF to Images' tool instead.",
      },
    ],
  },
};

export default function ExtractPdfImagesPageContent() {
  return (
    <ToolPageShell slug="extract-pdf-images" copy={copy}>
      <ExtractPdfImagesTool />
    </ToolPageShell>
  );
}
