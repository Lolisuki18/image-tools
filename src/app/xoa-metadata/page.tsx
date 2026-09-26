import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import MetadataStripTool from "@/components/metadata-strip/MetadataStripTool";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Xóa metadata ảnh online miễn phí — Xóa EXIF, GPS ẩn trong ảnh",
  description:
    "Xóa sạch dữ liệu ẩn EXIF (GPS, model máy, ngày giờ chụp) khỏi ảnh trước khi đăng lên mạng, ngay trên trình duyệt. Miễn phí, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình xóa metadata diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này — đây cũng là lý do công cụ này an toàn để dùng trước khi đăng ảnh riêng tư lên mạng.",
  },
  {
    question: "Công cụ xóa những gì trong ảnh?",
    answer:
      "Toàn bộ dữ liệu EXIF ẩn: tọa độ GPS, tên/model máy ảnh hoặc điện thoại, ngày giờ chụp, và cả color profile (ICC). Công cụ không hiển thị danh sách chi tiết trước/sau để giữ giao diện đơn giản — bạn chỉ cần biết là đã xóa sạch.",
  },
  {
    question: "Ảnh có bị giảm chất lượng khi xử lý không?",
    answer:
      "Ảnh được mã hóa lại ở mức chất lượng cao cố định (92%), gần như không nhận thấy khác biệt bằng mắt thường so với ảnh gốc.",
  },
  {
    question: "Ảnh có bị xoay sai hướng sau khi xóa metadata không?",
    answer:
      "Không. Hướng hiển thị đúng đã được xử lý cố định vào từng điểm ảnh trước khi lưu lại, nên ảnh vẫn hiển thị đúng chiều dù thẻ thông tin xoay ảnh (orientation) đã bị xóa.",
  },
  {
    question: "Định dạng ảnh đầu ra có bị đổi không?",
    answer:
      "Không, ảnh giữ nguyên định dạng gốc (JPG, PNG hoặc WebP) — khác với công cụ Đổi định dạng ảnh vốn dùng để chuyển sang định dạng khác.",
  },
  {
    question: "Xử lý nhiều ảnh cùng lúc thì tải về như thế nào?",
    answer:
      "Nếu chỉ có 1 ảnh, bạn tải về trực tiếp file ảnh đó. Từ 2 ảnh trở lên, dùng nút \"Tải tất cả (.zip)\" để tải toàn bộ ảnh đã xử lý trong 1 file nén.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "xoa-metadata" && tool.available)
  .slice(0, 2);

export default function XoaMetadataPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Xóa metadata ảnh</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Xóa metadata ảnh —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          bảo vệ quyền riêng tư
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Ảnh chụp từ điện thoại thường chứa GPS, tên máy, ngày giờ chụp ẩn bên trong. Xóa sạch
        trước khi đăng lên mạng xã hội — xử lý hoàn toàn trên trình duyệt, ảnh không rời khỏi
        thiết bị của bạn.
      </p>

      <div className="mt-8">
        <MetadataStripTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ xóa metadata ảnh này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Ảnh chụp từ iPhone/Android thường lưu kèm dữ liệu EXIF ẩn như tọa độ GPS (nơi chụp),
          tên/model thiết bị, và ngày giờ chụp. Nếu đăng thẳng lên mạng xã hội, rao vặt hay diễn
          đàn, những thông tin này có thể vô tình lộ ra vị trí nhà ở hoặc lịch trình cá nhân của
          bạn. Công cụ này &ldquo;rửa sạch&rdquo; toàn bộ dữ liệu ẩn đó chỉ trong vài giây, ngay trên trình
          duyệt của bạn.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Kéo-thả hoặc chọn một hoặc nhiều ảnh cần xóa metadata.</li>
          <li>Công cụ tự động xử lý ngay khi ảnh được tải lên.</li>
          <li>Tải về từng ảnh, hoặc bấm &ldquo;Tải tất cả (.zip)&rdquo; nếu xử lý nhiều ảnh.</li>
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
