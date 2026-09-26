"use client";

import dynamic from "next/dynamic";

// AvatarCropTool dùng react-image-crop (pointer-event heavy) + Canvas API
// → phải lazy-load với ssr: false.
const AvatarCropTool = dynamic(() => import("@/components/avatar-crop/AvatarCropTool"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
      Đang tải công cụ…
    </div>
  ),
});

export { AvatarCropTool };
