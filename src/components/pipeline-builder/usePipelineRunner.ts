"use client";

import { useCallback, useState } from "react";
import { getPipelineNodeDef, guessOutputExtension, type PipelineNodeId, type PipelineNodeConfigMap } from "@/lib/pipelineNodes";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale, type Locale } from "@/hooks/useLocale";

export type PipelineNodeInstance<Id extends PipelineNodeId = PipelineNodeId> = {
  instanceId: string;
  defId: Id;
  config: PipelineNodeConfigMap[Id];
};

export type AnyPipelineNodeInstance = { [Id in PipelineNodeId]: PipelineNodeInstance<Id> }[PipelineNodeId];

export type PipelineNodeStatus = "idle" | "running" | "done" | "error";

/** Chạy tuần tự chuỗi node (linear, không rẽ nhánh) — mỗi bước nhận Blob đầu
 * ra của bước trước làm File đầu vào, cuối cùng lưu qua saveBlob() (Phase
 * 14.1: tự chọn ghi thẳng thư mục đã kết nối hoặc fallback tải xuống). */
export function usePipelineRunner() {
  const locale = useLocale();
  const [statuses, setStatuses] = useState<Record<string, PipelineNodeStatus>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const run = useCallback(async (sourceFile: File, order: AnyPipelineNodeInstance[]) => {
    setIsRunning(true);
    setErrorMessage(null);
    setStatuses(Object.fromEntries(order.map((instance) => [instance.instanceId, "idle" as const])));

    let currentFile = sourceFile;
    try {
      for (const instance of order) {
        setStatuses((prev) => ({ ...prev, [instance.instanceId]: "running" }));
        try {
          const def = getPipelineNodeDef(instance.defId, locale);
          // An toàn theo thiết kế: config của mỗi instance luôn được tạo và
          // sửa đúng theo defId của chính nó (xem NodePalette/NodeConfigPanel)
          // — ép kiểu ở đây chỉ để lách giới hạn của TS khi duyệt qua 1
          // registry nhiều hình dạng config khác nhau trong 1 vòng lặp.
          const runFn = def.run as (file: File, config: unknown, locale?: Locale) => Promise<Blob>;
          const outputBlob = await runFn(currentFile, instance.config, locale);
          setStatuses((prev) => ({ ...prev, [instance.instanceId]: "done" }));
          currentFile = new File([outputBlob], currentFile.name, {
            type: outputBlob.type || currentFile.type,
          });
        } catch (err) {
          setStatuses((prev) => ({ ...prev, [instance.instanceId]: "error" }));
          throw err;
        }
      }

      const filename = `image-pipeline-${Date.now()}.${guessOutputExtension(currentFile)}`;
      await saveBlob(currentFile, filename);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : locale === "en"
            ? "An error occurred while running the pipeline"
            : "Có lỗi xảy ra khi chạy quy trình"
      );
    } finally {
      setIsRunning(false);
    }
  }, [locale]);

  return { run, statuses, isRunning, errorMessage };
}
