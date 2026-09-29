"use client";

import { useId } from "react";
import type { EmailData, PhoneData, SmsData } from "../types";
import { Mail, Phone, MessageSquare } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

export function EmailForm({
  data,
  onChange,
}: {
  data: EmailData;
  onChange: (d: EmailData) => void;
}) {
  const locale = useLocale();
  const emailId = useId();
  const subjectId = useId();
  const bodyId = useId();

  return (
    <div className="space-y-3.5 text-sm">
      <div>
        <label
          htmlFor={emailId}
          className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
        >
          <Mail size={15} className="text-primary" />
          {locale === "en" ? "Recipient email address" : "Địa chỉ Email nhận"}{" "}
          <span className="text-red-500">*</span>
        </label>
        <input
          id={emailId}
          type="email"
          placeholder="contact@company.com"
          value={data.email}
          onChange={(e) => onChange({ ...data, email: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          required
        />
      </div>

      <div>
        <label htmlFor={subjectId} className="mb-1.5 block font-semibold text-slate-700">
          {locale === "en" ? "Subject" : "Tiêu đề thư (Subject)"}
        </label>
        <input
          id={subjectId}
          type="text"
          placeholder={
            locale === "en" ? "Inquiry / Quote request..." : "Liên hệ tư vấn / Báo giá..."
          }
          value={data.subject}
          onChange={(e) => onChange({ ...data, subject: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label htmlFor={bodyId} className="mb-1.5 block font-semibold text-slate-700">
          {locale === "en" ? "Body" : "Nội dung mẫu (Body)"}
        </label>
        <textarea
          id={bodyId}
          rows={3}
          placeholder={
            locale === "en"
              ? "Pre-filled content when the user opens their email app..."
              : "Nội dung soạn sẵn khi người dùng mở ứng dụng email..."
          }
          value={data.body}
          onChange={(e) => onChange({ ...data, body: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
    </div>
  );
}

export function PhoneForm({
  data,
  onChange,
}: {
  data: PhoneData;
  onChange: (d: PhoneData) => void;
}) {
  const locale = useLocale();
  const phoneId = useId();

  return (
    <div className="space-y-3 text-sm">
      <label
        htmlFor={phoneId}
        className="flex items-center gap-1.5 font-semibold text-slate-700"
      >
        <Phone size={15} className="text-primary" />
        {locale === "en"
          ? "Call phone number (hotline)"
          : "Số điện thoại gọi điện (Hotline)"}{" "}
        <span className="text-red-500">*</span>
      </label>
      <input
        id={phoneId}
        type="tel"
        placeholder={
          locale === "en" ? "+1 555 123 4567" : "0912 345 678 hoặc +84 912 345 678"
        }
        value={data.phone}
        onChange={(e) => onChange({ phone: e.target.value })}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        required
      />
      <p className="text-xs text-slate-500">
        {locale === "en"
          ? "Scanning this code will automatically open the dial pad ready to call this number."
          : "Khi quét mã này, điện thoại sẽ tự động mở bàn phím số và chuẩn bị cuộc gọi đến số này."}
      </p>
    </div>
  );
}

export function SmsForm({
  data,
  onChange,
}: {
  data: SmsData;
  onChange: (d: SmsData) => void;
}) {
  const locale = useLocale();
  const smsPhoneId = useId();
  const smsMsgId = useId();

  return (
    <div className="space-y-3.5 text-sm">
      <div>
        <label
          htmlFor={smsPhoneId}
          className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
        >
          <Phone size={15} className="text-primary" />
          {locale === "en" ? "Recipient phone number" : "Số điện thoại nhận tin"}{" "}
          <span className="text-red-500">*</span>
        </label>
        <input
          id={smsPhoneId}
          type="tel"
          placeholder="0912 345 678"
          value={data.phone}
          onChange={(e) => onChange({ ...data, phone: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          required
        />
      </div>

      <div>
        <label
          htmlFor={smsMsgId}
          className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
        >
          <MessageSquare size={15} className="text-primary" />
          {locale === "en" ? "Pre-filled message" : "Nội dung tin nhắn soạn sẵn"}
        </label>
        <textarea
          id={smsMsgId}
          rows={3}
          placeholder={
            locale === "en" ? "SMS message content..." : "Nội dung tin nhắn SMS..."
          }
          value={data.message}
          onChange={(e) => onChange({ ...data, message: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
    </div>
  );
}
