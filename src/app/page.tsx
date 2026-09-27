import type { CSSProperties } from "react";
import Link from "next/link";
import ToolDirectory from "@/components/tools/ToolDirectory";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import ImpactBanner from "@/components/home/ImpactBanner";
import FrequentlyUsedTools from "@/components/home/FrequentlyUsedTools";
import SharedUploadBanner from "@/components/home/SharedUploadBanner";
import AdSlot from "@/components/ads/AdSlot";
import { getAvailableTools } from "@/lib/tools";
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

const useCases = [
  {
    icon: Briefcase,
    persona: "Dân văn phòng",
    description: "Gộp nhiều file PDF báo cáo, hóa đơn thành một file duy nhất để gửi email, không lo vượt giới hạn dung lượng đính kèm.",
    ctaLabel: "Ghép PDF ngay",
    href: "/ghep-pdf",
    accent: "border-t-primary",
    iconBg: "bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400",
  },
  {
    icon: Camera,
    persona: "Content Creator",
    description: "Xóa nền, đóng khung ảnh chụp màn hình đẹp mắt và chia lưới ảnh cho carousel Instagram chỉ trong vài giây.",
    ctaLabel: "Chia lưới ảnh ngay",
    href: "/chia-luoi-anh",
    accent: "border-t-fuchsia-500",
    iconBg: "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/60 dark:text-fuchsia-400",
  },
  {
    icon: Store,
    persona: "Chủ cửa hàng online",
    description: "Tạo mã VietQR nhận tiền, đóng watermark lên ảnh sản phẩm và che thông tin nhạy cảm trên hóa đơn trước khi đăng bán.",
    ctaLabel: "Tạo mã QR ngay",
    href: "/tao-qr-code",
    accent: "border-t-amber-500",
    iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
  },
];

const toolCount = getAvailableTools().length;

