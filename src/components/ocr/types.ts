export type OcrStatus = "idle" | "loading-model" | "recognizing" | "done" | "error";

// "vie+eng" đặt tiếng Việt trước vì Tesseract ưu tiên độ chính xác cho ngôn
// ngữ đứng trước trong chuỗi, và đây là site tiếng Việt.
export type OcrLang = "vie" | "eng" | "vie+eng";
