import { describe, expect, it } from "vitest";
import type { QRStyleOptions } from "@/components/qr-code/types";
import { generateQRCodeSVG } from "./qr-svg";

const base: QRStyleOptions = {
  foregroundColor: "#112233",
  backgroundColor: "#ffffff",
  transparentBackground: false,
  dotStyle: "square",
  cornerEyeStyle: "square",
  errorCorrectionLevel: "M",
};

describe("generateQRCodeSVG", () => {
  it("nội dung rỗng/toàn khoảng trắng → chuỗi rỗng", () => {
    expect(generateQRCodeSVG("", base)).toBe("");
    expect(generateQRCodeSVG("   ", base)).toBe("");
  });

  it("sinh SVG hợp lệ với kích thước và màu được yêu cầu", () => {
    const svg = generateQRCodeSVG("https://example.com", base, 300);
    expect(svg.trim().startsWith("<svg")).toBe(true);
    expect(svg).toContain("</svg>");
    expect(svg).toContain('width="300"');
    expect(svg).toContain("#112233");
  });

  it("nội dung khác nhau cho ra SVG khác nhau", () => {
    expect(generateQRCodeSVG("aaa", base)).not.toBe(generateQRCodeSVG("bbb", base));
  });

  it("nền trong suốt không vẽ ô nền", () => {
    const solid = generateQRCodeSVG("abc", base);
    const clear = generateQRCodeSVG("abc", { ...base, transparentBackground: true });
    expect(clear.length).toBeLessThan(solid.length);
  });
});
