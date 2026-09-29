"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const WatermarkPdfTool = dynamic(
  () => import("@/components/watermark-pdf/WatermarkPdfTool"),
  {
    ssr: false,
    loading: () => <ToolLoadingSkeleton />,
  }
);

export { WatermarkPdfTool };
