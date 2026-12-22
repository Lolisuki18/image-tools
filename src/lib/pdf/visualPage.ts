import type { PDFPage } from "pdf-lib";

/**
 * Hệ toạ độ "như người dùng nhìn thấy" của một trang: gốc dưới-trái, đã tính góc xoay
 * (/Rotate) và CropBox. Nội dung vẽ tại `toPdf(x, y)` với góc `rotation` sẽ hiện thẳng đứng.
 */
export function getVisualPage(page: PDFPage) {
  const box = page.getCropBox();
  const rotation = ((page.getRotation().angle % 360) + 360) % 360;
  const sideways = rotation === 90 || rotation === 270;

  const toPdf = (x: number, y: number) => {
    const [px, py] =
      rotation === 90
        ? [box.width - y, x]
        : rotation === 180
          ? [box.width - x, box.height - y]
          : rotation === 270
            ? [y, box.height - x]
            : [x, y];
    return { x: box.x + px, y: box.y + py };
  };

  return {
    width: sideways ? box.height : box.width,
    height: sideways ? box.width : box.height,
    rotation,
    toPdf,
  };
}
