"use client";

import { useCarriedState } from "@/lib/carriedState";
import { useEffect, useMemo, useState } from "react";
import type {
  ContactData,
  EmailData,
  PhoneData,
  QRStyleOptions,
  QRTab,
  SmsData,
  VietQRData,
  WifiData,
} from "./types";
import { VIETNAM_BANKS } from "@/lib/qr/banks";
import { generateVietQRString } from "@/lib/qr/vietqr";
import BankVietQRForm from "./DataForms/BankVietQRForm";
import UrlForm from "./DataForms/UrlForm";
import TextForm from "./DataForms/TextForm";
import WifiForm from "./DataForms/WifiForm";
import ContactForm from "./DataForms/ContactForm";
import { EmailForm, PhoneForm, SmsForm } from "./DataForms/EmailPhoneForms";
import ColorPicker from "./Customizer/ColorPicker";
import StylePicker from "./Customizer/StylePicker";
import LogoUploader from "./Customizer/LogoUploader";
import QRCodePreview from "./QRCodePreview";
import {
  CreditCard,
  Link2,
  Wifi,
  AlignLeft,
  User,
  Mail,
  Phone,
  MessageSquare,
  SlidersHorizontal,
} from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

/**
 * Hook Debounce để làm mượt mà thao tác gõ phím của người dùng
 */
function useDebounce<T>(value: T, delayMs: number = 250): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debouncedValue;
}

