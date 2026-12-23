import type { Metadata } from "next";
import GuideIndex from "@/components/guides/GuideIndex";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Hướng dẫn xử lý ảnh và PDF",
  description:
    "Bài hướng dẫn ngắn: nén ảnh dưới 200KB, làm ảnh thẻ tại nhà, scan giấy tờ bằng điện thoại, che thông tin và ký PDF.",
  path: "/guides",
});

export default GuideIndex;
