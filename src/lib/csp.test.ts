import { describe, expect, it } from "vitest";
import { buildCsp, cspHeader } from "./csp";

describe("buildCsp", () => {
  it("chặn object và frame-ancestors lạ", () => {
    const csp = buildCsp({ isDev: false });
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'self'");
    expect(csp).toContain("base-uri 'self'");
  });

  it("cho phép worker blob và WASM (cần cho ONNX/pdf.js/tesseract)", () => {
    const csp = buildCsp({ isDev: false });
    expect(csp).toMatch(/worker-src [^;]*blob:/);
    expect(csp).toMatch(/script-src [^;]*'wasm-unsafe-eval'/);
  });

  it("chỉ thêm unsafe-eval và websocket khi dev", () => {
    expect(buildCsp({ isDev: false })).not.toContain("'unsafe-eval'");
    expect(buildCsp({ isDev: false })).not.toContain("ws:");
    expect(buildCsp({ isDev: true })).toContain("'unsafe-eval'");
    expect(buildCsp({ isDev: true })).toContain("ws:");
  });

  it("mỗi directive chỉ xuất hiện một lần (trình duyệt bỏ qua bản lặp)", () => {
    const names = buildCsp({ isDev: false })
      .split("; ")
      .map((d) => d.split(" ")[0]);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("cspHeader", () => {
  it("mặc định là Report-Only, enforce thì là header thật", () => {
    expect(cspHeader({ isDev: false, enforce: false }).key).toBe(
      "Content-Security-Policy-Report-Only"
    );
    expect(cspHeader({ isDev: false, enforce: true }).key).toBe(
      "Content-Security-Policy"
    );
  });
});
