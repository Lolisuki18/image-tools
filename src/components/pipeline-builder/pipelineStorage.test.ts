import { describe, expect, it } from "vitest";
import { PIPELINE_PRESETS, toInstances } from "./pipelineStorage";

describe("toInstances", () => {
  it("bỏ bước lạ, bù cấu hình thiếu, không vỡ với dữ liệu hỏng", () => {
    const [step, ...rest] = toInstances([
      { defId: "convert", config: { format: "png" } },
      { defId: "khong-ton-tai", config: {} },
      null,
    ]);
    expect(rest).toEqual([]);
    expect(step.config).toEqual({ format: "png", quality: 90 });
    expect(toInstances("hỏng")).toEqual([]);
  });

  it("mọi bước trong mẫu có sẵn đều tồn tại", () => {
    for (const preset of PIPELINE_PRESETS) {
      expect(toInstances(preset.steps), preset.id).toHaveLength(preset.steps.length);
    }
  });
});
