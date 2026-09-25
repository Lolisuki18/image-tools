import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { CropResizeTool } from "@/components/crop-resize/CropResizeToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Cắt & Thu nhỏ ảnh online miễn phí — Crop, Resize theo tỷ lệ 16:9, 1:1, 4:3",
  description:
    "Cắt ảnh theo tỷ lệ 16:9, 1:1, 4:3 hoặc thu nhỏ kích thước (vd 4K xuống 1080p) ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình cắt và thu nhỏ ảnh diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Cắt/thu nhỏ ảnh có làm giảm chất lượng không?",
    answer:
      "Cắt ảnh không làm giảm chất lượng vùng được giữ lại. Nếu bạn chọn thêm thu nhỏ kích thước, ảnh JPG/WebP sẽ được xuất lại ở chất lượng cao (92%) để giữ độ nét tốt nhất có thể ở kích thước mới.",
  },
  {
    question: "Tôi có thể phóng to ảnh lên kích thước lớn hơn không?",
    answer:
      "Không. Công cụ chỉ hỗ trợ thu nhỏ (giảm kích thước), không bao giờ phóng to — phóng to ảnh bằng cách nội suy chỉ làm ảnh bị mờ/vỡ nét chứ không thêm chi tiết thật.",
  },
  {
    question: "Ảnh xuất ra sẽ ở định dạng gì?",
    answer:
      "Ảnh kết quả luôn giữ nguyên định dạng gốc — JPG ra JPG, PNG ra PNG (giữ nguyên nền trong suốt), WebP ra WebP. Nếu muốn đổi sang định dạng khác, dùng thêm công cụ Đổi định dạng ảnh.",
  },
  {
    question: "\"Tự do\" trong phần chọn tỷ lệ nghĩa là gì?",
    answer:
      "Là chế độ cắt không ràng buộc tỷ lệ cố định — bạn có thể kéo khung cắt thành bất kỳ hình chữ nhật nào theo ý muốn, thay vì bị khóa theo 16:9, 1:1 hay 4:3.",
  },
  {
    question: "Ảnh của tôi có bị lưu lại trên trang này không?",
    answer:
      "Không. Ảnh chỉ tồn tại tạm thời trong bộ nhớ trình duyệt của bạn trong lúc chỉnh sửa và biến mất khi bạn đóng hoặc tải lại trang.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "cat-thu-nho-anh" && tool.available)
  .slice(0, 2);

export default function CatThuNhoAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Crop & Resize ảnh</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Cắt & Thu nhỏ ảnh online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Cắt ảnh theo tỷ lệ chuẩn (16:9, 1:1, 4:3) hoặc tự do, và thu nhỏ kích thước (ví dụ 4K
        xuống 1080p) trước khi đăng bài hoặc gửi đi. Không bao giờ phóng to, xử lý hoàn toàn
        trên trình duyệt.
      </p>

      <div className="mt-8">
        <CropResizeTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ Crop & Resize này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này giúp bạn cắt ảnh về đúng tỷ lệ cần thiết — ảnh đại diện vuông (1:1),
          thumbnail video 16:9, ảnh 4:3 cho các nền tảng cũ — hoặc cắt tự do theo ý muốn. Sau
          khi cắt, bạn có thể chọn thêm thu nhỏ kích thước xuống các mốc phổ biến (1920px,
          1280px, 1080px, 720px) để giảm dung lượng file trước khi đăng lên web hoặc mạng xã
          hội. Toàn bộ quá trình xử lý diễn ra ngay trên trình duyệt của bạn.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên 1 ảnh (JPG, PNG hoặc WebP).</li>
          <li>Chọn tỷ lệ cắt: 16:9, 1:1, 4:3 hoặc &ldquo;Tự do&rdquo;.</li>
          <li>Kéo khung cắt trên ảnh tới vùng bạn muốn giữ lại.</li>
          <li>(Tùy chọn) chọn thêm mốc thu nhỏ kích thước.</li>
          <li>Nhấn &ldquo;Cắt & Xử lý ảnh&rdquo; rồi tải kết quả về.</li>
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
