import type { ImageToPdfRotation } from "@/lib/pdf/imagesToPdf";

export type { ImageToPdfRotation };

export type ImagePageItem = {
  id: string;
  file: File;
  /** Thứ tự file lúc tải lên. */
  fileIndex: number;
  previewUrl: string;
  rotation: ImageToPdfRotation;
};
