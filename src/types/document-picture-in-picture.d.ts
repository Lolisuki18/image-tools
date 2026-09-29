interface DocumentPictureInPictureOptions {
  width?: number;
  height?: number;
}

interface DocumentPictureInPictureEventTarget {
  addEventListener(type: "enter", listener: (event: Event) => void): void;
  removeEventListener(type: "enter", listener: (event: Event) => void): void;
}

interface DocumentPictureInPicture extends DocumentPictureInPictureEventTarget {
  readonly window: Window | null;
  requestWindow(options?: DocumentPictureInPictureOptions): Promise<Window>;
}

interface Window {
  documentPictureInPicture?: DocumentPictureInPicture;
}
