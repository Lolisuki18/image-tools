"use client";

import { Lock, EyeOff, Cookie, AlertCircle, Send } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import TelegramLink from "@/components/ui/TelegramLink";

const LAST_UPDATED = "23/12/2026";

const T = {
  heroTitle: { vi: "Chính sách", en: "Privacy" },
  heroTitleGradient: { vi: "bảo mật thông tin", en: "Policy" },
  updatedPrefix: { vi: "Cập nhật lần cuối:", en: "Last updated:" },
  heroSubtitle: {
    vi: "Chính sách này giải thích cam kết bảo vệ dữ liệu và nguyên lý xử lý file cục bộ của Picsmith.",
    en: "This policy explains Picsmith's data-protection commitment and local file-processing principles.",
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
    vi: "🛡️ File ảnh, PDF hay dữ liệu của bạn không bao giờ được gửi lên máy chủ của chúng tôi hay bất kỳ bên thứ ba nào. Mọi phép toán diễn ra trực tiếp trong chip CPU/GPU của máy bạn, và không được lưu lại sau khi bạn đóng trang, trừ bản nháp trên chính máy bạn (xem mục 3).",
    en: "🛡️ Your image, PDF, or data files are never sent to our servers or any third party. Every computation happens directly on your device's CPU/GPU chip, and nothing is kept after you close the page, except drafts on your own device (see section 3).",
  },
  s2Title: { vi: "2. Dữ liệu chúng tôi thu thập", en: "2. Data we collect" },
  s2Para: {
    vi: "Chúng tôi không yêu cầu đăng ký tài khoản và không thu thập bất kỳ thông tin cá nhân nào (tên, số điện thoại, mật khẩu...). Hạ tầng hosting có thể ghi nhận nhật ký truy cập tiêu chuẩn (địa chỉ IP, loại trình duyệt) nhằm phòng chống tấn công mạng DDoS và kiểm soát lưu lượng máy chủ — điều này hoàn toàn tách biệt và không liên quan đến file ảnh bạn xử lý.",
    en: "We do not require an account and do not collect any personal information (name, phone number, password...). Our hosting infrastructure may log standard access data (IP address, browser type) to prevent DDoS attacks and monitor server traffic — this is completely separate from, and unrelated to, the image files you process.",
  },
  s2ThirdParty: {
    vi: "Dịch vụ bên ngoài: các công cụ dùng AI tách nền (xóa nền, làm mờ nền, ảnh thẻ, xử lý hàng loạt có bước xóa nền) tải mô hình AI từ staticimgly.com của IMG.LY. Nếu trang có nút ủng hộ, mã QR được tải từ img.vietqr.io khi bạn mở nút đó. Như mọi lần tải file trên mạng, các máy chủ này thấy địa chỉ IP và loại trình duyệt của bạn, nhưng không nhận được ảnh hay tài liệu bạn xử lý.",
    en: "External services: tools that use AI to separate the background (background removal, background blur, ID photos, and batch workflows with a background-removal step) download the AI model from IMG.LY's staticimgly.com. If the site shows a donate button, its QR code is loaded from img.vietqr.io when you open it. As with any download, those servers see your IP address and browser type, but they never receive the images or documents you process.",
  },
  s3Title: {
    vi: "3. Cookie và lưu trữ trên thiết bị",
    en: "3. Cookies and on-device storage",
  },
  s3Para: {
    vi: "Trang web không hiển thị quảng cáo và không dùng cookie theo dõi. Các tùy chọn của bạn (giao diện sáng/tối, ngôn ngữ, công cụ yêu thích...) chỉ được lưu trong trình duyệt trên máy bạn; bạn có thể xóa bất cứ lúc nào bằng cách xóa dữ liệu trang web trong cài đặt trình duyệt. Riêng chữ ký chỉ được lưu khi bạn tự bấm “Lưu chữ ký này để dùng lại” trong công cụ Ký PDF, cũng chỉ nằm trên máy bạn, và xóa được ngay tại đó. Khi bạn đang làm dở (ví dụ ghi chữ, ký, che thông tin PDF, quét giấy tờ), công cụ tự lưu bản nháp gồm file và phần đã làm vào trình duyệt để bạn mở lại được. Bản nháp bị xóa khi bạn tải kết quả về hoặc bấm “Xóa bản nháp”, và hết hạn sau 24 giờ (được dọn khi bạn mở lại trang web). Đừng để việc dở dang trên máy dùng chung.",
    en: "This site shows no ads and uses no tracking cookies. Your preferences (light/dark theme, language, favorite tools...) are stored only in the browser on your device; you can erase them at any time by clearing this site's data in your browser settings. A signature is stored only if you choose “Save this signature for next time” in the Sign PDF tool; it also stays on your device, and you can delete it right there. While you have unfinished work (such as writing on, signing, or redacting a PDF, or scanning documents), the tool saves a draft with the file and your changes in your browser so you can reopen it. The draft is deleted when you download the result or choose “Delete draft”, and it expires after 24 hours (it is cleaned up the next time you open the site). Avoid leaving unfinished work on a shared computer.",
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
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {T.s2ThirdParty[locale]}
          </p>
        </section>

        {/* 3. Cookie & lưu trữ */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Cookie size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s3Title[locale]}
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {T.s3Para[locale]}
          </p>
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
              <Send size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s5Title[locale]}
            </h2>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {T.s5Para[locale]}
          </p>

          <div className="mt-4">
            <TelegramLink />
          </div>
        </section>
      </div>
    </>
  );
}