export default function QRCodeTool() {
  const locale = useLocale();
  const [activeTab, setActiveTab] = useCarriedState<QRTab>("qr.activeTab", "vietqr");

  // Dữ liệu từng tab
  const [vietQrData, setVietQrData] = useCarriedState<VietQRData>("qr.vietQrData", {
    bankBin: VIETNAM_BANKS[0].bin,
    accountNumber: "",
    accountName: "",
    amount: "",
    message: "",
  });

  const [urlData, setUrlData] = useCarriedState<string>("qr.urlData", "https://");
  const [textData, setTextData] = useCarriedState<string>("qr.textData", "");
  const [wifiData, setWifiData] = useCarriedState<WifiData>("qr.wifiData", {
    ssid: "",
    password: "",
    encryption: "WPA",
    hidden: false,
  });

  const [contactData, setContactData] = useCarriedState<ContactData>("qr.contactData", {
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    organization: "",
    title: "",
    url: "",
  });

  const [emailData, setEmailData] = useCarriedState<EmailData>("qr.emailData", {
    email: "",
    subject: "",
    body: "",
  });

  const [phoneData, setPhoneData] = useCarriedState<PhoneData>("qr.phoneData", {
    phone: "",
  });

  const [smsData, setSmsData] = useCarriedState<SmsData>("qr.smsData", {
    phone: "",
    message: "",
  });

  // Tùy chọn giao diện
  const [styleOptions, setStyleOptions] = useCarriedState<QRStyleOptions>(
    "qr.styleOptions",
    {
      foregroundColor: "#000000",
      backgroundColor: "#ffffff",
      transparentBackground: false,
      dotStyle: "square",
      cornerEyeStyle: "square",
      errorCorrectionLevel: "M",
    }
  );

  // Chuyển đổi dữ liệu form sang chuỗi dữ liệu mã QR
  const rawQRData = useMemo(() => {
    switch (activeTab) {
      case "vietqr":
        return generateVietQRString(vietQrData);

      case "url": {
        const trimmed = urlData.trim();
        if (!trimmed || trimmed === "https://" || trimmed === "http://") return "";
        if (!/^https?:\/\//i.test(trimmed)) {
          return `https://${trimmed}`;
        }
        return trimmed;
      }

      case "text":
        return textData;

      case "wifi": {
        if (!wifiData.ssid.trim()) return "";
        const escape = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
        return `WIFI:T:${wifiData.encryption};S:${escape(wifiData.ssid)};P:${escape(
          wifiData.password
        )};H:${wifiData.hidden ? "true" : "false"};;`;
      }

      case "contact": {
        if (!contactData.firstName.trim() && !contactData.phone.trim()) return "";
        const fullName = [contactData.lastName, contactData.firstName]
          .filter(Boolean)
          .join(" ");
        return [
          "BEGIN:VCARD",
          "VERSION:3.0",
          `N:${contactData.lastName};${contactData.firstName};;;`,
          `FN:${fullName}`,
          contactData.organization ? `ORG:${contactData.organization}` : "",
          contactData.title ? `TITLE:${contactData.title}` : "",
          contactData.phone ? `TEL;TYPE=CELL:${contactData.phone}` : "",
          contactData.email ? `EMAIL;TYPE=INTERNET:${contactData.email}` : "",
          contactData.url ? `URL:${contactData.url}` : "",
          "END:VCARD",
        ]
          .filter(Boolean)
          .join("\n");
      }

      case "email": {
        if (!emailData.email.trim()) return "";
        const params: string[] = [];
        if (emailData.subject)
          params.push(`subject=${encodeURIComponent(emailData.subject)}`);
        if (emailData.body) params.push(`body=${encodeURIComponent(emailData.body)}`);
        const query = params.length > 0 ? `?${params.join("&")}` : "";
        return `mailto:${emailData.email.trim()}${query}`;
      }

      case "phone": {
        if (!phoneData.phone.trim()) return "";
        return `tel:${phoneData.phone.replace(/\s+/g, "")}`;
      }

      case "sms": {
        if (!smsData.phone.trim()) return "";
        const cleanPhone = smsData.phone.replace(/\s+/g, "");
        return `smsto:${cleanPhone}:${smsData.message || ""}`;
      }

      default:
        return "";
    }
  }, [
    activeTab,
    vietQrData,
    urlData,
    textData,
    wifiData,
    contactData,
    emailData,
    phoneData,
    smsData,
  ]);

  // Áp dụng Debounce để hiệu năng gõ đạt 60fps mượt mà
  const debouncedQRData = useDebounce(rawQRData, 200);

  const tabs: {
    id: QRTab;
    label: string;
    icon: typeof CreditCard;
    highlight?: boolean;
  }[] = [
    { id: "vietqr", label: "VietQR", icon: CreditCard, highlight: true },
    { id: "url", label: "URL", icon: Link2 },
    { id: "wifi", label: "Wi-Fi", icon: Wifi },
    {
      id: "contact",
      label: locale === "en" ? "Business card" : "Danh thiếp",
      icon: User,
    },
    { id: "text", label: locale === "en" ? "Text" : "Văn bản", icon: AlignLeft },
    { id: "email", label: "Email", icon: Mail },
    { id: "phone", label: locale === "en" ? "Phone" : "Số ĐT", icon: Phone },
    { id: "sms", label: "SMS", icon: MessageSquare },
  ];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      {/* CỘT TRÁI: Nhập liệu & Tùy biến (7 cols) */}
      <div className="space-y-6 lg:col-span-7">
        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-1.5 shadow-sm sm:grid-cols-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-primary text-white shadow-sm shadow-primary/25"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Icon size={14} className="shrink-0" />
                <span className="truncate">{tab.label}</span>
                {tab.highlight && !isActive && (
                  <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40 shrink-0">
                    HOT
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Khung Form Nhập Liệu */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm">
          {activeTab === "vietqr" && (
            <BankVietQRForm data={vietQrData} onChange={setVietQrData} />
          )}
          {activeTab === "url" && <UrlForm url={urlData} onChange={setUrlData} />}
          {activeTab === "wifi" && <WifiForm data={wifiData} onChange={setWifiData} />}
          {activeTab === "contact" && (
            <ContactForm data={contactData} onChange={setContactData} />
          )}
          {activeTab === "text" && <TextForm text={textData} onChange={setTextData} />}
          {activeTab === "email" && (
            <EmailForm data={emailData} onChange={setEmailData} />
          )}
          {activeTab === "phone" && (
            <PhoneForm data={phoneData} onChange={setPhoneData} />
          )}
          {activeTab === "sms" && <SmsForm data={smsData} onChange={setSmsData} />}
        </div>

        {/* Khung Tùy Biến Thẩm Mỹ */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
            <SlidersHorizontal size={17} className="text-primary" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {locale === "en"
                ? "Style & design customization"
                : "Tùy biến thẩm mỹ & Thiết kế"}
            </h2>
          </div>

          <ColorPicker options={styleOptions} onChange={setStyleOptions} />
          <StylePicker options={styleOptions} onChange={setStyleOptions} />
          <LogoUploader options={styleOptions} onChange={setStyleOptions} />
        </div>
      </div>

      {/* CỘT PHẢI: Khung Xem Trước (Sticky Preview) (5 cols) */}
      <div className="lg:col-span-5 lg:sticky lg:top-24">
        <QRCodePreview
          qrData={debouncedQRData}
          options={styleOptions}
          titleHint={
            activeTab === "vietqr" && vietQrData.accountNumber
              ? locale === "en"
                ? `Transfer: ${vietQrData.accountNumber}`
                : `Chuyển khoản: ${vietQrData.accountNumber}`
              : activeTab === "url" && urlData !== "https://"
                ? urlData
                : undefined
          }
        />
      </div>
    </div>
  );
}
