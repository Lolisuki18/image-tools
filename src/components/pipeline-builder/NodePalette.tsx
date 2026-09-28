"use client";

import { PIPELINE_NODES, type PipelineNodeId } from "@/lib/pipelineNodes";
import { useLocale } from "@/hooks/useLocale";

type NodePaletteProps = {
  onAdd: (defId: PipelineNodeId) => void;
};

/** Danh sách các loại node có thể thêm vào Quy trình ảnh — bấm để nối tiếp
 * vào cuối chuỗi hiện tại (xem PipelineCanvas cho cách sắp xếp lại thứ tự). */
export default function NodePalette({ onAdd }: NodePaletteProps) {
  const locale = useLocale();
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111726]">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {locale === "en" ? "Add a step" : "Thêm bước xử lý"}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
        {PIPELINE_NODES.map((def) => (
          <button
            key={def.id}
            type="button"
            onClick={() => onAdd(def.id)}
            title={locale === "en" ? def.descriptionEn : def.description}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:border-primary/40 hover:bg-primary-light/50 hover:text-primary dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
          >
            <def.icon size={16} className="shrink-0 text-slate-400" />
            <span className="truncate">{locale === "en" ? def.labelEn : def.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
