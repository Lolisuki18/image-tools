"use client";

import { useId } from "react";
import { Link2 } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type UrlFormProps = {
  url: string;
  onChange: (url: string) => void;
};

export default function UrlForm({ url, onChange }: UrlFormProps) {
  const locale = useLocale();
  const urlInputId = useId();

  return (
    <div className="space-y-3 text-sm">
      <label
        htmlFor={urlInputId}
        className="flex items-center gap-1.5 font-semibold text-slate-700"
      >
        <Link2 size={15} className="text-primary" />
        {locale === "en" ? "Website / link" : "Đường dẫn Website / Link"}
      </label>
      <div className="relative">
        <input
          id={urlInputId}
          type="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
      <p className="text-xs text-slate-500">
        {locale === "en"
          ? "Enter a website link, social media link (Facebook, TikTok, YouTube), or product link."
          : "Nhập link trang web, link mạng xã hội (Facebook, TikTok, YouTube) hoặc link sản phẩm."}
      </p>
    </div>
  );
}
