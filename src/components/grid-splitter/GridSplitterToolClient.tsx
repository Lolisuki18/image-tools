"use client";

import dynamic from "next/dynamic";

// GridSplitterTool dùng react-image-crop (pointer-event heavy) + Canvas API
// → phải lazy-load với ssr: false.
const GridSplitterTool = dynamic(() => import("@/components/grid-splitter/GridSplitterTool"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
      Đang tải công cụ…
    </div>
  ),
});

export { GridSplitterTool };
