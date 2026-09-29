"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const BgRemoveTool = dynamic(() => import("@/components/bg-remove/BgRemoveTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { BgRemoveTool };
