"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// PdfMergeTool dùng Web APIs (Canvas, pdf.js Worker, dynamic import pdf-lib)
// --> phải lazy-load với ssr: false.
const PdfMergeTool = dynamic(() => import("@/components/pdf-merge/PdfMergeTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { PdfMergeTool };
