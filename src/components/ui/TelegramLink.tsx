import { Send } from "lucide-react";

const TELEGRAM_USERNAME = "LOLISUKI18";

/** Kênh liên hệ duy nhất của site — đổi tài khoản thì chỉ sửa ở đây. */
export default function TelegramLink() {
  return (
    <a
      href={`https://t.me/${TELEGRAM_USERNAME}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary/20 bg-blue-50/70 px-4 py-2 text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-white dark:border-blue-500/30 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-primary dark:hover:text-white"
    >
      <Send size={15} />
      <span>Telegram @{TELEGRAM_USERNAME}</span>
    </a>
  );
}
