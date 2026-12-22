// pdf-lib gốc không mã hoá/giải mã được; @cantoo/pdf-lib là bản fork có hỗ trợ AES-256.

async function toPdfBlob(save: Promise<Uint8Array>) {
  return new Blob([new Uint8Array(await save)], { type: "application/pdf" });
}

export async function protectPdf(bytes: ArrayBuffer, password: string): Promise<Blob> {
  const { PDFDocument } = await import("@cantoo/pdf-lib");
  const doc = await PDFDocument.load(bytes);
  doc.encrypt({ userPassword: password, ownerPassword: password });
  return toPdfBlob(doc.save());
}

/** Ném lỗi nếu sai mật khẩu. */
export async function unlockPdf(bytes: ArrayBuffer, password: string): Promise<Blob> {
  const { PDFDocument } = await import("@cantoo/pdf-lib");
  const doc = await PDFDocument.load(bytes, { password });
  return toPdfBlob(doc.save());
}
