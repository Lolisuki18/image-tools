import type { InferenceSession } from "onnxruntime-web";

// Đã xác nhận bằng thực nghiệm (không đoán từ tài liệu HF, vốn không mô tả
// chi tiết) — chạy thử model qua Node với nhiều shape/dtype khác nhau:
// - input "image": uint8, layout CHW [1,3,H,W], RGB, H/W bất kỳ (không cần
//   chia hết cho 8/16 như nhiều model inpainting khác — model "pipeline" này
//   tự lo phần pad/resize nội bộ).
// - input "mask": uint8, [1,1,H,W] — 255 = GIỮ NGUYÊN, 0 = vùng cần vẽ lại
//   (đảo chiều so với quy ước "255=vùng chọn" quen thuộc — xem imageInpaint.ts
//   nơi mask từ rects người dùng chọn được đảo bit trước khi truyền vào đây).
// - output "result": uint8, CHW [1,3,H,W], RGB — cùng kích thước ảnh vào.
const MODEL_URL = "/models/migan.onnx";
const WASM_BASE_URL = "/onnx/";

let sessionPromise: Promise<InferenceSession> | null = null;

async function getSession(): Promise<InferenceSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const ort = await import("onnxruntime-web/wasm");
      ort.env.wasm.wasmPaths = `${window.location.origin}${WASM_BASE_URL}`;
      // Chạy đa luồng cần SharedArrayBuffer, vốn đòi hỏi header
      // Cross-Origin-Opener-Policy/Embedder-Policy mà site hiện chưa cấu
      // hình (next.config.ts) — ép về 1 luồng để tránh lỗi khởi tạo session
      // trên trình duyệt không đủ điều kiện cross-origin-isolated, đổi lấy
      // tốc độ chậm hơn 1 chút thay vì crash.
      ort.env.wasm.numThreads = 1;
      return ort.InferenceSession.create(`${window.location.origin}${MODEL_URL}`);
    })();
    // Nếu tải model/WASM thất bại (vd. mạng chập chờn), đừng giữ mãi promise
    // đã reject — reset về null để lần gọi kế tiếp (vd. bấm "Xóa bằng AI"
    // lần nữa) được thử tải lại thay vì luôn nhận lại lỗi cũ đã cache.
    sessionPromise.catch(() => {
      sessionPromise = null;
    });
  }
  return sessionPromise;
}

export type MiganResult = { data: Uint8Array; width: number; height: number };

/** Chạy inference MI-GAN — nhận ảnh (uint8 CHW RGB) + mask (uint8, 255=xóa),
 * trả về ảnh đã inpaint cùng kích thước. Không tự resize/pad — caller lo
 * phần tiền xử lý (xem imageInpaint.ts) để giữ hàm này thuần túy 1 lời gọi
 * model. */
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

  return { data: result.data as Uint8Array, width: result.dims[3], height: result.dims[2] };
}
