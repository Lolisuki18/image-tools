"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const IdPhotoMakerTool = dynamic(
  () => import("@/components/id-photo-maker/IdPhotoMakerTool"),
  {
    ssr: false,
    loading: () => <ToolLoadingSkeleton />,
  }
);

export { IdPhotoMakerTool };
