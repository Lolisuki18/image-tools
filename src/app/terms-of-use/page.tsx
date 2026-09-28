import type { Metadata } from "next";
import { Scale, ShieldCheck, AlertTriangle, Copyright, RefreshCw, Mail } from "lucide-react";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng — Hub Xử Lý Ảnh & File",
  description:
    "Điều khoản sử dụng dịch vụ của Hub Xử Lý Ảnh: quy định bản quyền, quyền riêng tư và cam kết dịch vụ miễn phí client-side.",
};

const LAST_UPDATED = "27/09/2026";

export default function DieuKhoanSuDungPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <ToolBreadcrumb toolName="Điều khoản sử dụng" />

      {/* Page Header */}
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          Điều khoản{" "}
          <span className="text-gradient bg-gradient-to-r from-primary via-blue-500 to-sky-400">
            sử dụng dịch vụ
          </span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Cập nhật lần cuối: <span className="font-semibold text-slate-800 dark:text-slate-200">{LAST_UPDATED}</span>. 
          Bằng việc truy cập và sử dụng các công cụ tại Hub Xử Lý Ảnh, bạn đồng ý tuân thủ các điều khoản dưới đây.
        </p>
      </div>

      <div className="mt-10 space-y-6">
        {/* 1. Bản chất dịch vụ Client-side */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
              <Scale size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              1. Bản chất dịch vụ và quyền riêng tư
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              Hub Xử Lý Ảnh cung cấp các tiện ích xử lý đa phương tiện (nén ảnh, đổi định dạng, xóa phông nền AI, tạo mã QR, ghép tài liệu PDF...) hoạt động <strong>100% trên trình duyệt của người dùng</strong>.
            </p>
            <p>
              Chúng tôi không thu thập, không lưu trữ và không truyền tải bất kỳ tệp tin hình ảnh hay tài liệu nào của bạn lên máy chủ. Bạn có toàn quyền kiểm soát dữ liệu của mình tại mọi thời điểm.
            </p>
          </div>
        </section>

        {/* 2. Quyền sở hữu trí tuệ đối với tệp tin */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Copyright size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              2. Quyền sở hữu trí tuệ đối với tệp tin
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              <strong className="text-slate-900 dark:text-white">Bạn giữ 100% quyền sở hữu trí tuệ</strong> đối với tất cả hình ảnh, tài liệu và sản phẩm xuất ra từ trang web. Chúng tôi không khẳng định bất kỳ quyền sở hữu hoặc quyền sử dụng nào đối với nội dung mà bạn xử lý thông qua công cụ.
            </p>
            <p>
              Mã nguồn giao diện và thương hiệu "Hub Xử Lý Ảnh" thuộc quyền sở hữu của ban quản trị dự án, được bảo vệ theo quy định pháp luật hiện hành.
            </p>
          </div>
        </section>

        {/* 3. Trách nhiệm và hành vi bị nghiêm cấm */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertTriangle size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              3. Quy định sử dụng và hành vi bị cấm
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>Khi sử dụng dịch vụ, bạn cam kết không:</p>
            <ul className="list-inside list-disc space-y-1 pl-2">
              <li>Xử lý các hình ảnh, tài liệu vi phạm bản quyền hoặc quyền sở hữu trí tuệ của bên thứ ba mà không có sự cho phép.</li>
              <li>Sử dụng công cụ nhằm mục đích phát tán nội dung đồi trụy, thù địch, xúc phạm danh dự cá nhân hoặc vi phạm pháp luật.</li>
              <li>Thực hiện các hành vi tấn công từ chối dịch vụ (DDoS) hoặc can thiệp tiêu cực vào hạ tầng mạng của trang web.</li>
            </ul>
          </div>
        </section>

        {/* 4. Giới hạn trách nhiệm pháp lý */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <ShieldCheck size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              4. Giới hạn trách nhiệm (Disclaimer)
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              Các công cụ được cung cấp theo nguyên tắc <em>"nguyên trạng" (as-is)</em> và hoàn toàn miễn phí. Mặc dù chúng tôi nỗ lực tối đa để đảm bảo thuật toán chính xác và ổn định, chúng tôi không chịu trách nhiệm đối với bất kỳ mất mát dữ liệu hoặc tổn hại gián tiếp nào phát sinh do lỗi thiết bị, bộ nhớ trình duyệt hoặc thao tác của người dùng.
            </p>
            <p>
              Khuyến cáo: Luôn lưu giữ một bản sao lưu (backup) của tệp gốc trước khi thực hiện các thao tác chuyển đổi hay chỉnh sửa.
            </p>
          </div>
        </section>

        {/* 5. Điều chỉnh điều khoản & Liên hệ */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
              <RefreshCw size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              5. Thay đổi điều khoản &amp; Liên hệ
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Chúng tôi có thể cập nhật các điều khoản này theo định kỳ nhằm phản ánh những thay đổi trong công nghệ và quy định pháp lý. Mọi thắc mắc về điều khoản dịch vụ, xin vui lòng gửi thư về:
          </p>

          <div className="mt-4">
            <a
              href="mailto:leninh2004@gmail.com"
              className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-blue-50/70 px-4 py-2.5 text-xs font-semibold text-primary transition-all hover:bg-primary hover:text-white dark:border-blue-500/30 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-primary dark:hover:text-white"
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
