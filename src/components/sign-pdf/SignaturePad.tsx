"use client";

import { useCallback, useRef, useState } from "react";
import { Eraser } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/hooks/useLocale";

type SignaturePadProps = {
  onChange: (blob: Blob | null) => void;
  disabled?: boolean;
};

// Độ phân giải nội bộ canvas cao hơn kích thước CSS hiển thị — chữ ký nét
// mượt hơn khi chèn vào PDF ở kích thước lớn hơn khung vẽ gốc.
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 220;

export default function SignaturePad({ onChange, disabled }: SignaturePadProps) {
  const locale = useLocale();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [hasDrawing, setHasDrawing] = useState(false);

  const pointFromEvent = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const bounds = canvas.getBoundingClientRect();
    const scaleX = canvas.width / bounds.width;
    const scaleY = canvas.height / bounds.height;
    return { x: (e.clientX - bounds.left) * scaleX, y: (e.clientY - bounds.top) * scaleY };
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (disabled) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Bỏ qua — không có capture thì vẽ vẫn hoạt động, chỉ kém bền hơn nếu
        // con trỏ rời khỏi canvas giữa chừng nét vẽ.
      }
      isDrawingRef.current = true;
      lastPointRef.current = pointFromEvent(e);
    },
    [disabled, pointFromEvent]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const last = lastPointRef.current;
      if (!canvas || !ctx || !last) return;

      const point = pointFromEvent(e);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      lastPointRef.current = point;
      setHasDrawing(true);
    },
    [pointFromEvent]
  );

  const commitStroke = useCallback(() => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => onChange(blob), "image/png");
  }, [onChange]);

  const handleClear = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawing(false);
    onChange(null);
  }, [onChange]);

  return (
    <div className="space-y-2">
      <div
        className="relative overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-white"
        style={{ aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}` }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={commitStroke}
          onPointerCancel={commitStroke}
          style={{ touchAction: "none" }}
          className={`h-full w-full ${disabled ? "cursor-not-allowed" : "cursor-crosshair"}`}
        />
        {!hasDrawing && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-slate-400">
            {locale === "en" ? "Draw your signature here" : "Ký tên vào đây"}
          </p>
        )}
      </div>
      <Button variant="ghost" size="sm" onClick={handleClear} disabled={disabled || !hasDrawing}>
        <Eraser size={14} />
        {locale === "en" ? "Clear" : "Xóa nét vẽ"}
      </Button>
    </div>
  );
}
