"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const ExtractPdfImagesTool = dynamic(
  () => import("@/components/extract-pdf-images/ExtractPdfImagesTool"),
  { ssr: false, loading: () => <ToolLoadingSkeleton /> }
);

export { ExtractPdfImagesTool };
