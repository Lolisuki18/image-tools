"use client";

import { useCallback, useRef, useState } from "react";
import { useLocale } from "@/hooks/useLocale";
import type { RectPx } from "./types";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

type DraftRect = { x: number; y: number; width: number; height: number };

type RectSelectOverlayProps = {
  rects: RectPx[];
  onRectsChange: (rects: RectPx[]) => void;
  // Kích thước theo hệ tọa độ PIXEL NỘI BỘ của canvas preview (không phải
  // kích thước CSS hiển thị) — mọi rect (đã commit hoặc đang kéo) đều lưu
  // theo hệ tọa độ này, bất kể canvas được CSS co giãn ra sao trên màn hình.
  containerWidth: number;
  containerHeight: number;
  disabled?: boolean;
};

const MIN_RECT_SIZE = 6; // px trong hệ containerWidth/Height — bỏ qua click nhầm

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

export default function RectSelectOverlay({
  rects,
  onRectsChange,
  containerWidth,
  containerHeight,
  disabled,
}: RectSelectOverlayProps) {
  const locale = useLocale();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [draftRect, setDraftRect] = useState<DraftRect | null>(null);

  // Quy đổi tọa độ con trỏ (px CSS thực tế trên màn hình) sang hệ tọa độ nội
  // bộ containerWidth/Height — hoạt động đúng bất kể canvas đang được CSS co
  // giãn to/nhỏ hơn độ phân giải nội bộ của nó, không cần theo dõi resize.
  const pointFromEvent = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const bounds = overlayRef.current?.getBoundingClientRect();
      if (!bounds || bounds.width === 0 || bounds.height === 0) return { x: 0, y: 0 };
      const fracX = clamp01((e.clientX - bounds.left) / bounds.width);
      const fracY = clamp01((e.clientY - bounds.top) / bounds.height);
      return { x: fracX * containerWidth, y: fracY * containerHeight };
    },
    [containerWidth, containerHeight]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      // Bỏ qua nếu pointerdown bắt đầu từ nút xóa "×" — nếu không, overlay sẽ
      // setPointerCapture về chính nó trước khi nút kịp nhận sự kiện click,
      // khiến nút xóa không bao giờ hoạt động (pointer bị "cướp" ngay khi vừa
      // nhấn xuống, dù đó là click chứ không phải kéo khung mới).
      if ((e.target as HTMLElement).closest("button")) return;
      try {
        // setPointerCapture chỉ để đảm bảo pointermove/pointerup vẫn nhận
        // được khi con trỏ kéo ra ngoài vùng overlay — không bắt buộc cho
        // logic tạo khung. Một số trình duyệt/thiết bị có thể ném lỗi ở đây
        // (vd không còn "active pointer" hợp lệ tại đúng thời điểm này) —
        // nuốt lỗi để không làm hỏng cả thao tác kéo khung phía dưới.
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // bỏ qua — không có capture thì drag vẫn hoạt động, chỉ kém bền hơn
        // nếu con trỏ rời khỏi vùng overlay giữa chừng.
      }
      const point = pointFromEvent(e);
      setDragStart(point);
      setDraftRect({ x: point.x, y: point.y, width: 0, height: 0 });
    },
    [disabled, pointFromEvent]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStart) return;
      const point = pointFromEvent(e);
      setDraftRect({
        x: Math.min(dragStart.x, point.x),
        y: Math.min(dragStart.y, point.y),
        width: Math.abs(point.x - dragStart.x),
        height: Math.abs(point.y - dragStart.y),
      });
    },
    [dragStart, pointFromEvent]
  );

  const commitDraft = useCallback(() => {
    if (draftRect && draftRect.width > MIN_RECT_SIZE && draftRect.height > MIN_RECT_SIZE) {
      onRectsChange([...rects, { ...draftRect, id: createId() }]);
    }
    setDragStart(null);
    setDraftRect(null);
  }, [draftRect, rects, onRectsChange]);

  const handleRemove = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      onRectsChange(rects.filter((r) => r.id !== id));
    },
    [rects, onRectsChange]
  );

  // Chuyển từ hệ tọa độ nội bộ (containerWidth/Height) sang % để định vị các
  // <div> hiển thị — luôn đúng vị trí bất kể canvas đang render CSS to/nhỏ.
  const toPercentStyle = (r: DraftRect) => ({
    left: `${(r.x / containerWidth) * 100}%`,
    top: `${(r.y / containerHeight) * 100}%`,
    width: `${(r.width / containerWidth) * 100}%`,
    height: `${(r.height / containerHeight) * 100}%`,
  });

  return (
    <div
      ref={overlayRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={commitDraft}
      onPointerCancel={commitDraft}
      style={{ touchAction: "none" }}
      className={`absolute inset-0 ${disabled ? "cursor-not-allowed" : "cursor-crosshair"}`}
    >
      {rects.map((r) => (
        <div
          key={r.id}
          style={toPercentStyle(r)}
          // Không tô nền mờ (bg-red-500/10 như trước) trên khung ĐÃ commit —
          // lớp phủ màu đỏ liên tục che mất hiệu ứng blur/pixelate thật đang
          // hiển thị bên dưới trên canvas, khiến người dùng không thấy được
          // sự khác biệt giữa các mức độ/hiệu ứng. Chỉ viền nét đứt để đánh
          // dấu vùng đã chọn, không che nội dung.
          className="absolute border-2 border-dashed border-red-500"
        >
          <button
            type="button"
            onClick={(e) => handleRemove(r.id, e)}
            className="absolute -right-2.5 -top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold leading-none text-white shadow-sm hover:bg-red-600"
            title={locale === "en" ? "Remove this box" : "Xóa khung này"}
            aria-label={locale === "en" ? "Remove this box" : "Xóa khung này"}
          >
            ×
          </button>
        </div>
      ))}
      {draftRect && (
        <div
          style={toPercentStyle(draftRect)}
          className="absolute border-2 border-dashed border-primary bg-primary/10"
        />
      )}
    </div>
  );
}
