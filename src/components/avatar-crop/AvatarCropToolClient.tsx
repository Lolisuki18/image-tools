"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// AvatarCropTool dùng react-image-crop (pointer-event heavy) + Canvas API
// → phải lazy-load với ssr: false.
const AvatarCropTool = dynamic(() => import("@/components/avatar-crop/AvatarCropTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { AvatarCropTool };
