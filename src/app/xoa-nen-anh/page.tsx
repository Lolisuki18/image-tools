import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { BgRemoveTool } from "@/components/bg-remove/BgRemoveToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Xóa nền ảnh online miễn phí — AI tự động, không upload server",
  description:
    "Xóa phông nền ảnh tự động bằng AI ngay trên trình duyệt. Miễn phí, bảo mật tuyệt đối — ảnh không rời khỏi thiết bị của bạn.",
};

const faqs = [
  {
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình xóa nền diễn ra ngay trên trình duyệt của bạn bằng AI chạy cục bộ (local AI). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này. Kết nối internet chỉ cần thiết cho lần đầu để tải AI model (~12MB), sau đó được lưu vào cache của trình duyệt.",
  },
  {
    question: "Tại sao lần đầu chạy lâu hơn?",
    answer:
      "Lần đầu tiên, trình duyệt cần tải AI model (~12MB) từ CDN về máy bạn. Quá trình này chỉ xảy ra một lần — từ lần sau, model đã được lưu trong bộ nhớ đệm (cache) của trình duyệt và việc xử lý sẽ bắt đầu gần như ngay lập tức.",
  },
  {
    question: "Kết quả tốt nhất với loại ảnh nào?",
    answer:
      "AI xóa nền hoạt động tốt nhất với ảnh có đối tượng chính (người, sản phẩm, vật thể) rõ ràng, tương phản cao với nền. Ảnh chụp trên nền đơn sắc, nền trắng hoặc nền blur sẽ cho kết quả rất tốt. Ảnh có nhiều chi tiết nhỏ (tóc, lông động vật) ở vùng biên có thể cho kết quả kém chính xác hơn.",
  },
  {
    question: "Tại sao file PNG kết quả lại lớn hơn ảnh gốc?",
    answer:
      "Đây là điều hoàn toàn bình thường. PNG là định dạng nén không mất dữ liệu (lossless) và hỗ trợ kênh alpha (độ trong suốt). Ngược lại, ảnh gốc của bạn có thể là JPG — vốn là định dạng nén mất dữ liệu và không hỗ trợ nền trong suốt. Khi chuyển sang PNG, kích thước file thường tăng lên. Nếu cần file nhỏ hơn, bạn có thể dùng công cụ Nén ảnh sau khi xóa nền.",
  },
  {
    question: "Công cụ có hoạt động trên điện thoại không?",
    answer:
      "Có, nhưng hiệu năng phụ thuộc vào RAM của thiết bị. Với ảnh chụp từ smartphone đời mới (độ phân giải cao), công cụ sẽ tự động thu nhỏ ảnh về kích thước an toàn trước khi xử lý để tránh lỗi hết bộ nhớ, mà không ảnh hưởng đến chất lượng xóa nền.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "xoa-nen-anh" && tool.available)
  .slice(0, 2);

export default function XoaNenAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Xóa nền ảnh</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Xóa nền ảnh online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          AI tự động
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Tải ảnh lên và AI sẽ tự động phát hiện và xóa phông nền trong vài giây.
        Xử lý hoàn toàn trên trình duyệt — ảnh không rời khỏi thiết bị của bạn.
      </p>

      <div className="mt-8">
        <BgRemoveTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ xóa nền ảnh AI này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ này sử dụng mô hình AI (ONNX chạy qua WebAssembly) để tự động
          nhận diện và tách biệt đối tượng chính ra khỏi phông nền của bức ảnh.
          Kết quả là một file PNG với nền trong suốt, sẵn sàng để dùng trong thiết
          kế đồ họa, tạo ảnh sản phẩm thương mại điện tử, làm ảnh thumbnail YouTube,
          tạo ảnh chân dung chuyên nghiệp, hoặc bất kỳ mục đích nào cần ảnh không
          có nền. Toàn bộ quá trình xử lý diễn ra ngay trên trình duyệt của bạn,
          đảm bảo tốc độ và riêng tư tuyệt đối.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>
            Kéo-thả ảnh vào khung tải lên, bấm để chọn ảnh, hoặc nhấn Ctrl+V để
            dán từ clipboard.
          </li>
          <li>
            Lần đầu sử dụng: chờ AI model tải về (~12MB). Thanh tiến trình sẽ hiển
            thị phần trăm hoàn thành.
          </li>
          <li>AI tự động phân tích và xóa nền — không cần thao tác gì thêm.</li>
          <li>
            Kéo thanh so sánh để xem hiệu quả. Nhấn &ldquo;Tải về PNG&rdquo; để
            lưu ảnh trong suốt.
          </li>
          <li>
            Muốn thử ảnh khác? Nhấn &ldquo;Thử ảnh khác&rdquo; để bắt đầu lại.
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
