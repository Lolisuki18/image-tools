"use client";

import { useId } from "react";
import type { ContactData } from "../types";
import { User, Phone, Mail, Building, Globe, Briefcase } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type ContactFormProps = {
  data: ContactData;
  onChange: (data: ContactData) => void;
};

export default function ContactForm({ data, onChange }: ContactFormProps) {
  const locale = useLocale();
  const fNameId = useId();
  const lNameId = useId();
  const phoneId = useId();
  const emailId = useId();
  const orgId = useId();
  const titleId = useId();
  const urlId = useId();

  return (
    <div className="space-y-3.5 text-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={lNameId}
            className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
          >
            <User size={15} className="text-primary" />
            {locale === "en" ? "Last & middle name" : "Họ & Tên đệm"}
          </label>
          <input
            id={lNameId}
            type="text"
            placeholder={locale === "en" ? "Smith" : "Nguyễn Văn"}
            value={data.lastName}
            onChange={(e) => onChange({ ...data, lastName: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label
            htmlFor={fNameId}
            className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
          >
            {locale === "en" ? "First name" : "Tên chính"}{" "}
            <span className="text-red-500">*</span>
          </label>
          <input
            id={fNameId}
            type="text"
            placeholder={locale === "en" ? "John" : "An"}
            value={data.firstName}
            onChange={(e) => onChange({ ...data, firstName: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={phoneId}
            className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
          >
            <Phone size={15} className="text-primary" />
            {locale === "en" ? "Phone number" : "Số điện thoại"}{" "}
            <span className="text-red-500">*</span>
          </label>
          <input
            id={phoneId}
            type="tel"
            placeholder={locale === "en" ? "+1 555 123 4567" : "0912 345 678"}
            value={data.phone}
            onChange={(e) => onChange({ ...data, phone: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            required
          />
        </div>

        <div>
          <label
            htmlFor={emailId}
            className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
          >
            <Mail size={15} className="text-primary" />
            Email
          </label>
          <input
            id={emailId}
            type="email"
            placeholder="name@company.com"
            value={data.email}
            onChange={(e) => onChange({ ...data, email: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={orgId}
            className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
          >
            <Building size={15} className="text-primary" />
            {locale === "en" ? "Company / Organization" : "Công ty / Tổ chức"}
          </label>
          <input
            id={orgId}
            type="text"
            placeholder={locale === "en" ? "ABC Company" : "Công ty ABC"}
            value={data.organization}
            onChange={(e) => onChange({ ...data, organization: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label
            htmlFor={titleId}
            className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
          >
            <Briefcase size={15} className="text-primary" />
            {locale === "en" ? "Job title" : "Chức vụ"}
          </label>
          <input
            id={titleId}
            type="text"
            placeholder={locale === "en" ? "Sales Director" : "Giám đốc kinh doanh"}
            value={data.title}
            onChange={(e) => onChange({ ...data, title: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={urlId}
          className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
        >
          <Globe size={15} className="text-primary" />
          Website
        </label>
        <input
          id={urlId}
          type="url"
          placeholder="https://company.com"
          value={data.url}
          onChange={(e) => onChange({ ...data, url: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <p className="text-xs text-slate-500">
        {locale === "en"
          ? "📇 vCard 3.0 standard: scanning the code on a phone will prompt to save it directly to Contacts."
          : "📇 Chuẩn vCard 3.0: Khi quét mã trên điện thoại, máy sẽ tự động hỏi lưu trực tiếp vào danh bạ (Contacts)."}
      </p>
    </div>
  );
}
