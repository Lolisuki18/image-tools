"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// PaletteTool dùng Canvas + thư viện colorthief --> lazy-load với ssr: false để
// tránh mọi rủi ro colorthief chạm vào API trình duyệt trong lúc SSR.
const PaletteTool = dynamic(() => import("@/components/palette/PaletteTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { PaletteTool };
