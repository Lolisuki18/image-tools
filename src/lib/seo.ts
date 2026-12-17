import type { Metadata } from "next";

export const SITE_NAME = "Picsmith";

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

// Canonical, sitemap và OG đều dựa vào giá trị này — thiếu biến khi build
// production sẽ khiến chúng trỏ nhầm sang domain không thuộc về site, nên fail
// sớm thay vì lặng lẽ dùng domain mặc định.
if (!configuredSiteUrl && process.env.NODE_ENV === "production") {
  throw new Error(
    "NEXT_PUBLIC_SITE_URL must be set for production builds (see .env.example)."
  );
}

export const SITE_URL = (configuredSiteUrl || "http://localhost:3000").replace(/\/$/, "");

export const HOME_TITLE = "Picsmith — Công cụ xử lý ảnh & PDF online miễn phí";

export const HOME_DESCRIPTION =
  "Bộ công cụ xử lý ảnh và PDF miễn phí chạy ngay trên trình duyệt: nén ảnh, xóa nền AI, xóa logo, ký PDF, tạo QR... Không upload file, không giới hạn lượt dùng.";

const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Picsmith — Free image & PDF tools in your browser",
};

type PageSeo = {
  title: string;
  description: string;
  /** Đường dẫn tuyệt đối trong site, vd "/remove-logo" — dùng cho canonical và og:url. */
  path: string;
};

/** Mỗi trang phải tự khai báo đủ canonical/openGraph/twitter vì Next.js chỉ
 * merge nông metadata cha–con: nếu trang con khai báo `openGraph`, nó thay hẳn
 * `openGraph` của layout (og:title/url của trang chủ sẽ không bị kế thừa nhầm). */
export function buildMetadata({ title, description, path }: PageSeo): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "vi_VN",
      url: path,
      title: fullTitle,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [SHARE_IMAGE],
    },
  };
}
