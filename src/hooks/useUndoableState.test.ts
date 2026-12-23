import { expect, it } from "vitest";
import { pushHistory } from "./useUndoableState";

it("gộp thao tác liên tiếp cùng khoá, tách khi khác khoá hoặc dừng tay", () => {
  let record = { history: ["a"], index: 0 } as Parameters<typeof pushHistory<string>>[0];
  record = pushHistory(record, "b", "chu", 0);
  record = pushHistory(record, (text) => `${text}c`, "chu", 500);
  expect(record.history).toEqual(["a", "bc"]);

  record = pushHistory(record, "d", "chu", 5000);
  record = pushHistory(record, "e", "khac", 5001);
  record = pushHistory(record, "f", undefined, 5002);
  record = pushHistory(record, "g", undefined, 5003);
  expect(record.history).toEqual(["a", "bc", "d", "e", "f", "g"]);
});

it("thay đổi mới xoá nhánh làm lại", () => {
  const record = pushHistory({ history: [1, 2, 3], index: 0 }, 9, "x", 0);
  expect(record).toMatchObject({ history: [1, 9], index: 1 });
});
