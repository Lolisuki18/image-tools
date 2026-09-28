import type { Metadata } from "next";
import { Upload, Languages, ScanText, Copy, BookOpenText, ShieldCheck } from "lucide-react";
import { OcrTool } from "@/components/ocr/OcrToolClient";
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
    description: "Tải lên ảnh chứa chữ cần nhận diện (sách, tài liệu, card visit...).",
  },
  {
    icon: Languages,
    title: "Chọn ngôn ngữ",
    description: "Chọn Tiếng Việt, English, hoặc Cả hai tùy nội dung ảnh.",
  },
  {
    icon: ScanText,
    title: "Quét chữ",
    description: "Bấm \"Quét chữ\" và chờ AI nhận diện văn bản trong ảnh.",
  },
  {
    icon: Copy,
    title: "Sao chép kết quả",
    description: "Bấm \"Sao chép\" để copy toàn bộ văn bản nhận diện được.",
  },
];

const features = [
  {
    icon: ScanText,
    title: "OCR chạy hoàn toàn cục bộ",
    description: "Nhận diện chữ bằng WebAssembly ngay trên trình duyệt, không cần gửi ảnh lên máy chủ nào.",
  },
  {
    icon: BookOpenText,
    title: "Hỗ trợ tiếng Việt có dấu",
    description: "Nhận diện chính xác cả tiếng Việt có dấu lẫn tiếng Anh, phù hợp sách, tài liệu, card visit.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description: "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh và kết quả không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

export const metadata: Metadata = {
  title: "Trích xuất chữ từ ảnh (OCR) online miễn phí — Hỗ trợ tiếng Việt",
  description:
    "Quét chữ từ ảnh chụp sách, tài liệu, card visit thành văn bản để copy, ngay trên trình duyệt. Hỗ trợ tiếng Việt, miễn phí, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh và văn bản nhận diện có được gửi lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình nhận diện chữ chạy bằng WebAssembly ngay trên trình duyệt của bạn. Ảnh và kết quả không rời khỏi thiết bị của bạn.",
  },
  {
    question: "Độ chính xác nhận diện phụ thuộc vào điều gì?",
    answer:
      "Ảnh càng rõ nét, chữ càng thẳng hàng (không nghiêng/xoay) và chọn đúng ngôn ngữ sẽ cho kết quả chính xác hơn. Ảnh chụp thiếu sáng hoặc bị mờ có thể làm giảm độ chính xác.",
  },
  {
    question: "Ảnh có cả tiếng Việt lẫn tiếng Anh thì chọn ngôn ngữ nào?",
    answer:
      "Chọn \"Cả hai (Việt + Anh)\". Lưu ý việc kết hợp 2 ngôn ngữ có thể cho độ chính xác thấp hơn một chút so với chọn đúng 1 ngôn ngữ, vì công cụ phải đối chiếu với 2 bộ từ vựng cùng lúc — chỉ nên dùng khi ảnh thực sự có lẫn cả 2 ngôn ngữ.",
  },
  {
    question: "Chữ viết tay có quét được không?",
    answer:
      "Công cụ được tối ưu cho chữ in (sách, tài liệu in, card visit), độ chính xác với chữ viết tay thường thấp hơn nhiều và không được đảm bảo.",
  },
  {
    question: "Vì sao lần quét đầu tiên chậm hơn các lần sau?",
    answer:
      "Lần quét đầu tiên cần tải dữ liệu ngôn ngữ (vài MB) — trình duyệt sẽ lưu cache lại nên các lần quét sau (cùng ngôn ngữ) sẽ nhanh hơn đáng kể.",
  },
  {
    question: "Công cụ có quét được nhiều ảnh cùng lúc không?",
    answer: "Hiện tại công cụ xử lý 1 ảnh mỗi lượt — bấm \"Chọn ảnh khác\" để quét ảnh tiếp theo.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "extract-text-ocr" && tool.available)
  .slice(0, 3);

export default function TrichXuatChuPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Trích xuất chữ (OCR)" categoryName={CATEGORY_DISPLAY_NAME.ai} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Trích xuất chữ từ ảnh (OCR) —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          hỗ trợ tiếng Việt
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Chụp ảnh một đoạn sách, tài liệu hay card visit và quét ra chữ để copy, không cần gõ lại
        thủ công. Xử lý hoàn toàn trên trình duyệt bằng WebAssembly, không upload lên server.
      </p>

      <div className="mt-8">
        <OcrTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ trích xuất chữ (OCR) này dùng để làm gì?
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
