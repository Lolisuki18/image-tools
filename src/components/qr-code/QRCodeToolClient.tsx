"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";
import { useLocale } from "@/hooks/useLocale";

function QRCodeToolLoading() {
  const locale = useLocale();
  return (
    <ToolLoadingSkeleton
      heightClass="h-64"
      label={
        locale === "en" ? "Loading QR code generator…" : "Đang tải công cụ tạo QR Code…"
      }
    />
  );
}

const QRCodeTool = dynamic(() => import("@/components/qr-code/QRCodeTool"), {
  ssr: false,
  loading: () => <QRCodeToolLoading />,
});

export { QRCodeTool };
