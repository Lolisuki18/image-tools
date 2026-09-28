import type { Metadata } from "next";
import { Upload, Trash2, ImageDown, Download, FileOutput, Gauge, ShieldCheck } from "lucide-react";
import { PdfToImagesTool } from "@/components/pdf-to-img/PdfToImagesToolClient";
import { tools, CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
  {
    icon: Upload,
    title: "Tải PDF lên",
    description: "Tải lên 1 file PDF, xem trước từng trang dạng ảnh thu nhỏ.",
  },
  {
    icon: Trash2,
    title: "Lọc bớt trang",
    description: "Xóa trang không cần bằng nút thùng rác trước khi xuất.",
  },
  {
    icon: ImageDown,
    title: "Chọn định dạng",
    description: "Chọn định dạng xuất JPG hoặc PNG tùy nhu cầu.",
  },
  {
    icon: Download,
    title: "Xuất ảnh",
    description: "Nhấn \"Xuất ảnh\" để tải kết quả về (1 ảnh hoặc file .zip).",
  },
];

const features = [
  {
    icon: FileOutput,
    title: "Mỗi trang → 1 ảnh riêng",
    description: "Biến từng trang PDF (slide, tài liệu quét) thành ảnh JPG/PNG riêng lẻ, tiện đăng bài hoặc chèn Word.",
  },
  {
    icon: Gauge,
    title: "Độ phân giải in ấn",
    description: "Render ở cạnh dài ~2200px (~200 DPI) — đủ nét để in ấn hoặc phóng to trên mạng xã hội.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description: "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — file không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

export const metadata: Metadata = {
  title: "Chuyển PDF sang ảnh online miễn phí — Tách trang thành JPG, PNG",
  description:
    "Tách từng trang PDF thành ảnh JPG hoặc PNG riêng lẻ ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

const faqs = [
  {
    question: "File PDF của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình tách trang và xuất ảnh diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Ảnh xuất ra có độ phân giải bao nhiêu?",
    answer:
      "Ảnh được render với cạnh dài khoảng 2200px, tương đương 200 DPI trên khổ giấy Letter/A4 — đủ nét để in ấn hoặc đăng lên mạng xã hội, chèn vào tài liệu Word.",
  },
  {
    question: "Nên chọn xuất JPG hay PNG?",
    answer:
      "JPG cho dung lượng file nhẹ hơn, phù hợp đăng mạng xã hội. PNG giữ đường nét/chữ sắc hơn, phù hợp khi trang PDF có nhiều văn bản (như slide thuyết trình) cần chèn lại vào Word.",
  },
  {
    question: "Tôi có thể bỏ bớt trang trước khi xuất không?",
    answer:
      "Có, bấm nút thùng rác trên từng trang thumbnail để loại trang đó khỏi kết quả, chỉ những trang còn lại mới được xuất ra ảnh.",
  },
  {
    question: "Xuất 1 trang khác gì xuất nhiều trang?",
    answer:
      "Nếu chỉ còn 1 trang sau khi lọc, công cụ tải về trực tiếp 1 file ảnh. Từ 2 trang trở lên, các ảnh được đóng gói vào 1 file ZIP để tải về cùng lúc.",
  },
  {
    question: "File PDF có mật khẩu hoặc quá nhiều trang thì sao?",
    answer:
      "File có mật khẩu sẽ bị từ chối kèm thông báo rõ ràng. Để đảm bảo trình duyệt xử lý mượt, công cụ giới hạn tối đa 60 trang mỗi file PDF.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "pdf-to-images" && tool.available)
  .slice(0, 3);

export default function PdfSangAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="PDF sang ảnh" categoryName={CATEGORY_DISPLAY_NAME.document} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Chuyển PDF sang ảnh —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Có một file PDF slide thuyết trình, muốn tách thành ảnh lẻ để đăng mạng xã hội hoặc
        chèn vào Word? Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.
      </p>

      <div className="mt-8">
        <PdfToImagesTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ chuyển PDF sang ảnh này dùng để làm gì?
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