export default function Home() {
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
            <Sparkles size={14} className="text-amber-500 animate-pulse dark:text-amber-400" />
            <span>100% Client-side · Không lưu trữ máy chủ · Hoàn toàn miễn phí</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-display font-extrabold tracking-tight text-slate-900 dark:text-white">
            Bộ công cụ xử lý ảnh &amp; file{" "}
            <br />
            <span className="text-gradient-animated">
              trực tiếp trên trình duyệt
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Nén ảnh, tách nền AI, tạo VietQR, ghép PDF và nhiều hơn thế. Mọi thao tác xử lý
            ngay trong RAM thiết bị của bạn — nhanh chóng, an toàn, không lo lộ lọt dữ liệu.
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
              <span>Khám phá {toolCount} công cụ ngay</span>
              <ChevronDown size={17} />
            </a>

            <Link
              href="/gioi-thieu"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-5 py-3.5 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-md transition-all hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white dark:shadow-none"
            >
              <span>Tìm hiểu công nghệ bảo mật</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {/* Stats Metrics Row */}
          <div className="mt-14 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-10 sm:grid-cols-4 dark:border-white/10">
            <div className="animate-fade-slide-up space-y-1" style={{ "--delay": 0 } as CSSProperties}>
              <div className="text-2xl font-black font-heading text-slate-900 sm:text-3xl dark:text-white">
                <AnimatedCounter value={toolCount} suffix="+" />
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Công cụ chuyên nghiệp</div>
            </div>
            <div className="animate-fade-slide-up space-y-1" style={{ "--delay": 80 } as CSSProperties}>
              <div className="text-2xl font-black font-heading text-emerald-600 sm:text-3xl dark:text-emerald-400">
                <AnimatedCounter value={100} suffix="%" />
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Xử lý tại Client-side</div>
            </div>
            <div className="animate-fade-slide-up space-y-1" style={{ "--delay": 160 } as CSSProperties}>
              <div className="text-2xl font-black font-heading text-amber-600 sm:text-3xl dark:text-amber-400">0 MB</div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Tải lên máy chủ</div>
            </div>
            <div className="animate-fade-slide-up space-y-1" style={{ "--delay": 240 } as CSSProperties}>
              <div className="text-2xl font-black font-heading text-primary sm:text-3xl dark:text-sky-400">0đ</div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Miễn phí vĩnh viễn</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Feature Highlights (Bento cards) ── */}
      <section className="relative -mt-8 z-10 mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="animate-fade-slide-up flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-200/50 transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800/80 dark:bg-[#111726] dark:shadow-none" style={{ "--delay": 0 } as CSSProperties}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/50 dark:bg-emerald-950/60 dark:text-emerald-400 dark:ring-emerald-800/40">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Bảo mật tuyệt đối</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Ảnh cá nhân, CCCD, hóa đơn tài chính của bạn không bao giờ gửi qua internet.
              </p>
            </div>
          </div>

          <div className="animate-fade-slide-up flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-200/50 transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800/80 dark:bg-[#111726] dark:shadow-none" style={{ "--delay": 90 } as CSSProperties}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/50 dark:bg-amber-950/60 dark:text-amber-400 dark:ring-amber-800/40">
              <Zap size={22} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Tốc độ tức thì</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Không mất thời gian upload hay tải lại. Xử lý trực tiếp bằng sức mạnh CPU/GPU máy bạn.
              </p>
            </div>
          </div>

          <div className="animate-fade-slide-up flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-200/50 transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800/80 dark:bg-[#111726] dark:shadow-none" style={{ "--delay": 180 } as CSSProperties}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary ring-1 ring-blue-200/50 dark:bg-blue-950/60 dark:text-blue-400 dark:ring-blue-800/40">
              <Gift size={22} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Không giới hạn</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Không bắt đăng ký tài khoản, không chèn watermark quảng cáo, dùng không giới hạn lượt.
              </p>
            </div>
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

      {/* ── 3b. Social Proof / Use-case Section ── */}
      <section className="mx-auto max-w-5xl px-4 pb-6 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Ai dùng Hub Xử Lý Ảnh?
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
            Từ dân văn phòng đến chủ kinh doanh — đều có công cụ phù hợp
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {useCases.map((useCase) => (
            <div
              key={useCase.persona}
              className={`flex flex-col rounded-2xl border border-t-4 border-slate-200/80 bg-white p-5 shadow-sm transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800/80 dark:bg-[#111726] ${useCase.accent}`}
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${useCase.iconBg}`}>
                <useCase.icon size={22} />
              </span>
              <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">{useCase.persona}</h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {useCase.description}
              </p>
              <Link
                href={useCase.href}
                className="mt-4 flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary-dark dark:text-blue-400 dark:hover:text-blue-300"
              >
                {useCase.ctaLabel} <ArrowRight size={13} />
              </Link>
            </div>
          ))}
        </div>
      </section>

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
              Công nghệ WebAssembly &amp; Web Worker
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Vì sao xử lý trực tiếp trên trình duyệt lại vượt trội?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Đa số các trang web trực tuyến bắt bạn tải file lên máy chủ của họ rồi xử lý.
              Điều này tiềm ẩn nguy cơ bảo mật và phụ thuộc vào đường truyền mạng.
            </p>
          </div>

          <div className="relative mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Truyền thống */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs text-slate-600 font-black dark:bg-slate-800 dark:text-slate-400">
                  ✕
                </span>
                Web công cụ truyền thống
              </div>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                <li className="flex items-start gap-2">
                  <XCircle size={14} className="mt-0.5 shrink-0 text-red-400 dark:text-red-500/80" />
                  <span>Tải ảnh lên server máy chủ bên thứ ba không rõ nguồn gốc.</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle size={14} className="mt-0.5 shrink-0 text-red-400 dark:text-red-500/80" />
                  <span>Mạng yếu sẽ tải lên rất lâu, dễ bị đứt quãng giữa chừng.</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle size={14} className="mt-0.5 shrink-0 text-red-400 dark:text-red-500/80" />
                  <span>Thường giới hạn số lần tải, kích thước file hoặc ép mua gói VIP.</span>
                </li>
              </ul>
            </div>

            {/* Arrow flow — chỉ hiện ở sm+ vì cần đủ chỗ giữa 2 cột */}
            <span
              aria-hidden
              className="absolute left-1/2 top-1/2 z-10 hidden h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-300/60 bg-white text-emerald-600 shadow-md motion-safe:animate-pulse dark:border-emerald-700/50 dark:bg-[#111726] dark:text-emerald-400 sm:flex"
            >
              <ArrowRight size={16} />
            </span>

            {/* Hub Xử Lý Ảnh */}
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 shadow-[0_0_36px_-14px_rgba(16,185,129,0.5)] ring-1 ring-emerald-300/40 dark:border-emerald-800/60 dark:bg-emerald-950/20 dark:ring-emerald-700/30">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 size={20} className="text-emerald-600 dark:text-emerald-400" />
                Hub Xử Lý Ảnh (Hiện đại)
              </div>
              <ul className="mt-4 space-y-2.5 text-xs text-emerald-900/80 dark:text-emerald-200/80">
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 text-emerald-600 shrink-0 dark:text-emerald-400" />
                  <span><strong>100% Client-side:</strong> Dữ liệu chỉ nằm trong bộ nhớ RAM trình duyệt của bạn.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 text-emerald-600 shrink-0 dark:text-emerald-400" />
                  <span><strong>Tốc độ bản địa:</strong> Xử lý siêu tốc với Canvas 2D, WebGL và AI ONNX Runtime.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 text-emerald-600 shrink-0 dark:text-emerald-400" />
                  <span><strong>Hoàn toàn tự do:</strong> Miễn phí vĩnh viễn, không giới hạn số lượng ảnh mỗi ngày.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Khung quảng cáo an toàn ở chân trang chủ */}
      <AdSlot className="mt-12" />
    </div>
  );
}
