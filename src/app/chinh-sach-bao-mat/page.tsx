import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Chính sách bảo mật — Hub Xử Lý Ảnh",
  description:
    "Chính sách bảo mật của Hub Xử Lý Ảnh: cách chúng tôi xử lý file của bạn, dữ liệu được thu thập, và việc sử dụng cookie/quảng cáo của bên thứ ba.",
};

const LAST_UPDATED = "23/09/2026";

export default function ChinhSachBaoMatPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight size={14} />
        <span className="font-medium text-slate-600">Chính sách bảo mật</span>
      </nav>

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        Chính sách{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
          bảo mật
        </span>
      </h1>
      <p className="mt-3 text-slate-600">
        Cập nhật lần cuối: {LAST_UPDATED}. Chính sách này giải thích Hub Xử Lý
        Ảnh xử lý file và dữ liệu của bạn như thế nào.
      </p>

      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          1. File của bạn được xử lý ở đâu?
        </h2>
        <p className="text-slate-600">
          Tất cả công cụ trên trang này (nén ảnh, đổi định dạng ảnh, xóa nền,
          tạo mã QR, ghép PDF) chạy hoàn toàn phía trình duyệt (client-side)
          bằng JavaScript/WebAssembly. File ảnh, PDF hoặc bất kỳ nội dung nào
          bạn tải lên để xử lý{" "}
          <strong className="font-semibold text-slate-800">
            không được gửi lên máy chủ của chúng tôi
          </strong>{" "}
          — mọi phép tính diễn ra ngay trên máy của bạn, và file biến mất khi
          bạn đóng hoặc tải lại trang.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          2. Dữ liệu chúng tôi thu thập
        </h2>
        <p className="text-slate-600">
          Chúng tôi không yêu cầu đăng ký tài khoản và không thu thập thông
          tin cá nhân (tên, email, số điện thoại...) trừ khi bạn chủ động gửi
          qua email liên hệ. Nhà cung cấp hạ tầng lưu trữ website có thể ghi
          lại nhật ký truy cập cơ bản (địa chỉ IP, loại trình duyệt, thời điểm
          truy cập) phục vụ mục đích vận hành và bảo mật máy chủ — đây là hoạt
          động tiêu chuẩn của mọi website và không liên quan đến nội dung file
          bạn xử lý.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          3. Cookie và quảng cáo của bên thứ ba
        </h2>
        <p className="text-slate-600">
          Trang web có thể hiển thị quảng cáo thông qua Google AdSense. Google
          và các đối tác quảng cáo của họ có thể sử dụng cookie (bao gồm cookie
          DART) để hiển thị quảng cáo dựa trên lượt truy cập trước đó của bạn
          vào trang này hoặc các trang khác trên Internet. Bạn có thể từ chối
          quảng cáo cá nhân hóa bằng cách truy cập{" "}
          <a
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="font-medium text-primary hover:underline"
          >
            Cài đặt quảng cáo của Google
          </a>{" "}
          hoặc{" "}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="font-medium text-primary hover:underline"
          >
            www.aboutads.info/choices
          </a>
          .
        </p>
        <p className="text-slate-600">
          Việc bên thứ ba (như Google) sử dụng cookie quảng cáo không liên
          quan gì đến file bạn tải lên các công cụ — cookie chỉ dùng để hiển
          thị quảng cáo, hoàn toàn tách biệt khỏi việc xử lý ảnh/PDF vốn diễn
          ra offline trong trình duyệt của bạn.
        </p>
        <p className="text-slate-600">
          Nếu bạn mở nút &ldquo;Ủng hộ&rdquo; ở footer, mã QR chuyển khoản
          được tải trực tiếp từ dịch vụ VietQR — thao tác này gửi yêu cầu tới
          máy chủ của VietQR (bao gồm địa chỉ IP của bạn) giống như tải bất kỳ
          hình ảnh nào từ một trang khác. Chúng tôi không lưu lại thông tin
          giao dịch chuyển khoản của bạn.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          4. Liên kết đến trang khác
        </h2>
        <p className="text-slate-600">
          Trang web có thể chứa liên kết hoặc quảng cáo dẫn đến các trang bên
          thứ ba. Chúng tôi không chịu trách nhiệm về nội dung hoặc chính sách
          bảo mật của các trang đó. Bạn nên đọc chính sách bảo mật riêng của
          từng trang trước khi cung cấp bất kỳ thông tin nào.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          5. Quyền riêng tư của trẻ em
        </h2>
        <p className="text-slate-600">
          Trang web không hướng đến đối tượng trẻ em dưới 13 tuổi và chúng tôi
          không cố ý thu thập thông tin cá nhân từ trẻ em ở độ tuổi này. Nếu
          bạn cho rằng con em mình đã cung cấp thông tin cá nhân cho chúng
          tôi, vui lòng liên hệ để được gỡ bỏ.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          6. Thay đổi chính sách
        </h2>
        <p className="text-slate-600">
          Chính sách này có thể được cập nhật theo thời gian để phản ánh đúng
          cách trang web vận hành hoặc theo yêu cầu pháp lý. Ngày cập nhật gần
          nhất luôn được hiển thị ở đầu trang.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">7. Liên hệ</h2>
        <p className="text-slate-600">
          Nếu có bất kỳ câu hỏi nào về chính sách bảo mật này, vui lòng liên hệ
          qua email{" "}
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
