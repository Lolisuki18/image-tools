"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const CompressPdfTool = dynamic(
  () => import("@/components/compress-pdf/CompressPdfTool"),
  {
    ssr: false,
    loading: () => <ToolLoadingSkeleton />,
  }
);

export { CompressPdfTool };
