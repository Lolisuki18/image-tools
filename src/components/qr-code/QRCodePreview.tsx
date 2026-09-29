"use client";

import { useEffect, useRef, useState } from "react";
import type { QRStyleOptions } from "./types";
import { renderQRCodeToCanvas } from "@/lib/qr/qr-canvas";
import { generateQRCodeSVG } from "@/lib/qr/qr-svg";
import { checkQRContrast } from "@/lib/qr/contrast";
import { Download, Copy, Check, TriangleAlert, FileCode2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale } from "@/hooks/useLocale";

type QRCodePreviewProps = {
  qrData: string;
  options: QRStyleOptions;
  titleHint?: string;
};

export default function QRCodePreview({
  qrData,
  options,
  titleHint,
}: QRCodePreviewProps) {
  const locale = useLocale();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [resolution, setResolution] = useState<number>(1024);
  const [isCopied, setIsCopied] = useState(false);

  // Kiểm tra độ tương phản
  const contrastResult = checkQRContrast(
    options.foregroundColor,
    options.backgroundColor,
    options.transparentBackground,
    locale
  );

  // Vẽ Canvas mỗi khi qrData hoặc options thay đổi
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!qrData.trim()) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    renderQRCodeToCanvas(canvas, qrData, options, 600).catch((err) =>
      console.error("Render QR Canvas error:", err)
    );
  }, [qrData, options]);

  // Tải ảnh PNG chất lượng cao
  const handleDownloadPNG = async () => {
    if (!qrData.trim()) return;

    // Tạo canvas off-screen để render đúng độ phân giải đã chọn
    const offscreenCanvas = document.createElement("canvas");
    await renderQRCodeToCanvas(offscreenCanvas, qrData, options, resolution);

    offscreenCanvas.toBlob(async (blob) => {
      if (!blob) return;
      await saveBlob(blob, `qrcode_${Date.now()}_${resolution}x${resolution}.png`);
    }, "image/png");
  };

  // Tải file SVG vector
  const handleDownloadSVG = async () => {
    if (!qrData.trim()) return;

    const svgString = generateQRCodeSVG(qrData, options, 512);
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    await saveBlob(blob, `qrcode_${Date.now()}.svg`);
  };

  // Sao chép ảnh vào Clipboard
  const handleCopyToClipboard = async () => {
    if (!qrData.trim()) return;

    try {
      const offscreenCanvas = document.createElement("canvas");
      // Clipboard paste thường dùng chuẩn 512px
      await renderQRCodeToCanvas(offscreenCanvas, qrData, options, 512);

      offscreenCanvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2500);
        } catch (err) {
          console.error("Clipboard write error:", err);
        }
      }, "image/png");
    } catch (err) {
      console.error("Copy error:", err);
    }
  };

  const hasData = Boolean(qrData.trim());

  return (
    <div className="space-y-4">
      {/* Khung Card Preview */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="h-0.5 bg-gradient-to-r from-primary via-blue-400 to-sky-400" />

        <div className="p-5 flex flex-col items-center justify-center">
          {/* Vùng hiển thị Canvas */}
          <div
            className={`relative flex items-center justify-center rounded-2xl p-4 transition-all duration-300 w-full min-h-75 ${
              options.transparentBackground
                ? "bg-checkerboard"
                : "bg-slate-50 dark:bg-slate-950/70 border border-slate-200/60 dark:border-slate-800/80"
            }`}
          >
            <canvas
              ref={canvasRef}
              className={`max-h-75 max-w-75 w-full h-auto aspect-square object-contain rounded-xl shadow-md transition-opacity duration-200 ${
                hasData
                  ? "opacity-100 ring-1 ring-slate-900/5 dark:ring-white/10"
                  : "opacity-0"
              }`}
            />

            {!hasData && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-500 dark:text-blue-400 ring-1 ring-blue-200/50 dark:ring-blue-800/40">
                  <Sparkles size={26} className="animate-pulse" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {locale === "en" ? "No data yet" : "Chưa có dữ liệu"}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-60 leading-relaxed">
                  {locale === "en"
                    ? "Enter information on the left to preview the QR code live here."
                    : "Nhập thông tin bên trái để xem trước mã QR trực tiếp tại đây."}
                </p>
              </div>
            )}
          </div>

          {titleHint && hasData && (
            <p className="mt-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 max-w-70 truncate">
              {titleHint}
            </p>
          )}

          {/* Cảnh báo độ tương phản / Inverted QR */}
          {hasData && contrastResult.warningMessage && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-left text-xs text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-300">
              <TriangleAlert
                size={16}
                className="shrink-0 text-amber-600 dark:text-amber-400 mt-0.5"
              />
              <span>{contrastResult.warningMessage}</span>
            </div>
          )}
        </div>

        {/* Khung Tùy chọn Xuất File */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold">
              {locale === "en"
                ? "Download resolution (PNG):"
                : "Độ phân giải tải ảnh (PNG):"}
            </span>
            <div className="flex items-center gap-1.5">
              {[
                { size: 512, label: "512px" },
                { size: 1024, label: locale === "en" ? "1024px (HD)" : "1024px (HD)" },
                { size: 2048, label: locale === "en" ? "2048px (Print)" : "2048px (In)" },
              ].map((res) => (
                <button
                  key={res.size}
                  type="button"
                  onClick={() => setResolution(res.size)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    resolution === res.size
                      ? "bg-primary text-white shadow-sm shadow-primary/20"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700/80 dark:hover:bg-slate-700/80 dark:hover:text-white"
                  }`}
                >
                  {res.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {/* Tải PNG */}
            <Button
              variant="primary"
              size="md"
              disabled={!hasData}
              onClick={handleDownloadPNG}
              className="flex-1 justify-center gap-1.5"
            >
              <Download size={15} />
              {locale === "en" ? "Download PNG" : "Tải ảnh PNG"}
            </Button>

            {/* Tải SVG */}
            <Button
              variant="secondary"
              size="md"
              disabled={!hasData}
              onClick={handleDownloadSVG}
              className="justify-center gap-1.5"
              title={
                locale === "en"
                  ? "SVG vector file — stays crisp at any print size"
                  : "File vector SVG không bị vỡ nét khi phóng to in ấn"
              }
            >
              <FileCode2 size={15} />
              {locale === "en" ? "Download SVG" : "Tải SVG"}
            </Button>

            {/* Sao chép Clipboard */}
            <Button
              variant="ghost"
              size="md"
              disabled={!hasData}
              onClick={handleCopyToClipboard}
              className="justify-center gap-1.5"
              title={
                locale === "en"
                  ? "Copy image to clipboard"
                  : "Sao chép ảnh vào bộ nhớ tạm"
              }
            >
              {isCopied ? (
                <>
                  <Check size={15} className="text-emerald-600" />
                  <span className="text-emerald-600 font-semibold">
                    {locale === "en" ? "Copied!" : "Đã chép!"}
                  </span>
                </>
              ) : (
                <>
                  <Copy size={15} />
                  <span>{locale === "en" ? "Copy" : "Chép"}</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
