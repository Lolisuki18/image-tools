"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const RedactPdfTool = dynamic(() => import("@/components/redact-pdf/RedactPdfTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { RedactPdfTool };
