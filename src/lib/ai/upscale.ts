import type { InferenceSession } from "onnxruntime-web";

const MODEL_URL = "/models/upscale.onnx";
const WASM_BASE_URL = "/onnx/";

let sessionPromise: Promise<InferenceSession> | null = null;

async function getSession(): Promise<InferenceSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const ort = await import("onnxruntime-web/wasm");
      ort.env.wasm.wasmPaths = `${window.location.origin}${WASM_BASE_URL}`;

      ort.env.wasm.numThreads = 1;
      return ort.InferenceSession.create(`${window.location.origin}${MODEL_URL}`);
    })();

    sessionPromise.catch(() => {
      sessionPromise = null;
    });
  }
  return sessionPromise;
}

export type UpscaleModelResult = { data: Float32Array; width: number; height: number };

export async function runUpscale(
  imageChw: Float32Array,
  width: number,
  height: number
): Promise<UpscaleModelResult> {
  const ort = await import("onnxruntime-web/wasm");
  const session = await getSession();

  const inputTensor = new ort.Tensor("float32", imageChw, [1, 3, height, width]);
  const outputs = await session.run({ input: inputTensor });
  const result = outputs.output;

  return {
    data: result.data as Float32Array,
    width: result.dims[3],
    height: result.dims[2],
  };
}
