import type { Metadata } from "next";
import { Upload, Cpu, Download, MapPinOff, FileCheck2, ShieldCheck } from "lucide-react";
import MetadataStripTool from "@/components/metadata-strip/MetadataStripTool";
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
    description: "Kéo-thả hoặc chọn một hoặc nhiều ảnh cần xóa metadata.",
  },
  {
    icon: Cpu,
    title: "Tự động xử lý",
    description: "Công cụ tự động xóa sạch dữ liệu EXIF ngay khi ảnh được tải lên.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Tải về từng ảnh, hoặc bấm \"Tải tất cả (.zip)\" nếu xử lý nhiều ảnh.",
  },
];

const features = [
  {
    icon: MapPinOff,
    title: "Xóa sạch GPS & thiết bị",
    description: "Loại bỏ tọa độ GPS, tên/model máy ảnh hoặc điện thoại, ngày giờ chụp và cả color profile ẩn trong ảnh.",
  },
  {
    icon: FileCheck2,
    title: "Giữ nguyên chất lượng & định dạng",
    description: "Mã hóa lại ở chất lượng cao (92%), giữ nguyên định dạng gốc (JPG/PNG/WebP) và đúng chiều hiển thị.",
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
  title: "Xóa metadata ảnh online miễn phí — Xóa EXIF, GPS ẩn trong ảnh",
  description:
    "Xóa sạch dữ liệu ẩn EXIF (GPS, model máy, ngày giờ chụp) khỏi ảnh trước khi đăng lên mạng, ngay trên trình duyệt. Miễn phí, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình xóa metadata diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này — đây cũng là lý do công cụ này an toàn để dùng trước khi đăng ảnh riêng tư lên mạng.",
  },
  {
    question: "Công cụ xóa những gì trong ảnh?",
    answer:
      "Toàn bộ dữ liệu EXIF ẩn: tọa độ GPS, tên/model máy ảnh hoặc điện thoại, ngày giờ chụp, và cả color profile (ICC). Công cụ không hiển thị danh sách chi tiết trước/sau để giữ giao diện đơn giản — bạn chỉ cần biết là đã xóa sạch.",
  },
  {
    question: "Ảnh có bị giảm chất lượng khi xử lý không?",
    answer:
      "Ảnh được mã hóa lại ở mức chất lượng cao cố định (92%), gần như không nhận thấy khác biệt bằng mắt thường so với ảnh gốc.",
  },
  {
    question: "Ảnh có bị xoay sai hướng sau khi xóa metadata không?",
    answer:
      "Không. Hướng hiển thị đúng đã được xử lý cố định vào từng điểm ảnh trước khi lưu lại, nên ảnh vẫn hiển thị đúng chiều dù thẻ thông tin xoay ảnh (orientation) đã bị xóa.",
  },
  {
    question: "Định dạng ảnh đầu ra có bị đổi không?",
    answer:
      "Không, ảnh giữ nguyên định dạng gốc (JPG, PNG hoặc WebP) — khác với công cụ Đổi định dạng ảnh vốn dùng để chuyển sang định dạng khác.",
  },
  {
    question: "Xử lý nhiều ảnh cùng lúc thì tải về như thế nào?",
    answer:
      "Nếu chỉ có 1 ảnh, bạn tải về trực tiếp file ảnh đó. Từ 2 ảnh trở lên, dùng nút \"Tải tất cả (.zip)\" để tải toàn bộ ảnh đã xử lý trong 1 file nén.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "remove-image-metadata" && tool.available)
  .slice(0, 3);

export default function XoaMetadataPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Xóa metadata ảnh" categoryName={CATEGORY_DISPLAY_NAME.utility} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Xóa metadata ảnh —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          bảo vệ quyền riêng tư
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Ảnh chụp từ điện thoại thường chứa GPS, tên máy, ngày giờ chụp ẩn bên trong. Xóa sạch
        trước khi đăng lên mạng xã hội — xử lý hoàn toàn trên trình duyệt, ảnh không rời khỏi
        thiết bị của bạn.
      </p>

      <div className="mt-8">
        <MetadataStripTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ xóa metadata ảnh này dùng để làm gì?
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
