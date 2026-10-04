import type { MetadataRoute } from "next";
import { tools } from "@/lib/tools";
import { SITE_URL } from "@/lib/seo";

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

  return [...staticRoutes, ...toolRoutes];
}
