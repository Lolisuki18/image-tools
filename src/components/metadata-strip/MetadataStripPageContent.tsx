"use client";

import { Upload, Cpu, Download, MapPinOff, FileCheck2, ShieldCheck } from "lucide-react";
import MetadataStripTool from "@/components/metadata-strip/MetadataStripTool";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải ảnh lên",
    description: "Kéo-thả hoặc chọn một hoặc nhiều ảnh cần xóa metadata.",
  },
  {
    icon: Cpu,
    title: "Tự động xử lý",
    description: "Công cụ tự động xóa sạch dữ liệu EXIF ngay khi ảnh được tải lên.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: 'Tải về từng ảnh, hoặc bấm "Tải tất cả (.zip)" nếu xử lý nhiều ảnh.',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your images",
    description: "Drag & drop or select one or more images to clean.",
  },
  {
    icon: Cpu,
    title: "Automatic processing",
    description:
      "The tool automatically strips EXIF data as soon as the image is uploaded.",
  },
  {
    icon: Download,
    title: "Download the result",
    description:
      'Download each image individually, or click "Download all (.zip)" for multiple images.',
  },
];

const featuresVi = [
  {
    icon: MapPinOff,
    title: "Xóa sạch GPS & thiết bị",
    description:
      "Loại bỏ tọa độ GPS, tên/model máy ảnh hoặc điện thoại, ngày giờ chụp và cả color profile ẩn trong ảnh.",
  },
  {
    icon: FileCheck2,
    title: "Giữ nguyên chất lượng & định dạng",
    description:
      "Mã hóa lại ở chất lượng cao (92%), giữ nguyên định dạng gốc (JPG/PNG/WebP) và đúng chiều hiển thị.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Miễn phí, xử lý trên máy bạn",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: MapPinOff,
    title: "Wipes GPS & device data",
    description:
      "Removes GPS coordinates, camera/phone name or model, timestamp, and hidden color profile data.",
  },
  {
    icon: FileCheck2,
    title: "Keeps quality & format",
    description:
      "Re-encoded at high quality (92%), keeping the original format (JPG/PNG/WebP) and correct orientation.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Free & On Your Device",
    description:
      "Everything is processed in your browser — your image never leaves your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình xóa metadata diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này — đây cũng là lý do công cụ này an toàn để dùng trước khi đăng ảnh riêng tư lên mạng.",
  },
  {
    question: "Công cụ xóa những gì trong ảnh?",
    answer:
      "Toàn bộ dữ liệu EXIF ẩn: tọa độ GPS, tên/model máy ảnh hoặc điện thoại, ngày giờ chụp, và cả color profile (ICC). Công cụ không hiển thị danh sách chi tiết trước/sau để giữ giao diện đơn giản — bạn chỉ cần biết là đã xóa sạch.",
  },
  {
    question: "Ảnh có bị giảm chất lượng khi xử lý không?",
    answer:
      "Ảnh được mã hóa lại ở mức chất lượng cao cố định (92%), gần như không nhận thấy khác biệt bằng mắt thường so với ảnh gốc.",
  },
  {
    question: "Ảnh có bị xoay sai hướng sau khi xóa metadata không?",
    answer:
      "Không. Hướng hiển thị đúng đã được xử lý cố định vào từng điểm ảnh trước khi lưu lại, nên ảnh vẫn hiển thị đúng chiều dù thẻ thông tin xoay ảnh (orientation) đã bị xóa.",
  },
  {
    question: "Định dạng ảnh đầu ra có bị đổi không?",
    answer:
      "Không, ảnh giữ nguyên định dạng gốc (JPG, PNG hoặc WebP) — khác với công cụ Đổi định dạng ảnh vốn dùng để chuyển sang định dạng khác.",
  },
  {
    question: "Xử lý nhiều ảnh cùng lúc thì tải về như thế nào?",
    answer:
      'Nếu chỉ có 1 ảnh, bạn tải về trực tiếp file ảnh đó. Từ 2 ảnh trở lên, dùng nút "Tải tất cả (.zip)" để tải toàn bộ ảnh đã xử lý trong 1 file nén.',
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire metadata-removal process happens right in your browser (client-side). Your image is never sent to any server, including this site's own — which is exactly why this tool is safe to use before posting private photos online.",
  },
  {
    question: "What does the tool remove from the image?",
    answer:
      "All hidden EXIF data: GPS coordinates, camera/phone name or model, timestamp, and the ICC color profile. The tool doesn't show a detailed before/after list to keep the interface simple — you just need to know it's clean.",
  },
  {
    question: "Does processing reduce quality?",
    answer:
      "The image is re-encoded at a fixed high quality (92%) — visually indistinguishable from the original in most cases.",
  },
  {
    question: "Will the image be rotated incorrectly after removing metadata?",
    answer:
      "No. The correct orientation is baked into the actual pixels before saving, so the image still displays correctly even though the orientation tag has been removed.",
  },
  {
    question: "Does the output format change?",
    answer:
      "No, the image keeps its original format (JPG, PNG, or WebP) — unlike the Convert Image Format tool, which is meant for switching formats.",
  },
  {
    question: "How do I download when processing multiple images?",
    answer:
      'With just 1 image, you download that file directly. With 2 or more, use the "Download all (.zip)" button to get every processed image in one archive.',
  },
];

const copy: ToolPageCopy = {
  heroLine1: { vi: "Xóa metadata ảnh —", en: "Remove Image Metadata —" },
  heroLine2: { vi: "bảo vệ quyền riêng tư", en: "Protect Your Privacy" },
  subtitle: {
    vi: "Ảnh chụp từ điện thoại thường chứa GPS, tên máy, ngày giờ chụp ẩn bên trong. Xóa sạch trước khi đăng lên mạng xã hội — xử lý hoàn toàn trên trình duyệt, ảnh không rời khỏi thiết bị của bạn.",
    en: "Photos from your phone often contain hidden GPS, device name, and timestamp data. Strip it clean before posting on social media — processed entirely in your browser, your image never leaves your device.",
  },
  aboutHeading: {
    vi: "Công cụ xóa metadata ảnh này dùng để làm gì?",
    en: "What is this metadata removal tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function MetadataStripPageContent() {
  return (
    <ToolPageShell slug="remove-image-metadata" copy={copy}>
      <MetadataStripTool />
    </ToolPageShell>
  );
}
