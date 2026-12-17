import { describe, expect, it } from "vitest";
import { consumePendingHandoff, setPendingHandoff } from "./pendingHandoff";

const file = { name: "a.png" } as File;

describe("pendingHandoff", () => {
  it("chỉ trao file cho đúng tool, và chỉ một lần", () => {
    setPendingHandoff({ files: [file], suggestedToolSlug: "compress-image" });
    expect(consumePendingHandoff("remove-background")).toBeNull();

    const first = consumePendingHandoff("compress-image");
    expect(first?.files).toEqual([file]);
    expect(consumePendingHandoff("compress-image")).toBeNull();
  });

  it("lần set sau ghi đè lần trước", () => {
    setPendingHandoff({ files: [file], suggestedToolSlug: "a" });
    setPendingHandoff({ files: [], suggestedToolSlug: "b" });
    expect(consumePendingHandoff("a")).toBeNull();
    expect(consumePendingHandoff("b")).not.toBeNull();
  });
});
