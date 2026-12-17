import { runOnnxOnThisThread, type OnnxOutput, type OnnxRequest } from "./onnxRunner";
import type { WorkerRequest, WorkerResponse } from "./onnx.worker";

export type { OnnxInput, OnnxOutput, OnnxRequest } from "./onnxRunner";

// Suy luận ONNX (WASM, 1 luồng) có thể chặn UI nhiều giây — nên mặc định chạy
// trong 1 Web Worker dùng chung. Nếu không tạo được worker (trình duyệt cũ, bundler
// không hỗ trợ, bị chặn…) thì rơi về chạy trên main thread như trước đây.

type Pending = { resolve: (output: OnnxOutput) => void; reject: (error: Error) => void };

let worker: Worker | null = null;
let workerUnavailable = false;
let nextId = 1;
const pending = new Map<number, Pending>();

function failAllPending(error: Error) {
  for (const entry of pending.values()) entry.reject(error);
  pending.clear();
}

function getWorker(): Worker | null {
  if (workerUnavailable || typeof Worker === "undefined") return null;
  if (worker) return worker;
  try {
    const created = new Worker(new URL("./onnx.worker.ts", import.meta.url), {
      type: "module",
    });
    created.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const message = event.data;
      const entry = pending.get(message.id);
      if (!entry) return;
      pending.delete(message.id);
      if (message.ok) entry.resolve(message.output);
      else entry.reject(new Error(message.error));
    };
    created.onerror = () => {
      // Worker chết/không nạp được: bỏ nó và để các lần gọi sau chạy trên main thread.
      workerUnavailable = true;
      worker = null;
      created.terminate();
      failAllPending(new WorkerCrashed());
    };
    worker = created;
    return created;
  } catch {
    workerUnavailable = true;
    return null;
  }
}

class WorkerCrashed extends Error {
  constructor() {
    super("ONNX worker crashed");
  }
}

function runInWorker(target: Worker, request: OnnxRequest): Promise<OnnxOutput> {
  return new Promise<OnnxOutput>((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    const message: WorkerRequest = { id, request };
    // Chuyển ownership buffer đầu vào sang worker (không copy). runOnnx đã giữ
    // sẵn bản sao cho đường dự phòng nên việc này an toàn.
    target.postMessage(
      message,
      request.inputs.map((input) => input.data.buffer as ArrayBuffer)
    );
  });
}

export async function runOnnx(request: OnnxRequest): Promise<OnnxOutput> {
  const target = getWorker();
  if (target) {
    // Giữ bản sao để còn chạy lại trên main thread nếu worker chết (hiếm).
    const fallbackRequest: OnnxRequest = {
      ...request,
      inputs: request.inputs.map((input) => ({
        ...input,
        data: input.data.slice() as Float32Array | Uint8Array,
      })),
    };
    try {
      return await runInWorker(target, request);
    } catch (error) {
      if (!(error instanceof WorkerCrashed)) throw error;
      return runOnnxOnThisThread(fallbackRequest);
    }
  }
  return runOnnxOnThisThread(request);
}
