"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

const QRCodeTool = dynamic(
  () => import("@/components/qr-code/QRCodeTool"),
  {
    ssr: false,
    loading: () => <ToolLoadingSkeleton heightClass="h-64" label="Đang tải công cụ tạo QR Code…" />,
  },
);

export { QRCodeTool };
