import type { OcrPdfWord } from "./ocrPdf";

type RecognizedWord = {
  text: string;
  bbox: { x0: number; y0: number; x1: number; y1: number };
};

/** Bộ đọc chữ tiếng Việt trong ảnh, trả về từng dòng gồm các từ kèm vị trí theo pixel. */
export async function createOcrReader() {
  const { createWorker } = await import("tesseract.js");
  const asset = (path: string) => `${window.location.origin}/tesseract/${path}`;
  const worker = await createWorker("vie", undefined, {
    workerPath: asset("worker.min.js"),
    corePath: asset("core"),
    langPath: asset("lang-data"),
  });
  return {
    close: () => worker.terminate(),
    readLines: async (canvas: HTMLCanvasElement): Promise<OcrPdfWord[][]> => {
      const { data } = await worker.recognize(canvas, {}, { blocks: true });
      return (data.blocks ?? []).flatMap((block) =>
        block.paragraphs.flatMap((paragraph) =>
          paragraph.lines.map((line) =>
            (line.words as RecognizedWord[]).map(({ text, bbox }) => ({
              text,
              x0: bbox.x0,
              y0: bbox.y0,
              x1: bbox.x1,
              y1: bbox.y1,
            }))
          )
        )
      );
    },
  };
}
