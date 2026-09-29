"use client";

import {
  MousePointerSquareDashed,
  Sparkles,
  Download,
  EyeOff,
  Grid3x3,
  ShieldCheck,
} from "lucide-react";
import CensorBlurTool from "@/components/censor-blur/CensorBlurTool";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  {
    icon: MousePointerSquareDashed,
    title: "Kéo khung chọn",
    description: "Kéo khung chữ nhật lên từng vùng cần che (có thể kéo nhiều khung).",
  },
  {
    icon: Sparkles,
    title: "Chọn hiệu ứng",
    description:
      'Chọn "Làm mờ", "Pixelate" hoặc "Che đặc" (khuyên dùng cho thông tin quan trọng) và mức độ.',
  },
  {
    icon: Download,
    title: "Áp dụng & tải về",
    description: 'Nhấn "Áp dụng & Xuất ảnh" rồi tải kết quả về máy.',
  },
];

const stepsEn = [
  {
    icon: MousePointerSquareDashed,
    title: "Drag a selection box",
    description:
      "Drag a rectangle over each area you want to hide (you can draw multiple boxes).",
  },
  {
    icon: Sparkles,
    title: "Choose an effect",
    description:
      'Select "Blur", "Pixelate", or "Solid cover" (recommended for important info) and its intensity.',
  },
  {
    icon: Download,
    title: "Apply & download",
    description: 'Click "Apply & Export" then download the result.',
  },
];

const featuresVi = [
  {
    icon: EyeOff,
    title: "Che chính xác từng vùng",
    description:
      "Kéo bao nhiêu khung tùy ý, mỗi khung xử lý độc lập — chỉ đúng vùng bạn chọn bị ảnh hưởng.",
  },
  {
    icon: Grid3x3,
    title: "3 hiệu ứng, không thể khôi phục",
    description:
      "Làm mờ, Pixelate hoặc Che đặc (khối màu phẳng) — cả ba đều không thể khôi phục lại nội dung gốc.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Đặc biệt quan trọng vì ảnh xử lý ở đây thường chứa thông tin nhạy cảm — xử lý hoàn toàn trên trình duyệt.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: EyeOff,
    title: "Precisely censors each area",
    description:
      "Draw as many boxes as you like — each is processed independently, affecting only the area you selected.",
  },
  {
    icon: Grid3x3,
    title: "3 permanent effects",
    description:
      "Blur, Pixelate, or Solid cover (flat color block) — none of these can be reversed to reveal the original content.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "Especially important since images here often contain sensitive info — processed entirely in your browser.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Việc làm mờ/che diễn ra hoàn toàn trên trình duyệt của bạn — đây là điều quan trọng vì ảnh bạn xử lý ở đây thường chứa thông tin nhạy cảm (số tài khoản, CCCD, tên, số tiền...).",
  },
  {
    question: 'Nên chọn "Làm mờ", "Pixelate" hay "Che đặc"?',
    answer:
      'Với thông tin thật sự quan trọng (số thẻ, số CCCD, mã OTP...), hãy dùng "Che đặc" — phủ kín bằng khối màu đặc nên không thể khôi phục lại nội dung gốc bằng bất kỳ cách nào. "Làm mờ"/"Pixelate" chỉ nên dùng cho mục đích thẩm mỹ hoặc thông tin ít nhạy cảm hơn: ở mức độ nhẹ, nhất là với khung chọn nhỏ hoặc chữ số tương phản cao, vẫn có thể còn sót lại hình dạng lờ mờ — nên chọn mức "Mạnh" hoặc tăng kích thước khung nếu vẫn dùng 2 hiệu ứng này.',
  },
  {
    question: "Tôi có thể che nhiều vùng trên cùng một ảnh không?",
    answer:
      'Có, bạn kéo bao nhiêu khung chữ nhật tùy ý; mỗi khung được xử lý độc lập và có thể xóa riêng lẻ bằng nút "×" ở góc khung.',
  },
  {
    question: "Vùng ngoài khung chọn có bị ảnh hưởng không?",
    answer:
      "Không, chỉ đúng phần bên trong khung chữ nhật bạn kéo bị làm mờ/che — phần còn lại của ảnh giữ nguyên độ nét gốc.",
  },
  {
    question: "Công cụ này có liên quan gì đến Xóa metadata ảnh không?",
    answer:
      "Có, hai công cụ bổ trợ cho nhau khi bảo vệ quyền riêng tư trước khi đăng ảnh: Che mờ giấu nội dung nhìn thấy bằng mắt, còn Xóa metadata xóa dữ liệu ẩn (GPS, thiết bị...) không hiển thị trực tiếp trên ảnh.",
  },
  {
    question: "Ảnh xuất ra có giữ nguyên kích thước và định dạng gốc không?",
    answer:
      "Có, ảnh kết quả giữ nguyên kích thước và định dạng (JPG/PNG/WebP) của ảnh gốc, chỉ khác các vùng bạn đã chọn để che/làm mờ.",
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. Blurring/censoring happens entirely in your browser — this matters because images here often contain sensitive info (account numbers, ID cards, names, amounts...).",
  },
  {
    question: 'Should I choose "Blur", "Pixelate", or "Solid cover"?',
    answer:
      'For truly critical info (card numbers, ID numbers, OTP codes...), use "Solid cover" — it fills the area with an opaque color block, making the original content unrecoverable by any means. "Blur"/"Pixelate" should only be used for cosmetic purposes or less-sensitive info: at low intensity, especially with a small box or high-contrast digits, a faint shape may still be discernible — use "Strong" intensity or a larger box if you stick with these two effects.',
  },
  {
    question: "Can I censor multiple areas on the same image?",
    answer:
      'Yes, draw as many rectangles as you like; each box is handled independently and can be removed individually with the "×" button at its corner.',
  },
  {
    question: "Is the area outside the selection affected?",
    answer:
      "No, only the content inside the rectangle you drew is blurred/censored — the rest of the image keeps its original sharpness.",
  },
  {
    question: "How does this relate to the Remove Image Metadata tool?",
    answer:
      "They complement each other for privacy before posting a photo: this tool hides visible content, while Remove Image Metadata strips hidden data (GPS, device info...) not directly shown on the image.",
  },
  {
    question: "Does the output keep the original size and format?",
    answer:
      "Yes, the result keeps the original size and format (JPG/PNG/WebP) — only the areas you selected to blur/censor are changed.",
  },
];

const T = {
  heroLine1: {
    vi: "Làm mờ / Che thông tin nhạy cảm —",
    en: "Blur / Censor Sensitive Info —",
  },
  heroLine2: { vi: "bảo vệ quyền riêng tư", en: "Protect Your Privacy" },
  subtitle: {
    vi: "Kéo khung chữ nhật lên số tài khoản, tên, số tiền hoặc bất kỳ vùng nhạy cảm nào trong ảnh chụp hóa đơn, sao kê, bảng điểm... rồi làm mờ hoặc pixelate. Xử lý hoàn toàn trên trình duyệt, không upload lên server.",
    en: "Drag a rectangle over an account number, name, amount, or any sensitive area in a receipt, statement, or transcript photo, then blur or pixelate it. Processed entirely in your browser, no upload to a server.",
  },
  aboutHeading: {
    vi: "Công cụ làm mờ / che nhạy cảm này dùng để làm gì?",
    en: "What is this blur/censor tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "blur-censor-image" && tool.available)
  .slice(0, 3);

export default function CensorBlurPageContent() {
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
        <CensorBlurTool />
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
