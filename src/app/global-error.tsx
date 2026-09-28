"use client";

import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-slate-900">
        <h1 className="text-2xl font-extrabold">Ứng dụng gặp sự cố</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
          Đã xảy ra lỗi nghiêm trọng khiến trang không thể tải. Vui lòng tải lại trang.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          Thử lại
        </button>
        {error.digest && (
          <p className="mt-6 text-xs text-slate-400">Mã lỗi: {error.digest}</p>
        )}
      </body>
    </html>
  );
}
