"use client";

import dynamic from "next/dynamic";

// WatermarkTool dùng Canvas API (đồng bộ + async encode) → phải lazy-load
// với ssr: false.
const WatermarkTool = dynamic(() => import("@/components/watermark/WatermarkTool"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
      Đang tải công cụ…
    </div>
  ),
});

export { WatermarkTool };
