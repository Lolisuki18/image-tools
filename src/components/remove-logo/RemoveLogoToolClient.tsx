"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const RemoveLogoTool = dynamic(() => import("@/components/remove-logo/RemoveLogoTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { RemoveLogoTool };
