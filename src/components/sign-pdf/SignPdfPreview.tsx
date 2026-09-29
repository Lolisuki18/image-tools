"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, TriangleAlert } from "lucide-react";
import {
  loadPdfDocument,
  renderPageThumbnail,
  type LoadedPdfDocument,
} from "@/lib/pdf/thumbnail";
import { MARGIN_FRAC, splitPosition } from "@/lib/pdf/signPdf";
import type { GridPosition } from "@/lib/imageCanvas";
import { useLocale } from "@/hooks/useLocale";

type SignPdfPreviewProps = {
  fileBytes: ArrayBuffer;
  fileName: string;
  pageIndex: number;
  position: GridPosition;
  scalePercent: number;
  signatureFile: File | null;
  isPageSelected: boolean;
};

const PREVIEW_MAX_DIMENSION = 700;

type PageImage = { pageNumber: number; dataUrl: string; width: number; height: number };
type SignatureAsset = { file: File; url: string; width: number; height: number };

export default function SignPdfPreview({
  fileBytes,
  fileName,
  pageIndex,
  position,
  scalePercent,
  signatureFile,
  isPageSelected,
}: SignPdfPreviewProps) {
  const locale = useLocale();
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

  const overlayStyle = useMemo(() => {
    if (!pageImage || !currentSignatureAsset) return null;
    const widthPct = scalePercent;
    const drawWidthPdfUnits = (scalePercent / 100) * pageImage.width;
    const scale = drawWidthPdfUnits / currentSignatureAsset.width;
    const drawHeightPdfUnits = currentSignatureAsset.height * scale;
    const heightPct = (drawHeightPdfUnits / pageImage.height) * 100;
    const marginPct = MARGIN_FRAC * 100;
    const [row, col] = splitPosition(position);
    const left =
      col === "left"
        ? marginPct
        : col === "right"
          ? 100 - marginPct - widthPct
          : (100 - widthPct) / 2;
    const top =
      row === "top"
        ? marginPct
        : row === "bottom"
          ? 100 - marginPct - heightPct
          : (100 - heightPct) / 2;
    return {
      left: `${left}%`,
      top: `${top}%`,
      width: `${widthPct}%`,
      height: `${heightPct}%`,
    };
  }, [pageImage, currentSignatureAsset, scalePercent, position]);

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
      className="relative mx-auto w-full max-w-90 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm"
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

      {overlayStyle && currentSignatureAsset && isPageSelected && (
        // eslint-disable-next-line @next/next/no-img-element -- blob URL preview
        <img
          src={currentSignatureAsset.url}
          alt=""
          className="absolute object-contain drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]"
          style={overlayStyle}
        />
      )}

      {!isLoadingPage && !isPageSelected && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-white">
          {locale === "en" ? "This page won't be signed" : "Trang này sẽ không có chữ ký"}
        </div>
      )}
    </div>
  );
}
