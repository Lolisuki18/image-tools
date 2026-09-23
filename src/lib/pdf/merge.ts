export type MergeSourceFile = {
  sourceId: string;
  fileBytes: ArrayBuffer;
};

export type MergePageSpec = {
  sourceId: string;
  sourcePageIndex: number; // 0-based
  /**
   * The page's ORIGINAL intrinsic rotation plus whatever the user chose to
   * add on top, already summed to one absolute value mod 360. pdf-lib's
   * setRotation is absolute (overwrites /Rotate), so this must be the full
   * final rotation, not just the user's delta — see PageThumbnail's doc
   * comment in thumbnail.ts for why.
   */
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
  // pdf-lib's Uint8Array is typed against ArrayBufferLike (which also
  // permits SharedArrayBuffer), while Blob's constructor wants the stricter
  // ArrayBuffer-backed view — copy into a fresh, plainly-typed Uint8Array.
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
