import type { Locale } from "@/hooks/useLocale";

export class EncryptedPdfError extends Error {
  constructor(
    public fileName: string,
    locale: Locale = "vi"
  ) {
    super(
      locale === "en"
        ? `File "${fileName}" is password-protected. Remove its password with the PDF Password tool first.`
        : `File "${fileName}" được bảo vệ bằng mật khẩu. Hãy gỡ mật khẩu bằng công cụ Mật khẩu PDF trước.`
    );
    this.name = "EncryptedPdfError";
  }
}
