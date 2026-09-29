"use client";

import { Upload, Sparkles, SlidersHorizontal, Download, ShieldCheck } from "lucide-react";
import { BlurBackgroundTool } from "@/components/blur-background/BlurBackgroundToolClient";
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
    description: "Tải lên ảnh có chủ thể rõ ràng (người, vật, sản phẩm).",
  },
  {
    icon: Sparkles,
    title: "AI tự nhận diện chủ thể",
    description: "Model AI tự động tách chủ thể khỏi nền, không cần chọn thủ công.",
  },
  {
    icon: SlidersHorizontal,
    title: "Chỉnh cường độ mờ",
    description: "Kéo thanh trượt để chọn mức mờ nền vừa ý, xem trước ngay lập tức.",
  },
  {
    icon: Download,
    title: "Tải ảnh kết quả",
    description: "Nhấn tải về để lưu ảnh với hiệu ứng nền mờ kiểu chụp chân dung.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description: "Upload a photo with a clear subject (person, object, product).",
  },
  {
    icon: Sparkles,
    title: "AI detects the subject",
    description:
      "The AI model automatically separates the subject from the background — no manual selection needed.",
  },
  {
    icon: SlidersHorizontal,
    title: "Adjust blur amount",
    description:
      "Drag the slider to pick your preferred blur level, previewed instantly.",
  },
  {
    icon: Download,
    title: "Download the result",
    description: "Download to save the image with a portrait-style blurred background.",
  },
];

const featuresVi = [
  {
    icon: Sparkles,
    title: "AI tách chủ thể tự động",
    description:
      "Không cần vẽ khung hay chọn vùng thủ công — AI tự nhận diện chủ thể chính trong ảnh.",
  },
  {
    icon: SlidersHorizontal,
    title: "Tùy chỉnh cường độ mờ",
    description: "Kéo thanh trượt để có hiệu ứng bokeh nhẹ nhàng hoặc mờ đậm tùy thích.",
    color: "amber" as const,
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
    title: "Automatic AI subject detection",
    description:
      "No manual box-drawing or selection needed — the AI automatically finds the main subject.",
  },
  {
    icon: SlidersHorizontal,
    title: "Adjustable blur strength",
    description:
      "Drag the slider for a subtle bokeh or a strong background blur, your choice.",
    color: "amber" as const,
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
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Model AI được tải về và chạy ngay trên trình duyệt của bạn (WebAssembly) — ảnh không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Vì sao lần đầu dùng lại chậm hơn các lần sau?",
    answer:
      "Lần đầu tiên, trình duyệt cần tải model AI (~12MB) về máy. Từ lần thứ 2 trở đi, model được lưu cache nên xử lý gần như ngay lập tức.",
  },
  {
    question: "Tôi có thể chỉnh lại cường độ mờ sau khi xử lý xong không?",
    answer:
      'Có, kéo thanh trượt "Cường độ mờ" sau khi ảnh đã xử lý xong — công cụ chỉ ghép lại hiệu ứng, không cần chạy lại AI nên rất nhanh.',
  },
  {
    question: "Vì sao đôi khi thấy 1 viền mờ nhẹ quanh chủ thể?",
    answer:
      "Đây là đánh đổi kỹ thuật để giữ tốc độ xử lý nhanh: ảnh nền được làm mờ trước khi ghép chủ thể sắc nét lên trên, nên có thể để lại 1 viền nhòe rất nhẹ ở rìa chủ thể — thường khó nhận ra ở kích thước xem bình thường.",
  },
  {
    question:
      "AI chỉ giữ nét 1 chủ thể, tôi muốn giữ nét thêm vùng khác (vd bó hoa) thì sao?",
    answer:
      'Sau khi ảnh xử lý xong, tìm khung nhỏ "Giữ nét thêm 1 vùng khác?" trong bảng điều khiển bên trái — kéo khung lên đúng vùng bạn muốn giữ nét, công cụ sẽ ghép lại ngay mà không cần chạy lại AI.',
  },
];

const faqsEn = [
  {
    question: "Is my image uploaded to any server?",
    answer:
      "No. The AI model is downloaded and runs right in your browser (WebAssembly) — your image is never sent to any server.",
  },
  {
    question: "Why is the first use slower than later ones?",
    answer:
      "The first time, your browser needs to download the AI model (~12MB). From the second time on, the model is cached, so processing is nearly instant.",
  },
  {
    question: "Can I adjust the blur amount after processing?",
    answer:
      'Yes, drag the "Blur amount" slider after the image is processed — the tool only recomposites the effect, no need to rerun the AI, so it\'s very fast.',
  },
  {
    question: "Why do I sometimes see a faint halo around the subject?",
    answer:
      "This is a technical tradeoff to keep processing fast: the background is blurred before the sharp subject is composited on top, which can leave a very faint blur ring at the subject's edge — usually hard to notice at normal viewing size.",
  },
  {
    question:
      "The AI only keeps one subject sharp — what if I want to keep another area sharp too (e.g. flowers)?",
    answer:
      'Once the image is processed, look for the small "Keep another area sharp?" box in the left-side panel — drag a box over the area you want, and the tool recomposites instantly without rerunning the AI.',
  },
];

const T = {
  heroLine1: {
    vi: "Làm mờ nền ảnh online miễn phí —",
    en: "Free Online Background Blur —",
  },
  heroLine2: { vi: "hiệu ứng chụp chân dung bằng AI", en: "AI Portrait-Style Effect" },
  subtitle: {
    vi: "Tải ảnh lên, AI tự động nhận diện chủ thể và làm mờ nền phía sau như chụp bằng ống kính chuyên nghiệp. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của bạn.",
    en: "Upload your photo and the AI automatically detects the subject and blurs the background like a professional lens shot. Processed entirely in your browser — your image never leaves your device.",
  },
  aboutHeading: {
    vi: "Công cụ làm mờ nền ảnh này dùng để làm gì?",
    en: "What is this background blur tool for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "blur-background" && tool.available)
  .slice(0, 3);

export default function BlurBackgroundPageContent() {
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
        <BlurBackgroundTool />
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
