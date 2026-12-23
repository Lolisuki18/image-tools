import type { PDFDocument } from "pdf-lib";
import type { Locale } from "@/hooks/useLocale";

const FONT_URL = "/fonts/NotoSans-Regular.ttf";

/** Nhúng Noto Sans: font chuẩn của PDF (Helvetica…) không có chữ tiếng Việt có dấu. */
export async function embedNotoSans(doc: PDFDocument, locale: Locale, subset = true) {
  const [fontkitModule, fontBytes] = await Promise.all([
    import("@pdf-lib/fontkit"),
    fetch(`${window.location.origin}${FONT_URL}`).then((res) => {
      if (!res.ok) {
        throw new Error(
          locale === "en"
            ? "Couldn't load the font needed to embed text"
            : "Không thể tải font cần thiết để nhúng văn bản"
        );
      }
      return res.arrayBuffer();
    }),
  ]);
  doc.registerFontkit(fontkitModule.default);
  // Mặc định Noto Sans tách "ọ" thành "o" + dấu chấm: nhìn đúng nhưng tìm/sao chép chữ bị sai.
  return doc.embedFont(fontBytes, { subset, features: { ccmp: false } });
}
