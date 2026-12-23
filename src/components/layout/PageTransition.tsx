"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Trang mở đầu hiện ngay: hiệu ứng mờ dần làm trễ nội dung chính (LCP) trên máy yếu.
  const [firstPath] = useState(pathname);
  return (
    <div
      key={pathname}
      className={pathname === firstPath ? undefined : "animate-page-enter"}
    >
      {children}
    </div>
  );
}
