"use client";

import { useEffect, useRef, useState } from "react";
import { paintWatermark, type WatermarkConfig } from "@/lib/imageCanvas";
import type { Drawable } from "@/lib/imageLoader";
import type { WatermarkItem } from "./types";

// Canvas hiển thị không cần khớp độ phân giải xuất file thật vì đây chỉ để
// xem trước — giới hạn cạnh dài để redraw luôn mượt khi kéo slider.
const PREVIEW_MAX_DIMENSION = 800;

type WatermarkLivePreviewProps = {
  item: WatermarkItem;
  config: WatermarkConfig;
  logoDrawable: Drawable | null;
};

export default function WatermarkLivePreview({ item, config, logoDrawable }: WatermarkLivePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Lưu kèm url đã decode để suy ra baseImg hợp lệ — tránh phải setState(null)
  // đồng bộ ngay trong effect khi previewUrl đổi (chỉ setState bên trong
  // callback onload, không phải ở thân effect).
  const [loadedBase, setLoadedBase] = useState<{ url: string; img: HTMLImageElement } | null>(
    null
  );
  const baseImg = loadedBase?.url === item.previewUrl ? loadedBase.img : null;

  // Decode ảnh nền 1 lần mỗi khi ảnh đại diện đổi — không đụng tới pipeline
  // xử lý thật (compositeWatermarkToBlob chỉ chạy khi bấm "Áp dụng").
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

  // Vẽ lại canvas mỗi khi ảnh nền/cấu hình/logo đổi — đồng bộ, rẻ, chỉ 1 ảnh.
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
      // Tránh FOUC: nếu font custom chưa nạp xong, Canvas sẽ vẽ tạm bằng font
      // hệ thống — chờ document.fonts.ready để preview khớp với bản xuất thật.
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
