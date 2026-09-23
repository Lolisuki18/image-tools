"use client";

import dynamic from "next/dynamic";

// PdfMergeTool dùng Web APIs (Canvas, pdf.js Worker, dynamic import pdf-lib)
// → phải lazy-load với ssr: false.
const PdfMergeTool = dynamic(() => import("@/components/pdf-merge/PdfMergeTool"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
      Đang tải công cụ…
    </div>
  ),
});

export { PdfMergeTool };
