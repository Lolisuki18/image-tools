"use client";

import type { CSSProperties } from "react";
import Link from "@/components/ui/LocaleLink";
import ToolDirectory from "@/components/tools/ToolDirectory";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import ImpactBanner from "@/components/home/ImpactBanner";
import FrequentlyUsedTools from "@/components/home/FrequentlyUsedTools";
import SharedUploadBanner from "@/components/home/SharedUploadBanner";
import HeroDropZone from "@/components/home/HeroDropZone";
import { getAvailableTools, getPopularTools, getTool } from "@/lib/tools";
import { useLocale } from "@/hooks/useLocale";
import {
  ShieldCheck,
  Zap,
  Gift,
  Sparkles,
  ArrowRight,
  Cpu,
  CheckCircle2,
  ChevronDown,
  XCircle,
  Briefcase,
  Camera,
  Store,
} from "lucide-react";

// Màu icon theo accentColor của từng tool — cùng bảng màu với accentIconMap ở
// Header.tsx để nhất quán xuyên suốt site.
const ACCENT_STYLES: Record<string, { icon: string; bg: string }> = {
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
  heroBadge: {
    vi: "100% Client-side · Không lưu trữ máy chủ · Hoàn toàn miễn phí",
    en: "100% Client-side · No Server Storage · Completely Free",
  },
  heroTitleLine1: {
    vi: "Bộ công cụ xử lý ảnh & file",
    en: "Image & File Processing Tools",
  },
  heroTitleLine2: { vi: "trực tiếp trên trình duyệt", en: "Right in Your Browser" },
  heroSubtitle: {
    vi: "Nén ảnh, tách nền AI, tạo VietQR, ghép PDF và nhiều hơn thế. Mọi thao tác xử lý ngay trong RAM thiết bị của bạn — nhanh chóng, an toàn, không lo lộ lọt dữ liệu.",
    en: "Compress images, remove backgrounds with AI, generate QR codes, merge PDFs, and more. Everything runs right in your device's RAM — fast, safe, and worry-free.",
  },
  ctaExplore: { vi: "Khám phá", en: "Explore" },
  ctaExploreSuffix: { vi: "công cụ ngay", en: "tools now" },
  ctaLearnSecurity: { vi: "Tìm hiểu công nghệ bảo mật", en: "Learn about our security" },
  statTools: { vi: "Công cụ chuyên nghiệp", en: "Professional tools" },
  statClientSide: { vi: "Xử lý tại Client-side", en: "Processed client-side" },
  statUpload: { vi: "0 MB", en: "0 MB" },
  statUploadLabel: { vi: "Tải lên máy chủ", en: "Uploaded to server" },
  statFree: { vi: "0đ", en: "$0" },
  statFreeLabel: { vi: "Miễn phí vĩnh viễn", en: "Forever free" },
  feature1Title: { vi: "Bảo mật tuyệt đối", en: "Absolute Security" },
  feature1Desc: {
    vi: "Ảnh cá nhân, CCCD, hóa đơn tài chính của bạn không bao giờ gửi qua internet.",
    en: "Your personal photos, ID cards, and financial documents never go over the internet.",
  },
  feature2Title: { vi: "Tốc độ tức thì", en: "Instant Speed" },
  feature2Desc: {
    vi: "Không mất thời gian upload hay tải lại. Xử lý trực tiếp bằng sức mạnh CPU/GPU máy bạn.",
    en: "No time wasted uploading or reloading. Processed directly using your device's CPU/GPU.",
  },
  feature3Title: { vi: "Không giới hạn", en: "No Limits" },
  feature3Desc: {
    vi: "Không bắt đăng ký tài khoản, không chèn watermark quảng cáo, dùng không giới hạn lượt.",
    en: "No account required, no ad watermarks, unlimited use.",
  },
  useCasesTitle: { vi: "Bạn đang cần làm gì?", en: "What do you need to do?" },
  useCasesSubtitle: {
    vi: "Chọn việc của bạn, chúng tôi gợi ý sẵn công cụ phù hợp",
    en: "Pick your task and go straight to the right tools",
  },
  comparisonBadge: {
    vi: "Công nghệ WebAssembly & Web Worker",
    en: "WebAssembly & Web Worker Technology",
  },
  comparisonTitle: {
    vi: "Vì sao xử lý trực tiếp trên trình duyệt lại vượt trội?",
    en: "Why is processing directly in the browser better?",
  },
  comparisonSubtitle: {
    vi: "Đa số các trang web trực tuyến bắt bạn tải file lên máy chủ của họ rồi xử lý. Điều này tiềm ẩn nguy cơ bảo mật và phụ thuộc vào đường truyền mạng.",
    en: "Most online tools make you upload your file to their server before processing it. This carries security risks and depends on your network connection.",
  },
  traditionalTitle: { vi: "Web công cụ truyền thống", en: "Traditional web tools" },
  traditionalItems: {
    vi: [
      "Tải ảnh lên server máy chủ bên thứ ba không rõ nguồn gốc.",
      "Mạng yếu sẽ tải lên rất lâu, dễ bị đứt quãng giữa chừng.",
      "Thường giới hạn số lần tải, kích thước file hoặc ép mua gói VIP.",
    ],
    en: [
      "Uploads your image to an unknown third-party server.",
      "Weak connections mean slow uploads that can fail midway.",
      "Often limits usage count, file size, or pushes a paid upgrade.",
    ],
  },
  modernTitle: { vi: "Picsmith (Hiện đại)", en: "Picsmith (Modern)" },
  modernItems: {
    vi: [
      {
        bold: "100% Client-side:",
        rest: "Dữ liệu chỉ nằm trong bộ nhớ RAM trình duyệt của bạn.",
      },
      {
        bold: "Tốc độ bản địa:",
        rest: "Xử lý siêu tốc với Canvas 2D, WebGL và AI ONNX Runtime.",
      },
      {
        bold: "Hoàn toàn tự do:",
        rest: "Miễn phí vĩnh viễn, không giới hạn số lượng ảnh mỗi ngày.",
      },
    ],
    en: [
      {
        bold: "100% Client-side:",
        rest: "Your data only ever lives in your browser's RAM.",
      },
      {
        bold: "Native speed:",
        rest: "Blazing-fast processing with Canvas 2D, WebGL, and the ONNX Runtime AI engine.",
      },
      {
        bold: "Completely free:",
        rest: "Forever free, no daily limit on the number of images.",
      },
    ],
  },
  aiSectionBadge: { vi: "Công nghệ độc quyền", en: "Exclusive Technology" },
  aiSectionTitle: {
    vi: "AI chạy thẳng trên trình duyệt — không nơi nào miễn phí làm được",
    en: "AI that runs right in your browser — free, and nowhere else does this",
  },
  aiSectionSubtitle: {
    vi: "Các công cụ dưới đây chạy mô hình AI (ONNX Runtime + WebAssembly) ngay trên máy bạn — không upload ảnh lên server nào, kể cả các dịch vụ AI trả phí. Đây là phần chúng tôi đầu tư nhiều nhất.",
    en: "The tools below run AI models (ONNX Runtime + WebAssembly) directly on your device — no image is ever uploaded, not even to paid AI services. This is where we invest the most.",
  },
  aiSectionCta: { vi: "Dùng thử ngay", en: "Try it now" },
} as const;

