export type HoverDemoKind = "shrink" | "wipe-reveal" | "grid-split" | "transform-cycle" | "sparkle-highlight";

const KIND_BY_SLUG: Record<string, HoverDemoKind> = {
  "nen-anh": "shrink",
  "doi-dinh-dang-anh": "transform-cycle",
  "xoa-nen-anh": "wipe-reveal",
  "tao-qr-code": "grid-split",
  "ghep-pdf": "transform-cycle",
  "cat-thu-nho-anh": "grid-split",
  "dong-dau-anh": "sparkle-highlight",
  "anh-sang-pdf": "transform-cycle",
  "pdf-sang-anh": "transform-cycle",
  "trich-xuat-chu": "sparkle-highlight",
  "trich-xuat-mau": "sparkle-highlight",
  "xoa-metadata": "wipe-reveal",
  "bo-goc-anh": "grid-split",
  "che-mo-anh": "wipe-reveal",
  "dep-anh-chup-man-hinh": "sparkle-highlight",
  "chia-luoi-anh": "grid-split",
};

export function getHoverDemoKind(slug: string): HoverDemoKind {
  return KIND_BY_SLUG[slug] ?? "sparkle-highlight";
}
