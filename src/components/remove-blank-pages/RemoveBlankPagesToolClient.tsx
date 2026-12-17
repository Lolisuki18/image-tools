"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const RemoveBlankPagesTool = dynamic(
  () => import("@/components/remove-blank-pages/RemoveBlankPagesTool"),
  { ssr: false, loading: () => <ToolLoadingSkeleton /> }
);

export { RemoveBlankPagesTool };
