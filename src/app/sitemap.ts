import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";
import { tools } from "@/lib/tools";
import { languageAlternates, SITE_URL } from "@/lib/seo";
import { localizedPath } from "@/lib/localePath";

const absolute = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

// Không khai báo lastModified: trước đây mọi URL đều lấy giờ hiện tại nên Google
// thấy lastmod luôn "vừa đổi" và bỏ qua tín hiệu này — không có ngày thật theo
// từng trang thì để trống tốt hơn là đặt ngày sai.
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/terms-of-use`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.7 },
  ];

  const toolRoutes: MetadataRoute.Sitemap = tools
    .filter((tool) => tool.available)
    .map((tool) => ({
      url: `${SITE_URL}/${tool.slug}`,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

  const guideRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/guides`, changeFrequency: "monthly", priority: 0.7 },
    ...guides.map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];

  // Mỗi trang có hai URL (vi, /en) và cùng khai báo hreflang trỏ tới nhau.
  return [...staticRoutes, ...toolRoutes, ...guideRoutes].flatMap((route) => {
    const path = route.url.slice(SITE_URL.length) || "/";
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([lang, p]) => [lang, absolute(p)])
    );
    return (["vi", "en"] as const).map((locale) => ({
      ...route,
      url: absolute(localizedPath(path, locale)),
      alternates: { languages },
    }));
  });
}
