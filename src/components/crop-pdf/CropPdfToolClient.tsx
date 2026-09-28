"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const CropPdfTool = dynamic(() => import("@/components/crop-pdf/CropPdfTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { CropPdfTool };
