"use client";

import {
  Upload,
  KeyRound,
  Download,
  LockKeyhole,
  LockKeyholeOpen,
  ShieldCheck,
} from "lucide-react";
import { ProtectPdfTool } from "@/components/protect-pdf/ProtectPdfToolClient";
import ToolPageShell, { type ToolPageCopy } from "@/components/tools/ToolPageShell";

const copy: ToolPageCopy = {
  heroLine1: { vi: "Đặt & gỡ mật khẩu PDF —", en: "Lock & Unlock PDFs —" },
  heroLine2: { vi: "ngay trên trình duyệt", en: "Right in Your Browser" },
  subtitle: {
    vi: "Khóa file PDF bằng mật khẩu trước khi gửi đi, hoặc bỏ mật khẩu mà bạn đã biết để khỏi phải nhập mỗi lần mở. Cả file lẫn mật khẩu đều không rời khỏi máy bạn.",
    en: "Lock a PDF with a password before sending it, or remove a password you know so you don't have to type it every time. Neither the file nor the password leaves your device.",
  },
  aboutHeading: {
    vi: "Công cụ mật khẩu PDF này dùng để làm gì?",
    en: "What is this PDF password tool for?",
  },
  steps: {
    vi: [
      {
        icon: Upload,
        title: "Tải PDF lên",
        description: "Công cụ tự nhận ra file đang có mật khẩu hay chưa.",
      },
      {
        icon: KeyRound,
        title: "Nhập mật khẩu",
        description: "Đặt mật khẩu mới, hoặc nhập mật khẩu hiện tại để gỡ.",
      },
      {
        icon: Download,
        title: "Tải về",
        description: "Lưu bản PDF đã khóa hoặc đã mở khóa.",
      },
    ],
    en: [
      {
        icon: Upload,
        title: "Upload your PDF",
        description: "The tool detects whether the file already has a password.",
      },
      {
        icon: KeyRound,
        title: "Enter the password",
        description: "Choose a new password, or enter the current one to remove it.",
      },
      {
        icon: Download,
        title: "Download",
        description: "Save the locked or unlocked PDF.",
      },
    ],
  },
  features: {
    vi: [
      {
        icon: LockKeyhole,
        title: "Mã hóa AES-256",
        description:
          "Chuẩn mã hóa mạnh nhất của PDF, mở được bằng các trình đọc PDF phổ biến.",
      },
      {
        icon: LockKeyholeOpen,
        title: "Gỡ mật khẩu đã biết",
        description: "Nhập đúng mật khẩu một lần để có bản không cần mật khẩu.",
      },
      {
        icon: ShieldCheck,
        title: "Riêng tư",
        description: "Mật khẩu chỉ dùng trong trình duyệt, không được lưu hay gửi đi.",
      },
    ],
    en: [
      {
        icon: LockKeyhole,
        title: "AES-256 encryption",
        description:
          "The strongest PDF encryption standard, supported by common PDF readers.",
      },
      {
        icon: LockKeyholeOpen,
        title: "Remove a known password",
        description: "Enter the password once to get a copy that doesn't need it.",
      },
      {
        icon: ShieldCheck,
        title: "Private",
        description:
          "The password is only used in your browser and is never stored or sent.",
      },
    ],
  },
  faqs: {
    vi: [
      {
        question: "File và mật khẩu của tôi có bị gửi đi đâu không?",
        answer:
          "Không. File chỉ được mở và xử lý trong trình duyệt của bạn, không gửi lên máy chủ nào. Mật khẩu cũng không được lưu lại.",
      },
      {
        question: "Quên mật khẩu thì có mở được file không?",
        answer:
          "Không. Công cụ không dò hay bẻ khóa mật khẩu; bạn cần biết mật khẩu mới gỡ được.",
      },
      {
        question: "Chữ ký số trong file có còn không?",
        answer:
          "File được lưu lại thành bản mới nên chữ ký số sẽ mất hiệu lực. Hãy ký số sau khi đặt hoặc gỡ mật khẩu.",
      },
    ],
    en: [
      {
        question: "Are my file and password sent anywhere?",
        answer:
          "No. The file is only opened and processed in your browser; nothing is sent to a server. The password isn't stored either.",
      },
      {
        question: "Can I open a file if I forgot the password?",
        answer:
          "No. The tool doesn't guess or crack passwords; you need to know it to remove it.",
      },
      {
        question: "Will digital signatures still be valid?",
        answer:
          "The file is saved as a new copy, so digital signatures become invalid. Sign after setting or removing the password.",
      },
    ],
  },
};

export default function ProtectPdfPageContent() {
  return (
    <ToolPageShell slug="protect-pdf" copy={copy}>
      <ProtectPdfTool />
    </ToolPageShell>
  );
}
