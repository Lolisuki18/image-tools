import type { Metadata } from "next";
import { ClipboardPaste, Palette, Download, AppWindowMac, Sparkles, ShieldCheck } from "lucide-react";
import ScreenshotFrameTool from "@/components/screenshot-frame/ScreenshotFrameTool";
import { tools, CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
  {
    icon: ClipboardPaste,
    title: "Dán hoặc kéo-thả",
    description: "Kéo-thả ảnh chụp màn hình vào, hoặc bấm Ctrl+V để dán từ clipboard.",
  },
  {
    icon: Palette,
    title: "Chọn nền & khung",
    description: "Chọn màu nền/gradient và kiểu khung (macOS, trình duyệt...) ưng ý.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Bấm \"Tải ảnh đã đóng khung\" để tải file PNG kết quả về máy.",
  },
];

const features = [
  {
    icon: AppWindowMac,
    title: "Khung cửa sổ chuyên nghiệp",
    description: "Tự động thêm khung cửa sổ macOS/trình duyệt, bo góc và đổ bóng — ảnh chụp màn hình trông chỉn chu ngay lập tức.",
  },
  {
    icon: Sparkles,
    title: "Nền gradient tự động",
    description: "Chế độ nền \"Tự động\" phân tích màu chủ đạo của ảnh để dựng gradient hợp tông, hoặc chọn preset dựng sẵn.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description: "Toàn bộ xử lý diễn ra trên trình duyệt của bạn bằng Canvas — ảnh không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

export const metadata: Metadata = {
  title: "Đóng khung ảnh chụp màn hình online miễn phí — Khung macOS, nền gradient",
  description:
    "Thêm khung cửa sổ macOS, nền gradient và đổ bóng đẹp cho ảnh chụp màn hình chỉ 1 click. Hỗ trợ dán clipboard, xử lý hoàn toàn trên trình duyệt.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ việc vẽ khung, nền và đổ bóng diễn ra trên trình duyệt của bạn bằng Canvas, không có bước upload nào.",
  },
  {
    question: "Tôi có thể dán ảnh trực tiếp từ clipboard không cần lưu file không?",
    answer:
      "Có, bấm Ctrl+V sau khi chụp màn hình (ví dụ bằng công cụ chụp màn hình có sẵn của hệ điều hành) để dán thẳng vào công cụ mà không cần lưu file trung gian.",
  },
  {
    question: "Công cụ có hỗ trợ nhiều kiểu khung (Windows, trình duyệt...) không?",
    answer:
      "Có 3 kiểu: macOS (3 chấm tròn góc trên), Trình duyệt (thêm thanh địa chỉ giả lập) và Không khung (chỉ bo góc + đổ bóng, không có dải tiêu đề) — chọn ở mục \"Kiểu khung\".",
  },
  {
    question: "Màu nền \"Tự động\" hoạt động như thế nào?",
    answer:
      "Công cụ tự phân tích chính ảnh chụp màn hình của bạn để lấy ra 2 màu chủ đạo rồi dựng thành gradient nền hợp màu — không cần tự chọn, mặc định luôn bật. Bạn vẫn có thể đổi sang các preset màu dựng sẵn khác bất cứ lúc nào.",
  },
  {
    question: "Tôi có chỉnh được khoảng đệm và độ đổ bóng không?",
    answer:
      "Có, dùng 2 thanh trượt \"Khoảng đệm\" và \"Độ đổ bóng\" để tinh chỉnh — kéo độ đổ bóng về 0% nếu muốn ảnh không có bóng đổ.",
  },
  {
    question: "Ảnh gốc có bị cắt xén hay thay đổi tỷ lệ không?",
    answer:
      "Không, toàn bộ nội dung ảnh chụp màn hình gốc được giữ nguyên vẹn bên trong khung, chỉ có phần nền và khung xung quanh là được thêm mới.",
  },
  {
    question: "Ảnh xuất ra có chất lượng cao không, dùng được ảnh chụp màn hình độ phân giải lớn không?",
    answer:
      "Có, công cụ xuất file PNG ở đúng độ phân giải nguồn (cộng thêm phần khung/nền), phù hợp với ảnh chụp màn hình Retina/4K.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "dep-anh-chup-man-hinh" && tool.available)
  .slice(0, 3);

export default function DepAnhChupManHinhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Đóng khung ảnh chụp màn hình" categoryName={CATEGORY_DISPLAY_NAME.image} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Đóng khung ảnh chụp màn hình —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          đẹp chỉ 1 click
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Thêm khung cửa sổ macOS, nền gradient tươi sáng và đổ bóng nhẹ cho ảnh chụp màn hình để
        chèn vào slide, báo cáo hoặc bài đăng blog. Hỗ trợ dán clipboard, xử lý hoàn toàn trên
        trình duyệt.
      </p>

      <div className="mt-8">
        <ScreenshotFrameTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ đóng khung ảnh chụp màn hình này dùng để làm gì?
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
