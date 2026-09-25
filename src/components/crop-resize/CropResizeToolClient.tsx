"use client";

import dynamic from "next/dynamic";

// CropResizeTool dùng react-image-crop (pointer-event heavy) + Canvas API
// → phải lazy-load với ssr: false.
const CropResizeTool = dynamic(() => import("@/components/crop-resize/CropResizeTool"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
      Đang tải công cụ…
    </div>
  ),
});

export { CropResizeTool };
