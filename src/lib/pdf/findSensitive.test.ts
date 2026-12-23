import { describe, expect, it } from "vitest";
import {
  boxesForLines,
  findKeywordRanges,
  findKeywordsRanges,
  findSensitiveRanges,
} from "./findSensitive";

const found = (text: string) =>
  findSensitiveRanges(text).map(({ start, end }) => text.slice(start, end));

describe("findSensitiveRanges", () => {
  it.each([
    ["Số CCCD: 001203004567, cấp ngày 12/05/2021", ["001203004567"]],
    ["ĐT 0912 345 678 hoặc +84 912.345.678", ["0912 345 678", "+84 912.345.678"]],
    ["Email: an.nguyen+hs@mail.example.vn.", ["an.nguyen+hs@mail.example.vn"]],
    // Các kiểu OCR đọc sai "@" gặp thật trên trang scan.
    ["Gửi an.nguyen(@example.com nhé", ["an.nguyen(@example.com"]],
    ["Gửi an.nguyen(@)example.com nhé", ["an.nguyen(@)example.com"]],
    ["Gửi an.nguyen(Đ9example.com nhé", ["an.nguyen(Đ9example.com"]],
    ["Gửi contact(congty.vn nhé", ["contact(congty.vn"]],
    ["Email: leanh 2004(@gmail.com (nhà)", ["leanh 2004(@gmail.com"]],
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
    "Hàm f(2.5) và mục (a.b), email: xem bên dưới",
    "Điều 5 khoản 2 Nghị định 123/2024",
  ])("bỏ qua %s", (text) => {
    expect(found(text)).toEqual([]);
  });
});

describe("findKeywordRanges", () => {
  const match = (text: string, keyword: string) =>
    findKeywordRanges(text, keyword).map(({ start, end }) => text.slice(start, end));

  it.each([
    ["Ông Nguyễn Văn An và NGUYỄN VĂN AN", "nguyễn văn an", 2],
    ["OCR đọc sai dấu: Nguyên Vân An.", "Nguyễn Văn An", 1],
    ["Số 12, đường Lê\nLợi - Quận 1", "12 đường Lê Lợi, Quận 1", 1],
    ["Đỗ Đức", "đỗ đức", 1],
    ["Nguyễn Văn Anh, Loan", "An", 0],
    ["Nguyễn Văn An", "...", 0],
  ])("%j có %j: %i chỗ", (text, keyword, count) => {
    expect(match(text, keyword)).toHaveLength(count);
  });

  it("chữ tổ hợp (NFD) vẫn lấy trọn dấu cuối và không khớp nửa từ", () => {
    const text = "Lê Hà, Hàn".normalize("NFD");
    expect(match(text, "Hà")).toEqual(["Hà".normalize("NFD")]);
  });
});

const run = (text: string, x: number, y = 1) => ({
  text,
  box: (from: number, to: number) => ({ x: x + from, y, width: to - from, height: 2 }),
});

it("số bị tách qua nhiều mẩu chữ vẫn được che trọn", () => {
  const line = [run("ĐT: 0912", 0), run("345", 8), run("678 (nhà)", 11)];
  expect(boxesForLines([line], findSensitiveRanges)).toEqual([
    { x: 4, y: 1, width: 10, height: 2 },
  ]);
});

it("địa chỉ ngắt hai dòng được che trên cả hai dòng, không trùm phần khác", () => {
  const lines = [[run("Ở: 12 Lê", 0, 1)], [], [run("Lợi, Huế", 0, 5)]];
  expect(boxesForLines(lines, (text) => findKeywordRanges(text, "12 Lê Lợi"))).toEqual([
    { x: 3, y: 1, width: 5, height: 2 },
    { x: 0, y: 5, width: 3, height: 2 },
  ]);
});

it("nhiều cụm: gộp chỗ chồng nhau và nhớ cụm nào có mặt", () => {
  const seen = new Set<string>();
  const text = "Nguyễn Văn An, An Phú";
  const ranges = findKeywordsRanges(text, ["An", "Nguyễn Văn An", "Huế"], seen);
  expect(ranges.map(({ start, end }) => text.slice(start, end))).toEqual([
    "Nguyễn Văn An",
    "An",
  ]);
  expect([...seen].sort()).toEqual(["An", "Nguyễn Văn An"]);
});
