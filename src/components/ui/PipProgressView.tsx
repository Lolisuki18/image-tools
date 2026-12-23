import { Loader2, PackageCheck } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type PipProgressViewProps = {
  total: number;
  done: number;
  processing: boolean;
  itemLabel?: string;
};

export default function PipProgressView({
  total,
  done,
  processing,
  itemLabel = "ảnh",
}: PipProgressViewProps) {
  const isEn = useLocale() === "en";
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
          {processing
            ? `${isEn ? "Processing" : "Đang xử lý"} ${done}/${total} ${itemLabel}...`
            : `${isEn ? "Done" : "Hoàn tất"} ${done}/${total} ${itemLabel}`}
        </p>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-[11px] text-slate-500">{percent}%</p>
    </div>
  );
}
