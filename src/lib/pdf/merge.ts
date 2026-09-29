export type MergeSourceFile = {
  sourceId: string;
  fileBytes: ArrayBuffer;
};

export type MergePageSpec = {
  sourceId: string;
  sourcePageIndex: number; // 0-based
  rotation: number;
};

export async function mergePdfPages(
  sources: MergeSourceFile[],
  pages: MergePageSpec[]
): Promise<Blob> {
  const { PDFDocument, degrees } = await import("pdf-lib");

  const loadedBySourceId = new Map(
    await Promise.all(
      sources.map(
        async (source) =>
          [source.sourceId, await PDFDocument.load(source.fileBytes)] as const
      )
    )
  );

  const outDoc = await PDFDocument.create();
  for (const pageSpec of pages) {
    const sourceDoc = loadedBySourceId.get(pageSpec.sourceId);
    if (!sourceDoc) continue;
    const [copiedPage] = await outDoc.copyPages(sourceDoc, [pageSpec.sourcePageIndex]);
    copiedPage.setRotation(degrees(pageSpec.rotation));
    outDoc.addPage(copiedPage);
  }

  const bytes = await outDoc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
