import type { ReactNode } from "react";

/**
 * Nhóm nút hành động chính (tải về, xuất file). Trên điện thoại dính ở đáy màn hình để
 * không phải cuộn xuống cuối danh sách dài mới thấy nút; từ màn hình ≥ sm thì nằm bình thường.
 */
export default function StickyActions({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`sticky bottom-3 z-20 rounded-2xl max-sm:border max-sm:border-slate-200 max-sm:bg-white/90 max-sm:p-2 max-sm:shadow-lg max-sm:backdrop-blur-md max-sm:dark:border-slate-700 max-sm:dark:bg-slate-900/90 sm:static ${className}`}
    >
      {children}
    </div>
  );
}
