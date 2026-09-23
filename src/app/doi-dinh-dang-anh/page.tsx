import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import ConvertTool from "@/components/convert/ConvertTool";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Đổi định dạng ảnh online miễn phí — JPG, PNG, WebP",
  description:
    "Chuyển đổi ảnh qua lại giữa JPG, PNG và WebP ngay trên trình duyệt, không cần upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình chuyển đổi định dạng diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Vì sao dung lượng ảnh sau khi đổi định dạng lại tăng lên?",
    answer:
      "PNG là định dạng nén không mất dữ liệu (lossless), nên khi chuyển một ảnh JPG (vốn đã nén mất dữ liệu) sang PNG, dung lượng có thể tăng thay vì giảm. Nếu mục tiêu của bạn là giảm dung lượng, hãy chọn JPG hoặc WebP, hoặc dùng công cụ Nén ảnh sau khi chuyển đổi.",
  },
  {
    question: "Tôi nên chọn JPG, PNG hay WebP?",
    answer:
      "JPG phù hợp với ảnh chụp, cho dung lượng nhỏ nhưng không hỗ trợ nền trong suốt. PNG phù hợp khi cần nền trong suốt hoặc giữ nguyên chất lượng tuyệt đối (ảnh chụp màn hình, logo). WebP là lựa chọn cân bằng hiện đại, vừa nén tốt vừa hỗ trợ trong suốt, phù hợp cho web.",
  },
  {
    question: "Vì sao chỉ chuyển đổi được sang JPG, PNG, WebP mà không có định dạng khác?",
    answer:
      "Đây là 3 định dạng duy nhất mà trình duyệt có thể tạo ra trực tiếp mà không cần phần mềm hỗ trợ thêm. Ở chiều ngược lại, bạn vẫn có thể tải lên ảnh AVIF, GIF hoặc BMP làm ảnh gốc — công cụ sẽ chuyển chúng thành JPG, PNG hoặc WebP. Lưu ý: nếu ảnh gốc là GIF động, kết quả chuyển đổi chỉ lấy khung hình đầu tiên.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "doi-dinh-dang-anh" && tool.available)
  .slice(0, 2);

export default function DoiDinhDangAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">Trang chủ</Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Đổi định dạng ảnh</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Đổi định dạng ảnh online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          JPG, PNG, WebP
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Kéo-thả hoặc chọn ảnh, chọn định dạng đích và tải về ngay lập tức. Xử lý hoàn toàn
        trên trình duyệt của bạn, không cần upload lên server.
      </p>

      <div className="mt-8">
        <ConvertTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ đổi định dạng ảnh này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này giúp bạn chuyển đổi ảnh sang một trong ba định dạng phổ biến: JPG,
          PNG hoặc WebP — nhận ảnh đầu vào ở nhiều định dạng hơn, gồm cả JPG, PNG, WebP,
          AVIF, GIF và BMP. Hữu ích khi bạn cần ảnh PNG có nền trong suốt để dùng làm logo,
          cần chuyển ảnh sang WebP để tối ưu tốc độ tải trang web, hoặc cần đổi ảnh
          AVIF/WebP/PNG sang JPG cho các nền tảng chỉ chấp nhận định dạng này. Toàn bộ quá
          trình xử lý diễn ra ngay trên trình duyệt của bạn.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Kéo-thả ảnh vào khung tải lên, bấm để chọn ảnh, hoặc nhấn Ctrl+V để dán từ clipboard.</li>
          <li>Chọn định dạng đích: JPG, PNG hoặc WebP.</li>
          <li>Nếu chọn JPG hoặc WebP, điều chỉnh thanh trượt chất lượng theo nhu cầu.</li>
          <li>
            Tải về từng ảnh, hoặc bấm &ldquo;Tải tất cả (.zip)&rdquo; nếu xử lý nhiều ảnh
            cùng lúc.
          </li>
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
