export type HoverDemoKind =
  "shrink" | "wipe-reveal" | "grid-split" | "transform-cycle" | "sparkle-highlight";

const KIND_BY_SLUG: Record<string, HoverDemoKind> = {
  "compress-image": "shrink",
  "convert-image-format": "transform-cycle",
  "remove-background": "wipe-reveal",
  "qr-code-generator": "grid-split",
  "merge-pdf": "transform-cycle",
  "crop-resize-image": "grid-split",
  "watermark-image": "sparkle-highlight",
  "images-to-pdf": "transform-cycle",
  "pdf-to-images": "transform-cycle",
  "extract-text-ocr": "sparkle-highlight",
  "extract-color-palette": "sparkle-highlight",
  "remove-image-metadata": "wipe-reveal",
  "crop-circle-avatar": "grid-split",
  "blur-censor-image": "wipe-reveal",
  "screenshot-frame": "sparkle-highlight",
  "image-grid-splitter": "grid-split",
};

export function getHoverDemoKind(slug: string): HoverDemoKind {
  return KIND_BY_SLUG[slug] ?? "sparkle-highlight";
}
