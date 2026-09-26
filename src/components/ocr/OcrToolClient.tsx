"use client";

import dynamic from "next/dynamic";

// OcrTool dùng tesseract.js (WASM + Worker) → lazy-load với ssr: false. Bản
// thân tesseract.js chỉ được dynamic import() bên trong useOcr.ts, nhưng bọc
// cả tool trong ssr:false ở đây là lớp phòng thủ thứ hai, đảm bảo component
// này (và mọi thứ nó import) không bao giờ được render/trace phía server.
const OcrTool = dynamic(() => import("@/components/ocr/OcrTool"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-sm text-slate-400">
      Đang tải công cụ…
    </div>
  ),
});

export { OcrTool };
