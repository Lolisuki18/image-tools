async function loadSourceDoc(fileBytes: ArrayBuffer) {
  const { PDFDocument } = await import("pdf-lib");
  return PDFDocument.load(fileBytes);
}

function toBlob(bytes: Uint8Array): Blob {
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export async function extractPdfPages(
  fileBytes: ArrayBuffer,
  pageIndices: number[]
): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const sourceDoc = await loadSourceDoc(fileBytes);
  const outDoc = await PDFDocument.create();
  const copiedPages = await outDoc.copyPages(sourceDoc, pageIndices);
  copiedPages.forEach((page) => outDoc.addPage(page));
  const bytes = await outDoc.save();
  return toBlob(bytes);
}

export async function splitPdfIntoSinglePages(
  fileBytes: ArrayBuffer,
  pageIndices: number[]
): Promise<{ pageNumber: number; blob: Blob }[]> {
  const { PDFDocument } = await import("pdf-lib");
  const sourceDoc = await loadSourceDoc(fileBytes);
  const results: { pageNumber: number; blob: Blob }[] = [];
  for (const index of pageIndices) {
    const outDoc = await PDFDocument.create();
    const [copiedPage] = await outDoc.copyPages(sourceDoc, [index]);
    outDoc.addPage(copiedPage);
    const bytes = await outDoc.save();
    results.push({ pageNumber: index + 1, blob: toBlob(bytes) });
  }
  return results;
}
