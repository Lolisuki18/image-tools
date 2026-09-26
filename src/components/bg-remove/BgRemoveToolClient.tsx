"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// BgRemoveTool dùng Web APIs (URL.createObjectURL, Canvas, dynamic import WASM)
// → phải lazy-load với ssr: false. Wrapper "use client" này cho phép Next.js 16
// dùng next/dynamic + ssr: false trong môi trường Client Component.
const BgRemoveTool = dynamic(
  () => import("@/components/bg-remove/BgRemoveTool"),
  {
    ssr: false,
    loading: () => <ToolLoadingSkeleton />,
  },
);

export { BgRemoveTool };
