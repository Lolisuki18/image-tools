export type QRTab =
  | "vietqr"
  | "url"
  | "text"
  | "wifi"
  | "contact"
  | "email"
  | "phone"
  | "sms";

export type DotStyle = "square" | "dots" | "rounded";
export type CornerEyeStyle = "square" | "rounded" | "circle";
export type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export type QRStyleOptions = {
  foregroundColor: string;
  backgroundColor: string;
  transparentBackground: boolean;
  dotStyle: DotStyle;
  cornerEyeStyle: CornerEyeStyle;
  logoUrl?: string;
  logoAspectRatio?: number; // width / height
  errorCorrectionLevel: ErrorCorrectionLevel;
};

export type BankInfo = {
  bin: string;
  shortName: string;
  name: string;
};

export type VietQRData = {
  bankBin: string;
  accountNumber: string;
  accountName?: string;
  amount?: string;
  message?: string;
};

export type WifiEncryption = "WPA" | "WEP" | "nopass";

export type WifiData = {
  ssid: string;
  password: string;
  encryption: WifiEncryption;
  hidden: boolean;
};

export type ContactData = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  organization: string;
  title: string;
  url: string;
};

export type EmailData = {
  email: string;
  subject: string;
  body: string;
};

export type PhoneData = {
  phone: string;
};

export type SmsData = {
  phone: string;
  message: string;
};
