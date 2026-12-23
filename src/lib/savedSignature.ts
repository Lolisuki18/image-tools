import { closeDrawable, getDrawableSize, loadDrawable } from "./imageLoader";

// Chữ ký chỉ được lưu khi người dùng tự bấm lưu, và chỉ nằm trong trình duyệt này.
const STORAGE_KEY = "picsmith-signature";
const MAX_WIDTH = 800; // đủ nét khi in, không vượt hạn mức localStorage

export function loadSavedSignature(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Trả về data URL đã lưu; ném lỗi nếu trình duyệt không cho lưu. */
export async function saveSignature(file: File): Promise<string> {
  const drawable = await loadDrawable(file);
  try {
    const { width, height } = getDrawableSize(drawable);
    const scale = Math.min(1, MAX_WIDTH / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext("2d")!.drawImage(drawable, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/png");
    localStorage.setItem(STORAGE_KEY, dataUrl);
    return dataUrl;
  } finally {
    closeDrawable(drawable);
  }
}

export function deleteSavedSignature() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function signatureToFile(dataUrl: string): File {
  const binary = atob(dataUrl.split(",")[1]);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new File([bytes], "signature.png", { type: "image/png" });
}
