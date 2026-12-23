// Kết quả vừa tải về, giữ lại để người dùng chuyển thẳng sang tool khác mà không phải
// chọn lại file. Các tool đều tải qua saveBlob nên chỉ cần ghi nhận ở đó.

const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

const IMAGE_NEXT = [
  "compress-image",
  "convert-image-format",
  "crop-resize-image",
  "remove-background",
  "watermark-image",
  "images-to-pdf",
];
const PDF_NEXT = [
  "compress-pdf",
  "merge-pdf",
  "split-pdf",
  "pdf-page-numbers",
  "sign-pdf",
  "watermark-pdf",
  "protect-pdf",
  "ocr-pdf",
  "redact-pdf",
];

/** File để chuyển tiếp, hoặc null nếu định dạng không tool nào nhận (zip, svg, ico, md…). */
export function toHandoffFile(blob: Blob, filename: string): File | null {
  const type = MIME[filename.split(".").pop()?.toLowerCase() ?? ""];
  return type ? new File([blob], filename, { type }) : null;
}

export function nextToolSlugs(file: File, currentSlug: string): string[] {
  const list = file.type === "application/pdf" ? PDF_NEXT : IMAGE_NEXT;
  return list.filter((slug) => slug !== currentSlug);
}

let lastOutput: File | null = null;
const listeners = new Set<() => void>();

export function setLastOutput(file: File | null) {
  if (lastOutput === file) return;
  lastOutput = file;
  listeners.forEach((listener) => listener());
}

export const getLastOutput = () => lastOutput;

export function subscribeLastOutput(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
