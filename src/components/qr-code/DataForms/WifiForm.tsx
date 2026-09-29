"use client";

import { useId, useState } from "react";
import type { WifiData, WifiEncryption } from "../types";
import { Wifi, Eye, EyeOff, Lock } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

type WifiFormProps = {
  data: WifiData;
  onChange: (data: WifiData) => void;
};

export default function WifiForm({ data, onChange }: WifiFormProps) {
  const locale = useLocale();
  const [showPassword, setShowPassword] = useState(false);
  const ssidId = useId();
  const passId = useId();
  const hiddenId = useId();

  return (
    <div className="space-y-4 text-sm">
      {/* Tên mạng SSID */}
      <div>
        <label
          htmlFor={ssidId}
          className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
        >
          <Wifi size={15} className="text-primary" />
          {locale === "en" ? "Wi-Fi network name (SSID)" : "Tên mạng Wi-Fi (SSID)"}{" "}
          <span className="text-red-500">*</span>
        </label>
        <input
          id={ssidId}
          type="text"
          placeholder={locale === "en" ? "e.g. Coffee_Shop_5G" : "VD: NhaHang_Coffee_5G"}
          value={data.ssid}
          onChange={(e) => onChange({ ...data, ssid: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          required
        />
      </div>

      {/* Mật khẩu */}
      {data.encryption !== "nopass" && (
        <div>
          <label
            htmlFor={passId}
            className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700"
          >
            <Lock size={15} className="text-primary" />
            {locale === "en" ? "Wi-Fi password" : "Mật khẩu Wi-Fi"}
          </label>
          <div className="relative">
            <input
              id={passId}
              type={showPassword ? "text" : "password"}
              placeholder={
                locale === "en" ? "Enter the Wi-Fi password..." : "Nhập mật khẩu Wi-Fi..."
              }
              value={data.password}
              onChange={(e) => onChange({ ...data, password: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition-colors"
              title={
                showPassword
                  ? locale === "en"
                    ? "Hide password"
                    : "Ẩn mật khẩu"
                  : locale === "en"
                    ? "Show password"
                    : "Hiện mật khẩu"
              }
              aria-label={
                showPassword
                  ? locale === "en"
                    ? "Hide password"
                    : "Ẩn mật khẩu"
                  : locale === "en"
                    ? "Show password"
                    : "Hiện mật khẩu"
              }
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
      )}

      {/* Loại mã hóa */}
      <div>
        <label className="mb-1.5 block font-semibold text-slate-700">
          {locale === "en" ? "Security type" : "Loại bảo mật"}
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "WPA", label: "WPA/WPA2/WPA3" },
              { id: "WEP", label: "WEP" },
              { id: "nopass", label: locale === "en" ? "No password" : "Không mật khẩu" },
            ] as const
          ).map((enc) => (
            <button
              key={enc.id}
              type="button"
              onClick={() => onChange({ ...data, encryption: enc.id as WifiEncryption })}
              className={`rounded-xl border py-2 text-xs font-semibold transition-all ${
                data.encryption === enc.id
                  ? "border-primary bg-primary-light text-primary shadow-sm dark:bg-blue-950/50 dark:border-blue-500 dark:text-blue-300"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700"
              }`}
            >
              {enc.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mạng ẩn */}
      <div className="flex items-center gap-2 pt-1">
        <input
          id={hiddenId}
          type="checkbox"
          checked={data.hidden}
          onChange={(e) => onChange({ ...data, hidden: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary"
        />
        <label
          htmlFor={hiddenId}
          className="cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-400"
        >
          {locale === "en"
            ? "This is a hidden network (Hidden SSID)"
            : "Đây là mạng ẩn (Hidden SSID)"}
        </label>
      </div>

      <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        {locale === "en"
          ? "Guests or friends just scan the code with their phone camera to connect automatically, no need to ask for or type the password."
          : "Khách hàng hoặc bạn bè chỉ cần mở camera điện thoại quét mã là máy sẽ tự động kết nối Wi-Fi, không cần hỏi và nhập lại mật khẩu."}
      </div>
    </div>
  );
}
