"use client";

import { Check, Copy } from "lucide-react";
import { useCopyToClipboard } from "@/lib/useCopyToClipboard";
import type { PaletteSwatch } from "./types";

type ColorSwatchCardProps = {
  swatch: PaletteSwatch;
};

export default function ColorSwatchCard({ swatch }: ColorSwatchCardProps) {
  const { copiedValue, copy } = useCopyToClipboard();
  const hexText = swatch.hex.toUpperCase();
  const rgbText = `rgb(${swatch.rgb.r}, ${swatch.rgb.g}, ${swatch.rgb.b})`;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div
        className="flex h-24 items-end justify-end p-2"
        style={{ backgroundColor: swatch.hex }}
      >
        <span
          className="rounded-md bg-black/10 px-2 py-0.5 text-xs font-semibold backdrop-blur-sm"
          style={{ color: swatch.textColor }}
        >
          {hexText}
        </span>
      </div>
      <div className="space-y-1 p-2">
        <button
          type="button"
          onClick={() => copy(hexText)}
          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
        >
          {hexText}
          {copiedValue === hexText ? (
            <Check size={13} className="text-success" />
          ) : (
            <Copy size={13} className="text-slate-400" />
          )}
        </button>
        <button
          type="button"
          onClick={() => copy(rgbText)}
          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100"
        >
          {rgbText}
          {copiedValue === rgbText ? (
            <Check size={13} className="text-success" />
          ) : (
            <Copy size={13} className="text-slate-400" />
          )}
        </button>
      </div>
    </div>
  );
}
