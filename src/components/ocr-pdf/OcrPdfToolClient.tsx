"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const OcrPdfTool = dynamic(() => import("@/components/ocr-pdf/OcrPdfTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { OcrPdfTool };
