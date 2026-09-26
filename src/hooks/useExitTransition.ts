"use client";

import { useCallback, useState } from "react";

const EXIT_DURATION_MS = 220;

/** Trì hoãn việc gọi `onRemove` thật sự trong `EXIT_DURATION_MS` để CSS
 * transition (class "is-exiting", xem globals.css .list-item-exit/.grid-item-exit)
 * kịp chạy trước khi phần tử biến mất khỏi mảng dữ liệu — tránh xóa đột ngột.
 * Chỉ đổi state cục bộ của chính component gọi hook này, không đụng tới hook
 * quản lý danh sách (useImageCompressor...), nên áp dụng được ở bất kỳ item
 * nào mà không cần sửa business logic. */
export function useExitTransition(onRemove: () => void) {
  const [exiting, setExiting] = useState(false);

  const requestRemove = useCallback(() => {
    setExiting(true);
    setTimeout(onRemove, EXIT_DURATION_MS);
  }, [onRemove]);

  return { exiting, requestRemove };
}