const useCases = [
  {
    icon: Briefcase,
    title: { vi: "Nộp hồ sơ, giấy tờ", en: "Paperwork & applications" },
    description: {
      vi: "Tạo ảnh thẻ, nén ảnh dưới mức quy định, điền và ký PDF, gộp giấy tờ chụp thành một file.",
      en: "Make ID photos, get images under the size limit, fill and sign PDFs, and combine scans into one file.",
    },
    slugs: ["id-photo-maker", "compress-image", "scan-document", "edit-pdf", "sign-pdf"],
    accent: "border-t-primary",
    iconBg: "bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400",
  },
  {
    icon: Store,
    title: { vi: "Bán hàng online", en: "Selling online" },
    description: {
      vi: "Đổi nền ảnh sản phẩm, xử lý cả loạt một lần, đóng dấu và tạo mã VietQR nhận tiền.",
      en: "Swap product backgrounds, process photos in bulk, watermark them, and create payment QR codes.",
    },
    slugs: [
      "remove-background",
      "image-pipeline-builder",
      "watermark-image",
      "qr-code-generator",
    ],
    accent: "border-t-amber-500",
    iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
  },
  {
    icon: Camera,
    title: { vi: "Đăng mạng xã hội", en: "Social media" },
    description: {
      vi: "Cắt đúng khổ, ghép ảnh, chia lưới Instagram và che thông tin riêng tư trước khi đăng.",
      en: "Crop to size, make collages, split Instagram grids, and hide private details before posting.",
    },
    slugs: [
      "crop-resize-image",
      "photo-collage",
      "image-grid-splitter",
      "screenshot-frame",
      "blur-censor-image",
    ],
    accent: "border-t-fuchsia-500",
    iconBg: "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/60 dark:text-fuchsia-400",
  },
] as const;

