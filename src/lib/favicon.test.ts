import { describe, expect, it } from "vitest";
import { buildHtmlSnippet, buildIco, buildWebManifest, FAVICON_SPECS } from "./favicon";

const fakePng = (n: number) => new Uint8Array(n).fill(7);

describe("buildIco", () => {
  it("ghi đúng header, bảng entry và dữ liệu nối tiếp nhau", () => {
    const ico = buildIco([
      { size: 16, png: fakePng(10) },
      { size: 32, png: fakePng(20) },
    ]);
    const view = new DataView(ico.buffer);

    expect(view.getUint16(0, true)).toBe(0);
    expect(view.getUint16(2, true)).toBe(1);
    expect(view.getUint16(4, true)).toBe(2);

    // entry 0
    expect(view.getUint8(6)).toBe(16);
    expect(view.getUint8(7)).toBe(16);
    expect(view.getUint16(6 + 4, true)).toBe(1);
    expect(view.getUint16(6 + 6, true)).toBe(32);
    expect(view.getUint32(6 + 8, true)).toBe(10);
    expect(view.getUint32(6 + 12, true)).toBe(38); // 6 + 2*16

    // entry 1
    expect(view.getUint8(22)).toBe(32);
    expect(view.getUint32(22 + 8, true)).toBe(20);
    expect(view.getUint32(22 + 12, true)).toBe(48);

    expect(ico.length).toBe(38 + 10 + 20);
  });

  it("kích thước 256 được ghi là 0", () => {
    const ico = buildIco([{ size: 256, png: fakePng(4) }]);
    expect(ico[6]).toBe(0);
    expect(ico[7]).toBe(0);
  });

  it("từ chối danh sách rỗng và kích thước ngoài 1–256", () => {
    expect(() => buildIco([])).toThrow();
    expect(() => buildIco([{ size: 0, png: fakePng(1) }])).toThrow();
    expect(() => buildIco([{ size: 512, png: fakePng(1) }])).toThrow();
    expect(() => buildIco([{ size: 16.5, png: fakePng(1) }])).toThrow();
  });
});

describe("FAVICON_SPECS", () => {
  it("tên file duy nhất, kích thước nằm trong tên, ICO chỉ chứa size ≤ 256", () => {
    const names = FAVICON_SPECS.map((s) => s.fileName);
    expect(new Set(names).size).toBe(names.length);
    for (const spec of FAVICON_SPECS) {
      if (spec.fileName.includes("x")) {
        expect(spec.fileName).toContain(`${spec.size}x${spec.size}`);
      }
      if (spec.inIco) expect(spec.size).toBeLessThanOrEqual(256);
    }
    expect(FAVICON_SPECS.some((s) => s.inIco)).toBe(true);
  });

  it("mọi file trong đoạn HTML và manifest đều có trong gói", () => {
    const names = new Set(FAVICON_SPECS.map((s) => `/${s.fileName}`));
    const html = buildHtmlSnippet();
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    for (const href of hrefs) {
      if (href === "/favicon.ico" || href === "/site.webmanifest") continue;
      expect(names.has(href), href).toBe(true);
    }
    const manifest = JSON.parse(buildWebManifest("Demo"));
    for (const icon of manifest.icons) expect(names.has(icon.src), icon.src).toBe(true);
  });
});

describe("buildWebManifest", () => {
  it("là JSON hợp lệ có tên và màu", () => {
    const manifest = JSON.parse(buildWebManifest("Cửa hàng", { themeColor: "#112233" }));
    expect(manifest.name).toBe("Cửa hàng");
    expect(manifest.theme_color).toBe("#112233");
  });
});
