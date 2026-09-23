import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Giới thiệu — Hub Xử Lý Ảnh",
  description:
    "Hub Xử Lý Ảnh là bộ công cụ xử lý ảnh và file miễn phí, chạy hoàn toàn trên trình duyệt của bạn — không upload, không máy chủ, không giới hạn lượt dùng.",
};

const availableTools = tools.filter((tool) => tool.available);

export default function GioiThieuPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Giới thiệu</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Giới thiệu về{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          Hub Xử Lý Ảnh
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Bộ công cụ xử lý ảnh và file miễn phí, chạy hoàn toàn trên trình duyệt
        của bạn — không upload, không máy chủ, không giới hạn lượt dùng.
      </p>

      {/* Mission */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Chúng tôi làm gì?</h2>
        <p className="text-slate-600">
          Hub Xử Lý Ảnh ra đời để giải quyết những tác vụ lặp đi lặp lại hằng
          ngày — nén ảnh trước khi đăng bài, đổi định dạng ảnh, xóa nền cho ảnh
          sản phẩm, tạo mã QR, hay ghép nhiều file PDF lại với nhau — mà không
          bắt bạn phải cài phần mềm, đăng ký tài khoản, hay chờ tải ảnh lên một
          máy chủ nào đó rồi tải kết quả về.
        </p>
        <p className="text-slate-600">
          Tất cả các công cụ trên trang này chạy trực tiếp trong trình duyệt
          của bạn bằng JavaScript/WebAssembly. File gốc của bạn không bao giờ
          rời khỏi thiết bị — điều này vừa nhanh hơn (không mất thời gian
          upload/download), vừa an toàn hơn cho những file ảnh hoặc tài liệu
          mang tính riêng tư.
        </p>
      </section>

      {/* Tools */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Các công cụ hiện có
        </h2>
        <ul className="space-y-1.5 text-slate-600">
          {availableTools.map((tool) => (
            <li key={tool.slug} className="flex items-baseline gap-2">
              <span className="text-primary">•</span>
              <span>
                <Link
                  href={`/${tool.slug}`}
                  className="font-medium text-slate-800 hover:text-primary"
                >
                  {tool.name}
                </Link>{" "}
                — {tool.shortDescription}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Why client-side */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Vì sao xử lý trên trình duyệt (client-side)?
        </h2>
        <p className="text-slate-600">
          Phần lớn công cụ xử lý ảnh/PDF online yêu cầu bạn tải file lên máy
          chủ của họ để xử lý rồi mới tải kết quả về. Chúng tôi chọn cách tiếp
          cận ngược lại: mọi phép tính đều chạy trong chính trình duyệt của
          bạn. Điều đó có nghĩa là:
        </p>
        <ul className="list-inside list-disc space-y-1.5 text-slate-600">
          <li>File của bạn không được gửi đi đâu cả — kể cả với chúng tôi.</li>
          <li>
            Không có độ trễ mạng khi upload/download — tốc độ chỉ phụ thuộc
            vào máy của bạn.
          </li>
          <li>
            Công cụ vẫn hoạt động được ngay cả khi mạng chậm, vì việc xử lý
            không cần gửi dữ liệu qua lại với máy chủ.
          </li>
        </ul>
      </section>

      {/* Contact */}
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Liên hệ</h2>
        <p className="text-slate-600">
          Mọi góp ý, báo lỗi hoặc đề xuất tính năng mới, vui lòng gửi email tới{" "}
          <a
            href="mailto:leninh2004@gmail.com"
            className="font-medium text-primary hover:underline"
          >
            leninh2004@gmail.com
          </a>
          .
        </p>
      </section>
    </div>
  );
}
