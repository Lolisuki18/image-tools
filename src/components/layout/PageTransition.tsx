"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Đã thử React <ViewTransition> (native View Transitions API) trước — build/
 * type-check sạch nhưng kiểm chứng thực tế bằng document.getAnimations() cho
 * thấy KHÔNG animation nào thực sự chạy khi điều hướng trong môi trường này
 * (rất có thể do Turbopack dev server + bản React canary cụ thể chưa wire đủ
 * cho App Router ở version hiện tại). Thay bằng kỹ thuật đơn giản, tương
 * thích mọi phiên bản: đổi `key` theo pathname để buộc React remount phần
 * nội dung mỗi lần điều hướng, kích hoạt lại animation CSS `animate-fade-slide-up`
 * (đã có sẵn từ Phase 1) trên nội dung trang mới. */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="animate-fade-slide-up">
      {children}
    </div>
  );
}
