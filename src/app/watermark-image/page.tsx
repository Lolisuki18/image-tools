import type { Metadata } from "next";
import { Upload, Stamp, SlidersHorizontal, Download, Layers, ShieldCheck } from "lucide-react";
import { WatermarkTool } from "@/components/watermark/WatermarkToolClient";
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
    description: "Tải lên một hoặc nhiều ảnh (JPG, PNG, WebP).",
  },
  {
    icon: Stamp,
    title: "Chọn logo hoặc chữ",
    description: "Chọn chế độ Logo ảnh hoặc Văn bản để làm watermark.",
  },
  {
    icon: SlidersHorizontal,
    title: "Chỉnh vị trí & độ mờ",
    description: "Cấu hình độ mờ, kích thước và vị trí (lưới 9 ô), xem trước trực tiếp.",
  },
  {
    icon: Download,
    title: "Áp dụng & tải về",
    description: "Nhấn \"Áp dụng cho tất cả\" rồi tải từng ảnh hoặc cả file ZIP.",
  },
];

const features = [
  {
    icon: Layers,
    title: "Đóng dấu hàng loạt",
    description: "Cấu hình một lần, áp dụng đồng loạt cho cả danh sách ảnh — không cần chỉnh tay từng ảnh.",
  },
  {
    icon: Stamp,
    title: "Logo ảnh hoặc chữ chìm",
    description: "Dùng logo PNG nền trong suốt hoặc nhập văn bản tùy chỉnh (ví dụ \"DRAFT\", tên thương hiệu).",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description: "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị, không giới hạn lượt dùng.",
    color: "emerald" as const,
  },
];

export const metadata: Metadata = {
  title: "Đóng dấu / Watermark ảnh hàng loạt online miễn phí",
  description:
    "Đóng logo hoặc chữ chìm lên nhiều ảnh cùng lúc, chọn độ mờ và vị trí, tải từng ảnh hoặc cả file ZIP. Xử lý ngay trên trình duyệt, không upload lên máy chủ.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình đóng watermark diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Công cụ xử lý được bao nhiêu ảnh cùng lúc?",
    answer:
      "Không giới hạn số lượng ảnh tải lên. Ảnh được xử lý song song (tối đa 3 ảnh một lúc) để tận dụng tốc độ máy bạn mà không làm trình duyệt bị treo.",
  },
  {
    question: "Logo nên dùng định dạng ảnh gì?",
    answer:
      "Nên dùng PNG có nền trong suốt để logo hòa vào ảnh nền tự nhiên, không bị khung nền trắng/đen bao quanh. JPG và WebP cũng được hỗ trợ nếu logo của bạn không cần nền trong suốt.",
  },
  {
    question: "Vị trí đóng dấu có tùy chỉnh tự do được không?",
    answer:
      "Ở phiên bản này, vị trí được chọn theo lưới 9 ô cố định (góc, cạnh, chính giữa) thay vì kéo-thả tự do, để đảm bảo watermark luôn thẳng hàng và dễ căn chỉnh nhất quán trên nhiều ảnh.",
  },
  {
    question: "Cấu hình (vị trí, độ mờ, kích thước) áp dụng riêng hay chung cho tất cả ảnh?",
    answer:
      "Áp dụng chung một cấu hình cho toàn bộ ảnh trong danh sách — đúng với nhu cầu đóng dấu hàng loạt nhanh, không cần chỉnh tay từng ảnh một.",
  },
  {
    question: "Nếu tôi thêm ảnh mới sau khi đã bấm \"Áp dụng\" thì sao?",
    answer:
      "Ảnh mới sẽ ở trạng thái \"Chờ áp dụng\" và không tự động xử lý — chúng sẽ được đóng watermark ở lần bấm \"Áp dụng cho tất cả\" tiếp theo, cùng với toàn bộ danh sách hiện tại.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "watermark-image" && tool.available)
  .slice(0, 3);

export default function DongDauAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Đóng dấu ảnh" categoryName={CATEGORY_DISPLAY_NAME.image} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Đóng dấu / Watermark ảnh hàng loạt —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Đóng logo hoặc chữ chìm lên nhiều ảnh cùng lúc, chọn độ mờ và vị trí, rồi tải từng ảnh
        hoặc cả file ZIP. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của
        bạn.
      </p>

      <div className="mt-8">
        <WatermarkTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ đóng dấu ảnh này dùng để làm gì?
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
