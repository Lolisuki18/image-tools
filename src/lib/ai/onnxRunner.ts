// Chạy 1 model ONNX bằng onnxruntime-web (backend WASM). Module này không đụng
// DOM nên chạy được cả trong Web Worker (onnx.worker.ts — đường chính) lẫn trên
// main thread (đường dự phòng trong onnxClient.ts khi không tạo được worker).
import type { InferenceSession } from "onnxruntime-web";

const WASM_BASE_URL = "/onnx/";

export type OnnxInput = {
  name: string;
  type: "float32" | "uint8";
  data: Float32Array | Uint8Array;
  dims: number[];
};

export type OnnxRequest = {
  /** Đường dẫn tuyệt đối trong site, vd "/models/upscale.onnx". */
  modelUrl: string;
  inputs: OnnxInput[];
  outputName: string;
};

export type OnnxOutput = {
  data: Float32Array | Uint8Array;
  dims: number[];
};

const sessions = new Map<string, Promise<InferenceSession>>();

function getSession(modelUrl: string): Promise<InferenceSession> {
  let session = sessions.get(modelUrl);
  if (!session) {
    session = (async () => {
      const ort = await import("onnxruntime-web/wasm");
      const origin = globalThis.location.origin;
      ort.env.wasm.wasmPaths = `${origin}${WASM_BASE_URL}`;
      ort.env.wasm.numThreads = 1;
      return ort.InferenceSession.create(`${origin}${modelUrl}`);
    })();
    sessions.set(modelUrl, session);
    // Tải model lỗi thì lần sau được thử lại thay vì kẹt vĩnh viễn.
    session.catch(() => sessions.delete(modelUrl));
  }
  return session;
}

export async function runOnnxOnThisThread(request: OnnxRequest): Promise<OnnxOutput> {
  const ort = await import("onnxruntime-web/wasm");
  const session = await getSession(request.modelUrl);

  const feeds: Record<string, InstanceType<typeof ort.Tensor>> = {};
  for (const input of request.inputs) {
    feeds[input.name] = new ort.Tensor(input.type, input.data, input.dims);
  }

  const outputs = await session.run(feeds);
  const result = outputs[request.outputName];
  return {
    data: result.data as Float32Array | Uint8Array,
    dims: [...result.dims],
  };
}
