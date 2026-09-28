/** Khung crop tính theo TỶ LỆ (0-1) so với từng trang — không theo pixel
 * tuyệt đối, vì các trang trong cùng 1 file có thể có kích thước khác nhau;
 * dùng tỷ lệ đảm bảo khung áp dụng đúng vị trí tương đối trên mọi trang. */
export type CropFraction = {
  xFrac: number;
  yFracFromTop: number;
  widthFrac: number;
  heightFrac: number;
};

/** Cắt lề/vùng hiển thị của MỌI trang bằng CropBox (chuẩn PDF, mọi trình đọc
 * tôn trọng) — không đụng tới MediaBox, nên nội dung gốc vẫn còn nguyên nếu
 * cần khôi phục, chỉ vùng hiển thị/in ấn bị thu hẹp lại. */
export async function cropPdfPages(fileBytes: ArrayBuffer, crop: CropFraction): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(fileBytes);
  const pages = doc.getPages();

  for (const page of pages) {
    const { width, height } = page.getSize();
    const cropWidth = crop.widthFrac * width;
    const cropHeight = crop.heightFrac * height;
    const cropX = crop.xFrac * width;
    // Toạ độ gốc PDF nằm ở góc DƯỚI-trái, trong khi crop.yFracFromTop được đo
    // từ TRÊN xuống (khớp với overlay chọn khung trên preview) — phải lật trục.
    const cropYFromTop = crop.yFracFromTop * height;
    const cropY = height - cropYFromTop - cropHeight;
    page.setCropBox(cropX, cropY, cropWidth, cropHeight);
  }

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
