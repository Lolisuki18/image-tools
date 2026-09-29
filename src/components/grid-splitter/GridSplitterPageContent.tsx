"use client";

import {
  Crop,
  Grid3x3,
  Download,
  LayoutGrid,
  FileArchive,
  ShieldCheck,
} from "lucide-react";
import { GridSplitterTool } from "@/components/grid-splitter/GridSplitterToolClient";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  {
    icon: Crop,
    title: "Chọn vùng vuông",
    description: "Tải ảnh lên và kéo khung vuông tới vùng bạn muốn dùng để chia lưới.",
  },
  {
    icon: Grid3x3,
    title: "Chọn mẫu lưới",
    description: "Chọn mẫu lưới: 1×3, 3×1, 2×2 hoặc 3×3 tùy nhu cầu đăng bài.",
  },
  {
    icon: Download,
    title: "Chia & tải .zip",
    description: 'Bấm "Chia ảnh & Tải .zip" để tải toàn bộ mảnh ảnh về máy.',
  },
];

const stepsEn = [
  {
    icon: Crop,
    title: "Select a square area",
    description:
      "Upload your image and drag the square frame to the area you want to split.",
  },
  {
    icon: Grid3x3,
    title: "Choose a grid layout",
    description: "Pick a layout: 1×3, 3×1, 2×2, or 3×3 depending on your post.",
  },
  {
    icon: Download,
    title: "Split & download .zip",
    description: 'Click "Split & Download .zip" to get all the tiles at once.',
  },
];

const featuresVi = [
  {
    icon: LayoutGrid,
    title: "4 mẫu lưới linh hoạt",
    description:
      "Chia ảnh vuông thành carousel dọc/ngang (1x3, 3x1) hoặc lưới đều (2x2, 3x3) phủ kín trang cá nhân.",
  },
  {
    icon: FileArchive,
    title: "Tải trọn bộ 1 file .zip",
    description:
      "Toàn bộ mảnh ảnh được đặt tên đúng thứ tự tile-01, tile-02... và đóng gói sẵn vào 1 file .zip.",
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
    icon: LayoutGrid,
    title: "4 flexible grid layouts",
    description:
      "Split a square image into a vertical/horizontal carousel (1x3, 3x1) or an even grid (2x2, 3x3) that fills your profile.",
  },
  {
    icon: FileArchive,
    title: "One .zip download",
    description:
      "Every tile is named in order (tile-01, tile-02...) and packaged into a single .zip file.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser — your image never leaves your device, with unlimited use.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Việc cắt vuông và chia lưới diễn ra hoàn toàn trên trình duyệt của bạn, ảnh không được gửi lên máy chủ nào.",
  },
  {
    question: "Vì sao bắt buộc phải cắt vuông trước khi chia lưới?",
    answer:
      "Các mẫu lưới (1x3, 2x2, 3x3...) được tính từ một khối vuông duy nhất để các mảnh ghép lại chính xác thành hình chữ nhật/vuông cân đối khi đăng — cắt từ ảnh không vuông sẽ làm lưới bị méo hoặc lệch tỷ lệ.",
  },
  {
    question: "Các mẫu lưới 1x3 và 3x1 khác nhau thế nào?",
    answer:
      "1x3 chia ảnh vuông thành 3 dải dọc (phù hợp carousel Instagram dạng đứng), còn 3x1 chia thành 3 dải ngang; 2x2 và 3x3 chia thành các ô vuông đều nhau.",
  },
  {
    question: "Thứ tự các file trong .zip có đúng thứ tự ghép ảnh không?",
    answer:
      "Có, file được đặt tên tile-01, tile-02... theo đúng thứ tự từ trái sang phải, trên xuống dưới — bạn chỉ cần đăng lần lượt theo đúng số thứ tự này.",
  },
  {
    question: "Ảnh gốc lớn (ví dụ 6000px) có xử lý được không?",
    answer:
      "Có, công cụ xử lý tuần tự từng mảnh kèm thanh tiến trình để tránh treo trình duyệt, phù hợp với ảnh chụp độ phân giải cao.",
  },
  {
    question: "Ảnh xuất ra có giữ nguyên định dạng và độ trong suốt không?",
    answer:
      "Có, mỗi mảnh giữ nguyên định dạng ảnh gốc (JPG/PNG/WebP) — nếu ảnh gốc là PNG có nền trong suốt, từng mảnh cũng giữ nguyên độ trong suốt đó.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. Cropping and splitting happen entirely in your browser — your image is never sent to any server.",
  },
  {
    question: "Why must I crop to a square before splitting?",
    answer:
      "Grid layouts (1x3, 2x2, 3x3...) are calculated from a single square block so the tiles line up into a properly proportioned rectangle/square when posted — splitting a non-square image would distort or misalign the grid.",
  },
  {
    question: "What's the difference between 1x3 and 3x1?",
    answer:
      "1x3 splits the square into 3 vertical strips (good for a portrait Instagram carousel), while 3x1 splits it into 3 horizontal strips; 2x2 and 3x3 split into equal square tiles.",
  },
  {
    question: "Are the files in the .zip in the correct posting order?",
    answer:
      "Yes, files are named tile-01, tile-02... in left-to-right, top-to-bottom order — just post them in that numeric order.",
  },
  {
    question: "Can it handle large source images (e.g. 6000px)?",
    answer:
      "Yes, the tool processes tiles sequentially with a progress bar to avoid freezing the browser, making it suitable for high-resolution photos.",
  },
  {
    question: "Do the exported tiles keep the original format and transparency?",
    answer:
      "Yes, each tile keeps the original format (JPG/PNG/WebP) — if the source is a PNG with transparency, every tile preserves that transparency too.",
  },
];

const T = {
  heroLine1: { vi: "Chia lưới ảnh cho Social —", en: "Image Grid Splitter for Social —" },
  heroLine2: { vi: "đăng carousel chuẩn đẹp", en: "Perfect Carousel Posts" },
  subtitle: {
    vi: "Cắt vuông rồi chia ảnh thành nhiều mảnh lưới (1x3, 3x1, 2x2, 3x3) để đăng carousel vuốt ngang hoặc phủ kín trang cá nhân, tải về ngay 1 file .zip. Xử lý hoàn toàn trên trình duyệt, không upload lên server.",
    en: "Crop to square, then split your image into a grid (1x3, 3x1, 2x2, 3x3) for swipeable carousels or a full profile grid, download as one .zip. Processed entirely in your browser, no upload to a server.",
  },
  aboutHeading: {
    vi: "Công cụ chia lưới ảnh Social này dùng để làm gì?",
    en: "What is this social grid splitter for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "image-grid-splitter" && tool.available)
  .slice(0, 3);

export default function GridSplitterPageContent() {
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
        <GridSplitterTool />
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
