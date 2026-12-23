"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const EditPdfTool = dynamic(() => import("@/components/edit-pdf/EditPdfTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { EditPdfTool };
