"use client";

import dynamic from "next/dynamic";

// BgRemoveTool dùng Web APIs (URL.createObjectURL, Canvas, dynamic import WASM)
// → phải lazy-load với ssr: false. Wrapper "use client" này cho phép Next.js 16
// dùng next/dynamic + ssr: false trong môi trường Client Component.
const BgRemoveTool = dynamic(
  () => import("@/components/bg-remove/BgRemoveTool"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
        Đang tải công cụ…
      </div>
    ),
  },
);

export { BgRemoveTool };
