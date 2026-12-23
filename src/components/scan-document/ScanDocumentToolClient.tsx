"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const ScanDocumentTool = dynamic(
  () => import("@/components/scan-document/ScanDocumentTool"),
  {
    ssr: false,
    loading: () => <ToolLoadingSkeleton />,
  }
);

export { ScanDocumentTool };
