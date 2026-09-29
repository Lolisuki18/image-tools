"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const OcrTool = dynamic(() => import("@/components/ocr/OcrTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { OcrTool };
