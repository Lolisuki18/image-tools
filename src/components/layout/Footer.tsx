"use client";

import Link from "@/components/ui/LocaleLink";
import { ShieldCheck, WifiOff, KeyRound } from "lucide-react";
import DonateButton from "@/components/DonateButton";
import { getPopularTools } from "@/lib/tools";
import { useLocale } from "@/hooks/useLocale";

const T = {
  tagline: {
    vi: "Bộ công cụ xử lý ảnh & file chạy thẳng trên trình duyệt của bạn — file của bạn không bị tải lên máy chủ.",
    en: "A toolkit for images & files that runs right in your browser — your files are never uploaded.",
  },
  badgeLocal: {
    vi: "Ảnh không rời khỏi thiết bị của bạn",
    en: "Your images never leave your device",
  },
  badgeOffline: {
    vi: "Nhiều công cụ dùng được khi mất mạng",
    en: "Many tools work offline",
  },
  badgeNoAccount: { vi: "Không cần đăng ký tài khoản", en: "No account required" },
  popularTools: { vi: "Công cụ phổ biến", en: "Popular Tools" },
  aboutUs: { vi: "Về chúng tôi", en: "About Us" },
  guides: { vi: "Hướng dẫn", en: "Guides" },
  about: { vi: "Giới thiệu", en: "About" },
  privacyPolicy: { vi: "Chính sách bảo mật", en: "Privacy Policy" },
  termsOfUse: { vi: "Điều khoản sử dụng", en: "Terms of Use" },
  licenses: { vi: "Giấy phép nguồn mở", en: "Open-source licences" },
  sourceCode: { vi: "Mã nguồn", en: "Source code" },
  contact: { vi: "Liên hệ & Góp ý", en: "Contact & Feedback" },
  copyright: {
    vi: "Mọi thao tác xử lý đều diễn ra cục bộ trên trình duyệt của bạn.",
    en: "All processing happens locally, right in your browser.",
  },
} as const;

// Để trống tới khi repo được công khai.
const SOURCE_URL = process.env.NEXT_PUBLIC_SOURCE_URL;

export default function Footer() {
  const locale = useLocale();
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
            <p className="text-base font-extrabold text-slate-900 dark:text-white">
              Picsmith
            </p>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {T.tagline[locale]}
            </p>
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-light px-2.5 py-1 text-xs font-medium text-primary dark:bg-blue-950/60 dark:text-blue-300">
                <ShieldCheck size={12} />
                {T.badgeLocal[locale]}
              </span>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <WifiOff size={12} />
                {T.badgeOffline[locale]}
              </span>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <KeyRound size={12} />
                {T.badgeNoAccount[locale]}
              </span>
            </div>
          </div>

          {/* Công cụ phổ biến */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {T.popularTools[locale]}
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {popularTools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/${tool.slug}`}
                    className="transition-colors hover:text-primary dark:hover:text-blue-400"
                  >
                    {locale === "en" ? tool.nameEn : tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Về chúng tôi */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {T.aboutUs[locale]}
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  href="/guides"
                  className="transition-colors hover:text-primary dark:hover:text-blue-400"
                >
                  {T.guides[locale]}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-primary dark:hover:text-blue-400"
                >
                  {T.about[locale]}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="transition-colors hover:text-primary dark:hover:text-blue-400"
                >
                  {T.privacyPolicy[locale]}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-of-use"
                  className="transition-colors hover:text-primary dark:hover:text-blue-400"
                >
                  {T.termsOfUse[locale]}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-primary dark:hover:text-blue-400"
                >
                  {T.contact[locale]}
                </Link>
              </li>
              <li>
                <a
                  href="/third-party-licenses.txt"
                  className="transition-colors hover:text-primary dark:hover:text-blue-400"
                >
                  {T.licenses[locale]}
                </a>
              </li>
              {SOURCE_URL && (
                <li>
                  <a
                    href={SOURCE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-primary dark:hover:text-blue-400"
                  >
                    {T.sourceCode[locale]}
                  </a>
                </li>
              )}
              <li>
                <DonateButton />
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
          © {year} Picsmith. {T.copyright[locale]}
        </div>
      </div>
    </footer>
  );
}
