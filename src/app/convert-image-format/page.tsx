import type { Metadata } from "next";
import { Upload, RefreshCcw, Download, FileImage, Layers3, ShieldCheck } from "lucide-react";
import ConvertTool from "@/components/convert/ConvertTool";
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
    description: "Kéo-thả, chọn ảnh, hoặc nhấn Ctrl+V để dán từ clipboard.",
  },
  {
    icon: RefreshCcw,
    title: "Chọn định dạng đích",
    description: "Chọn JPG, PNG hoặc WebP và điều chỉnh chất lượng nếu cần.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Tải từng ảnh, hoặc bấm \"Tải tất cả (.zip)\" nếu xử lý nhiều ảnh.",
  },
];

const features = [
  {
    icon: FileImage,
    title: "Nhận nhiều, xuất 3 định dạng",
    description: "Nhận đầu vào JPG, PNG, WebP, AVIF, GIF, BMP — xuất ra đúng 1 trong 3 định dạng phổ biến JPG/PNG/WebP.",
  },
  {
    icon: Layers3,
    title: "Chuyển đổi hàng loạt",
    description: "Xử lý nhiều ảnh cùng lúc và tải về gọn trong 1 file .zip, không cần chuyển từng ảnh một.",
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
  title: "Đổi định dạng ảnh online miễn phí — JPG, PNG, WebP",
  description:
    "Chuyển đổi ảnh qua lại giữa JPG, PNG và WebP ngay trên trình duyệt, không cần upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình chuyển đổi định dạng diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Vì sao dung lượng ảnh sau khi đổi định dạng lại tăng lên?",
    answer:
      "PNG là định dạng nén không mất dữ liệu (lossless), nên khi chuyển một ảnh JPG (vốn đã nén mất dữ liệu) sang PNG, dung lượng có thể tăng thay vì giảm. Nếu mục tiêu của bạn là giảm dung lượng, hãy chọn JPG hoặc WebP, hoặc dùng công cụ Nén ảnh sau khi chuyển đổi.",
  },
  {
    question: "Tôi nên chọn JPG, PNG hay WebP?",
    answer:
      "JPG phù hợp với ảnh chụp, cho dung lượng nhỏ nhưng không hỗ trợ nền trong suốt. PNG phù hợp khi cần nền trong suốt hoặc giữ nguyên chất lượng tuyệt đối (ảnh chụp màn hình, logo). WebP là lựa chọn cân bằng hiện đại, vừa nén tốt vừa hỗ trợ trong suốt, phù hợp cho web.",
  },
  {
    question: "Vì sao chỉ chuyển đổi được sang JPG, PNG, WebP mà không có định dạng khác?",
    answer:
      "Đây là 3 định dạng duy nhất mà trình duyệt có thể tạo ra trực tiếp mà không cần phần mềm hỗ trợ thêm. Ở chiều ngược lại, bạn vẫn có thể tải lên ảnh AVIF, GIF hoặc BMP làm ảnh gốc — công cụ sẽ chuyển chúng thành JPG, PNG hoặc WebP. Lưu ý: nếu ảnh gốc là GIF động, kết quả chuyển đổi chỉ lấy khung hình đầu tiên.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "convert-image-format" && tool.available)
  .slice(0, 3);

export default function DoiDinhDangAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Đổi định dạng ảnh" categoryName={CATEGORY_DISPLAY_NAME.image} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Đổi định dạng ảnh online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          JPG, PNG, WebP
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Kéo-thả hoặc chọn ảnh, chọn định dạng đích và tải về ngay lập tức. Xử lý hoàn toàn
        trên trình duyệt của bạn, không cần upload lên server.
      </p>

      <div className="mt-8">
        <ConvertTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ đổi định dạng ảnh này dùng để làm gì?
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
