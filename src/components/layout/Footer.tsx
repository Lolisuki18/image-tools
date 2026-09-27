import Link from "next/link";
import { ShieldCheck, WifiOff, KeyRound } from "lucide-react";
import DonateButton from "@/components/DonateButton";
import { getPopularTools } from "@/lib/tools";

export default function Footer() {
  const year = new Date().getFullYear();
  const popularTools = getPopularTools();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-gradient-to-b from-white to-slate-50 transition-colors duration-200 dark:border-slate-800/80 dark:from-[#070a10] dark:to-[#0a0e16]">
      {/* Gradient accent line */}
      <div className="h-0.5 bg-gradient-to-r from-primary via-blue-400 to-sky-400" />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          {/* Brand + tagline + trust badges */}
          <div className="space-y-3 sm:col-span-1">
            <p className="text-base font-extrabold text-slate-900 dark:text-white">Hub Xử Lý Ảnh</p>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Bộ công cụ xử lý ảnh &amp; file chạy thẳng trên trình duyệt của bạn — không upload,
              không máy chủ, không rủi ro rò rỉ dữ liệu.
            </p>
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-light px-2.5 py-1 text-xs font-medium text-primary dark:bg-blue-950/60 dark:text-blue-300">
                <ShieldCheck size={12} />
                Ảnh không rời khỏi thiết bị của bạn
              </span>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <WifiOff size={12} />
                Xử lý hoàn toàn ngoại tuyến (offline-first)
              </span>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <KeyRound size={12} />
                Không cần đăng ký tài khoản
              </span>
            </div>
          </div>

          {/* Công cụ phổ biến */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Công cụ phổ biến
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {popularTools.map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/${tool.slug}`} className="transition-colors hover:text-primary dark:hover:text-blue-400">
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Về chúng tôi */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Về chúng tôi
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/gioi-thieu" className="transition-colors hover:text-primary dark:hover:text-blue-400">
                  Giới thiệu
                </Link>
              </li>
              <li>
                <Link
                  href="/chinh-sach-bao-mat"
                  className="transition-colors hover:text-primary dark:hover:text-blue-400"
                >
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link
                  href="/dieu-khoan-su-dung"
                  className="transition-colors hover:text-primary dark:hover:text-blue-400"
                >
                  Điều khoản sử dụng
                </Link>
              </li>
              <li>
                <Link
                  href="/lien-he"
                  className="transition-colors hover:text-primary dark:hover:text-blue-400"
                >
                  Liên hệ &amp; Góp ý
                </Link>
              </li>
              <li>
                <DonateButton />
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
          © {year} Hub Xử Lý Ảnh. Mọi thao tác xử lý đều diễn ra cục bộ trên trình duyệt của bạn.
        </div>
      </div>
    </footer>
  );
}
