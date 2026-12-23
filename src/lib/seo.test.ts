import { describe, expect, it } from "vitest";
import { buildMetadata, SITE_NAME } from "./seo";

describe("buildMetadata", () => {
  const meta = buildMetadata({
    title: "Nén ảnh",
    description: "Mô tả",
    path: "/compress-image",
  });

  it("canonical và og:url dùng đường dẫn của chính trang", () => {
    expect(meta.alternates?.canonical).toBe("/compress-image");
    expect(meta.openGraph?.url).toBe("/compress-image");
  });

  it("bản tiếng Anh có canonical riêng và hreflang trỏ hai chiều", () => {
    const en = buildMetadata({
      title: "Compress",
      description: "d",
      path: "/compress-image",
      locale: "en",
    });
    expect(en.alternates?.canonical).toBe("/en/compress-image");
    expect(en.alternates?.languages).toEqual(meta.alternates?.languages);
    expect(en.alternates?.languages).toMatchObject({
      vi: "/compress-image",
      en: "/en/compress-image",
    });
  });

  it("title mạng xã hội có hậu tố tên site, title trang thì không", () => {
    expect(meta.title).toBe("Nén ảnh");
    expect(meta.openGraph?.title).toBe(`Nén ảnh | ${SITE_NAME}`);
    expect(meta.twitter?.title).toBe(`Nén ảnh | ${SITE_NAME}`);
  });

  it("có ảnh chia sẻ cho cả OpenGraph và Twitter", () => {
    expect(meta.openGraph?.images).toBeTruthy();
    expect(meta.twitter?.images).toBeTruthy();
  });
});
