"use client";

import { useEffect, useState } from "react";
import { Play, RefreshCw, TriangleAlert } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { getPipelineNodeDef, type PipelineNodeId } from "@/lib/pipelineNodes";
import PipelineCanvas from "./PipelineCanvas";
import NodePalette from "./NodePalette";
import NodeConfigPanel from "./NodeConfigPanel";
import { usePipelineRunner, type AnyPipelineNodeInstance } from "./usePipelineRunner";
import { useLocale } from "@/hooks/useLocale";

function createInstanceId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Quy trình ảnh — MVP node-based pipeline builder (Phase 15.2). Chuỗi luôn
 * tuyến tính, 1 ảnh nguồn duy nhất tại 1 thời điểm — không hỗ trợ lưu nhiều
 * quy trình đặt tên hay xử lý hàng loạt ảnh, đúng phạm vi MVP đã chốt. */
export default function PipelineBuilderTool() {
  const locale = useLocale();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [order, setOrder] = useState<AnyPipelineNodeInstance[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { run, statuses, isRunning, errorMessage } = usePipelineRunner();

  // Dọn object URL còn sót lại khi component unmount hẳn (đổi ảnh/reset đã
  // tự revoke URL cũ ngay tại chỗ, xem handleSelectFile/handleReset).
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy khi unmount, không phải mỗi lần previewUrl đổi
  }, []);

  function handleSelectFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setSourceFile(file);
  }

  const selectedInstance = order.find((n) => n.instanceId === selectedId) ?? null;

  function handleAddNode(defId: PipelineNodeId) {
    const def = getPipelineNodeDef(defId);
    const instance: AnyPipelineNodeInstance = {
      instanceId: createInstanceId(),
      defId: def.id,
      config: def.defaultConfig,
    } as AnyPipelineNodeInstance;
    setOrder((prev) => [...prev, instance]);
    setSelectedId(instance.instanceId);
  }

  function handleChangeConfig(instanceId: string, config: AnyPipelineNodeInstance["config"]) {
    setOrder((prev) =>
      prev.map((n) => (n.instanceId === instanceId ? ({ ...n, config } as AnyPipelineNodeInstance) : n))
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
    setSourceFile(null);
    setOrder([]);
    setSelectedId(null);
  }

  if (!sourceFile) {
    return <UploadZone onFilesSelected={handleSelectFile} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111726]">
        {previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- ảnh nguồn từ blob URL cục bộ, không cần tối ưu next/image
          <img src={previewUrl} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{sourceFile.name}</p>
          <p className="text-xs text-slate-400">{(sourceFile.size / 1024).toFixed(0)} KB</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RefreshCw size={12} />
          {locale === "en" ? "Change image" : "Đổi ảnh khác"}
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <PipelineCanvas
            order={order}
            selectedId={selectedId}
            statuses={statuses}
            onSelect={setSelectedId}
            onReorder={setOrder}
          />

          <button
            type="button"
            onClick={() => run(sourceFile, order)}
            disabled={order.length === 0 || isRunning}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play size={16} />
            {isRunning
              ? locale === "en"
                ? "Running pipeline..."
                : "Đang chạy quy trình..."
              : locale === "en"
                ? "Run pipeline"
                : "Chạy quy trình"}
          </button>

          {errorMessage && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <NodePalette onAdd={handleAddNode} />
          <NodeConfigPanel instance={selectedInstance} onChange={handleChangeConfig} onRemove={handleRemoveNode} />
        </div>
      </div>
    </div>
  );
}
