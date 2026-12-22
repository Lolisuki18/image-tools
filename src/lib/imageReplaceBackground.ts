import { encodeCanvas } from "./imageCanvas";
import { closeDrawable, getDrawableSize, loadDrawable } from "./imageLoader";

/** Đặt ảnh đã tách nền lên nền mới: mã màu, hoặc ảnh (phủ kín, cắt phần thừa). Trả về JPG. */
export async function replaceBackground(
  cutout: Blob,
  background: string | File
): Promise<Blob> {
  const subject = await createImageBitmap(cutout);
  const { width, height } = subject;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  // Nền trắng lót dưới: ảnh nền có thể trong suốt, còn JPG thì không.
  ctx.fillStyle = typeof background === "string" ? background : "#ffffff";
  ctx.fillRect(0, 0, width, height);
  if (typeof background !== "string") {
    const drawable = await loadDrawable(background);
    const size = getDrawableSize(drawable);
    const scale = Math.max(width / size.width, height / size.height);
    const w = size.width * scale;
    const h = size.height * scale;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(drawable, (width - w) / 2, (height - h) / 2, w, h);
    closeDrawable(drawable);
  }
  ctx.drawImage(subject, 0, 0);
  subject.close();
  return encodeCanvas(canvas, "jpeg", 92);
}
