import { describe, expect, it } from "vitest";
import { checkQRContrast } from "./contrast";

describe("checkQRContrast", () => {
  it("chấm đen trên nền trắng: tương phản tối đa, không cảnh báo", () => {
    const result = checkQRContrast("#000000", "#ffffff", false);
    expect(result.contrastRatio).toBeCloseTo(21, 0);
    expect(result.isInverted).toBe(false);
    expect(result.isLowContrast).toBe(false);
    expect(result.warningMessage).toBeNull();
  });

  it("chấm sáng trên nền tối: cảnh báo đảo màu", () => {
    const result = checkQRContrast("#ffffff", "#000000", false);
    expect(result.isInverted).toBe(true);
    expect(result.warningMessage).toContain("nền tối");
  });

  it("nền trong suốt coi như nền trắng và không bao giờ bị coi là đảo màu", () => {
    const result = checkQRContrast("#ffffff", "#000000", true);
    expect(result.isInverted).toBe(false);
    expect(result.isLowContrast).toBe(true);
  });

  it("hai màu gần nhau: tương phản thấp", () => {
    const result = checkQRContrast("#cccccc", "#ffffff", false);
    expect(result.isLowContrast).toBe(true);
    expect(result.warningMessage).toContain("tương phản");
  });

  it("hỗ trợ mã hex 3 ký tự và rơi về mặc định khi hex sai", () => {
    expect(checkQRContrast("#000", "#fff", false).contrastRatio).toBeCloseTo(21, 0);
    expect(checkQRContrast("zzz", "oops", false).contrastRatio).toBeCloseTo(21, 0);
  });

  it("trả thông điệp tiếng Anh khi locale = en", () => {
    expect(checkQRContrast("#ffffff", "#000000", false, "en").warningMessage).toContain(
      "dark background"
    );
  });
});
