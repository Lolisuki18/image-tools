import { describe, expect, it } from "vitest";
import { boxesForRuns, findSensitiveRanges } from "./findSensitive";

const found = (text: string) =>
  findSensitiveRanges(text).map(({ start, end }) => text.slice(start, end));

describe("findSensitiveRanges", () => {
  it.each([
    ["Số CCCD: 001203004567, cấp ngày 12/05/2021", ["001203004567"]],
    ["ĐT 0912 345 678 hoặc +84 912.345.678", ["0912 345 678", "+84 912.345.678"]],
    ["Email: an.nguyen+hs@mail.example.vn.", ["an.nguyen+hs@mail.example.vn"]],
    ["STK: 1234567 tại ngân hàng", ["1234567"]],
    ["Số tài khoản 19034567890123", ["19034567890123"]],
    ["Hộ chiếu số B1234567", ["B1234567"]],
    ["Thẻ 4111 1111 1111 1111", ["4111 1111 1111 1111"]],
  ])("tìm thấy trong %s", (text, expected) => {
    expect(found(text)).toEqual(expected);
  });

  it.each([
    "Tổng cộng 1.250.000.000 đồng",
    "Ngày 23/12/2026, trang 12",
    "Mã đơn 123456",
    "Điều 5 khoản 2 Nghị định 123/2024",
  ])("bỏ qua %s", (text) => {
    expect(found(text)).toEqual([]);
  });
});

it("số bị tách qua nhiều mẩu chữ vẫn được che trọn", () => {
  const run = (text: string, x: number) => ({
    text,
    box: (from: number, to: number) => ({
      x: x + from,
      y: 1,
      width: to - from,
      height: 2,
    }),
  });
  expect(boxesForRuns([run("ĐT: 0912", 0), run("345", 8), run("678 (nhà)", 11)])).toEqual(
    [{ x: 4, y: 1, width: 10, height: 2 }]
  );
});
