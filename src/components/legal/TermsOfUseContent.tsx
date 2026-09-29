"use client";

import {
  Scale,
  ShieldCheck,
  AlertTriangle,
  Copyright,
  RefreshCw,
  Mail,
} from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

const LAST_UPDATED = "27/09/2026";

const T = {
  heroTitle: { vi: "Điều khoản", en: "Terms" },
  heroTitleGradient: { vi: "sử dụng dịch vụ", en: "of Service" },
  updatedPrefix: { vi: "Cập nhật lần cuối:", en: "Last updated:" },
  heroSubtitle: {
    vi: "Bằng việc truy cập và sử dụng các công cụ tại Hub Xử Lý Ảnh, bạn đồng ý tuân thủ các điều khoản dưới đây.",
    en: "By accessing and using the tools on Hub Xử Lý Ảnh, you agree to comply with the terms below.",
  },
  s1Title: {
    vi: "1. Bản chất dịch vụ và quyền riêng tư",
    en: "1. Nature of the service and privacy",
  },
  s1Para1: {
    vi: "Hub Xử Lý Ảnh cung cấp các tiện ích xử lý đa phương tiện (nén ảnh, đổi định dạng, xóa phông nền AI, tạo mã QR, ghép tài liệu PDF...) hoạt động 100% trên trình duyệt của người dùng.",
    en: "Hub Xử Lý Ảnh provides media-processing utilities (image compression, format conversion, AI background removal, QR code generation, PDF merging...) that run 100% in the user's browser.",
  },
  s1Para2: {
    vi: "Chúng tôi không thu thập, không lưu trữ và không truyền tải bất kỳ tệp tin hình ảnh hay tài liệu nào của bạn lên máy chủ. Bạn có toàn quyền kiểm soát dữ liệu của mình tại mọi thời điểm.",
    en: "We do not collect, store, or transmit any of your image or document files to a server. You retain full control over your own data at all times.",
  },
  s2Title: {
    vi: "2. Quyền sở hữu trí tuệ đối với tệp tin",
    en: "2. Intellectual property in your files",
  },
  s2Para1: {
    vi: "Bạn giữ 100% quyền sở hữu trí tuệ đối với tất cả hình ảnh, tài liệu và sản phẩm xuất ra từ trang web. Chúng tôi không khẳng định bất kỳ quyền sở hữu hoặc quyền sử dụng nào đối với nội dung mà bạn xử lý thông qua công cụ.",
    en: "You retain 100% of the intellectual property rights to all images, documents, and outputs produced by this site. We claim no ownership or usage rights over content you process through our tools.",
  },
  s2Para2: {
    vi: 'Mã nguồn giao diện và thương hiệu "Hub Xử Lý Ảnh" thuộc quyền sở hữu của ban quản trị dự án, được bảo vệ theo quy định pháp luật hiện hành.',
    en: 'The interface source code and the "Hub Xử Lý Ảnh" brand belong to the project\'s administrators and are protected under applicable law.',
  },
  s3Title: {
    vi: "3. Quy định sử dụng và hành vi bị cấm",
    en: "3. Usage rules and prohibited conduct",
  },
  s3Intro: {
    vi: "Khi sử dụng dịch vụ, bạn cam kết không:",
    en: "By using this service, you agree not to:",
  },
  s3Items: {
    vi: [
      "Xử lý các hình ảnh, tài liệu vi phạm bản quyền hoặc quyền sở hữu trí tuệ của bên thứ ba mà không có sự cho phép.",
      "Sử dụng công cụ nhằm mục đích phát tán nội dung đồi trụy, thù địch, xúc phạm danh dự cá nhân hoặc vi phạm pháp luật.",
      "Thực hiện các hành vi tấn công từ chối dịch vụ (DDoS) hoặc can thiệp tiêu cực vào hạ tầng mạng của trang web.",
    ],
    en: [
      "Process images or documents that infringe on third-party copyright or intellectual property without permission.",
      "Use the tools to distribute obscene, hateful, defamatory, or otherwise unlawful content.",
      "Carry out denial-of-service (DDoS) attacks or otherwise interfere with the site's network infrastructure.",
    ],
  },
  s4Title: {
    vi: "4. Giới hạn trách nhiệm (Disclaimer)",
    en: "4. Limitation of liability (Disclaimer)",
  },
  s4Para1: {
    vi: 'Các công cụ được cung cấp theo nguyên tắc "nguyên trạng" (as-is) và hoàn toàn miễn phí. Mặc dù chúng tôi nỗ lực tối đa để đảm bảo thuật toán chính xác và ổn định, chúng tôi không chịu trách nhiệm đối với bất kỳ mất mát dữ liệu hoặc tổn hại gián tiếp nào phát sinh do lỗi thiết bị, bộ nhớ trình duyệt hoặc thao tác của người dùng.',
    en: 'These tools are provided "as-is" and completely free of charge. While we do our best to keep the algorithms accurate and stable, we are not liable for any data loss or indirect damage arising from device errors, browser memory issues, or user actions.',
  },
  s4Para2: {
    vi: "Khuyến cáo: Luôn lưu giữ một bản sao lưu (backup) của tệp gốc trước khi thực hiện các thao tác chuyển đổi hay chỉnh sửa.",
    en: "Recommendation: Always keep a backup of your original file before performing conversions or edits.",
  },
  s5Title: {
    vi: "5. Thay đổi điều khoản & Liên hệ",
    en: "5. Changes to these terms & Contact",
  },
  s5Para: {
    vi: "Chúng tôi có thể cập nhật các điều khoản này theo định kỳ nhằm phản ánh những thay đổi trong công nghệ và quy định pháp lý. Mọi thắc mắc về điều khoản dịch vụ, xin vui lòng gửi thư về:",
    en: "We may update these terms periodically to reflect changes in technology and legal requirements. For any questions about these terms, please email:",
  },
} as const;

export default function TermsOfUseContent() {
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
        {/* 1. Bản chất dịch vụ Client-side */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
              <Scale size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s1Title[locale]}
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>{T.s1Para1[locale]}</p>
            <p>{T.s1Para2[locale]}</p>
          </div>
        </section>

        {/* 2. Quyền sở hữu trí tuệ đối với tệp tin */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Copyright size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s2Title[locale]}
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>{T.s2Para1[locale]}</p>
            <p>{T.s2Para2[locale]}</p>
          </div>
        </section>

        {/* 3. Trách nhiệm và hành vi bị nghiêm cấm */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertTriangle size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s3Title[locale]}
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>{T.s3Intro[locale]}</p>
            <ul className="list-inside list-disc space-y-1 pl-2">
              {T.s3Items[locale].map((item) => (
                <li key={item}>{item}</li>
              ))}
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
              {T.s4Title[locale]}
            </h2>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>{T.s4Para1[locale]}</p>
            <p>{T.s4Para2[locale]}</p>
          </div>
        </section>

        {/* 5. Điều chỉnh điều khoản & Liên hệ */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
              <RefreshCw size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.s5Title[locale]}
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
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
