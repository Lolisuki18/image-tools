"use client";

import Link from "next/link";
import { ShieldCheck, Zap, Mail, Laptop, Lock } from "lucide-react";
import { tools } from "@/lib/tools";
import { useLocale } from "@/hooks/useLocale";

const availableTools = tools.filter((tool) => tool.available);

const accentMap: Record<string, { icon: string; bg: string }> = {
  indigo: {
    icon: "text-indigo-600 dark:text-indigo-400",
    bg: "bg-indigo-50 dark:bg-indigo-950/60",
  },
  sky: { icon: "text-sky-600 dark:text-sky-400", bg: "bg-sky-50 dark:bg-sky-950/60" },
  emerald: {
    icon: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
  },
  amber: {
    icon: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/60",
  },
  fuchsia: {
    icon: "text-fuchsia-600 dark:text-fuchsia-400",
    bg: "bg-fuchsia-50 dark:bg-fuchsia-950/60",
  },
  rose: {
    icon: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-950/60",
  },
  orange: {
    icon: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-50 dark:bg-orange-950/60",
  },
  violet: {
    icon: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-50 dark:bg-violet-950/60",
  },
  pink: {
    icon: "text-pink-600 dark:text-pink-400",
    bg: "bg-pink-50 dark:bg-pink-950/60",
  },
  slate: {
    icon: "text-slate-600 dark:text-slate-400",
    bg: "bg-slate-100 dark:bg-slate-800/60",
  },
};

const T = {
  heroTitle: { vi: "Giới thiệu về", en: "About" },
  heroSubtitle: {
    vi: "Bộ công cụ xử lý ảnh và file trực tuyến miễn phí, hoạt động 100% trên trình duyệt của bạn — không upload dữ liệu lên server, không quảng cáo quấy rầy, không giới hạn lượt dùng.",
    en: "A free online image & file toolkit that runs 100% in your browser — no data upload to a server, no intrusive ads, no usage limits.",
  },
  whatTitle: { vi: "Chúng tôi làm gì?", en: "What do we do?" },
  whatPara1: {
    vi: "Hub Xử Lý Ảnh ra đời nhằm giải quyết những tác vụ hàng ngày của mọi người — nén ảnh trước khi đăng lên mạng xã hội, chuyển định dạng WebP/PNG, tách phông nền AI, tạo mã QR ngân hàng VietQR, hoặc ghép nối các tài liệu PDF — mà",
    en: "Hub Xử Lý Ảnh was built to handle everyday tasks — compressing images before posting on social media, converting between WebP/PNG, removing backgrounds with AI, generating VietQR bank codes, or merging PDF documents —",
  },
  whatPara1Strong: {
    vi: "hoàn toàn không cần cài phần mềm nặng nề, không cần đăng ký tài khoản, không phải xem quảng cáo bắt buộc",
    en: "with no heavy software to install, no account required, and no forced ads to watch",
  },
  whatPara2: {
    vi: "Tất cả các thuật toán tính toán chạy trực tiếp trong chính bộ nhớ RAM và CPU/GPU máy bạn thông qua công nghệ Canvas 2D, WebGL và AI ONNX WebAssembly. File ảnh hay tài liệu gốc của bạn không bao giờ rời khỏi thiết bị.",
    en: "Every computation runs directly in your device's own RAM and CPU/GPU using Canvas 2D, WebGL, and ONNX WebAssembly AI technology. Your original image or document file never leaves your device.",
  },
  whyTitle: {
    vi: "Vì sao xử lý trên trình duyệt (Client-side) là tương lai?",
    en: "Why is browser-side (client-side) processing the future?",
  },
  whyIntro: {
    vi: "Phần lớn công cụ trực tuyến hiện nay yêu cầu bạn tải file lên máy chủ đám mây của họ để xử lý rồi mới tải kết quả về. Chúng tôi chọn hướng đi bảo mật tối đa:",
    en: "Most online tools today require you to upload your file to their cloud server for processing before downloading the result. We chose the maximum-security path instead:",
  },
  card1Title: { vi: "Bảo mật 100%", en: "100% Secure" },
  card1Desc: {
    vi: "File của bạn không gửi đi bất kỳ đâu. Ảnh CCCD, hợp đồng mật biến mất ngay khi bạn đóng tab.",
    en: "Your file is never sent anywhere. ID photos and confidential contracts disappear the moment you close the tab.",
  },
  card2Title: { vi: "Không mất thời gian upload", en: "No upload wait time" },
  card2Desc: {
    vi: "Xử lý ngay tức khắc trên máy. Dung lượng file 50MB hay 100MB đều không bị nghẽn mạng.",
    en: "Processed instantly on your device. A 50MB or 100MB file is never bottlenecked by your connection.",
  },
  card3Title: { vi: "Hoạt động khi mạng yếu", en: "Works on a weak connection" },
  card3Desc: {
    vi: "Sau khi tải trang lần đầu, các thuật toán đã nằm sẵn trong bộ nhớ đệm trình duyệt của bạn.",
    en: "After the first page load, the algorithms are already cached in your browser.",
  },
  toolsTitle: { vi: "Các công cụ hiện có", en: "Available tools" },
  toolsSubtitle: {
    vi: "Bấm vào bất kỳ công cụ nào để bắt đầu sử dụng ngay lập tức",
    en: "Click any tool to start using it right away",
  },
  contactTitle: { vi: "Góp ý & Liên hệ", en: "Feedback & Contact" },
  contactPara: {
    vi: "Dự án được xây dựng với mục tiêu mang lại trải nghiệm xử lý file nhanh và tôn trọng quyền riêng tư của người dùng nhất. Mọi phản hồi, báo lỗi hoặc đề xuất tính năng mới xin vui lòng gửi email về:",
    en: "This project was built to deliver a fast file-processing experience that respects user privacy above all. For feedback, bug reports, or feature requests, please email:",
  },
} as const;