const toolCount = getAvailableTools().length;
// 5 tool nổi bật (POPULAR_TOOL_SLUGS trong tools.ts) — cố tình dùng chung
// nguồn với Header/Footer, đây đều là tool có lợi thế kỹ thuật khó sao chép
// (AI chạy client-side, tự động hoá) thay vì tool phổ thông ai cũng có.
const aiTools = getPopularTools();

export default function Home() {
  const locale = useLocale();

  return (
    <div className="flex flex-col">
      {/* ── 1. Hero Section (Adaptive Light & Dark Ambient Glow) ── */}
      <section className="relative overflow-hidden border-b border-blue-100/60 bg-gradient-to-b from-blue-50/70 via-sky-50/30 to-surface px-4 pt-16 pb-20 text-center text-slate-900 transition-colors duration-200 sm:px-6 sm:pt-24 sm:pb-28 dark:border-none dark:bg-gradient-to-b dark:from-slate-950 dark:via-blue-950 dark:to-slate-900 dark:text-white">
        {/* Subtle grid pattern */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-60 dark:bg-grid-pattern-dark dark:opacity-40"
        />

        {/* Ambient glow orbs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[650px] -translate-x-1/2 rounded-full bg-gradient-to-br from-blue-300/35 via-primary/20 to-transparent blur-[120px] dark:from-blue-500/25"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 -right-32 h-[350px] w-[350px] rounded-full bg-amber-300/25 blur-[90px] dark:bg-amber-500/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 -left-20 h-[300px] w-[300px] rounded-full bg-sky-300/30 blur-[90px] dark:bg-sky-500/15"
        />

        <div className="relative mx-auto max-w-4xl">
          {/* Floating badge */}
          <div className="animate-float mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/90 bg-white/90 px-4 py-1.5 text-xs font-semibold text-blue-700 shadow-sm shadow-blue-100/80 backdrop-blur-md dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300 dark:shadow-inner dark:shadow-blue-500/20">
            <Sparkles
              size={14}
              className="text-amber-500 animate-pulse dark:text-amber-400"
            />
            <span>{T.heroBadge[locale]}</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-display font-extrabold tracking-tight text-slate-900 dark:text-white">
            {T.heroTitleLine1[locale]} <br />
            <span className="text-gradient-animated">{T.heroTitleLine2[locale]}</span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            {T.heroSubtitle[locale]}
          </p>

          {/* CTA Group */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <a
              href="#tools-explorer"
              className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary via-blue-600 to-blue-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-200 hover:shadow-blue-500/40 hover:brightness-105 active:scale-95"
            >
              <span
                aria-hidden
                className="absolute inset-0 -z-10 rounded-xl bg-blue-500/40 motion-safe:animate-ping group-hover:animate-none"
              />
              <span>
                {T.ctaExplore[locale]} {toolCount} {T.ctaExploreSuffix[locale]}
              </span>
              <ChevronDown size={17} />
            </a>

            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-5 py-3.5 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-md transition-all hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white dark:shadow-none"
            >
              <span>{T.ctaLearnSecurity[locale]}</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <HeroDropZone />

          {/* Stats Metrics Row */}
          <div className="mt-14 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-10 sm:grid-cols-4 dark:border-white/10">
            <div
              className="animate-fade-slide-up space-y-1"
              style={{ "--delay": 0 } as CSSProperties}
            >
              <div className="text-2xl font-black font-heading text-slate-900 sm:text-3xl dark:text-white">
                <AnimatedCounter value={toolCount} suffix="+" />
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {T.statTools[locale]}
              </div>
            </div>
            <div
              className="animate-fade-slide-up space-y-1"
              style={{ "--delay": 80 } as CSSProperties}
            >
              <div className="text-2xl font-black font-heading text-emerald-600 sm:text-3xl dark:text-emerald-400">
                <AnimatedCounter value={100} suffix="%" />
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {T.statClientSide[locale]}
              </div>
            </div>
            <div
              className="animate-fade-slide-up space-y-1"
              style={{ "--delay": 160 } as CSSProperties}
            >
              <div className="text-2xl font-black font-heading text-amber-600 sm:text-3xl dark:text-amber-400">
                {T.statUpload[locale]}
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {T.statUploadLabel[locale]}
              </div>
            </div>
            <div
              className="animate-fade-slide-up space-y-1"
              style={{ "--delay": 240 } as CSSProperties}
            >
              <div className="text-2xl font-black font-heading text-primary sm:text-3xl dark:text-sky-400">
                {T.statFree[locale]}
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {T.statFreeLabel[locale]}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Feature Highlights (Bento cards) ── */}
      <section className="relative -mt-8 z-10 mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div
            className="animate-fade-slide-up flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-200/50 transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800/80 dark:bg-[#111726] dark:shadow-none"
            style={{ "--delay": 0 } as CSSProperties}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/50 dark:bg-emerald-950/60 dark:text-emerald-400 dark:ring-emerald-800/40">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {T.feature1Title[locale]}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {T.feature1Desc[locale]}
              </p>
            </div>
          </div>

          <div
            className="animate-fade-slide-up flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-200/50 transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800/80 dark:bg-[#111726] dark:shadow-none"
            style={{ "--delay": 90 } as CSSProperties}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/50 dark:bg-amber-950/60 dark:text-amber-400 dark:ring-amber-800/40">
              <Zap size={22} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {T.feature2Title[locale]}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {T.feature2Desc[locale]}
              </p>
            </div>
          </div>

          <div
            className="animate-fade-slide-up flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-200/50 transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800/80 dark:bg-[#111726] dark:shadow-none"
            style={{ "--delay": 180 } as CSSProperties}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary ring-1 ring-blue-200/50 dark:bg-blue-950/60 dark:text-blue-400 dark:ring-blue-800/40">
              <Gift size={22} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {T.feature3Title[locale]}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {T.feature3Desc[locale]}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Chọn theo nhu cầu ── */}
      <section className="mx-auto mt-14 max-w-5xl px-4 sm:mt-16 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {T.useCasesTitle[locale]}
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
            {T.useCasesSubtitle[locale]}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {useCases.map((useCase) => (
            <div
              key={useCase.title.vi}
              className={`flex flex-col rounded-2xl border border-t-4 border-slate-200/80 bg-white p-5 shadow-sm transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800/80 dark:bg-[#111726] ${useCase.accent}`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${useCase.iconBg}`}
              >
                <useCase.icon size={22} />
              </span>
              <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                {useCase.title[locale]}
              </h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {useCase.description[locale]}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {useCase.slugs.map((slug) => {
                  const tool = getTool(slug);
                  return (
                    <li key={slug}>
                      <Link
                        href={`/${slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:text-slate-200 dark:hover:text-blue-300"
                      >
                        <tool.icon size={13} aria-hidden />
                        {locale === "en" ? tool.nameEn : tool.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── 2a. Công cụ AI độc quyền (lợi thế kỹ thuật khó sao chép) ── */}
      <section className="mx-auto mt-14 max-w-5xl px-4 sm:mt-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-fuchsia-200/60 bg-gradient-to-br from-fuchsia-50/70 via-white to-blue-50/50 p-6 shadow-sm sm:p-8 dark:border-fuchsia-900/40 dark:from-fuchsia-950/20 dark:via-[#0d1220] dark:to-blue-950/20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-30 dark:bg-grid-pattern-dark dark:opacity-20"
          />
          <div className="relative mb-6 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-100 px-3 py-1 text-xs font-bold text-fuchsia-700 dark:bg-fuchsia-950/60 dark:text-fuchsia-300">
              <Sparkles size={13} />
              {T.aiSectionBadge[locale]}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {T.aiSectionTitle[locale]}
            </h2>
            <p className="mt-2 w-full text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              {T.aiSectionSubtitle[locale]}
            </p>
          </div>

          <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {aiTools.map((tool) => {
              const Icon = tool.icon;
              const accent = ACCENT_STYLES[tool.accentColor] ?? ACCENT_STYLES.indigo;
              return (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-slate-800/80 dark:bg-[#111726]/90"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent.bg} transition-transform duration-200 group-hover:scale-105`}
                  >
                    <Icon size={19} className={accent.icon} />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                    {locale === "en" ? tool.nameEn : tool.name}
                  </h3>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {locale === "en" ? tool.shortDescriptionEn : tool.shortDescription}
                  </p>
                  <span className="mt-3 flex items-center gap-1 text-xs font-semibold text-primary dark:text-blue-400">
                    {T.aiSectionCta[locale]} <ArrowRight size={12} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 2b. Your Impact / Frequently Used (chỉ hiện khi đã có dữ liệu cục bộ) ── */}
      <div className="mx-auto mt-10 max-w-5xl space-y-6 px-4 sm:mt-14 sm:px-6">
        <SharedUploadBanner />
        <ImpactBanner />
        <FrequentlyUsedTools />
      </div>

      {/* ── 3. Interactive Tool Directory (Filter & Live Search) ── */}
      <ToolDirectory />

      {/* ── 4. Client-side vs Server-side Comparison Banner ── */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-[#111726]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-40 dark:bg-grid-pattern-dark dark:opacity-30"
          />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-primary dark:bg-blue-950/60 dark:text-blue-300">
              <Cpu size={14} />
              {T.comparisonBadge[locale]}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {T.comparisonTitle[locale]}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {T.comparisonSubtitle[locale]}
            </p>
          </div>

          <div className="relative mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Truyền thống */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs text-slate-600 font-black dark:bg-slate-800 dark:text-slate-400">
                  ✕
                </span>
                {T.traditionalTitle[locale]}
              </div>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                {T.traditionalItems[locale].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <XCircle
                      size={14}
                      className="mt-0.5 shrink-0 text-red-400 dark:text-red-500/80"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Arrow flow — chỉ hiện ở sm+ vì cần đủ chỗ giữa 2 cột */}
            <span
              aria-hidden
              className="absolute left-1/2 top-1/2 z-10 hidden h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-300/60 bg-white text-emerald-600 shadow-md motion-safe:animate-pulse dark:border-emerald-700/50 dark:bg-[#111726] dark:text-emerald-400 sm:flex"
            >
              <ArrowRight size={16} />
            </span>

            {/* Picsmith */}
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 shadow-[0_0_36px_-14px_rgba(16,185,129,0.5)] ring-1 ring-emerald-300/40 dark:border-emerald-800/60 dark:bg-emerald-950/20 dark:ring-emerald-700/30">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2
                  size={20}
                  className="text-emerald-600 dark:text-emerald-400"
                />
                {T.modernTitle[locale]}
              </div>
              <ul className="mt-4 space-y-2.5 text-xs text-emerald-900/80 dark:text-emerald-200/80">
                {T.modernItems[locale].map((item) => (
                  <li key={item.bold} className="flex items-start gap-2">
                    <CheckCircle2
                      size={13}
                      className="mt-0.5 text-emerald-600 shrink-0 dark:text-emerald-400"
                    />
                    <span>
                      <strong>{item.bold}</strong> {item.rest}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
