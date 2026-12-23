"use client";

import { Upload, PenTool, Settings2, Download, ShieldCheck } from "lucide-react";
import { SignPdfTool } from "@/components/sign-pdf/SignPdfToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  { icon: Upload, title: "Tải PDF lên", description: "Tải lên một file PDF cần ký." },
  {
    icon: PenTool,
    title: "Vẽ hoặc tải ảnh chữ ký",
    description: "Ký trực tiếp bằng chuột/cảm ứng, hoặc tải lên ảnh chữ ký có sẵn.",
  },
  {
    icon: Settings2,
    title: "Chọn vị trí & trang",
    description:
      "Kéo chữ ký tới đúng chỗ, kéo góc để đổi cỡ và chọn trang cần ký (mặc định trang cuối).",
  },
  {
    icon: Download,
    title: "Tải PDF đã ký",
    description: "Nhấn nút tải xuống để lưu file kết quả.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDF",
    description: "Upload one PDF file you want to sign.",
  },
  {
    icon: PenTool,
    title: "Draw or upload a signature",
    description:
      "Sign directly with your mouse/touch, or upload an existing signature image.",
  },
  {
    icon: Settings2,
    title: "Pick position & page",
    description:
      "Drag the signature into place, pull its corner to resize, and choose the page (defaults to the last page).",
  },
  {
    icon: Download,
    title: "Download the signed PDF",
    description: "Click the download button to save the result file.",
  },
];

const featuresVi = [
  {
    icon: PenTool,
    title: "Ký trực tiếp bằng tay",
    description: "Vẽ chữ ký ngay trên trình duyệt bằng chuột hoặc màn hình cảm ứng.",
  },
  {
    icon: Settings2,
    title: "Tùy chỉnh vị trí & kích thước",
    description: "Đặt chữ ký ở bất kỳ trang nào, chọn vị trí và kích thước phù hợp.",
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
    icon: PenTool,
    title: "Sign by hand",
    description:
      "Draw your signature right in the browser with your mouse or touchscreen.",
  },
  {
    icon: Settings2,
    title: "Customize position & size",
    description:
      "Place the signature on any page, with your choice of position and size.",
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
      "Không. Toàn bộ quá trình ký diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Chữ ký này có giá trị pháp lý như chữ ký số không?",
    answer:
      "Không. Đây là chèn ảnh chữ ký viết tay/tải lên vào file, mang tính hình thức — không phải chữ ký số (digital signature) có xác thực mã hóa theo tiêu chuẩn pháp lý.",
  },
  {
    question: "Tôi có thể ký ở nhiều trang cùng lúc không?",
    answer:
      'Có. Bấm chọn nhiều số trang cùng lúc (ví dụ trang 1 và trang 3), hoặc bấm "Toàn bộ trang" để ký tất cả — các trang không chọn vẫn giữ nguyên, không bị chèn chữ ký.',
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
      "No. The entire signing process happens right in your browser (client-side). Your file is never sent to any server.",
  },
  {
    question: "Does this signature carry the same legal weight as a digital signature?",
    answer:
      "No. This inserts a handwritten/uploaded signature image into the file for visual purposes — it is not a cryptographically verified digital signature with legal certification.",
  },
  {
    question: "Can I sign multiple pages at once?",
    answer:
      'Yes. Select several page numbers at once (e.g. page 1 and page 3), or click "All pages" to sign every page — unselected pages stay untouched.',
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error. Please remove the password before uploading.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: { vi: "Ký PDF online miễn phí —", en: "Free Online PDF Signing —" },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một file PDF, vẽ hoặc tải ảnh chữ ký, chọn vị trí và trang cần ký, rồi tải về file kết quả. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one PDF file, draw or upload a signature image, choose the position and page, then download the result. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ ký PDF này dùng để làm gì?",
    en: "What is this PDF signing tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function SignPdfPageContent() {
  return (
    <ToolPageShell slug="sign-pdf" copy={copy}>
      <SignPdfTool />
    </ToolPageShell>
  );
}
