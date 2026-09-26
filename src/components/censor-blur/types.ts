/** Tọa độ theo hệ pixel nội bộ của canvas preview (previewSize), có id để
 * xoá/định danh từng khung — KHÁC với CensorRectPx (px tự nhiên) trong
 * src/lib/imageEffects.ts, vốn chỉ dùng ở bước export. */
export type RectPx = { id: string; x: number; y: number; width: number; height: number };
