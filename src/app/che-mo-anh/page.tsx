import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import CensorBlurTool from "@/components/censor-blur/CensorBlurTool";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";

export const metadata: Metadata = {
  title: "Làm mờ / Che thông tin nhạy cảm trong ảnh online miễn phí",
  description:
    "Kéo khung chữ nhật để làm mờ hoặc pixelate vùng nhạy cảm (số tài khoản, tên, số tiền...) trong ảnh trước khi chia sẻ. Xử lý hoàn toàn trên trình duyệt, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Việc làm mờ/che diễn ra hoàn toàn trên trình duyệt của bạn — đây là điều quan trọng vì ảnh bạn xử lý ở đây thường chứa thông tin nhạy cảm (số tài khoản, CCCD, tên, số tiền...).",
  },
  {
    question: "Nên chọn \"Làm mờ\", \"Pixelate\" hay \"Che đặc\"?",
    answer:
      "Với thông tin thật sự quan trọng (số thẻ, số CCCD, mã OTP...), hãy dùng \"Che đặc\" — phủ kín bằng khối màu đặc nên không thể khôi phục lại nội dung gốc bằng bất kỳ cách nào. \"Làm mờ\"/\"Pixelate\" chỉ nên dùng cho mục đích thẩm mỹ hoặc thông tin ít nhạy cảm hơn: ở mức độ nhẹ, nhất là với khung chọn nhỏ hoặc chữ số tương phản cao, vẫn có thể còn sót lại hình dạng lờ mờ — nên chọn mức \"Mạnh\" hoặc tăng kích thước khung nếu vẫn dùng 2 hiệu ứng này.",
  },
  {
    question: "Tôi có thể che nhiều vùng trên cùng một ảnh không?",
    answer:
      "Có, bạn kéo bao nhiêu khung chữ nhật tùy ý; mỗi khung được xử lý độc lập và có thể xóa riêng lẻ bằng nút \"×\" ở góc khung.",
  },
  {
    question: "Vùng ngoài khung chọn có bị ảnh hưởng không?",
    answer:
      "Không, chỉ đúng phần bên trong khung chữ nhật bạn kéo bị làm mờ/che — phần còn lại của ảnh giữ nguyên độ nét gốc.",
  },
  {
    question: "Công cụ này có liên quan gì đến Xóa metadata ảnh không?",
    answer:
      "Có, hai công cụ bổ trợ cho nhau khi bảo vệ quyền riêng tư trước khi đăng ảnh: Che mờ giấu nội dung nhìn thấy bằng mắt, còn Xóa metadata xóa dữ liệu ẩn (GPS, thiết bị...) không hiển thị trực tiếp trên ảnh.",
  },
  {
    question: "Ảnh xuất ra có giữ nguyên kích thước và định dạng gốc không?",
    answer:
      "Có, ảnh kết quả giữ nguyên kích thước và định dạng (JPG/PNG/WebP) của ảnh gốc, chỉ khác các vùng bạn đã chọn để che/làm mờ.",
  },
];

const otherTools = tools.filter((tool) => tool.slug !== "che-mo-anh" && tool.available).slice(0, 2);

export default function CheMoAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Làm mờ / Che nhạy cảm</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Làm mờ / Che thông tin nhạy cảm —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          bảo vệ quyền riêng tư
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Kéo khung chữ nhật lên số tài khoản, tên, số tiền hoặc bất kỳ vùng nhạy cảm nào trong ảnh
        chụp hóa đơn, sao kê, bảng điểm... rồi làm mờ hoặc pixelate. Xử lý hoàn toàn trên trình
        duyệt, không upload lên server.
      </p>

      <div className="mt-8">
        <CensorBlurTool />
      </div>

      {/* About */}
      <section className="mt-14 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Công cụ làm mờ / che nhạy cảm này dùng để làm gì?
        </h2>
        <p className="text-slate-600">
          Trước khi chia sẻ ảnh chụp hóa đơn, sao kê ngân hàng, bảng điểm hay tin nhắn chat, bạn
          thường cần che đi các thông tin định danh như số tài khoản, số CCCD, tên hoặc số tiền.
          Công cụ này cho phép bạn kéo khung chữ nhật lên đúng vùng cần che rồi áp dụng hiệu ứng
          làm mờ hoặc pixelate/mosaic — chỉ vùng bạn chọn bị ảnh hưởng, phần còn lại của ảnh vẫn
          giữ nguyên độ nét.
        </p>
      </section>

      {/* How to use */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Hướng dẫn sử dụng</h2>
        <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
          <li>Tải lên 1 ảnh (JPG, PNG hoặc WebP).</li>
          <li>Kéo khung chữ nhật lên từng vùng cần che (có thể kéo nhiều khung).</li>
          <li>Chọn hiệu ứng &ldquo;Làm mờ&rdquo;, &ldquo;Pixelate&rdquo; hoặc &ldquo;Che đặc&rdquo; (khuyên dùng cho thông tin quan trọng) và mức độ mong muốn.</li>
          <li>Nhấn &ldquo;Áp dụng &amp; Xuất ảnh&rdquo; rồi tải kết quả về.</li>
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
