import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import CompressionTool from "@/components/compress/CompressionTool";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Nén ảnh online miễn phí — Giảm dung lượng JPG, PNG, WebP",
  description:
    "Nén ảnh JPG, PNG, WebP miễn phí ngay trên trình duyệt. Giảm dung lượng nhanh, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình nén ảnh diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Nên chọn mức chất lượng bao nhiêu là hợp lý?",
    answer:
      "Mức 60–80% thường cho kết quả cân bằng giữa dung lượng và chất lượng hình ảnh. Nếu cần dung lượng nhỏ nhất có thể, hãy thử mức dưới 50%.",
  },
  {
    question: "Vì sao ảnh PNG giảm dung lượng ít hơn ảnh JPG?",
    answer:
      "PNG là định dạng nén không mất dữ liệu (lossless) nên mức giảm dung lượng thường thấp hơn JPG/WebP. Nếu muốn giảm dung lượng PNG nhiều hơn, bạn có thể cân nhắc đổi sang định dạng WebP.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "nen-anh" && tool.available)
  .slice(0, 2);

export default function NenAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">Trang chủ</Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Nén ảnh</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Nén ảnh online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          JPG, PNG, WebP
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Kéo-thả hoặc chọn ảnh, tùy chỉnh mức chất lượng và tải về ảnh đã nén ngay lập tức.
        Xử lý hoàn toàn trên trình duyệt của bạn, không cần upload lên server.
      </p>

      <div className="mt-8">
        <CompressionTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ nén ảnh này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ nén ảnh giúp bạn giảm dung lượng file ảnh (JPG, PNG, WebP) mà vẫn giữ
          được chất lượng hình ảnh ở mức chấp nhận được. Đây là công cụ hữu ích khi bạn
          cần tải ảnh lên website, gửi email có giới hạn dung lượng đính kèm, đăng tải lên
          mạng xã hội, hoặc đơn giản là muốn tiết kiệm dung lượng lưu trữ trên thiết bị.
          Toàn bộ quá trình xử lý diễn ra ngay trên trình duyệt của bạn, đảm bảo tốc độ
          nhanh và an toàn vì ảnh không rời khỏi máy tính hay điện thoại của bạn.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Kéo-thả ảnh vào khung tải lên, bấm để chọn ảnh, hoặc nhấn Ctrl+V để dán từ clipboard.</li>
          <li>Điều chỉnh thanh trượt chất lượng nén theo nhu cầu.</li>
          <li>Bật tuỳ chọn chuyển sang WebP nếu muốn nén PNG hiệu quả hơn.</li>
          <li>
            Tải về từng ảnh, hoặc bấm &ldquo;Tải tất cả (.zip)&rdquo; nếu bạn xử lý nhiều
            ảnh cùng lúc.
          </li>
        </ol>
      </section>

      {/* FAQ — CSS-only accordion with <details>/<summary> */}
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
