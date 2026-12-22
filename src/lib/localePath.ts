export type Locale = "vi" | "en";

// Tiếng Việt ở gốc (/compress-image), tiếng Anh dưới /en (/en/compress-image).
const EN_PREFIX = /^\/en(?=\/|$)/;

export function localeFromPath(pathname: string | null): Locale {
  return pathname && EN_PREFIX.test(pathname) ? "en" : "vi";
}

/** Bỏ tiền tố ngôn ngữ: "/en/merge-pdf" → "/merge-pdf", "/en" → "/". */
export function stripLocale(pathname: string | null): string {
  return (pathname ?? "/").replace(EN_PREFIX, "") || "/";
}

/** `path` là đường dẫn tiếng Việt trong site, vd "/", "/merge-pdf", "/#tools-explorer". */
export function localizedPath(path: string, locale: Locale): string {
  if (locale === "vi") return path;
  return `/en${path === "/" ? "" : path.replace(/^\/#/, "#")}`;
}
