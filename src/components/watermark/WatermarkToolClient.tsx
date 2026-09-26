"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// WatermarkTool dùng Canvas API (đồng bộ + async encode) → phải lazy-load
// với ssr: false.
const WatermarkTool = dynamic(() => import("@/components/watermark/WatermarkTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { WatermarkTool };
