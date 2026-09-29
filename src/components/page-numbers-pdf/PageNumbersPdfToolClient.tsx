"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const PageNumbersPdfTool = dynamic(
  () => import("@/components/page-numbers-pdf/PageNumbersPdfTool"),
  {
    ssr: false,
    loading: () => <ToolLoadingSkeleton />,
  }
);

export { PageNumbersPdfTool };
