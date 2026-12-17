"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const FaviconTool = dynamic(() => import("@/components/favicon/FaviconTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { FaviconTool };
