"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, TriangleAlert } from "lucide-react";
import { loadPdfDocument, renderPageThumbnail, type LoadedPdfDocument } from "@/lib/pdf/thumbnail";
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

// Đủ nét để xem vị trí chữ ký, không cần full-res (đây chỉ là preview).
const PREVIEW_MAX_DIMENSION = 700;

type PageImage = { pageNumber: number; dataUrl: string; width: number; height: number };
type SignatureAsset = { file: File; url: string; width: number; height: number };

/**
 * Preview trực quan: render đúng trang đang chọn bằng pdf.js rồi đè ảnh chữ
 * ký lên trên theo % kích thước trang — dùng chung MARGIN_FRAC/splitPosition
 * với signPdf.ts nên vị trí khớp 1:1 với file PDF xuất ra thật.
 *
 * Lưu ý hệ trục: PDF gốc (0,0) ở góc DƯỚI-trái, còn CSS/canvas gốc (0,0) ở
 * góc TRÊN-trái. "row" (top/middle/bottom) vẫn mang đúng ý nghĩa thị giác ở
 * cả 2 hệ (top luôn là phía trên), chỉ khác chiều đo — nên công thức top/left
 * dưới đây KHÔNG phải nghịch đảo của signPdf.ts, mà là bản viết lại tương
 * đương cho hệ tọa độ CSS.
 */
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

  // Đang chờ dữ liệu cho đúng trang hiện tại (chưa đủ để derive từ state
  // set trong .then() — không setState "loading" trực tiếp trong effect để
  // tránh cascading render, thay vào đó suy ra bằng cách so khớp pageNumber).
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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ tải lại khi đổi hẳn file, locale chỉ ảnh hưởng thông báo lỗi
  }, [fileBytes, fileName]);

  // Giải phóng document cũ mỗi khi có document mới (hoặc unmount).
  useEffect(() => {
    return () => {
      doc?.destroy();
    };
  }, [doc]);

  // Render đúng trang đang xem trước — tách khỏi effect tải document ở trên
  // vì đổi trang xem trước không cần tải lại toàn bộ file.
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    const pageNumber = pageIndex + 1;
    renderPageThumbnail(doc.doc, pageNumber, 0, PREVIEW_MAX_DIMENSION)
      .then((thumb) => {
        if (cancelled) return;
        // Dùng đúng width/height mà renderPageThumbnail đã tính nội bộ (ở
        // rotation 0, khớp với page.getSize() rotation-unaware của pdf-lib
        // trong signPdf.ts) — trước đây gọi thêm getViewport({scale:1}) ở
        // đây bị pdf.js mặc định rotation theo page.rotate (hoán đổi
        // width/height với trang bị xoay 90/270°), khiến % vị trí overlay
        // tính sai lệch so với vị trí PDF xuất ra thật cho các trang bị xoay
        // — vừa gọi getPage() thừa 1 lần, vừa sai kết quả.
        setPageImage({ pageNumber, dataUrl: thumb.dataUrl, width: thumb.width, height: thumb.height });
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

  // Ảnh chữ ký + kích thước tự nhiên (cần để quy đổi % chiều rộng sang %
  // chiều cao đúng tỉ lệ, giống hệt cách signPdf.ts dùng embedded.width/height).
  // Không cần effect riêng để "dọn" khi signatureFile về null — mọi nơi dùng
  // signatureAsset bên dưới đều tự đối chiếu `signatureAsset.file ===
  // signatureFile` nên asset của file cũ/đã xoá tự động bị bỏ qua.
  useEffect(() => {
    if (!signatureFile) return;
    let cancelled = false;
    const url = URL.createObjectURL(signatureFile);
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      setSignatureAsset({ file: signatureFile, url, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = url;
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [signatureFile]);

  const currentSignatureAsset = signatureAsset?.file === signatureFile ? signatureAsset : null;

  const overlayStyle = useMemo(() => {
    if (!pageImage || !currentSignatureAsset) return null;
    const widthPct = scalePercent;
    const drawWidthPdfUnits = (scalePercent / 100) * pageImage.width;
    const scale = drawWidthPdfUnits / currentSignatureAsset.width;
    const drawHeightPdfUnits = currentSignatureAsset.height * scale;
    const heightPct = (drawHeightPdfUnits / pageImage.height) * 100;
    const marginPct = MARGIN_FRAC * 100;
    const [row, col] = splitPosition(position);
    const left = col === "left" ? marginPct : col === "right" ? 100 - marginPct - widthPct : (100 - widthPct) / 2;
    const top = row === "top" ? marginPct : row === "bottom" ? 100 - marginPct - heightPct : (100 - heightPct) / 2;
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
      className="relative mx-auto w-full max-w-[360px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm"
      style={{ aspectRatio: pageImage ? `${pageImage.width} / ${pageImage.height}` : "3 / 4" }}
    >
      {pageImage && (
        // eslint-disable-next-line @next/next/no-img-element -- data URL preview từ pdf.js
        <img src={pageImage.dataUrl} alt="" className="block h-full w-full object-contain" />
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
