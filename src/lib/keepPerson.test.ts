import { expect, it } from "vitest";
import { maskOthers } from "./keepPerson";

/** "#" là phần có người; trả về lưới với "x" ở chỗ bị xóa. */
function run(rows: string[], keep: [number, number], others: [number, number][]) {
  const width = rows[0].length;
  const cell = ([x, y]: [number, number]) => y * width + x;
  const text = rows.join("");
  const opaque = Uint8Array.from(text, (char) => (char === "#" ? 1 : 0));
  const { remove, touching } = maskOthers(opaque, width, cell(keep), others.map(cell));
  const left = [...text].map((char, i) => (char === "#" && remove[i] ? "x" : char));
  return {
    touching,
    rows: rows.map((_, y) => left.slice(y * width, (y + 1) * width).join("")),
  };
}

it("xóa người đứng tách rời, mảnh rời theo người gần nhất", () => {
  const rows = ["##....##..", "##....##.#", "##.#..##.."];
  expect(run(rows, [0, 0], [[6, 0]])).toEqual({
    touching: false,
    rows: ["##....xx..", "##....xx.x", "##.#..xx.."],
  });
  expect(run(rows, [6, 0], [[0, 0]]).rows).toEqual([
    "xx....##..",
    "xx....##.#",
    "xx.x..##..",
  ]);
});

it("người dính liền thì giữ nguyên và báo lại, người tách rời vẫn bị xóa", () => {
  expect(
    run(
      ["#####.##", "##.##.##"],
      [0, 0],
      [
        [4, 0],
        [6, 1],
      ]
    )
  ).toEqual({
    touching: true,
    rows: ["#####.xx", "##.##.xx"],
  });
});

it("khuôn mặt không nằm trên phần có người thì không xóa gì", () => {
  expect(run(["##..##"], [2, 0], [[4, 0]]).rows).toEqual(["##..##"]);
});
