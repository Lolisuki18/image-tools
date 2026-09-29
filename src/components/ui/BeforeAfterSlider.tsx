"use client";

import { useState } from "react";
import { ChevronsLeftRight } from "lucide-react";

type BeforeAfterSliderProps = {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
  /** Ảnh "after" có nền checkerboard bên dưới (dùng cho xóa nền — ảnh PNG
   * trong suốt) — mặc định true. */
  checkerboardAfter?: boolean;
  /** false khi vùng preview đang ở "chế độ Pan" (xem ZoomToolbar) — tắt hẳn
   * pointer-events trên input[range] tàng hình để thao tác kéo được chuyển
   * xuống cho useZoomPan xử lý pan, thay vì bị input range nuốt mất trước.
   * Mặc định true (hành vi kéo-để-so-sánh như cũ). */
  interactive?: boolean;
};

/**
 * Slider so sánh Trước/Sau kiểu inline (Giai đoạn 1) — tách nguyên cơ chế từ
 * `BgRemoveResultCard.tsx` để dùng lại trong workspace zoom/pan mới. Cấu trúc
 * z-index (từ dưới lên): ảnh gốc (nền) → ảnh kết quả (clip-path theo slider)
 * → thumb trang trí (pointer-events-none) → input[type=range] tàng hình bắt
 * mọi thao tác kéo/chạm. Không dùng modal (khác `ImageCompareModal.tsx`) vì
 * cần giữ cảm giác xem trước trực tiếp trong workspace.
 */
export default function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeLabel = "Gốc",
  afterLabel = "Đã xử lý",
  className = "",
  checkerboardAfter = true,
  interactive = true,
}: BeforeAfterSliderProps) {
  const [sliderValue, setSliderValue] = useState(50);

  return (
    <div className={`relative select-none overflow-hidden bg-slate-100 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
      <img src={beforeUrl} alt={beforeLabel} className="block w-full pointer-events-none" />

      <div
        className={`absolute inset-0 pointer-events-none ${checkerboardAfter ? "bg-checkerboard" : ""}`}
        style={{ clipPath: `inset(0 ${100 - sliderValue}% 0 0)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
        <img src={afterUrl} alt={afterLabel} className="h-full w-full object-cover pointer-events-none" />
      </div>

      <div
        aria-hidden
        className="absolute inset-y-0 pointer-events-none flex -translate-x-1/2 flex-col items-center"
        style={{ left: `${sliderValue}%` }}
      >
        <div className="h-full w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.3)]" />
        <div className="absolute top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-slate-200">
          <ChevronsLeftRight size={14} className="text-slate-600" />
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={sliderValue}
        onChange={(e) => setSliderValue(Number(e.target.value))}
        className={`absolute inset-0 z-10 w-full cursor-ew-resize opacity-0 ${
          interactive ? "" : "pointer-events-none"
        }`}
        // globals.css đặt `height: 6px` trực tiếp trên selector
        // `input[type="range"]` (dùng cho mọi slider trang trí khác) —
        // selector thẻ+attribute đó có độ đặc hiệu CAO HƠN class Tailwind
        // `h-full` (1 class), nên luôn thắng và ép input này chỉ cao 6px dù
        // đã set h-full — khiến vùng kéo-so-sánh thực tế chỉ còn 1 dải
        // ngang 6px thay vì phủ hết chiều cao ảnh. Style inline có độ đặc
        // hiệu cao nhất, đảm bảo thắng chắc chắn bất kể rule toàn cục nào.
        style={{ height: "100%" }}
        aria-label={`So sánh ${beforeLabel} và ${afterLabel}`}
      />

      <div className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/50 px-2 py-0.5 text-xs font-medium text-white">
        {beforeLabel}
      </div>
      <div className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-primary/80 px-2 py-0.5 text-xs font-medium text-white">
        {afterLabel}
      </div>
    </div>
  );
}
