"use client";

import { Lock, EyeOff, Cookie, AlertCircle, Mail } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

const LAST_UPDATED = "23/09/2026";

const T = {
  heroTitle: { vi: "Chính sách", en: "Privacy" },
  heroTitleGradient: { vi: "bảo mật thông tin", en: "Policy" },
  updatedPrefix: { vi: "Cập nhật lần cuối:", en: "Last updated:" },
  heroSubtitle: {
    vi: "Chính sách này giải thích cam kết bảo vệ dữ liệu và nguyên lý xử lý file cục bộ của Hub Xử Lý Ảnh.",
    en: "This policy explains Hub Xử Lý Ảnh's data-protection commitment and local file-processing principles.",
  },
  s1Title: {
    vi: "1. File của bạn được xử lý ở đâu?",
    en: "1. Where is your file processed?",
  },
  s1Para1: {
    vi: "Tất cả công cụ trên trang này (nén ảnh, đổi định dạng ảnh, xóa nền AI, tạo mã QR, ghép PDF...) chạy hoàn toàn phía trình duyệt (100% Client-side) bằng JavaScript, WebGL và WebAssembly.",
    en: "Every tool on this site (image compression, format conversion, AI background removal, QR code generation, PDF merging...) runs entirely in your browser (100% client-side) using JavaScript, WebGL, and WebAssembly.",
  },
  s1Callout: {
    vi: "🛡️ File ảnh, PDF hay dữ liệu của bạn không bao giờ được gửi lên máy chủ của chúng tôi hay bất kỳ bên thứ ba nào. Mọi phép toán diễn ra trực tiếp trong chip CPU/GPU của máy bạn, và dữ liệu tự động biến mất khi bạn đóng hoặc tải lại trang.",
    en: "🛡️ Your image, PDF, or data files are never sent to our servers or any third party. Every computation happens directly on your device's CPU/GPU chip, and the data automatically disappears when you close or reload the page.",
  },
  s2Title: { vi: "2. Dữ liệu chúng tôi thu thập", en: "2. Data we collect" },
  s2Para: {
    vi: "Chúng tôi không yêu cầu đăng ký tài khoản và không thu thập bất kỳ thông tin cá nhân nào (tên, số điện thoại, mật khẩu...). Hạ tầng hosting có thể ghi nhận nhật ký truy cập tiêu chuẩn (địa chỉ IP ẩn danh, loại trình duyệt) nhằm phòng chống tấn công mạng DDoS và kiểm soát lưu lượng máy chủ — điều này hoàn toàn tách biệt và không liên quan đến file ảnh bạn xử lý.",
    en: "We do not require an account and do not collect any personal information (name, phone number, password...). Our hosting infrastructure may log standard access data (anonymized IP address, browser type) to prevent DDoS attacks and monitor server traffic — this is completely separate from, and unrelated to, the image files you process.",
  },
  s3Title: {
    vi: "3. Cookie và quảng cáo của bên thứ ba",
    en: "3. Cookies and third-party ads",
  },
  s3Para1: {
    vi: "Trang web có thể hiển thị quảng cáo từ Google AdSense để duy trì chi phí máy chủ và tên miền. Google có thể sử dụng cookie để phân phát quảng cáo phù hợp với sở thích của bạn. Bạn hoàn toàn có thể tắt tính năng cá nhân hóa quảng cáo tại",
    en: "This site may display ads from Google AdSense to cover server and domain costs. Google may use cookies to serve ads relevant to your interests. You can fully opt out of personalized ads at",
  },
  s3LinkLabel: { vi: "Cài đặt quảng cáo Google", en: "Google Ads Settings" },
  s3Para2: {
    vi: "Việc sử dụng cookie quảng cáo hoàn toàn độc lập và không có quyền truy cập vào nội dung file của bạn.",
    en: "Ad cookies operate completely independently and have no access to the content of your files.",
  },
  s4Title: {
    vi: "4. Thay đổi chính sách & Quyền trẻ em",
    en: "4. Policy changes & Children's privacy",
  },
  s4Para: {
    vi: "Trang web không thu thập thông tin của trẻ em dưới 13 tuổi. Chính sách này có thể được điều chỉnh theo thời gian để đáp ứng các quy chuẩn bảo mật và công nghệ mới.",
    en: "This site does not knowingly collect information from children under 13. This policy may be updated over time to reflect new security standards and technology.",
  },
  s5Title: { vi: "5. Thông tin liên hệ", en: "5. Contact information" },
  s5Para: {
    vi: "Nếu bạn có bất kỳ câu hỏi hoặc khiếu nại nào về tính riêng tư và bảo mật của công cụ, vui lòng liên hệ:",
    en: "If you have any questions or concerns about the privacy and security of this tool, please contact:",
  },
} as const;

export default function PrivacyPolicyContent() {
  const locale = useLocale();

  return (
    <>
      {/* Page Header */}
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          {T.heroTitle[locale]}{" "}
          <span className="text-gradient bg-gradient-to-r from-primary via-blue-500 to-sky-400">
            {T.heroTitleGradient[locale]}
          </span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {T.updatedPrefix[locale]}{" "}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {LAST_UPDATED}
          </span>
          . {T.heroSubtitle[locale]}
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
              {T.s1Title[locale]}
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>{T.s1Para1[locale]}</p>
            <p className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-4 font-medium text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200">
              {T.s1Callout[locale]}
            </p>
          </div>
        </section>

        {/* 2. Dữ liệu thu thập */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
              <EyeOff size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s2Title[locale]}
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {T.s2Para[locale]}
          </p>
        </section>

        {/* 3. Cookie & Quảng cáo */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Cookie size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s3Title[locale]}
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              {T.s3Para1[locale]}{" "}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="font-semibold text-primary hover:underline dark:text-blue-400"
              >
                {T.s3LinkLabel[locale]}
              </a>
              .
            </p>
            <p>{T.s3Para2[locale]}</p>
          </div>
        </section>

        {/* 4. Trẻ em & Thay đổi chính sách */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertCircle size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s4Title[locale]}
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {T.s4Para[locale]}
          </p>
        </section>

        {/* 5. Liên hệ */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
              <Mail size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s5Title[locale]}
            </h2>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {T.s5Para[locale]}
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
    </>
  );
}
