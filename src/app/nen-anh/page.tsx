import Link from "next/link";
import CompressionTool from "@/components/compress/CompressionTool";
import { tools } from "@/lib/tools";

const faqs = [
  {
    question: "Ảnh của tôi có bị tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình nén ảnh diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Nên chọn mức chất lượng bao nhiêu là hợp lý?",
    answer:
      "Mức 60-80% thường cho kết quả cân bằng giữa dung lượng và chất lượng hình ảnh. Nếu cần dung lượng nhỏ nhất có thể, hãy thử mức dưới 50%.",
  },
  {
    question: "Vì sao ảnh PNG giảm dung lượng ít hơn ảnh JPG?",
    answer:
      "PNG là định dạng nén không mất dữ liệu (lossless) nên mức giảm dung lượng thường thấp hơn JPG/WebP. Nếu muốn giảm dung lượng PNG nhiều hơn, bạn có thể cân nhắc đổi sang định dạng WebP.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "nen-anh" && tool.available)
  .slice(0, 2);

export default function NenAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">
        Nén ảnh online miễn phí — Giảm dung lượng JPG, PNG, WebP
      </h1>
      <p className="mt-3 text-slate-600">
        Kéo-thả hoặc chọn ảnh, tùy chỉnh mức chất lượng và tải về ảnh đã nén ngay lập tức.
        Xử lý hoàn toàn trên trình duyệt của bạn, không cần upload lên server.
      </p>

      <div className="mt-8">
        <CompressionTool />
      </div>

      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">
          Công cụ nén ảnh này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Công cụ nén ảnh giúp bạn giảm dung lượng file ảnh (JPG, PNG, WebP) mà vẫn giữ
          được chất lượng hình ảnh ở mức chấp nhận được. Đây là công cụ hữu ích khi bạn
          cần tải ảnh lên website, gửi email có giới hạn dung lượng đính kèm, đăng tải lên
          mạng xã hội, hoặc đơn giản là muốn tiết kiệm dung lượng lưu trữ trên thiết bị.
          Toàn bộ quá trình xử lý diễn ra ngay trên trình duyệt của bạn, đảm bảo tốc độ
          nhanh và an toàn vì ảnh không rời khỏi máy tính hay điện thoại của bạn.
        </p>
      </section>

      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1 text-slate-600">
          <li>Kéo-thả ảnh vào khung tải lên, hoặc bấm để chọn ảnh từ thiết bị.</li>
          <li>Điều chỉnh thanh trượt chất lượng nén theo nhu cầu.</li>
          <li>Bấm nút &ldquo;Nén ảnh&rdquo; và chờ vài giây để xử lý.</li>
          <li>
            Tải về từng ảnh, hoặc bấm &ldquo;Tải tất cả (.zip)&rdquo; nếu bạn xử lý nhiều
            ảnh cùng lúc.
          </li>
        </ol>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">Câu hỏi thường gặp</h2>
        {faqs.map((faq) => (
          <div key={faq.question}>
            <h3 className="font-medium text-slate-800">{faq.question}</h3>
            <p className="mt-1 text-sm text-slate-600">{faq.answer}</p>
          </div>
        ))}
      </section>

      {otherTools.length > 0 && (
        <section className="mt-10 border-t border-slate-200 pt-6">
          <h2 className="text-sm font-medium text-slate-500">Công cụ liên quan</h2>
          <div className="mt-2 flex flex-wrap gap-3">
            {otherTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}`}
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                {tool.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
