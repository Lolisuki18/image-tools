"use client";

import {
  Upload,
  ArrowLeftRight,
  RotateCw,
  Download,
  FileStack,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { PdfMergeTool } from "@/components/pdf-merge/PdfMergeToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải PDF lên",
    description: "Tải lên một hoặc nhiều file PDF, mỗi trang hiện thành ảnh thu nhỏ.",
  },
  {
    icon: ArrowLeftRight,
    title: "Sắp xếp trang",
    description: "Dùng nút mũi tên trái/phải trên mỗi trang để đổi thứ tự.",
  },
  {
    icon: RotateCw,
    title: "Xoay & xóa trang",
    description: "Xoay trang bị lệch hoặc xóa (loại bỏ) trang không cần.",
  },
  {
    icon: Download,
    title: "Tải PDF đã ghép",
    description: 'Nhấn "Tải PDF đã ghép" để tải về file kết quả duy nhất.',
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your PDFs",
    description: "Upload one or more PDF files; each page shows as a thumbnail.",
  },
  {
    icon: ArrowLeftRight,
    title: "Reorder pages",
    description: "Use the left/right arrow buttons on each page to change its order.",
  },
  {
    icon: RotateCw,
    title: "Rotate & remove pages",
    description: "Rotate a misaligned page, or remove pages you don't need.",
  },
  {
    icon: Download,
    title: "Download the merged PDF",
    description: 'Click "Download merged PDF" to get your single result file.',
  },
];

const featuresVi = [
  {
    icon: FileStack,
    title: "Gộp nhiều file thành 1",
    description:
      "Ghép nhiều file PDF rời rạc (trang quét, nhiều chương tài liệu) thành một file hoàn chỉnh.",
  },
  {
    icon: Trash2,
    title: "Sắp xếp, xoay, xóa trang",
    description:
      "Tùy chỉnh thứ tự, xoay trang lệch chiều, loại bỏ trang không cần trước khi tải về.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Miễn phí, xử lý trên máy bạn",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — file không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: FileStack,
    title: "Merge many files into one",
    description:
      "Combine multiple separate PDFs (scanned pages, document chapters) into one complete file.",
  },
  {
    icon: Trash2,
    title: "Reorder, rotate, remove pages",
    description:
      "Adjust the order, rotate misaligned pages, and remove pages you don't need before downloading.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Free & On Your Device",
    description:
      "Everything is processed in your browser — your files never leave your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "File PDF của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình ghép, xoay, xóa trang diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: '"Cắt trang" trong công cụ này nghĩa là gì?',
    answer:
      "Là loại bỏ hẳn trang đó ra khỏi file PDF kết quả — không phải cắt xén vùng nội dung hiển thị trên trang. Bấm icon thùng rác trên trang muốn bỏ, trang đó sẽ không xuất hiện trong file ghép cuối cùng.",
  },
  {
    question: "Tôi có thể thay đổi thứ tự các trang không?",
    answer:
      "Có, dùng 2 nút mũi tên trái/phải trên mỗi trang để di chuyển nó tới vị trí mong muốn. Công cụ cố tình không dùng kéo-thả để đảm bảo hoạt động ổn định trên mọi trình duyệt và thiết bị.",
  },
  {
    question: "Công cụ có hỗ trợ file PDF có mật khẩu không?",
    answer:
      "Chưa hỗ trợ. Nếu file PDF được bảo vệ bằng mật khẩu, công cụ sẽ báo lỗi và bỏ qua file đó — các file khác trong cùng lượt tải lên vẫn được xử lý bình thường. Hãy gỡ mật khẩu bằng công cụ Mật khẩu PDF trước khi tải lên.",
  },
  {
    question: "Có giới hạn số trang hay dung lượng file không?",
    answer:
      "Có, để đảm bảo trình duyệt xử lý mượt: tối đa 50MB mỗi file và tối đa 200 trang tổng cộng trên toàn bộ lưới. Đây là giới hạn an toàn có thể điều chỉnh trong tương lai.",
  },
];

const faqsEn = [
  {
    question: "Is my PDF file uploaded to any server?",
    answer:
      "No. The entire merging, rotating, and page-removal process happens right in your browser (client-side). Your file is never sent to any server, including this site's own.",
  },
  {
    question: 'What does "remove a page" mean in this tool?',
    answer:
      "It removes that page entirely from the resulting PDF — it does not crop the visible content on the page. Click the trash icon on the page you want to drop, and it won't appear in the final merged file.",
  },
  {
    question: "Can I reorder the pages?",
    answer:
      "Yes, use the left/right arrow buttons on each page to move it to the position you want. The tool intentionally avoids drag-and-drop to stay reliable across every browser and device.",
  },
  {
    question: "Does it support password-protected PDFs?",
    answer:
      "Not yet. If a PDF is password-protected, the tool will show an error and skip that file — other files in the same batch are still processed normally. Please remove the password before uploading.",
  },
  {
    question: "Is there a limit on page count or file size?",
    answer:
      "Yes, to keep the browser running smoothly: up to 50MB per file and up to 200 total pages across the whole grid. This is a safety limit that may be adjusted in the future.",
  },
];

const copy: ToolPageCopy = {
  heroLine1: { vi: "Ghép PDF online miễn phí —", en: "Free Online PDF Merger —" },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tải lên một hoặc nhiều file PDF, sắp xếp lại, xoay và xóa trang không cần, rồi tải về một file PDF duy nhất. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Upload one or more PDF files, reorder, rotate, and remove pages you don't need, then download a single merged PDF. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ ghép PDF này dùng để làm gì?",
    en: "What is this PDF merger tool for?",
  },
  steps: { vi: stepsVi, en: stepsEn },
  features: { vi: featuresVi, en: featuresEn },
  faqs: { vi: faqsVi, en: faqsEn },
};

export default function PdfMergePageContent() {
  return (
    <ToolPageShell slug="merge-pdf" copy={copy}>
      <PdfMergeTool />
    </ToolPageShell>
  );
}
