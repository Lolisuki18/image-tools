"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Đã thử React <ViewTransition> (native View Transitions API) trước — build/
 * type-check sạch nhưng kiểm chứng thực tế bằng document.getAnimations() cho
 * thấy KHÔNG animation nào thực sự chạy khi điều hướng trong môi trường này
 * (rất có thể do Turbopack dev server + bản React canary cụ thể chưa wire đủ
 * cho App Router ở version hiện tại). Thay bằng kỹ thuật đơn giản, tương
 * thích mọi phiên bản: đổi `key` theo pathname để buộc React remount phần
 * nội dung mỗi lần điều hướng, kích hoạt lại animation CSS trên nội dung
 * trang mới. Phase 14.3: nâng cấp animation từ fade+slide phẳng sang
 * fade+scale-settle (`animate-page-enter`) để cảm giác "vật liệu hóa" rõ hơn —
 * vẫn thuần CSS, không dùng View Transitions API để tránh lặp lại rủi ro trên. */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="animate-page-enter">
      {children}
    </div>
  );
}
