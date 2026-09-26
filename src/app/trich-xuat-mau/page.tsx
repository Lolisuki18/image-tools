import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { PaletteTool } from "@/components/palette/PaletteToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Trích xuất bảng màu từ ảnh online miễn phí — Lấy mã màu HEX, RGB",
  description:
    "Lấy bảng màu chủ đạo HEX/RGB từ một tấm ảnh ngay trên trình duyệt. Miễn phí, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình phân tích màu diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Thuật toán chọn 5 màu \"chủ đạo\" hoạt động như thế nào?",
    answer:
      "Công cụ nhóm các điểm ảnh có màu gần giống nhau lại thành từng cụm (color quantization), rồi chọn ra màu đại diện của những cụm lớn nhất — khác với việc chỉ đếm màu xuất hiện nhiều nhất theo từng điểm ảnh đơn lẻ.",
  },
  {
    question: "Ảnh PNG có nền trong suốt thì sao?",
    answer:
      "Vùng trong suốt không được tính là một màu trong bảng màu — công cụ chỉ phân tích các điểm ảnh có màu thực sự hiển thị.",
  },
  {
    question: "Vì sao cố định 5 màu, có đổi được số lượng không?",
    answer:
      "5 màu là mức phù hợp cho hầu hết nhu cầu thiết kế (màu chủ đạo + các màu phụ). Hiện tại số lượng đang cố định để giữ giao diện đơn giản.",
  },
  {
    question: "Khi nào nên dùng HEX, khi nào dùng RGB?",
    answer:
      "HEX (vd. #3B82F6) thường dùng trong CSS/thiết kế web. RGB (vd. rgb(59, 130, 246)) tiện hơn khi làm việc với một số phần mềm đồ họa hoặc code xử lý màu theo từng kênh.",
  },
  {
    question: "Công cụ có xử lý được nhiều ảnh cùng lúc không?",
    answer:
      "Hiện tại công cụ xử lý 1 ảnh mỗi lượt — bấm \"Chọn ảnh khác\" để phân tích ảnh tiếp theo.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "trich-xuat-mau" && tool.available)
  .slice(0, 2);

export default function TrichXuatMauPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Trích xuất bảng màu</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Trích xuất bảng màu từ ảnh —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          lấy mã HEX, RGB tức thì
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Thấy một tấm ảnh có màu sắc đẹp và muốn lấy mã màu để dùng cho thiết kế? Tải ảnh lên,
        nhận ngay 5 màu chủ đạo kèm mã HEX/RGB để copy. Xử lý hoàn toàn trên trình duyệt.
      </p>

      <div className="mt-8">
        <PaletteTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ trích xuất bảng màu này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này giúp designer, lập trình viên frontend hoặc content creator nhanh chóng
          lấy được bảng màu chủ đạo từ một tấm ảnh — hữu ích khi muốn phối màu cho website, tài
          liệu thiết kế theo đúng tông màu của một bức ảnh tham khảo, mà không cần mở phần mềm
          đồ họa chuyên dụng. Toàn bộ quá trình phân tích diễn ra ngay trên trình duyệt của bạn.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên một tấm ảnh.</li>
          <li>Công cụ tự động phân tích và hiển thị 5 màu chủ đạo.</li>
          <li>Bấm vào ô HEX hoặc RGB của từng màu để sao chép mã màu.</li>
        </ol>
      </section>

      {/* FAQ — CSS-only accordion */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-slate-900">Câu hỏi thường gặp</h2>
        <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 shadow-sm">
          {faqs.map((faq) => (
            <details key={faq.question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-800 [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown
                  size={18}
                  className="shrink-0 text-slate-400 transition-transform duration-300 group-open:rotate-180"
                />
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 opacity-0 -translate-y-2 group-open:opacity-100 group-open:translate-y-0 transition-all duration-300 ease-out">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Related tools */}
      {otherTools.length > 0 && (
        <section className="mt-12 border-t border-slate-200 pt-8">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-slate-400">
            Công cụ liên quan
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {otherTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
