import type { Metadata } from "next";
import { Upload, ArrowLeftRight, Trash2, Download, Layers, FileCheck2, ShieldCheck } from "lucide-react";
import { ImagesToPdfTool } from "@/components/img-to-pdf/ImagesToPdfToolClient";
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
    description: "Tải lên một hoặc nhiều ảnh chụp tài liệu, hóa đơn (JPG, PNG, WebP).",
  },
  {
    icon: ArrowLeftRight,
    title: "Sắp xếp & xoay",
    description: "Dùng nút mũi tên để đổi thứ tự, nút xoay nếu ảnh bị lệch hướng.",
  },
  {
    icon: Trash2,
    title: "Xóa ảnh thừa",
    description: "Bấm nút thùng rác để loại bỏ ảnh không cần trước khi xuất.",
  },
  {
    icon: Download,
    title: "Xuất PDF",
    description: "Nhấn \"Xuất PDF\" để tải về file kết quả duy nhất.",
  },
];

const features = [
  {
    icon: Layers,
    title: "Gộp nhiều ảnh, 1 file",
    description: "Gộp hàng loạt ảnh chụp rời rạc thành một file PDF duy nhất, dễ gửi email hoặc nộp online.",
  },
  {
    icon: FileCheck2,
    title: "Kích thước vừa khít",
    description: "Mỗi trang PDF vừa khít đúng kích thước ảnh gốc, không khổ A4 cố định, không viền trắng thừa.",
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
  title: "Chuyển ảnh sang PDF online miễn phí — Gộp nhiều ảnh thành 1 file",
  description:
    "Gộp nhiều ảnh chụp tài liệu, hóa đơn thành một file PDF duy nhất ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình tạo PDF diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Kích thước từng trang PDF được tính như thế nào?",
    answer:
      "Mỗi trang PDF có kích thước vừa khít đúng kích thước ảnh gốc (không phải khổ A4 cố định, không viền trắng), quy đổi theo chuẩn 96 pixel/inch sang đơn vị point của PDF (72 point/inch).",
  },
  {
    question: "Tôi có thể sắp xếp lại thứ tự ảnh không?",
    answer:
      "Có, dùng 2 nút mũi tên trái/phải trên mỗi ảnh để di chuyển tới vị trí mong muốn — giống hệt cách sắp xếp trang trong công cụ Ghép PDF.",
  },
  {
    question: "Ảnh định dạng WebP có dùng được không?",
    answer:
      "Có. Thư viện tạo PDF không hỗ trợ nhúng trực tiếp ảnh WebP, nên công cụ sẽ tự động chuyển đổi nội bộ sang JPEG trước khi nhúng vào trang — bạn không cần làm gì thêm.",
  },
  {
    question: "Ảnh PNG có nền trong suốt thì sao?",
    answer:
      "Nếu giữ nguyên định dạng PNG, nền trong suốt được giữ nguyên trong trang PDF. Trường hợp ảnh buộc phải chuyển sang JPEG (như ảnh WebP), nền trong suốt sẽ được tô trắng để tránh hiện màu đen.",
  },
  {
    question: "Có giới hạn số lượng ảnh hay dung lượng không?",
    answer:
      "Có, để đảm bảo trình duyệt xử lý mượt: tối đa 100 ảnh mỗi lượt và tối đa 30MB mỗi ảnh. Đây là giới hạn an toàn có thể điều chỉnh trong tương lai.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "images-to-pdf" && tool.available)
  .slice(0, 3);

export default function AnhSangPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Ảnh sang PDF" categoryName={CATEGORY_DISPLAY_NAME.document} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Chuyển ảnh sang PDF —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Chụp nhiều trang tài liệu, hóa đơn bằng điện thoại và gộp chúng thành một file PDF duy
        nhất để gửi email. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của
        bạn.
      </p>

      <div className="mt-8">
        <ImagesToPdfTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ chuyển ảnh sang PDF này dùng để làm gì?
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
