"use client";

import {
  ClipboardPaste,
  Palette,
  Download,
  AppWindowMac,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import ScreenshotFrameTool from "@/components/screenshot-frame/ScreenshotFrameTool";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  {
    icon: ClipboardPaste,
    title: "Dán hoặc kéo-thả",
    description: "Kéo-thả ảnh chụp màn hình vào, hoặc bấm Ctrl+V để dán từ clipboard.",
  },
  {
    icon: Palette,
    title: "Chọn nền & khung",
    description: "Chọn màu nền/gradient và kiểu khung (macOS, trình duyệt...) ưng ý.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: 'Bấm "Tải ảnh đã đóng khung" để tải file PNG kết quả về máy.',
  },
];

const stepsEn = [
  {
    icon: ClipboardPaste,
    title: "Paste or drag & drop",
    description:
      "Drag & drop your screenshot in, or press Ctrl+V to paste from clipboard.",
  },
  {
    icon: Palette,
    title: "Choose background & frame",
    description:
      "Pick a background/gradient color and a frame style (macOS, browser...) you like.",
  },
  {
    icon: Download,
    title: "Download the result",
    description: 'Click "Download framed image" to save the resulting PNG.',
  },
];

const featuresVi = [
  {
    icon: AppWindowMac,
    title: "Khung cửa sổ chuyên nghiệp",
    description:
      "Tự động thêm khung cửa sổ macOS/trình duyệt, bo góc và đổ bóng — ảnh chụp màn hình trông chỉn chu ngay lập tức.",
  },
  {
    icon: Sparkles,
    title: "Nền gradient tự động",
    description:
      'Chế độ nền "Tự động" phân tích màu chủ đạo của ảnh để dựng gradient hợp tông, hoặc chọn preset dựng sẵn.',
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn bằng Canvas — ảnh không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: AppWindowMac,
    title: "Professional window frames",
    description:
      "Automatically adds a macOS/browser window frame, rounded corners, and a shadow — your screenshot looks polished instantly.",
  },
  {
    icon: Sparkles,
    title: "Automatic gradient background",
    description:
      '"Auto" background mode analyzes your image\'s dominant colors to build a matching gradient, or pick a ready-made preset.',
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser using Canvas — your image never leaves your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ việc vẽ khung, nền và đổ bóng diễn ra trên trình duyệt của bạn bằng Canvas, không có bước upload nào.",
  },
  {
    question: "Tôi có thể dán ảnh trực tiếp từ clipboard không cần lưu file không?",
    answer:
      "Có, bấm Ctrl+V sau khi chụp màn hình (ví dụ bằng công cụ chụp màn hình có sẵn của hệ điều hành) để dán thẳng vào công cụ mà không cần lưu file trung gian.",
  },
  {
    question: "Công cụ có hỗ trợ nhiều kiểu khung (Windows, trình duyệt...) không?",
    answer:
      'Có 3 kiểu: macOS (3 chấm tròn góc trên), Trình duyệt (thêm thanh địa chỉ giả lập) và Không khung (chỉ bo góc + đổ bóng, không có dải tiêu đề) — chọn ở mục "Kiểu khung".',
  },
  {
    question: 'Màu nền "Tự động" hoạt động như thế nào?',
    answer:
      "Công cụ tự phân tích chính ảnh chụp màn hình của bạn để lấy ra 2 màu chủ đạo rồi dựng thành gradient nền hợp màu — không cần tự chọn, mặc định luôn bật. Bạn vẫn có thể đổi sang các preset màu dựng sẵn khác bất cứ lúc nào.",
  },
  {
    question: "Tôi có chỉnh được khoảng đệm và độ đổ bóng không?",
    answer:
      'Có, dùng 2 thanh trượt "Khoảng đệm" và "Độ đổ bóng" để tinh chỉnh — kéo độ đổ bóng về 0% nếu muốn ảnh không có bóng đổ.',
  },
  {
    question: "Ảnh gốc có bị cắt xén hay thay đổi tỷ lệ không?",
    answer:
      "Không, toàn bộ nội dung ảnh chụp màn hình gốc được giữ nguyên vẹn bên trong khung, chỉ có phần nền và khung xung quanh là được thêm mới.",
  },
  {
    question:
      "Ảnh xuất ra có chất lượng cao không, dùng được ảnh chụp màn hình độ phân giải lớn không?",
    answer:
      "Có, công cụ xuất file PNG ở đúng độ phân giải nguồn (cộng thêm phần khung/nền), phù hợp với ảnh chụp màn hình Retina/4K.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. Drawing the frame, background, and shadow all happens in your browser using Canvas — there's no upload step at all.",
  },
  {
    question: "Can I paste directly from clipboard without saving a file?",
    answer:
      "Yes, press Ctrl+V right after taking a screenshot (e.g. with your OS's built-in screenshot tool) to paste it straight into the tool without saving an intermediate file.",
  },
  {
    question: "Does it support multiple frame styles (Windows, browser...)?",
    answer:
      'There are 3 styles: macOS (3 dots in the top corner), Browser (a simulated address bar), and No frame (just rounded corners + shadow, no title bar) — pick one under "Frame style".',
  },
  {
    question: 'How does the "Auto" background work?',
    answer:
      "The tool analyzes your screenshot to extract 2 dominant colors and builds a matching gradient background — no manual selection needed, and it's on by default. You can still switch to another ready-made preset color at any time.",
  },
  {
    question: "Can I adjust the padding and shadow strength?",
    answer:
      'Yes, use the "Padding" and "Shadow" sliders to fine-tune — drag the shadow to 0% if you don\'t want a shadow at all.',
  },
  {
    question: "Is the original image cropped or resized?",
    answer:
      "No, the entire original screenshot content stays intact inside the frame — only the background and surrounding frame are newly added.",
  },
  {
    question: "Is the output high quality, and does it work with high-res screenshots?",
    answer:
      "Yes, the tool exports a PNG at the source resolution (plus the frame/background), suitable for Retina/4K screenshots.",
  },
];

const T = {
  heroLine1: { vi: "Đóng khung ảnh chụp màn hình —", en: "Screenshot Frame Generator —" },
  heroLine2: { vi: "đẹp chỉ 1 click", en: "Beautiful in One Click" },
  subtitle: {
    vi: "Thêm khung cửa sổ macOS, nền gradient tươi sáng và đổ bóng nhẹ cho ảnh chụp màn hình để chèn vào slide, báo cáo hoặc bài đăng blog. Hỗ trợ dán clipboard, xử lý hoàn toàn trên trình duyệt.",
    en: "Add a macOS window frame, a bright gradient background, and a soft shadow to your screenshots for slides, reports, or blog posts. Supports clipboard paste, processed entirely in your browser.",
  },
  aboutHeading: {
    vi: "Công cụ đóng khung ảnh chụp màn hình này dùng để làm gì?",
    en: "What is this screenshot framing tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "screenshot-frame" && tool.available)
  .slice(0, 3);

export default function ScreenshotFramePageContent() {
  const locale = useLocale();
  const steps = locale === "en" ? stepsEn : stepsVi;
  const features = locale === "en" ? featuresEn : featuresVi;
  const faqs = locale === "en" ? faqsEn : faqsVi;

  return (
    <>
      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        {T.heroLine1[locale]}{" "}
        <span className="text-gradient bg-linear-to-r from-primary to-sky-400">
          {T.heroLine2[locale]}
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{T.subtitle[locale]}</p>

      <div className="mt-8">
        <ScreenshotFrameTool />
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
