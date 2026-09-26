import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { PdfToImagesTool } from "@/components/pdf-to-img/PdfToImagesToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Chuyển PDF sang ảnh online miễn phí — Tách trang thành JPG, PNG",
  description:
    "Tách từng trang PDF thành ảnh JPG hoặc PNG riêng lẻ ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

const faqs = [
  {
    question: "File PDF của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình tách trang và xuất ảnh diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Ảnh xuất ra có độ phân giải bao nhiêu?",
    answer:
      "Ảnh được render với cạnh dài khoảng 2200px, tương đương 200 DPI trên khổ giấy Letter/A4 — đủ nét để in ấn hoặc đăng lên mạng xã hội, chèn vào tài liệu Word.",
  },
  {
    question: "Nên chọn xuất JPG hay PNG?",
    answer:
      "JPG cho dung lượng file nhẹ hơn, phù hợp đăng mạng xã hội. PNG giữ đường nét/chữ sắc hơn, phù hợp khi trang PDF có nhiều văn bản (như slide thuyết trình) cần chèn lại vào Word.",
  },
  {
    question: "Tôi có thể bỏ bớt trang trước khi xuất không?",
    answer:
      "Có, bấm nút thùng rác trên từng trang thumbnail để loại trang đó khỏi kết quả, chỉ những trang còn lại mới được xuất ra ảnh.",
  },
  {
    question: "Xuất 1 trang khác gì xuất nhiều trang?",
    answer:
      "Nếu chỉ còn 1 trang sau khi lọc, công cụ tải về trực tiếp 1 file ảnh. Từ 2 trang trở lên, các ảnh được đóng gói vào 1 file ZIP để tải về cùng lúc.",
  },
  {
    question: "File PDF có mật khẩu hoặc quá nhiều trang thì sao?",
    answer:
      "File có mật khẩu sẽ bị từ chối kèm thông báo rõ ràng. Để đảm bảo trình duyệt xử lý mượt, công cụ giới hạn tối đa 60 trang mỗi file PDF.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "pdf-sang-anh" && tool.available)
  .slice(0, 2);

export default function PdfSangAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">PDF sang ảnh</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Chuyển PDF sang ảnh —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Có một file PDF slide thuyết trình, muốn tách thành ảnh lẻ để đăng mạng xã hội hoặc
        chèn vào Word? Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.
      </p>

      <div className="mt-8">
        <PdfToImagesTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ chuyển PDF sang ảnh này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này giúp bạn biến mỗi trang trong file PDF (slide thuyết trình, tài liệu quét,
          báo cáo) thành một ảnh JPG hoặc PNG riêng lẻ — tiện để đăng từng slide lên mạng xã
          hội, chèn vào tài liệu Word/PowerPoint, hoặc chia sẻ nhanh mà không cần người nhận mở
          bằng phần mềm đọc PDF. Xem trước từng trang dạng thumbnail, loại bỏ trang không cần
          trước khi xuất. Toàn bộ quá trình xử lý diễn ra ngay trên trình duyệt của bạn.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên 1 file PDF.</li>
          <li>Xem trước từng trang dạng ảnh thu nhỏ.</li>
          <li>Xóa trang không cần bằng nút thùng rác.</li>
          <li>Chọn định dạng xuất JPG hoặc PNG.</li>
          <li>Nhấn &ldquo;Xuất ảnh&rdquo; để tải kết quả về.</li>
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
