"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const BlurBackgroundTool = dynamic(
  () => import("@/components/blur-background/BlurBackgroundTool"),
  {
    ssr: false,
    loading: () => <ToolLoadingSkeleton />,
  }
);

export { BlurBackgroundTool };
