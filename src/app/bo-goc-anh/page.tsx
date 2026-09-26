import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { AvatarCropTool } from "@/components/avatar-crop/AvatarCropToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Cắt ảnh đại diện tròn online miễn phí — Avatar tròn có màu nền, viền",
  description:
    "Cắt ảnh đại diện hình tròn, thêm màu nền pastel hoặc viền quanh ảnh, xuất PNG nền trong suốt. Xử lý hoàn toàn trên trình duyệt, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình chọn vùng vuông và bo tròn diễn ra ngay trên trình duyệt của bạn (client-side), ảnh không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Vì sao phải chọn vùng vuông trước khi bo tròn?",
    answer:
      "Ảnh đại diện tròn cần phần nội dung có tỷ lệ 1:1 mới không bị méo khi cắt thành hình tròn — bước chọn vùng vuông giúp bạn tự tay chọn đúng phần khuôn mặt/chi tiết muốn giữ lại, thay vì tool tự động crop giữa ảnh có thể sai vị trí.",
  },
  {
    question: "Không chọn màu nền thì ảnh xuất ra sẽ như thế nào?",
    answer:
      "Ảnh sẽ là file PNG có nền trong suốt xung quanh vòng tròn, phù hợp để dùng làm ảnh đại diện trên nền bất kỳ (Facebook, Zalo, Discord...).",
  },
  {
    question: "Tôi có thể chỉnh kích thước hoặc màu viền tùy ý không?",
    answer:
      "Hiện tại công cụ cung cấp một bộ màu nền pastel và bật/tắt viền trắng có sẵn để giữ giao diện đơn giản, chưa hỗ trợ tùy chỉnh độ dày/màu viền chi tiết.",
  },
  {
    question: "Ảnh xuất ra có bị giảm chất lượng không?",
    answer:
      "Không đáng kể — ảnh được mã hóa lại dạng PNG (không nén mất dữ liệu) ở kích thước bạn chọn, và công cụ không bao giờ phóng to ảnh vượt quá kích thước gốc đã cắt.",
  },
  {
    question: "Tôi có thể dùng ảnh JPG hoặc WebP làm ảnh đại diện không?",
    answer:
      "Có, bạn tải lên JPG, PNG hoặc WebP đều được — ảnh kết quả luôn xuất ra dạng PNG để giữ được nền trong suốt của vòng tròn.",
  },
];

const otherTools = tools.filter((tool) => tool.slug !== "bo-goc-anh" && tool.available).slice(0, 2);

export default function BoGocAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Cắt ảnh đại diện tròn</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Cắt ảnh đại diện tròn —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          có màu nền &amp; viền đẹp
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Chọn vùng vuông rồi bo tròn tự động, thêm màu nền pastel hoặc viền quanh ảnh — làm ảnh đại
        diện chuyên nghiệp cho CV, mạng xã hội chỉ trong vài giây. Xử lý hoàn toàn trên trình
        duyệt, không upload lên server.
      </p>

      <div className="mt-8">
        <AvatarCropTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ cắt ảnh đại diện tròn này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này giúp bạn biến bất kỳ tấm ảnh nào thành ảnh đại diện hình tròn hoàn chỉnh —
          chọn đúng vùng khuôn mặt muốn giữ lại, sau đó bo tròn và thêm màu nền pastel hoặc viền
          trắng nếu muốn. Kết quả là file PNG nền trong suốt (nếu không chọn màu nền), dùng được
          ngay trên mọi nền tảng mà không cần mở Photoshop hay Canva.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên 1 ảnh (JPG, PNG hoặc WebP).</li>
          <li>Kéo khung vuông tới vùng bạn muốn giữ lại (thường là khuôn mặt).</li>
          <li>Chọn màu nền pastel (hoặc để trong suốt) và bật/tắt viền trắng.</li>
          <li>Chọn kích thước xuất ra rồi bấm &ldquo;Tạo ảnh đại diện tròn&rdquo;.</li>
          <li>Tải ảnh PNG kết quả về máy.</li>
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
