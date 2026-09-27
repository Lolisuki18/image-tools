import { Loader2, PackageCheck } from "lucide-react";

type PipProgressViewProps = {
  total: number;
  done: number;
  processing: boolean;
  itemLabel?: string;
};

/** Nội dung rút gọn hiển thị bên trong cửa sổ Picture-in-Picture (Phase
 * 15.3) — render qua `createPortal` vào document của cửa sổ PiP, tách biệt
 * hoàn toàn với `FloatingQueuePanel` trong trang chính. */
export default function PipProgressView({
  total,
  done,
  processing,
  itemLabel = "ảnh",
}: PipProgressViewProps) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="flex h-full flex-col justify-center gap-2.5 bg-white p-4 dark:bg-slate-900">
      <div className="flex items-center gap-2">
        {processing ? (
          <Loader2 size={15} className="shrink-0 animate-spin text-primary" />
        ) : (
          <PackageCheck size={15} className="shrink-0 text-success" />
        )}
        <p className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
          {processing ? `Đang xử lý ${done}/${total} ${itemLabel}...` : `Hoàn tất ${done}/${total} ${itemLabel}`}
        </p>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-[11px] text-slate-400">{percent}%</p>
    </div>
  );
}
