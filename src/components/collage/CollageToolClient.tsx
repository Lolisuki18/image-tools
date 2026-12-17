"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const CollageTool = dynamic(() => import("@/components/collage/CollageTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { CollageTool };
