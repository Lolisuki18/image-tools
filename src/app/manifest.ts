import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hub Xử Lý Ảnh & File",
    short_name: "Hub Xử Lý Ảnh",
    description:
      "Bộ công cụ xử lý ảnh và file miễn phí, chạy trực tiếp trên trình duyệt, không cần upload lên server.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#2563eb",
    icons: [
      { src: "/icon", sizes: "192x192", type: "image/png" },
      { src: "/icon-512", sizes: "512x512", type: "image/png" },
    ],
    share_target: {
      action: "/api/share-target",
      method: "POST",
      enctype: "multipart/form-data",
      params: { files: [{ name: "images", accept: ["image/*"] }] },
    },
  };
}
