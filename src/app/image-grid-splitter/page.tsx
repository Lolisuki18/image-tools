import type { Metadata } from "next";
import { Crop, Grid3x3, Download, LayoutGrid, FileArchive, ShieldCheck } from "lucide-react";
import { GridSplitterTool } from "@/components/grid-splitter/GridSplitterToolClient";
import { tools, CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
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
    description: "Bấm \"Chia ảnh & Tải .zip\" để tải toàn bộ mảnh ảnh về máy.",
  },
];

const features = [
  {
    icon: LayoutGrid,
    title: "4 mẫu lưới linh hoạt",
    description: "Chia ảnh vuông thành carousel dọc/ngang (1x3, 3x1) hoặc lưới đều (2x2, 3x3) phủ kín trang cá nhân.",
  },
  {
    icon: FileArchive,
    title: "Tải trọn bộ 1 file .zip",
    description: "Toàn bộ mảnh ảnh được đặt tên đúng thứ tự tile-01, tile-02... và đóng gói sẵn vào 1 file .zip.",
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
  title: "Chia lưới ảnh cho Social (Carousel) online miễn phí — 1x3, 3x3, tải .zip",
  description:
    "Cắt vuông và chia ảnh thành nhiều mảnh lưới (1x3, 3x1, 2x2, 3x3) để đăng carousel/grid Instagram, Facebook, tải về 1 file .zip. Xử lý hoàn toàn trên trình duyệt.",
};

const faqs = [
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

const otherTools = tools.filter((tool) => tool.slug !== "image-grid-splitter" && tool.available).slice(0, 3);

export default function ChiaLuoiAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Chia lưới ảnh Social" categoryName={CATEGORY_DISPLAY_NAME.image} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Chia lưới ảnh cho Social —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          đăng carousel chuẩn đẹp
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Cắt vuông rồi chia ảnh thành nhiều mảnh lưới (1x3, 3x1, 2x2, 3x3) để đăng carousel vuốt
        ngang hoặc phủ kín trang cá nhân, tải về ngay 1 file .zip. Xử lý hoàn toàn trên trình
        duyệt, không upload lên server.
      </p>

      <div className="mt-8">
        <GridSplitterTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ chia lưới ảnh Social này dùng để làm gì?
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
