"use client";

import { Crop, Ruler, Download, ImageDown, Maximize, ShieldCheck } from "lucide-react";
import { CropResizeTool } from "@/components/crop-resize/CropResizeToolClient";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  {
    icon: Crop,
    title: "Chọn tỷ lệ cắt",
    description:
      'Chọn tỷ lệ 16:9, 1:1, 4:3 hoặc "Tự do" rồi kéo khung tới vùng muốn giữ lại.',
  },
  {
    icon: Ruler,
    title: "Thu nhỏ kích thước",
    description: "Tùy chọn thêm mốc thu nhỏ kích thước (1920px, 1280px, 1080px, 720px).",
  },
  {
    icon: ImageDown,
    title: "Xử lý ảnh",
    description: 'Nhấn "Cắt & Xử lý ảnh" để công cụ xuất ảnh theo lựa chọn.',
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Tải ảnh đã cắt/thu nhỏ về máy, giữ nguyên định dạng gốc.",
  },
];

const stepsEn = [
  {
    icon: Crop,
    title: "Choose a crop ratio",
    description:
      'Select 16:9, 1:1, 4:3, or "Free", then drag the frame to the area you want to keep.',
  },
  {
    icon: Ruler,
    title: "Shrink the size (optional)",
    description: "Optionally pick a target size (1920px, 1280px, 1080px, 720px).",
  },
  {
    icon: ImageDown,
    title: "Process the image",
    description: 'Click "Crop & Process" to export the image with your selections.',
  },
  {
    icon: Download,
    title: "Download the result",
    description: "Download the cropped/resized image, keeping the original format.",
  },
];

const featuresVi = [
  {
    icon: Crop,
    title: "Tỷ lệ chuẩn & tự do",
    description:
      "Cắt theo tỷ lệ phổ biến 16:9, 1:1, 4:3 cho avatar, thumbnail, hoặc cắt tự do theo ý muốn.",
  },
  {
    icon: Maximize,
    title: "Chỉ thu nhỏ, không phóng to",
    description:
      "Thu nhỏ về các mốc kích thước phổ biến để giảm dung lượng — không bao giờ phóng to làm vỡ nét ảnh.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị, không giới hạn lượt dùng.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: Crop,
    title: "Standard & free ratios",
    description:
      "Crop to common ratios like 16:9, 1:1, 4:3 for avatars and thumbnails, or crop freely as you like.",
  },
  {
    icon: Maximize,
    title: "Shrink only, never upscale",
    description:
      "Resize down to common target sizes to reduce file size — never upscales and never distorts your image.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser — your images never leave your device, with unlimited use.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình cắt và thu nhỏ ảnh diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Cắt/thu nhỏ ảnh có làm giảm chất lượng không?",
    answer:
      "Cắt ảnh không làm giảm chất lượng vùng được giữ lại. Nếu bạn chọn thêm thu nhỏ kích thước, ảnh JPG/WebP sẽ được xuất lại ở chất lượng cao (92%) để giữ độ nét tốt nhất có thể ở kích thước mới.",
  },
  {
    question: "Tôi có thể phóng to ảnh lên kích thước lớn hơn không?",
    answer:
      "Không. Công cụ chỉ hỗ trợ thu nhỏ (giảm kích thước), không bao giờ phóng to — phóng to ảnh bằng cách nội suy chỉ làm ảnh bị mờ/vỡ nét chứ không thêm chi tiết thật.",
  },
  {
    question: "Ảnh xuất ra sẽ ở định dạng gì?",
    answer:
      "Ảnh kết quả luôn giữ nguyên định dạng gốc — JPG ra JPG, PNG ra PNG (giữ nguyên nền trong suốt), WebP ra WebP. Nếu muốn đổi sang định dạng khác, dùng thêm công cụ Đổi định dạng ảnh.",
  },
  {
    question: '"Tự do" trong phần chọn tỷ lệ nghĩa là gì?',
    answer:
      "Là chế độ cắt không ràng buộc tỷ lệ cố định — bạn có thể kéo khung cắt thành bất kỳ hình chữ nhật nào theo ý muốn, thay vì bị khóa theo 16:9, 1:1 hay 4:3.",
  },
  {
    question: "Ảnh của tôi có bị lưu lại trên trang này không?",
    answer:
      "Không. Ảnh chỉ tồn tại tạm thời trong bộ nhớ trình duyệt của bạn trong lúc chỉnh sửa và biến mất khi bạn đóng hoặc tải lại trang.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The entire cropping and resizing process happens right in your browser (client-side). Your image is never sent to any server, including this site's own.",
  },
  {
    question: "Does cropping/resizing reduce quality?",
    answer:
      "Cropping doesn't reduce the quality of the kept area. If you also resize, JPG/WebP images are re-exported at high quality (92%) to keep the best possible sharpness at the new size.",
  },
  {
    question: "Can I enlarge the image to a bigger size?",
    answer:
      "No. The tool only supports shrinking, never enlarging — upscaling an image through interpolation just blurs it without adding real detail.",
  },
  {
    question: "What format will the output be?",
    answer:
      "The result always keeps the original format — JPG stays JPG, PNG stays PNG (transparency preserved), WebP stays WebP. To convert to a different format, use the Convert Image Format tool.",
  },
  {
    question: 'What does "Free" mean in the ratio picker?',
    answer:
      "It's an unconstrained crop mode — you can drag the crop frame into any rectangle you want, instead of being locked to 16:9, 1:1, or 4:3.",
  },
  {
    question: "Is my image stored on this site?",
    answer:
      "No. The image only exists temporarily in your browser's memory while editing, and disappears when you close or reload the page.",
  },
];

const T = {
  heroLine1: {
    vi: "Cắt & Thu nhỏ ảnh online miễn phí —",
    en: "Free Online Crop & Resize —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Cắt ảnh theo tỷ lệ chuẩn (16:9, 1:1, 4:3) hoặc tự do, và thu nhỏ kích thước (ví dụ 4K xuống 1080p) trước khi đăng bài hoặc gửi đi. Không bao giờ phóng to, xử lý hoàn toàn trên trình duyệt.",
    en: "Crop to standard ratios (16:9, 1:1, 4:3) or freely, and shrink dimensions (e.g. 4K down to 1080p) before posting or sending. Never upscales, processed entirely in your browser.",
  },
  aboutHeading: {
    vi: "Công cụ Crop & Resize này dùng để làm gì?",
    en: "What is this Crop & Resize tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "crop-resize-image" && tool.available)
  .slice(0, 3);

export default function CropResizePageContent() {
  const locale = useLocale();
  const steps = locale === "en" ? stepsEn : stepsVi;
  const features = locale === "en" ? featuresEn : featuresVi;
  const faqs = locale === "en" ? faqsEn : faqsVi;

  return (
    <>
      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        {T.heroLine1[locale]}{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          {T.heroLine2[locale]}
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{T.subtitle[locale]}</p>

      <div className="mt-8">
        <CropResizeTool />
      </div>

      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {T.aboutHeading[locale]}
        </h2>
        <ToolFeatureGrid features={features} />
      </section>

      <StepGuide steps={steps} title={locale === "en" ? "How to use" : undefined} />
      <ToolFaqSection
        faqs={faqs}
        title={locale === "en" ? "Frequently Asked Questions" : undefined}
        description={
          locale === "en"
            ? "Common questions about features, safety, and how to use this tool"
            : undefined
        }
      />
      <RelatedToolsSection tools={otherTools} />
    </>
  );
}
