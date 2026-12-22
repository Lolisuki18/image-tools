const MAX_WIDTH_OR_HEIGHT = 4096;

type CompressImageOptions = {
  quality: number;
  fileType?: string;
  signal?: AbortSignal;
  useWebWorker?: boolean;
};

export async function compressImageFile(
  file: File,
  { quality, fileType, signal, useWebWorker = true }: CompressImageOptions
): Promise<File> {
  const imageCompression = (await import("browser-image-compression")).default;
  return imageCompression(file, {
    useWebWorker,
    // Bắt buộc: thiếu libURL thì worker tải thư viện từ CDN jsdelivr.
    libURL: `${window.location.origin}/vendor/browser-image-compression.js`,
    initialQuality: quality / 100,
    maxSizeMB: 50,
    maxWidthOrHeight: MAX_WIDTH_OR_HEIGHT,
    fileType,
    signal,
  });
}
