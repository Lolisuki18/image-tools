import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { GridSplitterTool } from "@/components/grid-splitter/GridSplitterToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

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

const otherTools = tools.filter((tool) => tool.slug !== "chia-luoi-anh" && tool.available).slice(0, 2);

export default function ChiaLuoiAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Chia lưới ảnh Social</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Chia lưới ảnh cho Social —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          đăng carousel chuẩn đẹp
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Cắt vuông rồi chia ảnh thành nhiều mảnh lưới (1x3, 3x1, 2x2, 3x3) để đăng carousel vuốt
        ngang hoặc phủ kín trang cá nhân, tải về ngay 1 file .zip. Xử lý hoàn toàn trên trình
        duyệt, không upload lên server.
      </p>

      <div className="mt-8">
        <GridSplitterTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ chia lưới ảnh Social này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Người bán hàng online hay người dùng mạng xã hội thường có một tấm hình quảng cáo khổ
          lớn muốn cắt thành nhiều mảnh vuông để làm carousel vuốt ngang trên Facebook, hoặc lưới
          3x3 phủ kín trang cá nhân Instagram. Công cụ này tự động phân rã ảnh thành các mảnh nhỏ
          theo mẫu lưới bạn chọn và đóng gói toàn bộ thành 1 file .zip tải về ngay, không cần cài
          thêm app điện thoại đầy quảng cáo.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên 1 ảnh (JPG, PNG hoặc WebP).</li>
          <li>Kéo khung vuông tới vùng ảnh bạn muốn dùng để chia lưới.</li>
          <li>Chọn mẫu lưới: 1×3, 3×1, 2×2 hoặc 3×3.</li>
          <li>Bấm &ldquo;Chia ảnh &amp; Tải .zip&rdquo; để tải toàn bộ mảnh ảnh về máy.</li>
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
