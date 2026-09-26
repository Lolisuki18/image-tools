import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { OcrTool } from "@/components/ocr/OcrToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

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
  .filter((tool) => tool.slug !== "trich-xuat-chu" && tool.available)
  .slice(0, 2);

export default function TrichXuatChuPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Trích xuất chữ (OCR)</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Trích xuất chữ từ ảnh (OCR) —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          hỗ trợ tiếng Việt
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Chụp ảnh một đoạn sách, tài liệu hay card visit và quét ra chữ để copy, không cần gõ lại
        thủ công. Xử lý hoàn toàn trên trình duyệt bằng WebAssembly, không upload lên server.
      </p>

      <div className="mt-8">
        <OcrTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ trích xuất chữ (OCR) này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này giúp bạn biến chữ trong ảnh (chụp trang sách, tài liệu giấy, card visit,
          biển hiệu...) thành văn bản có thể copy được, thay vì phải gõ lại thủ công từng chữ.
          Hỗ trợ cả tiếng Việt có dấu và tiếng Anh. Toàn bộ quá trình nhận diện chạy bằng
          WebAssembly ngay trên trình duyệt của bạn, không cần gửi ảnh lên bất kỳ máy chủ nào.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên ảnh chứa chữ cần nhận diện.</li>
          <li>Chọn ngôn ngữ phù hợp (Tiếng Việt, English, hoặc Cả hai).</li>
          <li>Bấm &ldquo;Quét chữ&rdquo; và chờ kết quả.</li>
          <li>Bấm &ldquo;Sao chép&rdquo; để copy toàn bộ văn bản nhận diện được.</li>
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
