// Phần thuần (không cần DOM) của công cụ tạo favicon: danh sách kích thước, đóng gói .ico,
// sinh đoạn HTML và web manifest. Vẽ canvas nằm ở useFaviconGenerator.

export type FaviconSpec = {
  /** Tên file trong gói tải về. */
  fileName: string;
  size: number;
  /** Có đưa vào file favicon.ico không. */
  inIco: boolean;
};

export const FAVICON_SPECS: readonly FaviconSpec[] = [
  { fileName: "favicon-16x16.png", size: 16, inIco: true },
  { fileName: "favicon-32x32.png", size: 32, inIco: true },
  { fileName: "favicon-48x48.png", size: 48, inIco: true },
  { fileName: "apple-touch-icon.png", size: 180, inIco: false },
  { fileName: "android-chrome-192x192.png", size: 192, inIco: false },
  { fileName: "android-chrome-512x512.png", size: 512, inIco: false },
];

export type IcoImage = { size: number; png: Uint8Array };

/**
 * Đóng gói nhiều ảnh PNG thành một file .ico (định dạng ICO cho phép nhúng PNG nguyên bản
 * từ Windows Vista, mọi trình duyệt hiện nay đều đọc được). Kích thước 256 ghi là 0.
 */
export function buildIco(images: readonly IcoImage[]): Uint8Array {
  if (images.length === 0) throw new Error("buildIco cần ít nhất một ảnh");
  for (const { size } of images) {
    if (!Number.isInteger(size) || size < 1 || size > 256) {
      throw new Error(`Kích thước ICO không hợp lệ: ${size} (cho phép 1–256)`);
    }
  }

  const headerSize = 6 + 16 * images.length;
  const total = images.reduce((sum, img) => sum + img.png.length, headerSize);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: 1 = icon
  view.setUint16(4, images.length, true);

  let offset = headerSize;
  images.forEach((img, i) => {
    const entry = 6 + 16 * i;
    const dim = img.size === 256 ? 0 : img.size;
    view.setUint8(entry, dim); // width
    view.setUint8(entry + 1, dim); // height
    view.setUint8(entry + 2, 0); // số màu (0 = không dùng bảng màu)
    view.setUint8(entry + 3, 0); // reserved
    view.setUint16(entry + 4, 1, true); // color planes
    view.setUint16(entry + 6, 32, true); // bits per pixel
    view.setUint32(entry + 8, img.png.length, true);
    view.setUint32(entry + 12, offset, true);
    out.set(img.png, offset);
    offset += img.png.length;
  });

  return out;
}

export function buildHtmlSnippet(): string {
  return [
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
    '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/site.webmanifest">',
  ].join("\n");
}

export function buildWebManifest(
  name: string,
  { themeColor = "#ffffff" }: { themeColor?: string } = {}
): string {
  return JSON.stringify(
    {
      name,
      short_name: name,
      icons: [
        {
          src: "/android-chrome-192x192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: "/android-chrome-512x512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
      theme_color: themeColor,
      background_color: themeColor,
      display: "standalone",
    },
    null,
    2
  );
}
