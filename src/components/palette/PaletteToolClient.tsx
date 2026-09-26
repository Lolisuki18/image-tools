"use client";

import dynamic from "next/dynamic";

// PaletteTool dùng Canvas + thư viện colorthief → lazy-load với ssr: false để
// tránh mọi rủi ro colorthief chạm vào API trình duyệt trong lúc SSR.
const PaletteTool = dynamic(() => import("@/components/palette/PaletteTool"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
      Đang tải công cụ…
    </div>
  ),
});

export { PaletteTool };
