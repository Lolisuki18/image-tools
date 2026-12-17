import type { Metadata } from "next";
import { resolveSiteUrl } from "./siteUrl";

export const SITE_NAME = "Picsmith";

// Canonical, sitemap và OG đều dựa vào giá trị này — xem resolveSiteUrl để biết quy tắc
// (production thiếu biến thì fail sớm, preview Vercel tự dùng URL của deployment).
export const SITE_URL = resolveSiteUrl(process.env);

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
