"use client";

import {
  Upload,
  SlidersHorizontal,
  Download,
  ShieldCheck,
  ScanSearch,
  FileCheck,
} from "lucide-react";
import { RemoveBlankPagesTool } from "@/components/remove-blank-pages/RemoveBlankPagesToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const copy: ToolPageCopy = {
  heroLine1: {
    vi: "Xóa trang trống PDF online —",
    en: "Remove Blank PDF Pages Online —",
  },
  heroLine2: { vi: "xử lý ngay trên trình duyệt", en: "Processed Right in Your Browser" },
  subtitle: {
    vi: "Tự động tìm và loại bỏ các trang trắng trong file PDF scan hoặc xuất từ phần mềm. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị của bạn.",
    en: "Automatically find and drop blank pages from scanned or exported PDFs. Processed entirely in your browser — your files never leave your device.",
  },
  aboutHeading: {
    vi: "Công cụ xóa trang trống này dùng để làm gì?",
    en: "What is this blank-page remover for?",
  },
  steps: {
    vi: [
      {
        icon: Upload,
        title: "Tải PDF lên",
        description: "Chọn file PDF cần dọn (tối đa 100 MB).",
      },
      {
        icon: SlidersHorizontal,
        title: "Kiểm tra trang bị đánh dấu",
        description:
          "Trang viền đỏ sẽ bị xóa. Chỉnh độ nhạy hoặc bấm vào từng trang để đổi ý.",
      },
      {
        icon: Download,
        title: "Tải file đã dọn",
        description:
          "Nhận PDF mới không còn các trang trống, chữ và liên kết giữ nguyên.",
      },
    ],
    en: [
      {
        icon: Upload,
        title: "Upload your PDF",
        description: "Pick the PDF to clean up (up to 100 MB).",
      },
      {
        icon: SlidersHorizontal,
        title: "Review the marked pages",
        description:
          "Pages with a red border will be removed. Adjust the sensitivity or click pages to change your mind.",
      },
      {
        icon: Download,
        title: "Download the cleaned file",
        description: "Get a new PDF without the blank pages; text and links stay intact.",
      },
    ],
  },
  features: {
    vi: [
      {
        icon: ScanSearch,
        title: "Tự động phát hiện",
        description: "Đo lượng mực trên từng trang, chịu được nhiễu của bản scan.",
      },
      {
        icon: FileCheck,
        title: "Giữ nguyên nội dung",
        description: "Chỉ bỏ trang, không vẽ lại — chữ vẫn chọn và tìm kiếm được.",
        color: "amber" as const,
      },
      {
        icon: ShieldCheck,
        title: "Miễn phí, xử lý trên máy bạn",
        description: "Mọi bước chạy trên trình duyệt — file không rời khỏi thiết bị.",
        color: "emerald" as const,
      },
    ],
    en: [
      {
        icon: ScanSearch,
        title: "Automatic detection",
        description: "Measures the ink on each page and tolerates scan noise.",
      },
      {
        icon: FileCheck,
        title: "Content untouched",
        description: "Pages are only dropped, never redrawn — text stays selectable.",
        color: "amber" as const,
      },
      {
        icon: ShieldCheck,
        title: "Free & On Your Device",
        description: "Everything runs in your browser — files never leave your device.",
        color: "emerald" as const,
      },
    ],
  },
  faqs: {
    vi: [
      {
        question: "File PDF của tôi có được tải lên máy chủ không?",
        answer:
          "Không. Việc phân tích và xóa trang diễn ra hoàn toàn trên trình duyệt của bạn, file không được gửi đi đâu cả.",
      },
      {
        question: "Công cụ nhận biết trang trống bằng cách nào?",
        answer:
          "Mỗi trang được vẽ thu nhỏ rồi đếm tỉ lệ điểm ảnh tối hơn nền trắng. Nếu tỉ lệ đó dưới ngưỡng của độ nhạy bạn chọn thì trang được coi là trống. Mức 'Rộng' phù hợp bản scan nhiễu nhưng có thể đánh dấu nhầm trang chỉ có vài chữ ngắn — hãy xem lại các trang viền đỏ trước khi tải.",
      },
      {
        question: "Trang chỉ có số trang hoặc chân trang có bị coi là trống không?",
        answer:
          "Ở mức 'Nghiêm' và 'Cân bằng', trang có số trang/chân trang thường vẫn được giữ vì lượng mực vượt ngưỡng. Nếu bạn muốn xóa cả những trang đó, hãy bấm vào trang để đánh dấu xóa thủ công.",
      },
      {
        question: "Có hỗ trợ PDF có mật khẩu không?",
        answer:
          "Chưa. Hãy gỡ mật khẩu trước khi tải lên, công cụ sẽ báo lỗi nếu file được mã hóa.",
      },
    ],
    en: [
      {
        question: "Is my PDF uploaded to a server?",
        answer:
          "No. Analysis and page removal happen entirely in your browser; the file is never sent anywhere.",
      },
      {
        question: "How does it recognize a blank page?",
        answer:
          "Each page is rendered small and the share of pixels darker than white is counted. If it's below the threshold for the sensitivity you chose, the page counts as blank. 'Loose' suits noisy scans but may flag a page with only a few short words — review the red-bordered pages before downloading.",
      },
      {
        question: "Does a page with only a page number or footer count as blank?",
        answer:
          "At 'Strict' and 'Balanced', such pages are usually kept because their ink exceeds the threshold. To remove them too, click the page to mark it manually.",
      },
      {
        question: "Are password-protected PDFs supported?",
        answer:
          "Not yet. Remove the password first; the tool shows an error for encrypted files.",
      },
    ],
  },
};

export default function RemoveBlankPagesPageContent() {
  return (
    <ToolPageShell slug="remove-blank-pdf-pages" copy={copy}>
      <RemoveBlankPagesTool />
    </ToolPageShell>
  );
}
