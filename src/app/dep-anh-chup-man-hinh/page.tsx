import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import ScreenshotFrameTool from "@/components/screenshot-frame/ScreenshotFrameTool";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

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
  .slice(0, 2);

export default function DepAnhChupManHinhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Đóng khung ảnh chụp màn hình</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Đóng khung ảnh chụp màn hình —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          đẹp chỉ 1 click
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Thêm khung cửa sổ macOS, nền gradient tươi sáng và đổ bóng nhẹ cho ảnh chụp màn hình để
        chèn vào slide, báo cáo hoặc bài đăng blog. Hỗ trợ dán clipboard, xử lý hoàn toàn trên
        trình duyệt.
      </p>

      <div className="mt-8">
        <ScreenshotFrameTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ đóng khung ảnh chụp màn hình này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Ảnh chụp màn hình thô thường trông khô khan và thiếu chuyên nghiệp khi chèn vào slide
          thuyết trình hay bài đăng blog. Công cụ này tự động &ldquo;mặc áo mới&rdquo; cho ảnh chụp màn
          hình bằng cách thêm khung cửa sổ kiểu macOS, bo tròn góc, nền gradient/màu trơn phía sau
          và một lớp đổ bóng nhẹ — chỉ dùng Canvas 2D tĩnh, không cần model AI phức tạp.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Kéo-thả ảnh chụp màn hình vào, hoặc bấm Ctrl+V để dán từ clipboard.</li>
          <li>Chọn màu nền/gradient ưng ý trong bộ preset có sẵn.</li>
          <li>Bấm &ldquo;Tải ảnh đã đóng khung&rdquo; để tải file PNG kết quả về máy.</li>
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
