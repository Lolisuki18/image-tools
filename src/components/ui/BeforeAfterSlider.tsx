"use client";

import { useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type BeforeAfterSliderProps = {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;

  checkerboardAfter?: boolean;

  interactive?: boolean;
};

export default function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeLabel: before,
  afterLabel: after,
  className = "",
  checkerboardAfter = true,
  interactive = true,
}: BeforeAfterSliderProps) {
  const isEn = useLocale() === "en";
  const beforeLabel = before ?? (isEn ? "Original" : "Gốc");
  const afterLabel = after ?? (isEn ? "Processed" : "Đã xử lý");
  const [sliderValue, setSliderValue] = useState(50);

  return (
    <div className={`relative select-none overflow-hidden bg-slate-100 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
      <img
        src={beforeUrl}
        alt={beforeLabel}
        className="block w-full pointer-events-none"
      />

      <div
        className={`absolute inset-0 pointer-events-none ${checkerboardAfter ? "bg-checkerboard" : ""}`}
        style={{ clipPath: `inset(0 0 0 ${sliderValue}%)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
        <img
          src={afterUrl}
          alt={afterLabel}
          className="h-full w-full object-cover pointer-events-none"
        />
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
        style={{ height: "100%" }}
        aria-label={
          isEn
            ? `Compare ${beforeLabel} and ${afterLabel}`
            : `So sánh ${beforeLabel} và ${afterLabel}`
        }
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
