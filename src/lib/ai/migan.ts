import { runOnnx } from "./onnxClient";

const MODEL_URL = "/models/migan.onnx";

export type MiganResult = { data: Uint8Array; width: number; height: number };

export async function runMiganInpaint(
  imageChw: Uint8Array,
  maskData: Uint8Array,
  width: number,
  height: number
): Promise<MiganResult> {
  const output = await runOnnx({
    modelUrl: MODEL_URL,
    inputs: [
      { name: "image", type: "uint8", data: imageChw, dims: [1, 3, height, width] },
      { name: "mask", type: "uint8", data: maskData, dims: [1, 1, height, width] },
    ],
    outputName: "result",
  });

  return {
    data: output.data as Uint8Array,
    width: output.dims[3],
    height: output.dims[2],
  };
}
