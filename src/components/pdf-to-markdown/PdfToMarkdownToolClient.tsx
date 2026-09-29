"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const PdfToMarkdownTool = dynamic(
  () => import("@/components/pdf-to-markdown/PdfToMarkdownTool"),
  {
    ssr: false,
    loading: () => <ToolLoadingSkeleton />,
  }
);

export { PdfToMarkdownTool };
