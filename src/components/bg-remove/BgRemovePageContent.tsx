"use client";

import {
  Upload,
  Cpu,
  Wand2,
  Download,
  Sparkles,
  SmartphoneNfc,
  ShieldCheck,
} from "lucide-react";
import { BgRemoveTool } from "@/components/bg-remove/BgRemoveToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải ảnh lên",
    description: "Kéo-thả, bấm để chọn ảnh, hoặc nhấn Ctrl+V để dán từ clipboard.",
  },
  {
    icon: Cpu,
    title: "Tải AI model",
    description: "Lần đầu dùng cần chờ tải model (~12MB), các lần sau gần như tức thì.",
  },
  {
    icon: Wand2,
    title: "AI tự xử lý",
    description: "AI tự động phân tích và xóa nền — không cần thao tác gì thêm.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Kéo thanh so sánh để xem hiệu quả rồi tải về ảnh PNG trong suốt.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description: "Drag & drop, click to select, or press Ctrl+V to paste from clipboard.",
  },
  {
    icon: Cpu,
    title: "Load the AI model",
    description:
      "The first use requires downloading the model (~12MB); later uses are nearly instant.",
  },
  {
    icon: Wand2,
    title: "AI does the work",
    description:
      "AI automatically analyzes and removes the background — no extra steps needed.",
  },
  {
    icon: Download,
    title: "Download the result",
    description:
      "Drag the compare slider to check the result, then download the transparent PNG.",
  },
];

const featuresVi = [
  {
    icon: Sparkles,
    title: "AI nhận diện tự động",
    description:
      "Mô hình ONNX chạy qua WebAssembly tự động tách đối tượng chính khỏi phông nền, không cần chọn tay.",
  },
  {
    icon: SmartphoneNfc,
    title: "Chạy tốt cả trên điện thoại",
    description:
      "Tự động thu nhỏ ảnh độ phân giải cao về mức an toàn trước khi xử lý, tránh lỗi hết bộ nhớ trên máy yếu.",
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
    icon: Sparkles,
    title: "Automatic AI detection",
    description:
      "An ONNX model running via WebAssembly automatically separates the subject from the background — no manual selection needed.",
  },
  {
    icon: SmartphoneNfc,
    title: "Works great on mobile too",
    description:
      "High-resolution images are automatically downscaled to a safe size before processing, avoiding out-of-memory errors on weaker devices.",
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
    question: "Có xóa nền nhiều ảnh cùng lúc được không?",
    answer:
      "Có. Hãy chọn hoặc kéo thả nhiều ảnh một lượt: AI xử lý lần lượt từng ảnh, sau đó bạn đổi nền chung cho tất cả rồi tải một file .zip.",
  },
  {
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình xóa nền diễn ra ngay trên trình duyệt của bạn bằng AI chạy cục bộ (local AI). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này. Kết nối internet chỉ cần thiết cho lần đầu để tải AI model (~12MB), sau đó được lưu vào cache của trình duyệt.",
  },
  {
    question: "Tại sao lần đầu chạy lâu hơn?",
    answer:
      "Lần đầu tiên, trình duyệt cần tải AI model (~12MB) từ CDN về máy bạn. Quá trình này chỉ xảy ra một lần — từ lần sau, model đã được lưu trong bộ nhớ đệm (cache) của trình duyệt và việc xử lý sẽ bắt đầu gần như ngay lập tức.",
  },
  {
    question: "Kết quả tốt nhất với loại ảnh nào?",
    answer:
      "AI xóa nền hoạt động tốt nhất với ảnh có đối tượng chính (người, sản phẩm, vật thể) rõ ràng, tương phản cao với nền. Ảnh chụp trên nền đơn sắc, nền trắng hoặc nền blur sẽ cho kết quả rất tốt. Ảnh có nhiều chi tiết nhỏ (tóc, lông động vật) ở vùng biên có thể cho kết quả kém chính xác hơn.",
  },
  {
    question: "Tại sao file PNG kết quả lại lớn hơn ảnh gốc?",
    answer:
      "Đây là điều hoàn toàn bình thường. PNG là định dạng nén không mất dữ liệu (lossless) và hỗ trợ kênh alpha (độ trong suốt). Ngược lại, ảnh gốc của bạn có thể là JPG — vốn là định dạng nén mất dữ liệu và không hỗ trợ nền trong suốt. Khi chuyển sang PNG, kích thước file thường tăng lên. Nếu cần file nhỏ hơn, bạn có thể dùng công cụ Nén ảnh sau khi xóa nền.",
  },
  {
    question: "Công cụ có hoạt động trên điện thoại không?",
    answer:
      "Có, nhưng hiệu năng phụ thuộc vào RAM của thiết bị. Với ảnh chụp từ smartphone đời mới (độ phân giải cao), công cụ sẽ tự động thu nhỏ ảnh về kích thước an toàn trước khi xử lý để tránh lỗi hết bộ nhớ, mà không ảnh hưởng đến chất lượng xóa nền.",
  },
];

const faqsEn = [
  {
    question: "Can I remove the background from several images at once?",
    answer:
      "Yes. Select or drop several images together: the AI works through them one by one, then you can apply one background to all of them and download a single .zip file.",
  },
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire background removal process runs in your browser using local AI. Your image is never sent to any server, including this site's own. An internet connection is only needed the first time, to download the AI model (~12MB), which is then cached by your browser.",
  },
  {
    question: "Why is the first run slower?",
    answer:
      "The first time, your browser needs to download the AI model (~12MB) from a CDN. This only happens once — after that, the model is cached in your browser and processing starts almost instantly.",
  },
  {
    question: "What kind of image gives the best results?",
    answer:
      "The AI works best on images with a clear main subject (person, product, object) that contrasts well with the background. Photos on solid-color, white, or blurred backgrounds give great results. Images with fine details at the edges (hair, animal fur) may be less precise.",
  },
  {
    question: "Why is the resulting PNG larger than the original?",
    answer:
      "This is completely normal. PNG is a lossless format that supports an alpha (transparency) channel. Your original file may have been a JPG — a lossy format with no transparency support — so switching to PNG usually increases file size. If you need a smaller file, use the Compress Image tool afterward.",
  },
  {
    question: "Does this work on mobile phones?",
    answer:
      "Yes, though performance depends on your device's RAM. For high-resolution photos from modern smartphones, the tool automatically downscales the image to a safe size before processing to avoid out-of-memory errors, without affecting removal quality.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: {
    vi: "Xóa nền ảnh online miễn phí —",
    en: "Free Online Background Remover —",
  },
  heroLine2: { vi: "AI tự động", en: "AI-Powered" },
  subtitle: {
    vi: "Tải ảnh lên và AI sẽ tự động phát hiện và xóa phông nền trong vài giây. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của bạn.",
    en: "Upload your image and AI will automatically detect and remove the background in seconds. Processed entirely in your browser — your image never leaves your device.",
  },
  aboutHeading: {
    vi: "Công cụ xóa nền ảnh AI này dùng để làm gì?",
    en: "What is this AI background removal tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function BgRemovePageContent() {
  return (
    <ToolPageShell slug="remove-background" copy={copy}>
      <BgRemoveTool />
    </ToolPageShell>
  );
}
