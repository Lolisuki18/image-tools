"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, CheckCircle2, CircleAlert, Loader2, GripVertical } from "lucide-react";
import { getPipelineNodeDef } from "@/lib/pipelineNodes";
import { useLocale } from "@/hooks/useLocale";
import type { AnyPipelineNodeInstance, PipelineNodeStatus } from "./usePipelineRunner";

type PipelineCanvasProps = {
  order: AnyPipelineNodeInstance[];
  selectedId: string | null;
  statuses: Record<string, PipelineNodeStatus>;
  onSelect: (instanceId: string) => void;
  onReorder: (newOrder: AnyPipelineNodeInstance[]) => void;
};

const STATUS_ICON: Record<PipelineNodeStatus, ReactNode> = {
  idle: null,
  running: <Loader2 size={15} className="animate-spin text-primary" />,
  done: <CheckCircle2 size={15} className="text-success" />,
  error: <CircleAlert size={15} className="text-red-500" />,
};

/** Canvas quy trình tự viết (không thư viện ngoài) — vì chuỗi luôn tuyến
 * tính, "kết nối" giữa các node chỉ là thứ tự trong mảng `order`, thể hiện
 * bằng 1 mũi tên nối giữa 2 card liên tiếp. Sắp xếp lại bằng kéo-thả HTML5
 * Drag & Drop (đơn giản, không cần tính toán tọa độ port-to-port). */
export default function PipelineCanvas({ order, selectedId, statuses, onSelect, onReorder }: PipelineCanvasProps) {
  const locale = useLocale();
  const [draggedId, setDraggedId] = useState<string | null>(null);

  if (order.length === 0) {
    return (
      <div className="flex min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400 dark:border-slate-700">
        {locale === "en"
          ? "Add your first step from the list beside it."
          : "Thêm bước xử lý đầu tiên từ danh sách bên cạnh."}
      </div>
    );
  }

  function handleDrop(targetId: string) {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }
    const fromIndex = order.findIndex((n) => n.instanceId === draggedId);
    const toIndex = order.findIndex((n) => n.instanceId === targetId);
    if (fromIndex === -1 || toIndex === -1) {
      setDraggedId(null);
      return;
    }
    const next = [...order];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onReorder(next);
    setDraggedId(null);
  }

  return (
    <div className="space-y-1">
      {order.map((instance, index) => {
        const def = getPipelineNodeDef(instance.defId);
        const isSelected = instance.instanceId === selectedId;
        const status = statuses[instance.instanceId] ?? "idle";

        return (
          <div key={instance.instanceId}>
            <div
              draggable
              onDragStart={() => setDraggedId(instance.instanceId)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(instance.instanceId)}
              onClick={() => onSelect(instance.instanceId)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onSelect(instance.instanceId);
              }}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                isSelected
                  ? "border-primary bg-primary-light/60 dark:border-blue-500/50 dark:bg-blue-950/30"
                  : "border-slate-200 bg-white hover:border-primary/30 dark:border-slate-800 dark:bg-[#111726]"
              } ${draggedId === instance.instanceId ? "opacity-50" : ""}`}
            >
              <GripVertical size={14} className="shrink-0 cursor-grab text-slate-300 dark:text-slate-600" />
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {index + 1}
              </span>
              <def.icon size={16} className="shrink-0 text-primary" />
              <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                {locale === "en" ? def.labelEn : def.label}
              </p>
              {STATUS_ICON[status]}
            </div>
            {index < order.length - 1 && (
              <div className="flex justify-center py-0.5">
                <ChevronDown size={14} className="text-slate-300 dark:text-slate-600" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
