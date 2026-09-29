import type { Locale } from "@/hooks/useLocale";

export class EncryptedPdfError extends Error {
  constructor(
    public fileName: string,
    locale: Locale = "vi"
  ) {
    super(
      locale === "en"
        ? `File "${fileName}" is password-protected and can't be processed.`
        : `File "${fileName}" được bảo vệ bằng mật khẩu và không thể xử lý.`
    );
    this.name = "EncryptedPdfError";
  }
}
