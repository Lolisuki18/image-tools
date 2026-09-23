export class EncryptedPdfError extends Error {
  constructor(public fileName: string) {
    super(`File "${fileName}" được bảo vệ bằng mật khẩu và không thể xử lý.`);
    this.name = "EncryptedPdfError";
  }
}
