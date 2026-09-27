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
    // Phase 14.2 — cho phép chia sẻ ảnh từ Thư viện/Gallery của hệ điều hành
    // thẳng vào app (chỉ hoạt động khi PWA đã được cài). Request POST tới
    // action này PHẢI được service worker (public/sw.js) chặn trước — không
    // bao giờ để lọt tới server Next.js thật, giữ đúng cam kết "ảnh không rời
    // khỏi thiết bị" của toàn site.
    share_target: {
      action: "/api/share-target",
      method: "POST",
      enctype: "multipart/form-data",
      params: { files: [{ name: "images", accept: ["image/*"] }] },
    },
  };
}
