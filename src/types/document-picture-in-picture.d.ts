// Document Picture-in-Picture API (Chromium-only, Phase 15.3) chưa có trong
// lib.dom.d.ts của TypeScript ở phiên bản đang dùng — augment tối thiểu thay
// vì kéo thêm @types hoặc dùng @ts-expect-error rải rác.

interface DocumentPictureInPictureOptions {
  width?: number;
  height?: number;
}

interface DocumentPictureInPictureEventTarget {
  addEventListener(
    type: "enter",
    listener: (event: Event) => void
  ): void;
  removeEventListener(
    type: "enter",
    listener: (event: Event) => void
  ): void;
}

interface DocumentPictureInPicture extends DocumentPictureInPictureEventTarget {
  readonly window: Window | null;
  requestWindow(options?: DocumentPictureInPictureOptions): Promise<Window>;
}

interface Window {
  documentPictureInPicture?: DocumentPictureInPicture;
}
