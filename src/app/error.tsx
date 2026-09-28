"use client";

import { useEffect } from "react";
import Link from "next/link";
import { TriangleAlert, RotateCcw, Home } from "lucide-react";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-950/40 dark:text-red-400">
        <TriangleAlert size={30} />
      </div>

      <h1 className="mt-6 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Đã có lỗi xảy ra
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-slate-600 dark:text-slate-300">
        Rất tiếc, trang này gặp sự cố ngoài dự kiến. Bạn có thể thử lại hoặc quay về trang chủ — dữ liệu ảnh của bạn không rời khỏi trình duyệt nên không bị mất trên máy chủ.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-primary/20 transition-all hover:bg-primary-dark active:scale-[0.98]"
        >
          <RotateCcw size={16} />
          Thử lại
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-xs ring-1 ring-inset ring-slate-200/90 transition-all hover:bg-slate-50 active:scale-[0.98] dark:bg-slate-800/90 dark:text-slate-200 dark:ring-slate-700/80 dark:hover:bg-slate-700/90"
        >
          <Home size={16} />
          Về trang chủ
        </Link>
      </div>

      {error.digest && (
        <p className="mt-8 text-xs text-slate-400 dark:text-slate-500">
          Mã lỗi: {error.digest}
        </p>
      )}
    </div>
  );
}
