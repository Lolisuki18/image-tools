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
    // Neither `instanceof EncryptedPDFError` nor `error.constructor.name`
    // reliably identify pdf-lib's encrypted-file error here: pdf-lib is
    // dynamically imported, and its ES5-transpiled class (via tslib's
    // `__extends`) doesn't preserve a distinct constructor identity/name
    // across that boundary the way `instanceof`/`.name` checks expect —
    // both come back as plain `Error`. A message match is the only thing
    // that's actually reliable here.
    if (error instanceof Error && error.message.toLowerCase().includes("encrypted")) {
      throw new EncryptedPdfError(fileName, locale);
    }
    throw error;
  }
}
