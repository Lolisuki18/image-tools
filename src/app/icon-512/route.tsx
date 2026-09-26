import { renderAppIcon } from "@/lib/appIcon";

export const runtime = "nodejs";

// Route riêng (không dùng file convention "icon") để có URL ổn định
// ("/icon-512") tham chiếu trong manifest.ts — file convention "icon" chỉ
// phục vụ tự động sinh thẻ <link rel="icon"> cho favicon, không cho phép
// kiểm soát URL public để trỏ tới từ danh sách icons của PWA manifest.
export function GET() {
  return renderAppIcon(512);
}
