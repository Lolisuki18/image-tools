import { ensurePdfWorker, PDFJS_ASSET_BASE_URL } from "./pdfWorker";
import { EncryptedPdfError } from "./errors";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { Locale } from "@/hooks/useLocale";

export type PdfRotation = 0 | 90 | 180 | 270;

export type LoadedPdfDocument = {
  doc: PDFDocumentProxy;
  destroy: () => Promise<void>;
};

export async function loadPdfDocument(
  fileBytes: ArrayBuffer,
  fileName: string,
  locale: Locale = "vi"
): Promise<LoadedPdfDocument> {
  const pdfjsLib = await ensurePdfWorker();
  const assetBaseUrl = `${window.location.origin}${PDFJS_ASSET_BASE_URL}`;
  const loadingTask = pdfjsLib.getDocument({
    data: fileBytes.slice(0),
    wasmUrl: assetBaseUrl,
    standardFontDataUrl: `${assetBaseUrl}standard_fonts/`,
    cMapUrl: `${assetBaseUrl}cmaps/`,
    cMapPacked: true,
  });
  try {
    const doc = await loadingTask.promise;
    return { doc, destroy: () => loadingTask.destroy() };
  } catch (error) {
    if (error instanceof pdfjsLib.PasswordException) {
      throw new EncryptedPdfError(fileName, locale);
    }
    throw error;
  }
}

export type PageThumbnail = {
  dataUrl: string;
  width: number;
  height: number;
  originalRotation: PdfRotation;
};

export async function renderPageThumbnail(
  doc: PDFDocumentProxy,
  pageNumber: number,
  userRotation: PdfRotation,
  maxDimension = 400
): Promise<PageThumbnail> {
  const page = await doc.getPage(pageNumber);
  const originalRotation = (((page.rotate % 360) + 360) % 360) as PdfRotation;
  // pdf.js coi rotation là góc tuyệt đối nên phải cộng góc xoay gốc của trang.
  const rotation = (originalRotation + userRotation) % 360;
  const unscaledViewport = page.getViewport({ scale: 1, rotation });
  const scale = maxDimension / Math.max(unscaledViewport.width, unscaledViewport.height);
  const viewport = page.getViewport({ scale, rotation });

  const canvas = new OffscreenCanvas(viewport.width, viewport.height);

  const renderTask = page.render({
    canvas: canvas as unknown as HTMLCanvasElement,
    viewport,
    intent: "print",
  });
  await renderTask.promise;

  const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.6 });
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

  return {
    dataUrl,
    width: unscaledViewport.width,
    height: unscaledViewport.height,
    originalRotation,
  };
}
