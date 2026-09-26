import type { ImageToPdfRotation } from "@/lib/pdf/imagesToPdf";

export type { ImageToPdfRotation };

export type ImagePageItem = {
  id: string;
  file: File;
  previewUrl: string;
  rotation: ImageToPdfRotation;
};
