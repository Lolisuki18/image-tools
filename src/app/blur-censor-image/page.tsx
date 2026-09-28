import type { Metadata } from "next";
import { MousePointerSquareDashed, Sparkles, Download, EyeOff, Grid3x3, ShieldCheck } from "lucide-react";
import CensorBlurTool from "@/components/censor-blur/CensorBlurTool";
import { tools, CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
  {
    icon: MousePointerSquareDashed,
    title: "Kéo khung chọn",
    description: "Kéo khung chữ nhật lên từng vùng cần che (có thể kéo nhiều khung).",
  },
  {
    icon: Sparkles,
    title: "Chọn hiệu ứng",
    description: "Chọn \"Làm mờ\", \"Pixelate\" hoặc \"Che đặc\" (khuyên dùng cho thông tin quan trọng) và mức độ.",
  },
  {
    icon: Download,
    title: "Áp dụng & tải về",
    description: "Nhấn \"Áp dụng & Xuất ảnh\" rồi tải kết quả về máy.",
  },
];

const features = [
  {
    icon: EyeOff,
    title: "Che chính xác từng vùng",
    description: "Kéo bao nhiêu khung tùy ý, mỗi khung xử lý độc lập — chỉ đúng vùng bạn chọn bị ảnh hưởng.",
  },
  {
    icon: Grid3x3,
    title: "3 hiệu ứng, không thể khôi phục",
    description: "Làm mờ, Pixelate hoặc Che đặc (khối màu phẳng) — cả ba đều không thể khôi phục lại nội dung gốc.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description: "Đặc biệt quan trọng vì ảnh xử lý ở đây thường chứa thông tin nhạy cảm — xử lý hoàn toàn trên trình duyệt.",
    color: "emerald" as const,
  },
];

export const metadata: Metadata = {
  title: "Làm mờ / Che thông tin nhạy cảm trong ảnh online miễn phí",
  description:
    "Kéo khung chữ nhật để làm mờ hoặc pixelate vùng nhạy cảm (số tài khoản, tên, số tiền...) trong ảnh trước khi chia sẻ. Xử lý hoàn toàn trên trình duyệt, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Việc làm mờ/che diễn ra hoàn toàn trên trình duyệt của bạn — đây là điều quan trọng vì ảnh bạn xử lý ở đây thường chứa thông tin nhạy cảm (số tài khoản, CCCD, tên, số tiền...).",
  },
  {
    question: "Nên chọn \"Làm mờ\", \"Pixelate\" hay \"Che đặc\"?",
    answer:
      "Với thông tin thật sự quan trọng (số thẻ, số CCCD, mã OTP...), hãy dùng \"Che đặc\" — phủ kín bằng khối màu đặc nên không thể khôi phục lại nội dung gốc bằng bất kỳ cách nào. \"Làm mờ\"/\"Pixelate\" chỉ nên dùng cho mục đích thẩm mỹ hoặc thông tin ít nhạy cảm hơn: ở mức độ nhẹ, nhất là với khung chọn nhỏ hoặc chữ số tương phản cao, vẫn có thể còn sót lại hình dạng lờ mờ — nên chọn mức \"Mạnh\" hoặc tăng kích thước khung nếu vẫn dùng 2 hiệu ứng này.",
  },
  {
    question: "Tôi có thể che nhiều vùng trên cùng một ảnh không?",
    answer:
      "Có, bạn kéo bao nhiêu khung chữ nhật tùy ý; mỗi khung được xử lý độc lập và có thể xóa riêng lẻ bằng nút \"×\" ở góc khung.",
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

const otherTools = tools.filter((tool) => tool.slug !== "blur-censor-image" && tool.available).slice(0, 3);

export default function CheMoAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Làm mờ / Che nhạy cảm" categoryName={CATEGORY_DISPLAY_NAME.utility} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Làm mờ / Che thông tin nhạy cảm —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          bảo vệ quyền riêng tư
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Kéo khung chữ nhật lên số tài khoản, tên, số tiền hoặc bất kỳ vùng nhạy cảm nào trong ảnh
        chụp hóa đơn, sao kê, bảng điểm... rồi làm mờ hoặc pixelate. Xử lý hoàn toàn trên trình
        duyệt, không upload lên server.
      </p>

      <div className="mt-8">
        <CensorBlurTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ làm mờ / che nhạy cảm này dùng để làm gì?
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
