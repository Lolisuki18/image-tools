"use client";

import { useId } from "react";
import { AlignLeft } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type TextFormProps = {
  text: string;
  onChange: (text: string) => void;
};

export default function TextForm({ text, onChange }: TextFormProps) {
  const locale = useLocale();
  const textInputId = useId();

  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-center justify-between">
        <label
          htmlFor={textInputId}
          className="flex items-center gap-1.5 font-semibold text-slate-700"
        >
          <AlignLeft size={15} className="text-primary" />
          {locale === "en" ? "Plain text / note" : "Văn bản thuần / Ghi chú"}
        </label>
        <span className="text-xs text-slate-400">
          {text.length} {locale === "en" ? "characters" : "ký tự"}
        </span>
      </div>
      <textarea
        id={textInputId}
        rows={4}
        placeholder={
          locale === "en"
            ? "Enter any content (a message, a code, note information)..."
            : "Nhập nội dung bất kỳ (lời chúc, mật mã, thông tin ghi chú)..."
        }
        value={text}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
      <p className="text-xs text-slate-500">
        {locale === "en"
          ? "The text will be shown verbatim on screen when someone scans the code."
          : "Nội dung văn bản sẽ hiển thị nguyên bản trên màn hình khi người dùng quét mã."}
      </p>
    </div>
  );
}
