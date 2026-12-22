"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, TriangleAlert } from "lucide-react";
import {
  loadPdfDocument,
  renderPageThumbnail,
  type LoadedPdfDocument,
} from "@/lib/pdf/thumbnail";
import { signatureBox } from "@/lib/pdf/signPdf";
import { dragWithin } from "@/lib/dragWithin";
import type { GridPosition } from "@/lib/imageCanvas";
import { useLocale } from "@/hooks/useLocale";

type SignPdfPreviewProps = {
  fileBytes: ArrayBuffer;
  fileName: string;
  pageIndex: number;
  position: GridPosition;
  customPosition: { x: number; y: number } | null;
  onCustomPositionChange: (position: { x: number; y: number }) => void;
  scalePercent: number;
  onScalePercentChange: (scalePercent: number) => void;
  disabled?: boolean;
  signatureFile: File | null;
  isPageSelected: boolean;
};

const PREVIEW_MAX_DIMENSION = 1000;
export const MIN_SCALE_PERCENT = 10;
export const MAX_SCALE_PERCENT = 60;

type PageImage = { pageNumber: number; dataUrl: string; width: number; height: number };
type SignatureAsset = { file: File; url: string; width: number; height: number };

export default function SignPdfPreview({
  fileBytes,
  fileName,
  pageIndex,
  position,
  customPosition,
  onCustomPositionChange,
  scalePercent,
  onScalePercentChange,
  disabled,
  signatureFile,
  isPageSelected,
}: SignPdfPreviewProps) {
  const locale = useLocale();
  const pageRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<LoadedPdfDocument | null>(null);
  const [pageImage, setPageImage] = useState<PageImage | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [signatureAsset, setSignatureAsset] = useState<SignatureAsset | null>(null);

  const isLoadingPage = !pageImage || pageImage.pageNumber !== pageIndex + 1;

  // Tải document pdf.js mỗi khi đổi file.
  useEffect(() => {
    let cancelled = false;
    loadPdfDocument(fileBytes, fileName, locale)
      .then((loaded) => {
        if (cancelled) {
          loaded.destroy();
          return;
        }
        setErrorMessage(null);
        setDoc(loaded);
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? "Couldn't load this PDF for preview."
              : "Không thể tải PDF để xem trước."
        );
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileBytes, fileName]);

  // Giải phóng document cũ mỗi khi có document mới (hoặc unmount).
  useEffect(() => {
    return () => {
      doc?.destroy();
    };
  }, [doc]);

  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    const pageNumber = pageIndex + 1;
    renderPageThumbnail(doc.doc, pageNumber, 0, PREVIEW_MAX_DIMENSION)
      .then((thumb) => {
        if (cancelled) return;
        setPageImage({
          pageNumber,
          dataUrl: thumb.dataUrl,
          width: thumb.width,
          height: thumb.height,
        });
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : locale === "en"
              ? "Couldn't render this page."
              : "Không thể hiển thị trang này."
        );
      });
    return () => {
      cancelled = true;
    };
  }, [doc, pageIndex, locale]);

  useEffect(() => {
    if (!signatureFile) return;
    let cancelled = false;
    const url = URL.createObjectURL(signatureFile);
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      setSignatureAsset({
        file: signatureFile,
        url,
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };
    img.src = url;
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [signatureFile]);

  const currentSignatureAsset =
    signatureAsset?.file === signatureFile ? signatureAsset : null;

  const box =
    pageImage && currentSignatureAsset
      ? signatureBox(pageImage, currentSignatureAsset, {
          position,
          customPosition,
          scalePercent,
        })
      : null;

  const startMove = (e: React.PointerEvent<HTMLElement>) => {
    if (disabled || !box || !pageRef.current) return;
    e.preventDefault();
    e.currentTarget.focus();
    dragWithin(e, pageRef.current, (dx, dy) =>
      onCustomPositionChange({ x: box.x + dx, y: box.y + dy })
    );
  };

  const startResize = (e: React.PointerEvent<HTMLElement>) => {
    if (disabled || !box || !pageRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    // Ghim góc trên-trái: chỉ đổi cỡ, không để chữ ký nhảy theo vị trí lưới.
    onCustomPositionChange({ x: box.x, y: box.y });
    dragWithin(e, pageRef.current, (dx) =>
      onScalePercentChange(
        Math.round(
          Math.max(
            MIN_SCALE_PERCENT,
            Math.min(MAX_SCALE_PERCENT, scalePercent + dx * 100)
          )
        )
      )
    );
  };

  const moveByKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.05 : 0.01;
    const delta = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[e.key];
    if (!delta || !box || disabled) return;
    e.preventDefault();
    onCustomPositionChange({ x: box.x + delta[0], y: box.y + delta[1] });
  };

  if (errorMessage) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
        <TriangleAlert size={15} className="shrink-0" />
        {errorMessage}
      </div>
    );
  }

  return (
    <div
      ref={pageRef}
      className="relative mx-auto w-full max-w-120 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm"
      style={{
        aspectRatio: pageImage ? `${pageImage.width} / ${pageImage.height}` : "3 / 4",
      }}
    >
      {pageImage && (
        // eslint-disable-next-line @next/next/no-img-element -- data URL preview từ pdf.js
        <img
          src={pageImage.dataUrl}
          alt=""
          className="block h-full w-full object-contain"
        />
      )}

      {isLoadingPage && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70">
          <Loader2 size={22} className="animate-spin text-slate-400" />
        </div>
      )}

      {box && currentSignatureAsset && isPageSelected && (
        <div
          role="group"
          tabIndex={0}
          aria-label={
            locale === "en"
              ? "Signature: drag or use arrow keys to move"
              : "Chữ ký: kéo hoặc dùng phím mũi tên để di chuyển"
          }
          onPointerDown={startMove}
          onKeyDown={moveByKey}
          className="absolute cursor-move touch-none rounded-sm outline-1 outline-dashed outline-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
          style={{
            left: `${box.x * 100}%`,
            top: `${box.y * 100}%`,
            width: `${box.width * 100}%`,
            height: `${box.height * 100}%`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
          <img
            src={currentSignatureAsset.url}
            alt=""
            draggable={false}
            className="h-full w-full select-none object-contain drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]"
          />
          <span
            aria-hidden
            data-resize-handle
            onPointerDown={startResize}
            className="absolute -bottom-2 -right-2 h-5 w-5 cursor-nwse-resize touch-none rounded-full border-2 border-white bg-primary shadow"
          />
        </div>
      )}

      {!isLoadingPage && !isPageSelected && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-white">
          {locale === "en" ? "This page won't be signed" : "Trang này sẽ không có chữ ký"}
        </div>
      )}
    </div>
  );
}
