import { runOnnx } from "./onnxClient";

const MODEL_URL = "/models/upscale.onnx";

export type UpscaleModelResult = { data: Float32Array; width: number; height: number };

export async function runUpscale(
  imageChw: Float32Array,
  width: number,
  height: number
): Promise<UpscaleModelResult> {
  const output = await runOnnx({
    modelUrl: MODEL_URL,
    inputs: [
      { name: "input", type: "float32", data: imageChw, dims: [1, 3, height, width] },
    ],
    outputName: "output",
  });

  return {
    data: output.data as Float32Array,
    width: output.dims[3],
    height: output.dims[2],
  };
}
