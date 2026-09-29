"use client";

import { useEffect, useRef, useState } from "react";
import { paintWatermark, type WatermarkConfig } from "@/lib/imageCanvas";
import type { Drawable } from "@/lib/imageLoader";
import type { WatermarkItem } from "./types";

const PREVIEW_MAX_DIMENSION = 800;

type WatermarkLivePreviewProps = {
  item: WatermarkItem;
  config: WatermarkConfig;
  logoDrawable: Drawable | null;
};

export default function WatermarkLivePreview({
  item,
  config,
  logoDrawable,
}: WatermarkLivePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedBase, setLoadedBase] = useState<{
    url: string;
    img: HTMLImageElement;
  } | null>(null);
  const baseImg = loadedBase?.url === item.previewUrl ? loadedBase.img : null;
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLoadedBase({ url: item.previewUrl, img });
    };
    img.src = item.previewUrl;
    return () => {
      cancelled = true;
    };
  }, [item.previewUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImg) return;

    const scale = Math.min(
      1,
      PREVIEW_MAX_DIMENSION / Math.max(baseImg.naturalWidth, baseImg.naturalHeight)
    );
    const width = Math.round(baseImg.naturalWidth * scale);
    const height = Math.round(baseImg.naturalHeight * scale);
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    const draw = () => {
      if (cancelled) return;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(baseImg, 0, 0, width, height);
      paintWatermark(ctx, width, height, config, logoDrawable);
    };

    if (config.mode === "text") {
      document.fonts.ready.then(draw);
    } else {
      draw();
    }
    return () => {
      cancelled = true;
    };
  }, [baseImg, config, logoDrawable]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-checkerboard">
      <canvas ref={canvasRef} className="h-auto w-full" />
    </div>
  );
}
