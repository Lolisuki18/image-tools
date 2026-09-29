"use client";

import { Upload, Sparkles, SlidersHorizontal, Download, ShieldCheck } from "lucide-react";
import UpscaleImageTool from "@/components/upscale-image/UpscaleImageTool";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải ảnh lên",
    description:
      "Chọn ảnh nhỏ/mờ cần xử lý — ảnh cũ, ảnh chụp màn hình, ảnh nén quá nhiều.",
  },
  {
    icon: Sparkles,
    title: "AI làm nét & tăng độ phân giải",
    description:
      "Model Real-ESRGAN tự động làm nét chi tiết và tăng độ phân giải lên 4 lần, chạy ngay trên trình duyệt.",
  },
  {
    icon: SlidersHorizontal,
    title: "So sánh trước/sau",
    description:
      "Kéo thanh trượt để xem rõ độ nét khác biệt — lưu ý bản xem thử co vừa màn hình nên chưa thấy được kích thước thật lớn hơn 4 lần.",
  },
  {
    icon: Download,
    title: "Tải ảnh kết quả",
    description: "Nhấn tải về để lưu file với độ phân giải cao hơn 4 lần thật sự.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description:
      "Choose a small/blurry image to process — an old photo, screenshot, or heavily compressed image.",
  },
  {
    icon: Sparkles,
    title: "AI sharpens & upscales",
    description:
      "The Real-ESRGAN model automatically sharpens detail and quadruples resolution, right in your browser.",
  },
  {
    icon: SlidersHorizontal,
    title: "Compare before/after",
    description:
      "Drag the slider to see the sharpness difference — note the preview is scaled to fit your screen, so the actual 4× size increase isn't visible yet.",
  },
  {
    icon: Download,
    title: "Download the result",
    description: "Download to save the file at 4× the actual resolution.",
  },
];

const featuresVi = [
  {
    icon: Sparkles,
    title: "AI Real-ESRGAN làm nét & tăng độ phân giải",
    description:
      "Không chỉ kéo giãn ảnh như resize thông thường — AI tự tái tạo chi tiết sắc nét hơn và tăng số pixel thật sự lên 4 lần.",
    color: "amber" as const,
  },
  {
    icon: SlidersHorizontal,
    title: "So sánh trực quan trước/sau",
    description:
      "Thanh trượt so sánh giúp thấy rõ độ nét ngay trên trình duyệt — phần tăng kích thước thật chỉ thấy rõ khi tải file về hoặc in ấn.",
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Model AI chạy ngay trên trình duyệt của bạn — ảnh không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: Sparkles,
    title: "Sharpen & upscale with Real-ESRGAN AI",
    description:
      "Not just a stretched resize — the AI reconstructs sharper detail and genuinely quadruples the pixel count.",
    color: "amber" as const,
  },
  {
    icon: SlidersHorizontal,
    title: "Visual before/after comparison",
    description:
      "A comparison slider shows the sharpness difference right in your browser — the actual size increase is only visible once you download or print the file.",
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "The AI model runs right in your browser — your image never leaves your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: 'Sao trong bản xem thử ảnh chỉ trông "nét hơn" chứ không "to hơn"?',
    answer:
      "Vì ảnh xem thử trên trang luôn được co giãn vừa khung hiển thị (giống mọi ảnh khác trên web), nên mắt bạn chỉ nhận ra sự khác biệt về độ nét/chi tiết, không thấy được kích thước tăng lên. File bạn TẢI VỀ mới thực sự có độ phân giải gấp 4 lần — mở bằng phần mềm xem ảnh và kiểm tra kích thước, hoặc thử in/phóng to sẽ thấy rõ khác biệt.",
  },
  {
    question: "Công cụ này phù hợp với loại ảnh nào nhất?",
    answer:
      "Ảnh nhỏ, mờ hoặc đã nén quá nhiều — ảnh cũ, ảnh chụp màn hình, ảnh tải từ mạng xã hội bị giảm chất lượng. Ảnh gốc đã có độ phân giải cao sẵn sẽ không hưởng lợi nhiều từ việc xử lý thêm.",
  },
  {
    question: "Vì sao ảnh lớn lại bị thu nhỏ trước khi xử lý?",
    answer:
      "Model AI chạy bằng WebAssembly trên CPU trình duyệt (không có GPU tăng tốc) — ảnh đầu vào càng lớn thì thời gian xử lý tăng rất nhanh. Ảnh gốc lớn hơn giới hạn xử lý sẽ được thu nhỏ trước, vì bản thân ảnh đã lớn sẵn thì không cần AI tăng độ phân giải thêm.",
  },
  {
    question: "Tại sao đôi khi việc xử lý mất khá lâu?",
    answer:
      "AI chạy hoàn toàn trên trình duyệt bằng CPU nên chậm hơn dịch vụ chạy trên server có GPU chuyên dụng — đổi lại ảnh của bạn không bao giờ rời khỏi thiết bị.",
  },
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Model AI được tải về và chạy ngay trên trình duyệt của bạn (WebAssembly) — ảnh không được gửi lên bất kỳ máy chủ nào.",
  },
];

const faqsEn = [
  {
    question: 'Why does the preview only look "sharper" instead of "bigger"?',
    answer:
      "The on-page preview is always scaled to fit its container, like any image on the web, so your eyes only notice the sharpness/detail difference, not the size increase. The file you DOWNLOAD is the one that's genuinely 4× the resolution — open it in an image viewer to check its dimensions, or try printing/zooming in to see the difference clearly.",
  },
  {
    question: "What kind of image works best with this tool?",
    answer:
      "Small, blurry, or heavily compressed images — old photos, screenshots, images downloaded from social media that lost quality. An already high-resolution image won't benefit much from further processing.",
  },
  {
    question: "Why is a large image downscaled before processing?",
    answer:
      "The AI model runs via WebAssembly on your browser's CPU (no dedicated GPU acceleration) — processing time grows very quickly with input size. An original larger than the processing limit is downscaled first, since an already-large image doesn't need AI upscaling anyway.",
  },
  {
    question: "Why does processing sometimes take a while?",
    answer:
      "The AI runs entirely in your browser on the CPU, so it's slower than a server-side service with a dedicated GPU — in exchange, your image never leaves your device.",
  },
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The AI model is downloaded and runs right in your browser (WebAssembly) — your image is never sent to any server.",
  },
];

const T = {
  heroLine1: {
    vi: "Làm nét & tăng độ phân giải ảnh bằng AI —",
    en: "AI Sharpen & Upscale —",
  },
  heroLine2: { vi: "miễn phí, ngay trên trình duyệt", en: "Free, Right in Your Browser" },
  subtitle: {
    vi: 'Tải ảnh nhỏ/mờ lên, AI Real-ESRGAN tự động làm nét và tăng độ phân giải lên 4 lần. Lưu ý: bản xem thử trên trang co vừa màn hình nên trông "nét hơn" là chính — file tải về mới thực sự lớn gấp 4 lần, hữu ích khi cần in ấn hoặc phóng to xem chi tiết.',
    en: "Upload a small or blurry image and the Real-ESRGAN AI sharpens it and quadruples the resolution. Note: the on-page preview is scaled to fit your screen so it mainly looks sharper — the downloaded file is the one with 4× the actual pixels, useful for printing or zooming in.",
  },
  aboutHeading: {
    vi: "Công cụ làm nét & phóng to ảnh này dùng để làm gì?",
    en: "What is this AI sharpen & upscale tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "upscale-image" && tool.available)
  .slice(0, 3);

export default function UpscaleImagePageContent() {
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
        <UpscaleImageTool />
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
