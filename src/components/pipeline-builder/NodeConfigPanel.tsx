"use client";

import { Trash2 } from "lucide-react";
import { getPipelineNodeDef } from "@/lib/pipelineNodes";
import NodeConfigForm from "@/lib/pipelineNodeConfigs";
import { useLocale } from "@/hooks/useLocale";
import type { AnyPipelineNodeInstance } from "./usePipelineRunner";

type NodeConfigPanelProps = {
  instance: AnyPipelineNodeInstance | null;
  onChange: (instanceId: string, config: AnyPipelineNodeInstance["config"]) => void;
  onRemove: (instanceId: string) => void;
};

/** Panel cấu hình cho node đang chọn trên PipelineCanvas — rỗng khi chưa chọn
 * node nào. */
export default function NodeConfigPanel({ instance, onChange, onRemove }: NodeConfigPanelProps) {
  const locale = useLocale();
  if (!instance) {
    return (
      <div className="flex h-full min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400 dark:border-slate-700">
        {locale === "en" ? "Select a step in the pipeline to edit its settings." : "Chọn 1 bước trong quy trình để chỉnh cấu hình."}
      </div>
    );
  }

  const def = getPipelineNodeDef(instance.defId);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111726]">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <def.icon size={16} className="shrink-0 text-primary" />
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {locale === "en" ? def.labelEn : def.label}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(instance.instanceId)}
          title={locale === "en" ? "Remove this step" : "Xóa bước này"}
          aria-label={locale === "en" ? "Remove this step" : "Xóa bước này"}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
        >
          <Trash2 size={14} />
        </button>
      </div>
      <NodeConfigForm
        defId={instance.defId}
        config={instance.config}
        onChange={(config) => onChange(instance.instanceId, config)}
      />
    </div>
  );
}
