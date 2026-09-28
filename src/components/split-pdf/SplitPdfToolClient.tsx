"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const SplitPdfTool = dynamic(() => import("@/components/split-pdf/SplitPdfTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { SplitPdfTool };
