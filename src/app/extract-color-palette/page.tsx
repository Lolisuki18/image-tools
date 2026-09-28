import type { Metadata } from "next";
import { Upload, Layers, Copy, Palette, Pipette, ShieldCheck } from "lucide-react";
import { PaletteTool } from "@/components/palette/PaletteToolClient";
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
    description: "Tải lên một tấm ảnh bất kỳ có màu sắc bạn muốn phân tích.",
  },
  {
    icon: Layers,
    title: "Tự động phân tích",
    description: "Công cụ tự động phân tích và hiển thị 5 màu chủ đạo.",
  },
  {
    icon: Copy,
    title: "Sao chép mã màu",
    description: "Bấm vào ô HEX hoặc RGB của từng màu để sao chép ngay.",
  },
];

const features = [
  {
    icon: Pipette,
    title: "Color quantization thông minh",
    description: "Nhóm điểm ảnh có màu gần giống nhau thành từng cụm rồi chọn màu đại diện của cụm lớn nhất, chính xác hơn đếm màu đơn lẻ.",
  },
  {
    icon: Palette,
    title: "Xuất cả HEX lẫn RGB",
    description: "Mỗi màu kèm sẵn mã HEX (cho CSS/web) và RGB (cho phần mềm đồ họa), bấm 1 lần là copy xong.",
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
  title: "Trích xuất bảng màu từ ảnh online miễn phí — Lấy mã màu HEX, RGB",
  description:
    "Lấy bảng màu chủ đạo HEX/RGB từ một tấm ảnh ngay trên trình duyệt. Miễn phí, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình phân tích màu diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Thuật toán chọn 5 màu \"chủ đạo\" hoạt động như thế nào?",
    answer:
      "Công cụ nhóm các điểm ảnh có màu gần giống nhau lại thành từng cụm (color quantization), rồi chọn ra màu đại diện của những cụm lớn nhất — khác với việc chỉ đếm màu xuất hiện nhiều nhất theo từng điểm ảnh đơn lẻ.",
  },
  {
    question: "Ảnh PNG có nền trong suốt thì sao?",
    answer:
      "Vùng trong suốt không được tính là một màu trong bảng màu — công cụ chỉ phân tích các điểm ảnh có màu thực sự hiển thị.",
  },
  {
    question: "Vì sao cố định 5 màu, có đổi được số lượng không?",
    answer:
      "5 màu là mức phù hợp cho hầu hết nhu cầu thiết kế (màu chủ đạo + các màu phụ). Hiện tại số lượng đang cố định để giữ giao diện đơn giản.",
  },
  {
    question: "Khi nào nên dùng HEX, khi nào dùng RGB?",
    answer:
      "HEX (vd. #3B82F6) thường dùng trong CSS/thiết kế web. RGB (vd. rgb(59, 130, 246)) tiện hơn khi làm việc với một số phần mềm đồ họa hoặc code xử lý màu theo từng kênh.",
  },
  {
    question: "Công cụ có xử lý được nhiều ảnh cùng lúc không?",
    answer:
      "Hiện tại công cụ xử lý 1 ảnh mỗi lượt — bấm \"Chọn ảnh khác\" để phân tích ảnh tiếp theo.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "extract-color-palette" && tool.available)
  .slice(0, 3);

export default function TrichXuatMauPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Trích xuất bảng màu" categoryName={CATEGORY_DISPLAY_NAME.utility} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Trích xuất bảng màu từ ảnh —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          lấy mã HEX, RGB tức thì
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Thấy một tấm ảnh có màu sắc đẹp và muốn lấy mã màu để dùng cho thiết kế? Tải ảnh lên,
        nhận ngay 5 màu chủ đạo kèm mã HEX/RGB để copy. Xử lý hoàn toàn trên trình duyệt.
      </p>

      <div className="mt-8">
        <PaletteTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ trích xuất bảng màu này dùng để làm gì?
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
