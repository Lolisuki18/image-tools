import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { ImagesToPdfTool } from "@/components/img-to-pdf/ImagesToPdfToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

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
  .filter((tool) => tool.slug !== "anh-sang-pdf" && tool.available)
  .slice(0, 2);

export default function AnhSangPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Ảnh sang PDF</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Chuyển ảnh sang PDF —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Chụp nhiều trang tài liệu, hóa đơn bằng điện thoại và gộp chúng thành một file PDF duy
        nhất để gửi email. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của
        bạn.
      </p>

      <div className="mt-8">
        <ImagesToPdfTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ chuyển ảnh sang PDF này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này giúp sinh viên và dân văn phòng gộp nhiều ảnh chụp rời rạc — hóa đơn,
          biên lai, bài tập, giấy tờ — thành một file PDF duy nhất để gửi qua email hoặc nộp
          online, thay vì phải gửi từng ảnh lẻ. Mỗi ảnh trở thành một trang PDF vừa khít kích
          thước gốc, sắp xếp và xoay theo ý muốn trước khi xuất. Toàn bộ quá trình xử lý diễn
          ra ngay trên trình duyệt của bạn.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên một hoặc nhiều ảnh (JPG, PNG, WebP).</li>
          <li>Dùng nút mũi tên trái/phải để sắp xếp lại thứ tự.</li>
          <li>Dùng nút xoay nếu ảnh bị chụp lệch hướng.</li>
          <li>Xóa ảnh không cần bằng nút thùng rác.</li>
          <li>Nhấn &ldquo;Xuất PDF&rdquo; để tải về file kết quả.</li>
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
