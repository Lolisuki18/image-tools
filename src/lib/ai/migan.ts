import type { InferenceSession } from "onnxruntime-web";

const MODEL_URL = "/models/migan.onnx";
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

export type MiganResult = { data: Uint8Array; width: number; height: number };

export async function runMiganInpaint(
  imageChw: Uint8Array,
  maskData: Uint8Array,
  width: number,
  height: number
): Promise<MiganResult> {
  const ort = await import("onnxruntime-web/wasm");
  const session = await getSession();

  const imageTensor = new ort.Tensor("uint8", imageChw, [1, 3, height, width]);
  const maskTensor = new ort.Tensor("uint8", maskData, [1, 1, height, width]);

  const outputs = await session.run({ image: imageTensor, mask: maskTensor });
  const result = outputs.result;

  return {
    data: result.data as Uint8Array,
    width: result.dims[3],
    height: result.dims[2],
  };
}
