import { describe, expect, it } from "vitest";
import { parseFavorites, toggleFavoriteList } from "./favorites";

describe("favorites", () => {
  it("thêm mới lên đầu và bỏ khi bấm lần nữa", () => {
    const a = toggleFavoriteList(["x"], "y");
    expect(a).toEqual(["y", "x"]);
    expect(toggleFavoriteList(a, "y")).toEqual(["x"]);
  });

  it("không đổi mảng gốc", () => {
    const base = ["x"] as const;
    toggleFavoriteList(base, "y");
    expect(base).toEqual(["x"]);
  });

  it("parse an toàn dữ liệu hỏng hoặc sai kiểu", () => {
    expect(parseFavorites(null)).toEqual([]);
    expect(parseFavorites("{oops")).toEqual([]);
    expect(parseFavorites('{"a":1}')).toEqual([]);
    expect(parseFavorites('["a",1,"a","b"]')).toEqual(["a", "b"]);
  });
});
