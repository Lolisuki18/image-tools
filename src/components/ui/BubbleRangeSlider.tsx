"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type BubbleRangeSliderProps = {
  id?: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  formatBubble?: (value: number) => string;
};

const THUMB_SIZE = 18;
// Đỏ (giá trị thấp) → Xanh lục (giá trị cao), nội suy tuyến tính từng kênh RGB.
const COLOR_LOW = { r: 239, g: 68, b: 68 }; // red-500
const COLOR_HIGH = { r: 16, g: 185, b: 129 }; // emerald-500

function interpolateColor(percent: number) {
  const clamped = Math.min(1, Math.max(0, percent));
  const r = Math.round(COLOR_LOW.r + (COLOR_HIGH.r - COLOR_LOW.r) * clamped);
  const g = Math.round(COLOR_LOW.g + (COLOR_HIGH.g - COLOR_LOW.g) * clamped);
  const b = Math.round(COLOR_LOW.b + (COLOR_HIGH.b - COLOR_LOW.b) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
}

/** Thanh trượt chất lượng — bubble tooltip nổi lên chạy theo con trỏ khi kéo,
 * đổi màu từ đỏ (giá trị thấp) sang xanh lục (giá trị cao). Chỉ dùng riêng
 * cho các slider "chất lượng" theo đúng phạm vi kế hoạch — không thay thế
 * input[type=range] dùng chung cho các thanh trượt khác (opacity, padding...). */
export default function BubbleRangeSlider({
  id,
  min,
  max,
  step = 1,
  value,
  onChange,
  disabled,
  formatBubble,
}: BubbleRangeSliderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  // Đo bề rộng track trong effect/resize-handler, KHÔNG đọc ref.current trực
  // tiếp trong thân render (vi phạm react-hooks/refs — ref chỉ được đọc bên
  // trong effect/event handler, không phải lúc render).
  const [trackWidth, setTrackWidth] = useState(0);

  useEffect(() => {
    const measure = () => setTrackWidth(inputRef.current?.offsetWidth ?? 0);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const stop = () => setDragging(false);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [dragging]);

  const percent = (value - min) / (max - min);
  const color = interpolateColor(percent);
  const bubbleLeft = THUMB_SIZE / 2 + percent * (trackWidth - THUMB_SIZE);

  return (
    <div className="relative">
      {dragging && (
        <div
          aria-hidden
          className="pointer-events-none absolute -top-8 -translate-x-1/2 rounded-lg px-2 py-1 text-xs font-bold text-white shadow-lg"
          style={{ left: bubbleLeft, backgroundColor: color }}
        >
          {formatBubble ? formatBubble(value) : `${value}%`}
          <span
            className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-4 border-transparent"
            style={{ borderTopColor: color }}
          />
        </div>
      )}
      <input
        ref={inputRef}
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerDown={() => setDragging(true)}
        style={
          {
            "--range-progress": `${percent * 100}%`,
            "--slider-accent": color,
          } as CSSProperties
        }
        className="w-full disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
}
