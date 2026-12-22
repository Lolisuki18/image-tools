import type { PDFPage } from "pdf-lib";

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
  // Copy hết trang của một nguồn trong MỘT lần gọi: mỗi lần copyPages nhân bản lại font/ảnh
  // dùng chung, nên copy từng trang làm file phình to gấp nhiều lần.
  const copiedPages = new Map<MergePageSpec, PDFPage>();
  for (const [sourceId, sourceDoc] of loadedBySourceId) {
    const specs = pages.filter((page) => page.sourceId === sourceId);
    const copies = await outDoc.copyPages(
      sourceDoc,
      specs.map((spec) => spec.sourcePageIndex)
    );
    specs.forEach((spec, i) => copiedPages.set(spec, copies[i]));
  }

  for (const pageSpec of pages) {
    const copiedPage = copiedPages.get(pageSpec);
    if (!copiedPage) continue;
    copiedPage.setRotation(degrees(pageSpec.rotation));
    outDoc.addPage(copiedPage);
  }

  const bytes = await outDoc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
