"use client";

import { Upload, MousePointerClick, Crop, Download, ShieldCheck } from "lucide-react";
import { CropPdfTool } from "@/components/crop-pdf/CropPdfToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải PDF lên",
    description: "Tải lên một file PDF, trang đầu tiên hiện ra để xem trước.",
  },
  {
    icon: MousePointerClick,
    title: "Kéo khung cần giữ",
    description: "Kéo một khung trên ảnh xem trước để chọn vùng muốn giữ lại.",
  },
  {
    icon: Crop,
    title: "Áp dụng cho mọi trang",
    description: "Khung đã chọn được áp dụng ở cùng vị trí tương đối trên mọi trang.",
  },
  {
    icon: Download,
    title: "Tải PDF đã cắt",
    description: "Nhấn nút tải xuống để lưu file kết quả.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload one PDF file; the first page shows as a preview.",
  },
  {
    icon: MousePointerClick,
    title: "Drag the area to keep",
    description: "Drag a box on the preview to select the area you want to keep.",
  },
  {
    icon: Crop,
    title: "Applied to every page",
    description:
      "The selected box is applied at the same relative position on every page.",
  },
  {
    icon: Download,
    title: "Download the cropped PDF",
    description: "Click the download button to save the result file.",
  },
];

const featuresVi = [
  {
    icon: Crop,
    title: "Cắt lề / vùng hiển thị",
    description:
      "Loại bỏ lề trắng thừa hoặc chỉ giữ lại 1 vùng nội dung cụ thể trên mọi trang.",
  },
  {
    icon: MousePointerClick,
    title: "Chọn khung trực quan",
    description: "Kéo-thả trực tiếp trên ảnh xem trước, không cần nhập số liệu thủ công.",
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
    icon: Crop,
    title: "Trim margins / visible area",
    description:
      "Remove excess white margins or keep only a specific content area on every page.",
  },
  {
    icon: MousePointerClick,
    title: "Visual box selection",
    description: "Drag directly on the preview — no manual numeric input needed.",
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
      "Không. Toàn bộ quá trình cắt trang diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: '"Cắt trang" ở đây có xóa nội dung gốc không?',
    answer:
      "Không. Công cụ chỉ thu hẹp vùng hiển thị/in ấn (CropBox theo chuẩn PDF) — nội dung gốc bên ngoài khung vẫn còn trong file, chỉ không hiển thị/in ra mặc định.",
  },
  {
    question: "Nếu các trang trong file có kích thước khác nhau thì sao?",
    answer:
      "Khung bạn chọn được tính theo TỶ LỆ so với trang xem trước, nên vẫn áp dụng đúng vị trí tương đối dù các trang có kích thước khác nhau.",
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
      "No. The entire cropping process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: 'Does "crop" here delete the original content?',
    answer:
      "No. The tool only shrinks the visible/printable area (a standard PDF CropBox) — the original content outside the box remains in the file, it just isn't shown/printed by default.",
  },
  {
    question: "What if the pages in my file have different sizes?",
    answer:
      "The box you draw is stored as a FRACTION of the preview page, so it's applied at the same relative position even if pages have different sizes.",
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: { vi: "Cắt trang PDF online miễn phí —", en: "Free Online PDF Cropper —" },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF, kéo khung để chọn vùng muốn giữ lại, rồi tải về file đã cắt lề. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one PDF file, drag a box to pick the area to keep, then download the cropped result. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ cắt trang PDF này dùng để làm gì?",
    en: "What is this PDF cropper tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function CropPdfPageContent() {
  return (
    <ToolPageShell slug="crop-pdf" copy={copy}>
      <CropPdfTool />
    </ToolPageShell>
  );
}
