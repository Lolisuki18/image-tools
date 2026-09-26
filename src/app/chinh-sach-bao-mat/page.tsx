import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock, EyeOff, Cookie, AlertCircle, Mail, ExternalLink } from "lucide-react";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";

export const metadata: Metadata = {
  title: "Chính sách bảo mật — Hub Xử Lý Ảnh & File",
  description:
    "Chính sách bảo mật của Hub Xử Lý Ảnh: cam kết 100% Client-side, không lưu trữ ảnh, không thu thập dữ liệu cá nhân.",
};

const LAST_UPDATED = "23/09/2026";

export default function ChinhSachBaoMatPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <ToolBreadcrumb toolName="Chính sách bảo mật" />

      {/* Page Header */}
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          Chính sách{" "}
          <span className="text-gradient bg-gradient-to-r from-primary via-indigo-500 to-sky-400">
            bảo mật thông tin
          </span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Cập nhật lần cuối: <span className="font-semibold text-slate-800 dark:text-slate-200">{LAST_UPDATED}</span>. 
          Chính sách này giải thích cam kết bảo vệ dữ liệu và nguyên lý xử lý file cục bộ của Hub Xử Lý Ảnh.
        </p>
      </div>

      <div className="mt-10 space-y-6">
        {/* 1. File xử lý ở đâu */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Lock size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              1. File của bạn được xử lý ở đâu?
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              Tất cả công cụ trên trang này (nén ảnh, đổi định dạng ảnh, xóa nền AI, tạo mã QR, ghép PDF...)
              chạy hoàn toàn phía trình duyệt (<strong className="font-semibold text-emerald-600 dark:text-emerald-400">100% Client-side</strong>)
              bằng JavaScript, WebGL và WebAssembly.
            </p>
            <p className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-4 font-medium text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200">
              🛡️ File ảnh, PDF hay dữ liệu của bạn <u>không bao giờ</u> được gửi lên máy chủ của chúng tôi hay bất kỳ bên thứ ba nào. Mọi phép toán diễn ra trực tiếp trong chip CPU/GPU của máy bạn, và dữ liệu tự động biến mất khi bạn đóng hoặc tải lại trang.
            </p>
          </div>
        </section>

        {/* 2. Dữ liệu thu thập */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-primary dark:bg-indigo-950/60 dark:text-indigo-400">
              <EyeOff size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              2. Dữ liệu chúng tôi thu thập
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Chúng tôi <strong>không yêu cầu đăng ký tài khoản</strong> và không thu thập bất kỳ thông tin cá nhân nào (tên, số điện thoại, mật khẩu...).
            Hạ tầng hosting có thể ghi nhận nhật ký truy cập tiêu chuẩn (địa chỉ IP ẩn danh, loại trình duyệt) nhằm phòng chống tấn công mạng DDoS và kiểm soát lưu lượng máy chủ — điều này hoàn toàn tách biệt và không liên quan đến file ảnh bạn xử lý.
          </p>
        </section>

        {/* 3. Cookie & Quảng cáo */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Cookie size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              3. Cookie và quảng cáo của bên thứ ba
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              Trang web có thể hiển thị quảng cáo từ Google AdSense để duy trì chi phí máy chủ và tên miền. Google có thể sử dụng cookie để phân phát quảng cáo phù hợp với sở thích của bạn. Bạn hoàn toàn có thể tắt tính năng cá nhân hóa quảng cáo tại{" "}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="font-semibold text-primary hover:underline dark:text-indigo-400"
              >
                Cài đặt quảng cáo Google
              </a>.
            </p>
            <p>
              Việc sử dụng cookie quảng cáo hoàn toàn độc lập và không có quyền truy cập vào nội dung file của bạn.
            </p>
          </div>
        </section>

        {/* 4. Trẻ em & Thay đổi chính sách */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertCircle size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              4. Thay đổi chính sách &amp; Quyền trẻ em
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Trang web không thu thập thông tin của trẻ em dưới 13 tuổi. Chính sách này có thể được điều chỉnh theo thời gian để đáp ứng các quy chuẩn bảo mật và công nghệ mới.
          </p>
        </section>

        {/* 5. Liên hệ */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-primary dark:bg-indigo-950/60 dark:text-indigo-400">
              <Mail size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              5. Thông tin liên hệ
            </h2>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Nếu bạn có bất kỳ câu hỏi hoặc khiếu nại nào về tính riêng tư và bảo mật của công cụ, vui lòng liên hệ:
          </p>

          <div className="mt-4">
            <a
              href="mailto:leninh2004@gmail.com"
              className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-primary transition-all hover:bg-primary hover:text-white dark:border-indigo-500/30 dark:bg-indigo-950/50 dark:text-indigo-300 dark:hover:bg-primary dark:hover:text-white"
            >
              <Mail size={14} />
              <span>leninh2004@gmail.com</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
