"use client";

import { useEffect } from "react";
import Link from "@/components/ui/LocaleLink";
import { TriangleAlert, RotateCcw, Home } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

const T = {
  title: { vi: "Đã có lỗi xảy ra", en: "Something went wrong" },
  desc: {
    vi: "Rất tiếc, trang này gặp sự cố ngoài dự kiến. Bạn có thể thử lại hoặc quay về trang chủ — dữ liệu ảnh của bạn không rời khỏi trình duyệt nên không bị mất trên máy chủ.",
    en: "Sorry, this page ran into an unexpected error. You can retry or go back home — your image data never left your browser, so nothing was lost on any server.",
  },
  retry: { vi: "Thử lại", en: "Retry" },
  home: { vi: "Về trang chủ", en: "Back to home" },
  errorCode: { vi: "Mã lỗi:", en: "Error code:" },
} as const;

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const locale = useLocale();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-950/40 dark:text-red-400">
        <TriangleAlert size={30} />
      </div>

      <h1 className="mt-6 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        {T.title[locale]}
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-slate-600 dark:text-slate-300">
        {T.desc[locale]}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-primary/20 transition-all hover:bg-primary-dark active:scale-[0.98]"
        >
          <RotateCcw size={16} />
          {T.retry[locale]}
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-xs ring-1 ring-inset ring-slate-200/90 transition-all hover:bg-slate-50 active:scale-[0.98] dark:bg-slate-800/90 dark:text-slate-200 dark:ring-slate-700/80 dark:hover:bg-slate-700/90"
        >
          <Home size={16} />
          {T.home[locale]}
        </Link>
      </div>

      {error.digest && (
        <p className="mt-8 text-xs text-slate-400 dark:text-slate-500">
          {T.errorCode[locale]} {error.digest}
        </p>
      )}
    </div>
  );
}
