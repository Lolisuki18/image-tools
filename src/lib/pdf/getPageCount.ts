import { EncryptedPdfError } from "./errors";
import type { Locale } from "@/hooks/useLocale";

export async function getPdfPageCount(
  fileBytes: ArrayBuffer,
  fileName: string,
  locale: Locale = "vi"
): Promise<number> {
  const { PDFDocument } = await import("pdf-lib");
  try {
    const doc = await PDFDocument.load(fileBytes);
    return doc.getPageCount();
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes("encrypted")) {
      throw new EncryptedPdfError(fileName, locale);
    }
    throw error;
  }
}
