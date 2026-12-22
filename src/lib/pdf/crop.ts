import { getVisualPage } from "./visualPage";

export type CropFraction = {
  xFrac: number;
  yFracFromTop: number;
  widthFrac: number;
  heightFrac: number;
};

export async function cropPdfPages(
  fileBytes: ArrayBuffer,
  crop: CropFraction
): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(fileBytes);
  const pages = doc.getPages();

  for (const page of pages) {
    const { width, height, toPdf } = getVisualPage(page);
    const cropWidth = crop.widthFrac * width;
    const cropHeight = crop.heightFrac * height;
    const cropX = crop.xFrac * width;

    const cropYFromTop = crop.yFracFromTop * height;
    const cropY = height - cropYFromTop - cropHeight;
    const a = toPdf(cropX, cropY);
    const b = toPdf(cropX + cropWidth, cropY + cropHeight);
    page.setCropBox(
      Math.min(a.x, b.x),
      Math.min(a.y, b.y),
      Math.abs(a.x - b.x),
      Math.abs(a.y - b.y)
    );
  }

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
