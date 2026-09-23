import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { PdfMergeTool } from "@/components/pdf-merge/PdfMergeToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Ghép PDF online miễn phí — Gộp, xoay, xóa trang PDF",
  description:
    "Ghép nhiều file PDF thành một, sắp xếp lại, xoay và xóa trang ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

const faqs = [
  {
    question: "File PDF của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình ghép, xoay, xóa trang diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "\"Cắt trang\" trong công cụ này nghĩa là gì?",
    answer:
      "Là loại bỏ hẳn trang đó ra khỏi file PDF kết quả — không phải cắt xén vùng nội dung hiển thị trên trang. Bấm icon thùng rác trên trang muốn bỏ, trang đó sẽ không xuất hiện trong file ghép cuối cùng.",
  },
  {
    question: "Tôi có thể thay đổi thứ tự các trang không?",
    answer:
      "Có, dùng 2 nút mũi tên trái/phải trên mỗi trang để di chuyển nó tới vị trí mong muốn. Công cụ cố tình không dùng kéo-thả để đảm bảo hoạt động ổn định trên mọi trình duyệt và thiết bị.",
  },
  {
    question: "Công cụ có hỗ trợ file PDF có mật khẩu không?",
    answer:
      "Chưa hỗ trợ. Nếu file PDF được bảo vệ bằng mật khẩu, công cụ sẽ báo lỗi và bỏ qua file đó — các file khác trong cùng lượt tải lên vẫn được xử lý bình thường. Vui lòng gỡ mật khẩu trước khi tải lên.",
  },
  {
    question: "Có giới hạn số trang hay dung lượng file không?",
    answer:
      "Có, để đảm bảo trình duyệt xử lý mượt: tối đa 50MB mỗi file và tối đa 200 trang tổng cộng trên toàn bộ lưới. Đây là giới hạn an toàn có thể điều chỉnh trong tương lai.",
  },
];

const otherTools = tools.filter((tool) => tool.slug !== "ghep-pdf" && tool.available).slice(0, 2);

export default function GhepPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Ghép PDF</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Ghép PDF online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Tải lên một hoặc nhiều file PDF, sắp xếp lại, xoay và xóa trang không cần, rồi tải về
        một file PDF duy nhất. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị
        của bạn.
      </p>

      <div className="mt-8">
        <PdfMergeTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ ghép PDF này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này giúp bạn gộp nhiều file PDF (ví dụ các trang đã quét rời rạc, nhiều
          chương tài liệu) thành một file duy nhất, đồng thời cho phép sắp xếp lại thứ tự
          trang, xoay trang bị lệch chiều, và loại bỏ những trang không cần trước khi tải về.
          Hữu ích khi bạn cần gửi một bộ hồ sơ hoàn chỉnh, chuẩn bị tài liệu nộp online, hoặc
          đơn giản là dọn gọn một file PDF dài. Toàn bộ quá trình xử lý diễn ra ngay trên
          trình duyệt của bạn.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên một hoặc nhiều file PDF.</li>
          <li>Mỗi trang sẽ hiển thị dạng ảnh thu nhỏ trong lưới, theo đúng thứ tự.</li>
          <li>Dùng nút mũi tên trái/phải trên mỗi trang để sắp xếp lại thứ tự.</li>
          <li>Dùng nút xoay để xoay trang 90 độ mỗi lần bấm.</li>
          <li>Dùng nút thùng rác để xóa (loại bỏ) trang không cần khỏi kết quả.</li>
          <li>Nhấn &ldquo;Tải PDF đã ghép&rdquo; để tải về file kết quả.</li>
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
