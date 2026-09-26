"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// ImagesToPdfTool dùng Canvas API + dynamic import pdf-lib → phải lazy-load
// với ssr: false.
const ImagesToPdfTool = dynamic(() => import("@/components/img-to-pdf/ImagesToPdfTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { ImagesToPdfTool };
