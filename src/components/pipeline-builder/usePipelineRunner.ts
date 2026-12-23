"use client";

import { useCallback, useState } from "react";
import JSZip from "jszip";
import { uniqueName } from "@/lib/async";
import {
  getPipelineNodeDef,
  guessOutputExtension,
  type PipelineNodeId,
  type PipelineNodeConfigMap,
} from "@/lib/pipelineNodes";
import { saveBlob } from "@/lib/saveBlob";
import { useLocale, type Locale } from "@/hooks/useLocale";

export type PipelineNodeInstance<Id extends PipelineNodeId = PipelineNodeId> = {
  instanceId: string;
  defId: Id;
  config: PipelineNodeConfigMap[Id];
};

export type AnyPipelineNodeInstance = {
  [Id in PipelineNodeId]: PipelineNodeInstance<Id>;
}[PipelineNodeId];

export type PipelineNodeStatus = "idle" | "running" | "done" | "error";

export function usePipelineRunner() {
  const locale = useLocale();
  const [statuses, setStatuses] = useState<Record<string, PipelineNodeStatus>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [processed, setProcessed] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runOne = useCallback(
    async (sourceFile: File, order: AnyPipelineNodeInstance[]) => {
      setStatuses(
        Object.fromEntries(
          order.map((instance) => [instance.instanceId, "idle" as const])
        )
      );
      let currentFile = sourceFile;
      for (const instance of order) {
        setStatuses((prev) => ({ ...prev, [instance.instanceId]: "running" }));
        try {
          const def = getPipelineNodeDef(instance.defId, locale);
          const runFn = def.run as (
            file: File,
            config: unknown,
            locale?: Locale
          ) => Promise<Blob>;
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
      return currentFile;
    },
    [locale]
  );

  const run = useCallback(
    async (sourceFiles: File[], order: AnyPipelineNodeInstance[]) => {
      setIsRunning(true);
      setErrorMessage(null);
      setProcessed(0);

      const usedNames = new Set<string>();
      const results: { name: string; file: File }[] = [];
      const failures: string[] = [];
      try {
        for (const sourceFile of sourceFiles) {
          // Một ảnh lỗi không làm mất kết quả của các ảnh còn lại.
          try {
            const file = await runOne(sourceFile, order);
            const base = sourceFile.name.replace(/\.[^/.]+$/, "");
            const name = `${base}-processed.${guessOutputExtension(file)}`;
            results.push({ name: uniqueName(name, usedNames), file });
          } catch (err) {
            const reason =
              err instanceof Error
                ? err.message
                : locale === "en"
                  ? "An error occurred while running the pipeline"
                  : "Có lỗi xảy ra khi chạy quy trình";
            failures.push(
              sourceFiles.length > 1 ? `${sourceFile.name}: ${reason}` : reason
            );
          }
          setProcessed((count) => count + 1);
        }

        if (results.length === 1) {
          await saveBlob(results[0].file, results[0].name);
        } else if (results.length > 1) {
          const zip = new JSZip();
          for (const { name, file } of results) zip.file(name, file);
          await saveBlob(await zip.generateAsync({ type: "blob" }), "image-pipeline.zip");
        }
      } catch (err) {
        failures.push(err instanceof Error ? err.message : String(err));
      } finally {
        if (failures.length > 0) setErrorMessage(failures.join("\n"));
        setIsRunning(false);
      }
    },
    [locale, runOne]
  );

  return { run, statuses, isRunning, processed, errorMessage };
}
