import type { Metadata } from "next";
import { Upload, Cpu, Wand2, Download, Sparkles, SmartphoneNfc, ShieldCheck } from "lucide-react";
import { BgRemoveTool } from "@/components/bg-remove/BgRemoveToolClient";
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

const features = [
  {
    icon: Sparkles,
    title: "AI nhận diện tự động",
    description: "Mô hình ONNX chạy qua WebAssembly tự động tách đối tượng chính khỏi phông nền, không cần chọn tay.",
  },
  {
    icon: SmartphoneNfc,
    title: "Chạy tốt cả trên điện thoại",
    description: "Tự động thu nhỏ ảnh độ phân giải cao về mức an toàn trước khi xử lý, tránh lỗi hết bộ nhớ trên máy yếu.",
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
  title: "Xóa nền ảnh online miễn phí — AI tự động, không upload server",
  description:
    "Xóa phông nền ảnh tự động bằng AI ngay trên trình duyệt. Miễn phí, bảo mật tuyệt đối — ảnh không rời khỏi thiết bị của bạn.",
};

const faqs = [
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

const otherTools = tools
  .filter((tool) => tool.slug !== "remove-background" && tool.available)
  .slice(0, 3);

export default function XoaNenAnhPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Xóa nền ảnh" categoryName={CATEGORY_DISPLAY_NAME.ai} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Xóa nền ảnh online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          AI tự động
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Tải ảnh lên và AI sẽ tự động phát hiện và xóa phông nền trong vài giây.
        Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của bạn.
      </p>

      <div className="mt-8">
        <BgRemoveTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ xóa nền ảnh AI này dùng để làm gì?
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