export default function AboutContent() {
  const locale = useLocale();

  return (
    <>
      {/* Page Header */}
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          {T.heroTitle[locale]}{" "}
          <span className="text-gradient bg-linear-to-r from-primary via-blue-500 to-sky-400">
            Hub Xử Lý Ảnh
          </span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {T.heroSubtitle[locale]}
        </p>
      </div>

      <div className="mt-10 space-y-8">
        {/* 1. Sứ mệnh */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
              <Zap size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.whatTitle[locale]}
            </h2>
          </div>

          <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              {T.whatPara1[locale]}{" "}
              <strong className="font-semibold text-slate-900 dark:text-white">
                {T.whatPara1Strong[locale]}
              </strong>
              .
            </p>
            <p>{T.whatPara2[locale]}</p>
          </div>
        </section>

        {/* 2. Vì sao xử lý Client-side? */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ShieldCheck size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.whyTitle[locale]}
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {T.whyIntro[locale]}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
                <Lock size={15} className="text-emerald-500" />
                <span>{T.card1Title[locale]}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {T.card1Desc[locale]}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
                <Zap size={15} className="text-amber-500" />
                <span>{T.card2Title[locale]}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {T.card2Desc[locale]}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
                <Laptop size={15} className="text-primary" />
                <span>{T.card3Title[locale]}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {T.card3Desc[locale]}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Danh mục công cụ hiện có */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {T.toolsTitle[locale]} ({availableTools.length})
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {T.toolsSubtitle[locale]}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {availableTools.map((tool) => {
              const Icon = tool.icon;
              const accent = accentMap[tool.accentColor] ?? accentMap.indigo;

              return (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  className="group flex items-start gap-3 rounded-2xl border border-slate-100 p-3 transition-all duration-200 hover:border-primary/30 hover:bg-slate-50/80 hover:shadow-xs dark:border-slate-800/80 dark:hover:border-blue-500/30 dark:hover:bg-slate-900/60"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accent.bg}`}
                  >
                    <Icon size={17} className={accent.icon} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900 group-hover:text-primary dark:text-slate-200 dark:group-hover:text-blue-400">
                      {locale === "en" ? tool.nameEn : tool.name}
                    </p>
                    <p className="line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {locale === "en" ? tool.shortDescriptionEn : tool.shortDescription}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. Liên hệ */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Mail size={18} />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {T.contactTitle[locale]}
            </h2>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {T.contactPara[locale]}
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
