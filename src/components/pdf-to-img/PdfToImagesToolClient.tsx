"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// PdfToImagesTool dùng Canvas + Worker (pdfjs-dist) → phải lazy-load với
// ssr: false.
const PdfToImagesTool = dynamic(() => import("@/components/pdf-to-img/PdfToImagesTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { PdfToImagesTool };
