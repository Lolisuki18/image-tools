import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import DonateButton from "@/components/DonateButton";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white transition-colors duration-200 dark:border-slate-800/80 dark:bg-[#070a10]">
      {/* Gradient accent line */}
      <div className="h-0.5 bg-gradient-to-r from-primary via-indigo-400 to-sky-400" />

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Brand + privacy badge */}
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              © {year} Hub Xử Lý Ảnh
            </p>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-light px-2.5 py-1 text-xs font-medium text-primary dark:bg-indigo-950/60 dark:text-indigo-300">
              <ShieldCheck size={12} />
              100% xử lý trên trình duyệt — ảnh không rời khỏi thiết bị của bạn
            </span>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center gap-5 text-sm text-slate-500 dark:text-slate-400">
            <Link
              href="/gioi-thieu"
              className="transition-colors hover:text-primary dark:hover:text-indigo-400"
            >
              Giới thiệu
            </Link>
            <Link
              href="/chinh-sach-bao-mat"
              className="transition-colors hover:text-primary dark:hover:text-indigo-400"
            >
              Chính sách bảo mật
            </Link>
            <DonateButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
