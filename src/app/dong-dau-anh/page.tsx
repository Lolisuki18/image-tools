import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { WatermarkTool } from "@/components/watermark/WatermarkToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Đóng dấu / Watermark ảnh hàng loạt online miễn phí",
  description:
    "Đóng logo hoặc chữ chìm lên nhiều ảnh cùng lúc, chọn độ mờ và vị trí, tải từng ảnh hoặc cả file ZIP. Xử lý ngay trên trình duyệt, không upload lên máy chủ.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình đóng watermark diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Công cụ xử lý được bao nhiêu ảnh cùng lúc?",
    answer:
      "Không giới hạn số lượng ảnh tải lên. Ảnh được xử lý song song (tối đa 3 ảnh một lúc) để tận dụng tốc độ máy bạn mà không làm trình duyệt bị treo.",
  },
  {
    question: "Logo nên dùng định dạng ảnh gì?",
    answer:
      "Nên dùng PNG có nền trong suốt để logo hòa vào ảnh nền tự nhiên, không bị khung nền trắng/đen bao quanh. JPG và WebP cũng được hỗ trợ nếu logo của bạn không cần nền trong suốt.",
  },
  {
    question: "Vị trí đóng dấu có tùy chỉnh tự do được không?",
    answer:
      "Ở phiên bản này, vị trí được chọn theo lưới 9 ô cố định (góc, cạnh, chính giữa) thay vì kéo-thả tự do, để đảm bảo watermark luôn thẳng hàng và dễ căn chỉnh nhất quán trên nhiều ảnh.",
  },
  {
    question: "Cấu hình (vị trí, độ mờ, kích thước) áp dụng riêng hay chung cho tất cả ảnh?",
    answer:
      "Áp dụng chung một cấu hình cho toàn bộ ảnh trong danh sách — đúng với nhu cầu đóng dấu hàng loạt nhanh, không cần chỉnh tay từng ảnh một.",
  },
  {
    question: "Nếu tôi thêm ảnh mới sau khi đã bấm \"Áp dụng\" thì sao?",
    answer:
      "Ảnh mới sẽ ở trạng thái \"Chờ áp dụng\" và không tự động xử lý — chúng sẽ được đóng watermark ở lần bấm \"Áp dụng cho tất cả\" tiếp theo, cùng với toàn bộ danh sách hiện tại.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "dong-dau-anh" && tool.available)
  .slice(0, 2);

export default function DongDauAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Đóng dấu ảnh</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Đóng dấu / Watermark ảnh hàng loạt —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Đóng logo hoặc chữ chìm lên nhiều ảnh cùng lúc, chọn độ mờ và vị trí, rồi tải từng ảnh
        hoặc cả file ZIP. Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của
        bạn.
      </p>

      <div className="mt-8">
        <WatermarkTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ đóng dấu ảnh này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này giúp bạn bảo vệ bản quyền ảnh sản phẩm, đóng logo studio lên ảnh chụp
          trước khi gửi cho khách hàng xem trước, hoặc đóng dấu &ldquo;DRAFT&rdquo;/&ldquo;MẪU
          THỬ&rdquo; lên hàng loạt ảnh cùng lúc — thay vì phải mở từng ảnh chỉnh sửa thủ công.
          Chọn logo ảnh hoặc nhập chữ, chỉnh độ mờ và vị trí một lần, áp dụng đồng loạt cho cả
          danh sách ảnh đã tải lên.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên một hoặc nhiều ảnh (JPG, PNG, WebP).</li>
          <li>Chọn chế độ Logo ảnh hoặc Văn bản.</li>
          <li>Cấu hình logo/chữ, chỉnh độ mờ, kích thước và vị trí (lưới 9 ô).</li>
          <li>Xem trước kết quả trực tiếp trên ảnh đầu tiên.</li>
          <li>Nhấn &ldquo;Áp dụng cho tất cả&rdquo; để xử lý toàn bộ danh sách.</li>
          <li>Tải từng ảnh riêng lẻ hoặc tải cả file ZIP.</li>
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
