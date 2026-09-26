"use client";

import dynamic from "next/dynamic";
import ToolLoadingSkeleton from "@/components/ui/ToolLoadingSkeleton";

// OcrTool dùng tesseract.js (WASM + Worker) → lazy-load với ssr: false. Bản
// thân tesseract.js chỉ được dynamic import() bên trong useOcr.ts, nhưng bọc
// cả tool trong ssr:false ở đây là lớp phòng thủ thứ hai, đảm bảo component
// này (và mọi thứ nó import) không bao giờ được render/trace phía server.
const OcrTool = dynamic(() => import("@/components/ocr/OcrTool"), {
  ssr: false,
  loading: () => <ToolLoadingSkeleton />,
});

export { OcrTool };
