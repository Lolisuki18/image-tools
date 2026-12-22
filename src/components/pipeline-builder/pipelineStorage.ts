import { createId } from "@/lib/async";
import { PIPELINE_NODES } from "@/lib/pipelineNodes";
import type { AnyPipelineNodeInstance } from "./usePipelineRunner";

type Step = {
  [Id in AnyPipelineNodeInstance["defId"]]: { defId: Id; config: object };
}[AnyPipelineNodeInstance["defId"]];

const STORAGE_KEY = "picsmith-pipeline";

export const PIPELINE_PRESETS: {
  id: string;
  label: { vi: string; en: string };
  steps: Step[];
}[] = [
  {
    id: "product",
    label: { vi: "Ảnh bán hàng nền trắng", en: "Product photo, white background" },
    steps: [
      { defId: "bg-remove", config: {} },
      { defId: "resize", config: { maxDimension: 1200 } },
      { defId: "convert", config: { format: "jpeg", quality: 85 } },
    ],
  },
  {
    id: "social",
    label: { vi: "Đăng mạng xã hội", en: "Social media post" },
    steps: [
      { defId: "resize", config: { maxDimension: 1080 } },
      { defId: "watermark", config: {} },
      { defId: "compress", config: { quality: 85 } },
    ],
  },
  {
    id: "private",
    label: { vi: "Gửi ảnh nhẹ và riêng tư", en: "Light, private sharing" },
    steps: [
      { defId: "resize", config: { maxDimension: 1600 } },
      { defId: "strip-metadata", config: {} },
      { defId: "compress", config: { quality: 75 } },
    ],
  },
];

/** Bỏ bước không còn tồn tại và bù cấu hình thiếu, vì dữ liệu có thể do phiên bản cũ lưu. */
export function toInstances(steps: unknown): AnyPipelineNodeInstance[] {
  if (!Array.isArray(steps)) return [];
  return steps.flatMap((step) => {
    const def = PIPELINE_NODES.find((node) => node.id === step?.defId);
    if (!def) return [];
    return [
      {
        instanceId: createId(),
        defId: def.id,
        config: { ...def.defaultConfig, ...step.config },
      } as AnyPipelineNodeInstance,
    ];
  });
}

export function loadPipeline(): AnyPipelineNodeInstance[] {
  try {
    return toInstances(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    return [];
  }
}

export function savePipeline(order: AnyPipelineNodeInstance[]) {
  try {
    const steps = order.map(({ defId, config }) => ({
      defId,
      // File logo không lưu được vào localStorage.
      config: "logoFile" in config ? { ...config, logoFile: null } : config,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(steps));
  } catch {}
}
