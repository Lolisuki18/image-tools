"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// CropResizeTool dùng react-image-crop (pointer-event heavy) + Canvas API
const CropResizeTool = dynamic(() => import("@/components/crop-resize/CropResizeTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { CropResizeTool };
