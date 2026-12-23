"use client";

import { useEffect, useState } from "react";
import { Play, RefreshCw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { getPipelineNodeDef, type PipelineNodeId } from "@/lib/pipelineNodes";
import { createId } from "@/lib/async";
import { formatBytes } from "@/lib/format";
import {
  loadPipeline,
  PIPELINE_PRESETS,
  savePipeline,
  toInstances,
} from "./pipelineStorage";
import PipelineCanvas from "./PipelineCanvas";
import NodePalette from "./NodePalette";
import NodeConfigPanel from "./NodeConfigPanel";
import { usePipelineRunner, type AnyPipelineNodeInstance } from "./usePipelineRunner";
import { useLocale } from "@/hooks/useLocale";

export default function PipelineBuilderTool() {
  const locale = useLocale();
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [order, setOrder] = useState<AnyPipelineNodeInstance[]>(() =>
    typeof window === "undefined" ? [] : loadPipeline()
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { run, statuses, isRunning, processed, errorMessage } = usePipelineRunner();

  // Revoke URL cuối cùng khi đổi ảnh / rời trang. Cleanup gắn với `previewUrl` để
  // thấy đúng giá trị hiện tại (bản cũ chỉ capture giá trị lúc mount = null → rò rỉ).
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Nhớ quy trình đang dựng để lần sau mở lại không phải làm từ đầu.
  useEffect(() => savePipeline(order), [order]);

  function handleSelectFiles(selected: File[]) {
    const file = selected[0];
    if (!file) return;
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setFiles(selected);
  }

  const selectedInstance = order.find((n) => n.instanceId === selectedId) ?? null;

  function handleAddNode(defId: PipelineNodeId) {
    const def = getPipelineNodeDef(defId);
    const instance: AnyPipelineNodeInstance = {
      instanceId: createId(),
      defId: def.id,
      config: def.defaultConfig,
    } as AnyPipelineNodeInstance;
    setOrder((prev) => [...prev, instance]);
    setSelectedId(instance.instanceId);
  }

  function handleChangeConfig(
    instanceId: string,
    config: AnyPipelineNodeInstance["config"]
  ) {
    setOrder((prev) =>
      prev.map((n) =>
        n.instanceId === instanceId ? ({ ...n, config } as AnyPipelineNodeInstance) : n
      )
    );
  }

  function handleRemoveNode(instanceId: string) {
    setOrder((prev) => prev.filter((n) => n.instanceId !== instanceId));
    setSelectedId((prev) => (prev === instanceId ? null : prev));
  }

  function handleReset() {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setFiles([]);
  }

  function handleReplaceOrder(next: AnyPipelineNodeInstance[]) {
    setOrder(next);
    setSelectedId(null);
  }

  if (files.length === 0) {
    return <UploadZone onFilesSelected={handleSelectFiles} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111726]">
        {previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg object-cover"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
            {files.length === 1
              ? files[0].name
              : locale === "en"
                ? `${files.length} images`
                : `${files.length} ảnh`}
          </p>
          <p className="text-xs text-slate-400">
            {formatBytes(files.reduce((sum, file) => sum + file.size, 0))}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={isRunning}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RefreshCw size={12} />
          {locale === "en" ? "Change image" : "Đổi ảnh khác"}
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {locale === "en" ? "Templates:" : "Mẫu sẵn:"}
            </span>
            {PIPELINE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={isRunning}
                onClick={() => handleReplaceOrder(toInstances(preset.steps))}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-primary/40 hover:text-primary disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {preset.label[locale]}
              </button>
            ))}
            {order.length > 0 && (
              <button
                type="button"
                disabled={isRunning}
                onClick={() => handleReplaceOrder([])}
                className="ml-auto text-xs font-semibold text-slate-500 hover:text-red-600 disabled:opacity-50 dark:text-slate-400"
              >
                {locale === "en" ? "Clear steps" : "Xóa hết bước"}
              </button>
            )}
          </div>

          <PipelineCanvas
            order={order}
            selectedId={selectedId}
            statuses={statuses}
            onSelect={setSelectedId}
            onReorder={setOrder}
          />

          <button
            type="button"
            onClick={() => run(files, order)}
            disabled={order.length === 0 || isRunning}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play size={16} />
            {isRunning
              ? locale === "en"
                ? `Running pipeline… (${processed}/${files.length})`
                : `Đang chạy quy trình… (${processed}/${files.length})`
              : locale === "en"
                ? "Run pipeline"
                : "Chạy quy trình"}
          </button>

          {errorMessage && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              <span className="whitespace-pre-line">{errorMessage}</span>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <NodePalette onAdd={handleAddNode} />
          <NodeConfigPanel
            instance={selectedInstance}
            onChange={handleChangeConfig}
            onRemove={handleRemoveNode}
          />
        </div>
      </div>
    </div>
  );
}
