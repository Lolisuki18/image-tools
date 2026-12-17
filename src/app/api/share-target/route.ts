// Dự phòng cho Web Share Target (xem manifest.ts và public/sw.js). Bình thường
// service worker chặn POST này ngay trên trình duyệt, lưu file vào IndexedDB rồi
// chuyển về "/?shared=1" — request không bao giờ tới server. Route này chỉ chạy
// khi service worker chưa active (lần mở đầu tiên) hoặc đã bị gỡ: thay vì 404/405,
// đưa người dùng về trang chủ (file chia sẻ lần này sẽ không được nhận).
function redirectHome() {
  return new Response(null, { status: 303, headers: { Location: "/" } });
}

export function POST() {
  return redirectHome();
}

export function GET() {
  return redirectHome();
}
