import type { Metadata } from "next";
import { Upload, SlidersHorizontal, ImageDown, Download, Gauge, PackageCheck, ShieldCheck } from "lucide-react";
import CompressionTool from "@/components/compress/CompressionTool";
import { tools, CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
  {
    icon: Upload,
    title: "Tải ảnh lên",
    description: "Kéo-thả, bấm để chọn ảnh, hoặc nhấn Ctrl+V để dán từ clipboard.",
  },
  {
    icon: SlidersHorizontal,
    title: "Chỉnh chất lượng",
    description: "Điều chỉnh thanh trượt chất lượng nén theo nhu cầu.",
  },
  {
    icon: ImageDown,
    title: "Chọn định dạng",
    description: "Bật tuỳ chọn chuyển sang WebP nếu muốn nén PNG hiệu quả hơn.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Tải về từng ảnh, hoặc bấm \"Tải tất cả (.zip)\" nếu xử lý nhiều ảnh.",
  },
];

const features = [
  {
    icon: Gauge,
    title: "Cân bằng dung lượng & chất lượng",
    description: "Tùy chỉnh mức nén từ nhẹ đến tối đa, xem trước kết quả trước khi tải về.",
  },
  {
    icon: PackageCheck,
    title: "Nén hàng loạt, tải 1 lần",
    description: "Xử lý nhiều ảnh cùng lúc và đóng gói kết quả vào 1 file .zip, tiết kiệm thời gian.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description: "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

export const metadata: Metadata = {
  title: "Nén ảnh online miễn phí — Giảm dung lượng JPG, PNG, WebP",
  description:
    "Nén ảnh JPG, PNG, WebP miễn phí ngay trên trình duyệt. Giảm dung lượng nhanh, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình nén ảnh diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Nên chọn mức chất lượng bao nhiêu là hợp lý?",
    answer:
      "Mức 60–80% thường cho kết quả cân bằng giữa dung lượng và chất lượng hình ảnh. Nếu cần dung lượng nhỏ nhất có thể, hãy thử mức dưới 50%.",
  },
  {
    question: "Vì sao ảnh PNG giảm dung lượng ít hơn ảnh JPG?",
    answer:
      "PNG là định dạng nén không mất dữ liệu (lossless) nên mức giảm dung lượng thường thấp hơn JPG/WebP. Nếu muốn giảm dung lượng PNG nhiều hơn, bạn có thể cân nhắc đổi sang định dạng WebP.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "compress-image" && tool.available)
  .slice(0, 3);

export default function NenAnhPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Nén ảnh" categoryName={CATEGORY_DISPLAY_NAME.image} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Nén ảnh online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          JPG, PNG, WebP
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Kéo-thả hoặc chọn ảnh, tùy chỉnh mức chất lượng và tải về ảnh đã nén ngay lập tức.
        Xử lý hoàn toàn trên trình duyệt của bạn, không cần upload lên server.
      </p>

      <div className="mt-8">
        <CompressionTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ nén ảnh này dùng để làm gì?
        </h2>
        <ToolFeatureGrid features={features} />
      </section>

      {/* How to use */}
      <StepGuide steps={steps} />

      {/* FAQ */}
      <ToolFaqSection faqs={faqs} />

      {/* Related Tools */}
      <RelatedToolsSection tools={otherTools} />
    </div>
  );
}
