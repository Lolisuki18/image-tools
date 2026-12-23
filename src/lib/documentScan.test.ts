import { expect, it } from "vitest";
import {
  enhanceDocument,
  findDocumentCorners,
  FULL_FRAME,
  straighten,
  type Corners,
} from "./documentScan";

const WIDTH = 200;
const HEIGHT = 260;
const QUAD: Corners = [
  { x: 0.2, y: 0.12 },
  { x: 0.85, y: 0.2 },
  { x: 0.9, y: 0.88 },
  { x: 0.1, y: 0.8 },
];

/** Ảnh nền `background`, tờ giấy sáng trong QUAD, góc trên-trái của giấy có chấm đỏ. */
function photo(background: number) {
  const data = new Uint8ClampedArray(WIDTH * HEIGHT * 4).fill(255);
  for (let y = 0; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const inside = QUAD.every((a, i) => {
        const b = QUAD[(i + 1) % 4];
        const px = x / WIDTH;
        const py = y / HEIGHT;
        return (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x) >= 0;
      });
      data.fill(inside ? 220 : background, (y * WIDTH + x) * 4, (y * WIDTH + x) * 4 + 3);
    }
  return { data, width: WIDTH, height: HEIGHT };
}

it("tìm đúng bốn góc tờ giấy chụp nghiêng", () => {
  const corners = findDocumentCorners(photo(50));
  expect(corners).not.toBeNull();
  corners!.forEach((corner, i) => {
    expect(Math.abs(corner.x - QUAD[i].x), `góc ${i}`).toBeLessThan(0.02);
    expect(Math.abs(corner.y - QUAD[i].y), `góc ${i}`).toBeLessThan(0.02);
  });
});

it("giấy có chữ trên bàn sáng màu, có bóng đổ vẫn tìm đúng góc", () => {
  const shot = photo(190);
  for (let y = 0; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const at = (y * WIDTH + x) * 4;
      const ink = x > 50 && x < 150 && y > 70 && y < 190 && y % 8 < 3 && x % 5 < 3;
      const light = (ink ? 0.15 : 1) * (1 - (0.4 * x) / WIDTH);
      for (let i = at; i < at + 3; i++) shot.data[i] *= light;
    }
  const corners = findDocumentCorners(shot);
  expect(corners).not.toBeNull();
  corners!.forEach((corner, i) => {
    expect(Math.abs(corner.x - QUAD[i].x), `góc ${i}`).toBeLessThan(0.02);
    expect(Math.abs(corner.y - QUAD[i].y), `góc ${i}`).toBeLessThan(0.02);
  });
});

it("không đoán bừa khi ảnh không có tờ giấy rõ ràng", () => {
  const noise = photo(50);
  for (let i = 0; i < noise.data.length; i++)
    if (i % 4 !== 3) noise.data[i] = ((i >> 2) * 7919) % 256;
  expect(findDocumentCorners(noise)).toBeNull();
});

it("gần khổ A4 thì đưa về đúng tỉ lệ A4", () => {
  const corners: Corners = [
    { x: 0.1, y: 0.1 },
    { x: 0.9, y: 0.1 },
    { x: 0.9, y: 0.93 },
    { x: 0.1, y: 0.93 },
  ];
  const page = straighten(photo(50), corners, 1000);
  expect(page.height / page.width).toBeCloseTo(Math.SQRT2, 1);
});

it("nắn thẳng: kết quả chỉ còn giấy, không lẫn nền", () => {
  const page = straighten(photo(50), QUAD, 1000);
  const values = [...page.data].filter((_, i) => i % 4 === 0);
  const paper = values.filter((value) => value > 200).length;
  expect(paper / values.length).toBeGreaterThan(0.97);
});

it("xoay góc thì ảnh xoay theo", () => {
  const data = new Uint8ClampedArray(20 * 10 * 4).fill(255);
  data.fill(0, 0, 4); // chấm đen ở góc trên-trái
  const [a, b, c, d] = FULL_FRAME;
  const turned = straighten({ data, width: 20, height: 10 }, [d, a, b, c], 100);
  expect([turned.width, turned.height]).toEqual([10, 20]);
  // Xoay phải 90°: góc trên-trái chuyển sang trên-phải.
  expect(turned.data[(turned.width - 1) * 4]).toBeLessThan(100);
  expect(turned.data[0]).toBeGreaterThan(200);
});

it("làm rõ chữ: nền có bóng thành trắng, chữ vẫn đậm", () => {
  const width = 160;
  const data = new Uint8ClampedArray(width * width * 4).fill(255);
  for (let y = 0; y < width; y++)
    for (let x = 0; x < width; x++) {
      const paper = 110 + (x / width) * 110; // bóng đổ từ trái sang
      const ink = y % 16 < 3 && x % 8 < 5;
      data.fill(ink ? paper * 0.25 : paper, (y * width + x) * 4, (y * width + x) * 4 + 3);
    }
  enhanceDocument({ data, width, height: width }, "clean");
  const at = (x: number, y: number) => data[(y * width + x) * 4];
  expect(at(14, 72)).toBeGreaterThan(235);
  expect(at(150, 72)).toBeGreaterThan(235);
  expect(at(10, 65)).toBeLessThan(90);
  expect(at(146, 65)).toBeLessThan(90);
});
