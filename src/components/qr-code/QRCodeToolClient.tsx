"use client";

import dynamic from "next/dynamic";

const QRCodeTool = dynamic(
  () => import("@/components/qr-code/QRCodeTool"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
        Đang tải công cụ tạo QR Code…
      </div>
    ),
  },
);

export { QRCodeTool };
