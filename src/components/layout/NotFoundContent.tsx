"use client";

import Link from "@/components/ui/LocaleLink";
import { SearchX, Home } from "lucide-react";
import { getPopularTools } from "@/lib/tools";
import { useLocale } from "@/hooks/useLocale";

const popularTools = getPopularTools();

const T = {
  title: { vi: "Không tìm thấy trang này", en: "Page not found" },
  desc: {
    vi: "Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển. Hãy quay lại trang chủ hoặc thử một trong các công cụ phổ biến bên dưới.",
    en: "The page you're looking for doesn't exist or has been moved. Go back home or try one of the popular tools below.",
  },
  home: { vi: "Về trang chủ", en: "Back to home" },
  popularTools: { vi: "Công cụ phổ biến", en: "Popular Tools" },
} as const;

export default function NotFoundContent() {
  const locale = useLocale();

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
        <SearchX size={30} />
      </div>

      <p className="mt-6 text-sm font-bold uppercase tracking-widest text-primary">404</p>
      <h1 className="mt-2 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        {T.title[locale]}
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-slate-600 dark:text-slate-300">
        {T.desc[locale]}
      </p>

      <Link
        href="/"
        className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-primary/20 transition-all hover:bg-primary-dark active:scale-[0.98]"
      >
        <Home size={16} />
        {T.home[locale]}
      </Link>

      <div className="mt-12 w-full">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {T.popularTools[locale]}
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {popularTools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition-all hover:border-primary/40 hover:shadow-sm dark:border-slate-800 dark:bg-[#111726]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
                <tool.icon size={17} />
              </div>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {locale === "en" ? tool.nameEn : tool.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
