"use client";

import dynamic from "next/dynamic";

// ImagesToPdfTool dùng Canvas API + dynamic import pdf-lib → phải lazy-load
// với ssr: false.
const ImagesToPdfTool = dynamic(() => import("@/components/img-to-pdf/ImagesToPdfTool"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
      Đang tải công cụ…
    </div>
  ),
});

export { ImagesToPdfTool };
