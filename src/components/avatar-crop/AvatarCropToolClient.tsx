"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const AvatarCropTool = dynamic(() => import("@/components/avatar-crop/AvatarCropTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { AvatarCropTool };
