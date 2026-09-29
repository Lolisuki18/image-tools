import type { InferenceSession } from "onnxruntime-web";

// Xác nhận bằng thực nghiệm (script Node độc lập chạy qua onnxruntime-web
// dùng ảnh gradient tổng hợp để kiểm tra output phản ánh đúng nội dung ảnh,
// không phải nhiễu ngẫu nhiên) — không đoán theo tài liệu Hugging Face:
// - input "input": float32, CHW [1,3,H,W], RGB, giá trị chuẩn hoá về [0,1]
//   (không phải [0,255] như uint8 image thường gặp). H/W bất kỳ, không cần
//   chia hết cho số nào (đã thử 16x12, 128, 256, 400).
// - output "output": float32, CHW [1,3,4H,4W], RGB, giá trị [0,1] — phóng to
//   ĐÚNG 4 lần cả 2 chiều, không có tham số scale khác.
const MODEL_URL = "/models/upscale.onnx";
const WASM_BASE_URL = "/onnx/";

let sessionPromise: Promise<InferenceSession> | null = null;

async function getSession(): Promise<InferenceSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const ort = await import("onnxruntime-web/wasm");
      ort.env.wasm.wasmPaths = `${window.location.origin}${WASM_BASE_URL}`;
      // Cùng lý do với migan.ts — đa luồng cần header cross-origin-isolated
      // mà site chưa cấu hình, ép về 1 luồng để tránh lỗi khởi tạo.
      ort.env.wasm.numThreads = 1;
      return ort.InferenceSession.create(`${window.location.origin}${MODEL_URL}`);
    })();
    // Cùng lý do với migan.ts — reset cache khi tải thất bại để lần gọi kế
    // tiếp được thử lại thay vì luôn nhận lại lỗi cũ.
    sessionPromise.catch(() => {
      sessionPromise = null;
    });
  }
  return sessionPromise;
}

export type UpscaleModelResult = { data: Float32Array; width: number; height: number };

/** Chạy inference Real-ESRGAN (realesr-general-x4v3) — nhận ảnh float32 CHW
 * RGB chuẩn hoá [0,1], trả về ảnh đã phóng to 4 lần cùng định dạng. Không tự
 * resize/cap kích thước đầu vào — caller lo phần đó (xem imageUpscale.ts) để
 * giữ hàm này thuần túy 1 lời gọi model. */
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

  return { data: result.data as Float32Array, width: result.dims[3], height: result.dims[2] };
}
