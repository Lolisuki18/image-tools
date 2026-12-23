"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const ProtectPdfTool = dynamic(() => import("@/components/protect-pdf/ProtectPdfTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { ProtectPdfTool };
