import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "./siteUrl";

describe("resolveSiteUrl", () => {
  it("ưu tiên NEXT_PUBLIC_SITE_URL và bỏ dấu / cuối", () => {
    expect(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://picsmith.app/",
        NODE_ENV: "production",
      })
    ).toBe("https://picsmith.app");
  });

  it("preview trên Vercel thiếu biến thì dùng URL của deployment", () => {
    expect(
      resolveSiteUrl({
        NODE_ENV: "production",
        VERCEL_ENV: "preview",
        VERCEL_URL: "image-tools-git-update-v1.vercel.app",
      })
    ).toBe("https://image-tools-git-update-v1.vercel.app");
  });

  it("biến rỗng/toàn khoảng trắng coi như chưa đặt", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "  ", NODE_ENV: "development" })).toBe(
      "http://localhost:3000"
    );
  });

  it("production thật thiếu biến thì báo lỗi (kể cả trên Vercel production)", () => {
    expect(() => resolveSiteUrl({ NODE_ENV: "production" })).toThrow(
      /NEXT_PUBLIC_SITE_URL/
    );
    expect(() =>
      resolveSiteUrl({
        NODE_ENV: "production",
        VERCEL_ENV: "production",
        VERCEL_URL: "x.vercel.app",
      })
    ).toThrow();
  });

  it("dev/test dùng localhost", () => {
    expect(resolveSiteUrl({ NODE_ENV: "development" })).toBe("http://localhost:3000");
    expect(resolveSiteUrl({})).toBe("http://localhost:3000");
  });
});
