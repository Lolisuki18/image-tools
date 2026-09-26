"use client";

import dynamic from "next/dynamic";

// PdfToImagesTool dùng Canvas + Worker (pdfjs-dist) → phải lazy-load với
// ssr: false.
const PdfToImagesTool = dynamic(() => import("@/components/pdf-to-img/PdfToImagesTool"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
      Đang tải công cụ…
    </div>
  ),
});

export { PdfToImagesTool };
