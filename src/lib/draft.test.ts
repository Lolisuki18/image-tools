import { expect, it } from "vitest";
import { isDraftExpired } from "./draft";

it("bản nháp hết hạn sau 24 giờ; khoá hỏng coi như hết hạn", () => {
  const hour = 60 * 60 * 1000;
  const key = `draft-files:${100 * hour}-abc`;
  expect(isDraftExpired(key, 123 * hour)).toBe(false);
  expect(isDraftExpired(key, 125 * hour)).toBe(true);
  expect(isDraftExpired("draft-files:hong", 0)).toBe(true);
});
