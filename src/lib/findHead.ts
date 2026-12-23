import { closeDrawable, getDrawableSize, loadDrawable } from "./imageLoader";
import type { HeadArea } from "./idPhoto";

const MODEL_URL = "/vendor/face";
const MAX_DIMENSION = 800;
// Mắt nằm gần giữa chiều cao đầu; cộng thêm một chút cho phần tóc.
const HEAD_TO_CHIN_EYE_RATIO = 2.15;

type FaceApi = typeof import("@vladmandic/face-api");
let loading: Promise<FaceApi> | null = null;

function loadFaceApi() {
  loading ??= (async () => {
    const faceapi = await import("@vladmandic/face-api");
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
    ]);
    return faceapi;
  })();
  // Tải lỗi thì lần sau được thử lại.
  loading.catch(() => (loading = null));
  return loading;
}

/** Vị trí đầu của khuôn mặt rõ nhất trong ảnh; `head` là null khi không thấy mặt. */
export async function findHead(file: File) {
  const [faceapi, drawable] = await Promise.all([loadFaceApi(), loadDrawable(file)]);
  try {
    const image = getDrawableSize(drawable);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d")!.drawImage(drawable, 0, 0, canvas.width, canvas.height);

    const face = await faceapi
      .detectSingleFace(canvas, new faceapi.TinyFaceDetectorOptions({ inputSize: 512 }))
      .withFaceLandmarks(true);
    if (!face) return { image, head: null };

    const eyes = [...face.landmarks.getLeftEye(), ...face.landmarks.getRightEye()];
    const average = (key: "x" | "y") =>
      eyes.reduce((sum, point) => sum + point[key], 0) / eyes.length;
    const chin = face.landmarks.getJawOutline()[8];
    const head: HeadArea = {
      top: (chin.y - HEAD_TO_CHIN_EYE_RATIO * (chin.y - average("y"))) / canvas.height,
      bottom: chin.y / canvas.height,
      centerX: average("x") / canvas.width,
    };
    return { image, head };
  } finally {
    closeDrawable(drawable);
  }
}
