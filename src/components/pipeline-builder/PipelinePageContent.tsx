"use client";

import {
  Upload,
  Workflow,
  Play,
  ShieldCheck,
  Layers,
  MousePointerClick,
} from "lucide-react";
import PipelineBuilderTool from "@/components/pipeline-builder/PipelineBuilderTool";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải ảnh lên",
    description: "Chọn một hoặc nhiều ảnh — cùng một quy trình áp dụng cho tất cả.",
  },
  {
    icon: MousePointerClick,
    title: "Thêm & sắp xếp các bước",
    description:
      "Bấm để thêm bước (nén, đổi định dạng, watermark...), kéo-thả để đổi thứ tự chạy.",
  },
  {
    icon: Play,
    title: "Chạy quy trình",
    description: "Cả chuỗi chạy tự động 1 lần, kết quả cuối cùng được lưu/tải về.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload images",
    description: "Pick one or more images — the same pipeline runs on all of them.",
  },
  {
    icon: MousePointerClick,
    title: "Add & arrange steps",
    description:
      "Click to add a step (compress, convert format, watermark...), drag to reorder.",
  },
  {
    icon: Play,
    title: "Run the pipeline",
    description:
      "The whole chain runs automatically once, and the final result is saved/downloaded.",
  },
];

const featuresVi = [
  {
    icon: Layers,
    title: "Ghép nhiều bước thành 1 lần chạy",
    description:
      "Thay vì làm từng tool riêng lẻ rồi tải lên lại, ghép chuỗi bước xử lý và chạy 1 lần duy nhất.",
    color: "amber" as const,
  },
  {
    icon: Workflow,
    title: "Kéo-thả sắp xếp thứ tự",
    description:
      "Thứ tự các bước quyết định kết quả cuối — kéo-thả để sắp xếp lại bất cứ lúc nào trước khi chạy.",
  },
  {
    icon: ShieldCheck,
    title: "Miễn phí, xử lý trên máy bạn",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: Layers,
    title: "Chain steps into a single run",
    description:
      "Instead of using each tool separately and re-uploading, chain processing steps together and run them just once.",
    color: "amber" as const,
  },
  {
    icon: Workflow,
    title: "Drag & drop reordering",
    description:
      "Step order determines the final result — drag to rearrange anytime before running.",
  },
  {
    icon: ShieldCheck,
    title: "Free & On Your Device",
    description:
      "Everything is processed in your browser — your image never leaves your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Quy trình ảnh khác gì so với dùng từng tool riêng lẻ?",
    answer:
      "Thay vì xử lý xong 1 tool rồi tải kết quả lên lại tool khác, bạn ghép các bước thành 1 chuỗi và chạy 1 lần duy nhất — kết quả của bước trước tự động trở thành đầu vào của bước sau.",
  },
  {
    question: "Có thể xử lý nhiều ảnh cùng lúc qua quy trình không?",
    answer:
      "Có. Chọn nhiều ảnh cùng lúc, quy trình chạy lần lượt từng ảnh và gói kết quả vào một file .zip. Quy trình bạn dựng cũng được nhớ trên máy này cho lần sau.",
  },
  {
    question:
      "Vì sao một số tool (Crop, Chia lưới, OCR, Ghép PDF...) không có trong danh sách bước?",
    answer:
      "Những tool đó cần thao tác trực tiếp trên ảnh (kéo khung crop, vẽ vùng chọn) hoặc cần nhiều ảnh đầu vào — không thể cấu hình chỉ bằng form đơn giản như các bước hiện có, nên chưa được đưa vào quy trình tự động ở bản này.",
  },
  {
    question: "Ảnh qua nhiều bước liên tiếp có bị giảm chất lượng không?",
    answer:
      "Có thể — mỗi bước như nén, đổi định dạng, watermark đều mã hóa lại ảnh, nên chuỗi càng dài càng cộng dồn hao hụt chất lượng nhẹ. Nếu muốn giữ chất lượng tối đa, hãy sắp xếp bước nén ở cuối cùng.",
  },
  {
    question: "Kết quả cuối cùng được lưu ở đâu?",
    answer:
      "Nếu bạn đã kết nối thư mục lưu (biểu tượng thư mục trên thanh menu), file được ghi thẳng vào thư mục đó. Nếu chưa, file sẽ tải xuống theo cách thông thường của trình duyệt.",
  },
];

const faqsEn = [
  {
    question: "How is this different from using each tool separately?",
    answer:
      "Instead of processing with one tool then re-uploading the result to another, you chain the steps together and run them once — each step's output automatically becomes the next step's input.",
  },
  {
    question: "Can it process multiple images at once?",
    answer:
      "Yes. Pick several images at once; the pipeline runs on each one and packs the results into a .zip file. Your pipeline is also remembered on this device for next time.",
  },
  {
    question:
      "Why aren't some tools (Crop, Grid Splitter, OCR, Merge PDF...) in the step list?",
    answer:
      "Those tools need direct interaction on the image (dragging a crop frame, drawing a selection) or multiple input images — they can't be configured with a simple form like the current steps, so they aren't part of this automated pipeline yet.",
  },
  {
    question: "Does the image lose quality through multiple steps?",
    answer:
      "It can — steps like compress, convert, and watermark all re-encode the image, so a longer chain accumulates a little quality loss. To keep maximum quality, put the compress step last.",
  },
  {
    question: "Where is the final result saved?",
    answer:
      "If you've connected a save folder (the folder icon in the menu bar), the file is written directly there. Otherwise, it downloads the usual way through your browser.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: { vi: "Quy trình ảnh —", en: "Image Pipeline Builder —" },
  heroLine2: { vi: "ghép nhiều bước, chạy 1 lần", en: "Chain Steps, Run Once" },
  subtitle: {
    vi: "Kéo-thả sắp xếp chuỗi bước xử lý (nén, đổi định dạng, watermark, che mờ...) và chạy tự động toàn bộ chỉ với 1 lần bấm — xử lý hoàn toàn trên trình duyệt.",
    en: "Drag and drop to arrange a chain of processing steps (compress, convert format, watermark, blur...) and run the whole thing automatically with one click — processed entirely in your browser.",
  },
  aboutHeading: {
    vi: "Quy trình ảnh dùng để làm gì?",
    en: "What is the Image Pipeline Builder for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function PipelinePageContent() {
  return (
    <ToolPageShell slug="image-pipeline-builder" copy={copy}>
      <PipelineBuilderTool />
    </ToolPageShell>
  );
}
