"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const SignPdfTool = dynamic(() => import("@/components/sign-pdf/SignPdfTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { SignPdfTool };
