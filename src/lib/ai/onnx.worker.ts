/// <reference lib="webworker" />
import { runOnnxOnThisThread, type OnnxOutput, type OnnxRequest } from "./onnxRunner";

export type WorkerRequest = { id: number; request: OnnxRequest };
export type WorkerResponse =
  { id: number; ok: true; output: OnnxOutput } | { id: number; ok: false; error: string };

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, request } = event.data;
  try {
    const output = await runOnnxOnThisThread(request);
    const response: WorkerResponse = { id, ok: true, output };
    // Chuyển quyền sở hữu buffer kết quả thay vì copy (ảnh upscale có thể rất lớn).
    self.postMessage(response, [output.data.buffer as ArrayBuffer]);
  } catch (error) {
    const response: WorkerResponse = {
      id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
    self.postMessage(response);
  }
};
