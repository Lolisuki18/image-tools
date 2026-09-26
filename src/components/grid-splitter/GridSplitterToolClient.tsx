"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// GridSplitterTool dùng react-image-crop (pointer-event heavy) + Canvas API
// → phải lazy-load với ssr: false.
const GridSplitterTool = dynamic(() => import("@/components/grid-splitter/GridSplitterTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { GridSplitterTool };
