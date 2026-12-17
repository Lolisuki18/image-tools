"use client";

import { useId, useState } from "react";
import { VIETNAM_BANKS } from "@/lib/qr/banks";
import type { VietQRData } from "../types";
import {
  Building2,
  CreditCard,
  DollarSign,
  Lightbulb,
  MessageSquare,
} from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type BankVietQRFormProps = {
  data: VietQRData;
  onChange: (data: VietQRData) => void;
};

export default function BankVietQRForm({ data, onChange }: BankVietQRFormProps) {
  const locale = useLocale();
  const [bankSearch, setBankSearch] = useState("");
  const bankSearchId = useId();
  const accNumId = useId();
  const accNameId = useId();
  const amountId = useId();
  const messageId = useId();

  const filteredBanks = VIETNAM_BANKS.filter(
    (b) =>
      b.shortName.toLowerCase().includes(bankSearch.toLowerCase()) ||
      b.name.toLowerCase().includes(bankSearch.toLowerCase()) ||
      b.bin.includes(bankSearch)
  );

  const handleBankSelect = (bin: string) => {
    onChange({ ...data, bankBin: bin });
  };

  const handleAmountChange = (val: string) => {
    const rawNumber = val.replace(/\D/g, "");
    onChange({ ...data, amount: rawNumber });
  };

  const formattedAmount = data.amount ? Number(data.amount).toLocaleString("vi-VN") : "";

  return (
    <div className="space-y-4 text-sm">
      {/* Chọn Ngân hàng */}
      <div>
        <label
          htmlFor={bankSearchId}
          className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
        >
          <Building2 size={15} className="text-primary" />
          {locale === "en" ? "Receiving bank" : "Ngân hàng thụ hưởng"}
        </label>
        <div className="space-y-2">
          <input
            id={bankSearchId}
            type="text"
            placeholder={
              locale === "en"
                ? "Search bank (VCB, MB, Techcombank, ACB...)"
                : "Tìm ngân hàng (VCB, MB, Techcombank, ACB...)"
            }
            value={bankSearch}
            onChange={(e) => setBankSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />

          <select
            aria-label={locale === "en" ? "Select bank" : "Chọn ngân hàng"}
            value={data.bankBin}
            onChange={(e) => handleBankSelect(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-medium text-slate-800 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {filteredBanks.map((b) => (
              <option key={b.bin} value={b.bin}>
                {b.shortName} — {b.name} ({b.bin})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Số tài khoản */}
      <div>
        <label
          htmlFor={accNumId}
          className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
        >
          <CreditCard size={15} className="text-primary" />
          {locale === "en" ? "Account number" : "Số tài khoản"}{" "}
          <span className="text-red-500">*</span>
        </label>
        <input
          id={accNumId}
          type="text"
          placeholder={
            locale === "en"
              ? "Enter the bank account number..."
              : "Nhập số tài khoản ngân hàng..."
          }
          value={data.accountNumber}
          onChange={(e) => onChange({ ...data, accountNumber: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          required
        />
      </div>

      {/* Tên chủ tài khoản */}
      <div>
        <label
          htmlFor={accNameId}
          className="mb-1.5 flex items-center justify-between font-semibold text-slate-700"
        >
          <span>{locale === "en" ? "Account holder name" : "Tên chủ tài khoản"}</span>
          <span className="text-xs font-normal text-slate-500">
            {locale === "en" ? "Optional" : "Tùy chọn"}
          </span>
        </label>
        <input
          id={accNameId}
          type="text"
          placeholder="NGUYEN VAN A"
          value={data.accountName || ""}
          onChange={(e) =>
            onChange({ ...data, accountName: e.target.value.toUpperCase() })
          }
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-slate-800 placeholder-slate-400 uppercase shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Số tiền & Lời nhắn */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={amountId}
            className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
          >
            <DollarSign size={15} className="text-primary" />
            {locale === "en" ? "Amount (VND)" : "Số tiền (VNĐ)"}
          </label>
          <div className="relative">
            <input
              id={amountId}
              type="text"
              placeholder={locale === "en" ? "e.g. 50,000" : "VD: 50.000"}
              value={formattedAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {data.amount && (
              <span className="pointer-events-none absolute right-3 top-2.5 text-xs font-medium text-slate-400">
                đ
              </span>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor={messageId}
            className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
          >
            <MessageSquare size={15} className="text-primary" />
            {locale === "en" ? "Transfer message" : "Nội dung chuyển khoản"}
          </label>
          <input
            id={messageId}
            type="text"
            maxLength={50}
            placeholder={
              locale === "en" ? "e.g. Support project..." : "VD: Ung ho du an..."
            }
            value={data.message || ""}
            onChange={(e) => onChange({ ...data, message: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/70 dark:bg-blue-950/40 p-3.5 text-xs text-blue-700 dark:text-blue-200 leading-relaxed">
        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {locale === "en" ? (
          <span>
            <strong>VietQR (NAPAS) standard:</strong> the generated code is 100%
            compatible with every banking app in Vietnam (Vietcombank, MB, Techcombank,
            etc.).
          </span>
        ) : (
          <span>
            <strong>Chuẩn VietQR (NAPAS):</strong> Mã sinh ra tương thích 100% với ứng
            dụng tất cả các ngân hàng tại Việt Nam (Vietcombank, MB, Techcombank, v.v.).
          </span>
        )}
      </div>
    </div>
  );
}
